import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const semesterId = searchParams.get('semesterId');
        const teacherId = searchParams.get('teacherId');

        const whereClause: any = {};
        if (semesterId) whereClause.semesterId = semesterId;
        if (teacherId) whereClause.teacherId = teacherId;

        const payments = await prisma.teacherPayment.findMany({
            where: whereClause,
            include: {
                teacher: {
                    include: {
                        degree: true,
                        department: true,
                    },
                },
                semester: true,
            },
            orderBy: [
                { semester: { academicYear: 'desc' } },
                { semester: { name: 'desc' } },
                { teacher: { fullName: 'asc' } },
            ],
        });

        return NextResponse.json(payments);
    } catch (error) {
        console.error('Error fetching teacher payments:', error);
        return NextResponse.json(
            { error: 'Failed to fetch teacher payments' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        console.log('🔄 Payment calculation started');
        const startTime = Date.now();

        const { semesterId, teacherId } = await request.json();

        if (!semesterId || !teacherId) {
            return NextResponse.json(
                { error: 'semesterId and teacherId are required' },
                { status: 400 }
            );
        }

        console.log(`📊 Calculating payment for teacher: ${teacherId}, semester: ${semesterId}`);

        // Parallel fetch for better performance
        console.log('🔍 Fetching data in parallel...');
        const [semester, teacher] = await Promise.all([
            // Get semester info
            prisma.semester.findUnique({
                where: { id: semesterId },
            }),
            // Get specific teacher with assignments
            prisma.teacher.findUnique({
                where: { id: teacherId },
                include: {
                    degree: true,
                    department: true,
                    assignments: {
                        where: {
                            class: { semesterId },
                        },
                        include: {
                            class: {
                                include: {
                                    subject: true,
                                },
                            },
                        },
                    },
                },
            })
        ]);

        if (!semester) {
            console.log('❌ Semester not found');
            return NextResponse.json(
                { error: 'Semester not found' },
                { status: 404 }
            );
        }

        if (!teacher) {
            console.log('❌ Teacher not found');
            return NextResponse.json(
                { error: 'Teacher not found' },
                { status: 404 }
            );
        }

        console.log(`✅ Found teacher with ${teacher.assignments.length} assignments`);

        // Parallel fetch for coefficient data
        console.log('🔍 Fetching coefficient data...');
        const [paymentRate, teacherCoefficients, classCoefficientRules] = await Promise.all([
            // Get active payment rate
            prisma.paymentRate.findFirst({
                where: {
                    academicYear: semester.academicYear
                },
                orderBy: { fromDate: 'desc' },
            }),
            // Get teacher coefficient rules
            prisma.teacherCoefficient.findMany({
                where: { academicYear: semester.academicYear },
                include: { degree: true },
            }),
            // Get class coefficient rules
            prisma.classCoefficientRule.findMany({
                where: { isActive: true },
                orderBy: { minStudents: 'asc' },
            })
        ]);

        if (!paymentRate) {
            console.log(`❌ No payment rate found for academic year ${semester.academicYear}`);
            return NextResponse.json(
                { error: `No payment rate found for academic year ${semester.academicYear}. Please set up payment rate for this academic year first.` },
                { status: 400 }
            );
        }

        console.log(`✅ Found payment rate: ${paymentRate.baseRate} VND`);
        console.log(`✅ Found ${teacherCoefficients.length} teacher coefficients`);
        console.log(`✅ Found ${classCoefficientRules.length} class coefficient rules`);

        // Check if teacher has any assignments in this semester
        if (teacher.assignments.length === 0) {
            console.log('⚠️ Teacher has no assignments in this semester');
            const duration = Date.now() - startTime;
            console.log(`⏱️ Calculation completed in ${duration}ms`);

            return NextResponse.json({
                teacher,
                semester,
                details: [],
                totalAmount: 0,
                calculatedAt: new Date().toISOString(),
            });
        }

        // Get teacher coefficient
        console.log(`🔍 Looking for teacher coefficient for degree: ${teacher.degree.fullName}`);
        const teacherCoeff = teacherCoefficients.find(
            tc => tc.degreeId === teacher.degreeId
        );

        if (!teacherCoeff) {
            console.log(`❌ No coefficient found for degree ${teacher.degree.fullName}`);
            return NextResponse.json(
                { error: `No coefficient found for degree ${teacher.degree.fullName} in academic year ${semester.academicYear}. Please set up teacher coefficients for this academic year first.` },
                { status: 400 }
            );
        }

        console.log(`✅ Found teacher coefficient: ${teacherCoeff.coefficient}`);
        console.log('🧮 Starting calculation for each assignment...');

        let totalAmount = 0;
        const calculationDetails = [];
        const skippedClasses = [];

        for (let i = 0; i < teacher.assignments.length; i++) {
            const assignment = teacher.assignments[i];
            const classData = assignment.class;
            const subject = classData.subject;

            console.log(`📝 Processing class ${i + 1}/${teacher.assignments.length}: ${classData.className}`);

            // Skip inactive subjects (e.g., thesis projects)
            if (!subject.isActive) {
                console.log(`⏭️ Skipping inactive subject: ${subject.name}`);
                skippedClasses.push({
                    className: classData.className,
                    subjectName: subject.name,
                    reason: 'Môn học không được tính tiền (đồ án, thực tập...)'
                });
                continue;
            }

            // Use finalStudentCount if available, otherwise studentCount
            const studentCount = classData.finalStudentCount ?? classData.studentCount;
            console.log(`👥 Student count: ${studentCount} (final: ${classData.finalStudentCount}, original: ${classData.studentCount})`);

            // Find appropriate class coefficient
            const classCoeff = classCoefficientRules.find(rule => {
                const maxStudents = rule.maxStudents || Number.MAX_SAFE_INTEGER;
                return studentCount >= rule.minStudents && studentCount <= maxStudents;
            });

            if (!classCoeff) {
                console.log(`❌ No class coefficient found for ${studentCount} students`);
                skippedClasses.push({
                    className: classData.className,
                    subjectName: subject.name,
                    reason: `Không tìm thấy hệ số lớp cho ${studentCount} sinh viên`
                });
                continue;
            }

            // Calculate amount for this class using correct formula from document:
            // Tiền_dạy_mỗi_lớp = số_tiết_quy_đổi * hệ_số_giáo_viên * tiền_dạy_một_tiết
            // Số_tiết_quy_đổi = Số tiết thực tế * (hệ_số_học_phần + hệ_số_lớp)
            const convertedPeriods = subject.periods * (subject.coefficient + classCoeff.coefficient);
            const amount = convertedPeriods * teacherCoeff.coefficient * paymentRate.baseRate;

            console.log(`💰 Calculation: ${subject.periods} × (${subject.coefficient} + ${classCoeff.coefficient}) × ${teacherCoeff.coefficient} × ${paymentRate.baseRate} = ${amount}`);

            totalAmount += amount;

            calculationDetails.push({
                classId: classData.id,
                className: classData.className,
                subjectName: subject.name,
                subjectCoefficient: subject.coefficient,
                periods: subject.periods,
                convertedPeriods,
                studentCount,
                classCoefficient: classCoeff.coefficient,
                teacherCoefficient: teacherCoeff.coefficient,
                baseRate: paymentRate.baseRate,
                amount,
            });
        }

        const duration = Date.now() - startTime;
        console.log(`✅ Calculation completed successfully in ${duration}ms`);
        console.log(`💰 Total amount: ${totalAmount} VND for ${calculationDetails.length} classes`);
        if (skippedClasses.length > 0) {
            console.log(`⚠️ Skipped ${skippedClasses.length} classes`);
        }

        // Return calculation result (don't save to database)
        return NextResponse.json({
            teacher,
            semester,
            details: calculationDetails,
            skippedClasses,
            totalAmount,
            calculatedAt: new Date().toISOString(),
        });

    } catch (error) {
        console.error('Error calculating teacher payments:', error);
        return NextResponse.json(
            { error: 'Failed to calculate teacher payments' },
            { status: 500 }
        );
    }
} 