import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type'); // 'teacher', 'department', 'university'
        const academicYear = searchParams.get('academicYear');
        const teacherId = searchParams.get('teacherId');
        const departmentId = searchParams.get('departmentId');

        if (!academicYear) {
            return NextResponse.json(
                { error: 'academicYear is required' },
                { status: 400 }
            );
        }

        switch (type) {
            case 'teacher':
                return await getTeacherReport(academicYear, teacherId);
            case 'department':
                return await getDepartmentReport(academicYear, departmentId);
            case 'university':
                return await getUniversityReport(academicYear);
            default:
                return NextResponse.json(
                    { error: 'Invalid report type. Use: teacher, department, or university' },
                    { status: 400 }
                );
        }
    } catch (error) {
        console.error('Error generating report:', error);
        return NextResponse.json(
            { error: 'Failed to generate report' },
            { status: 500 }
        );
    }
}

// UC4.1: Báo cáo tiền dạy của giáo viên trong một năm
async function getTeacherReport(academicYear: string, teacherId?: string | null) {
    console.log(`🔄 Generating teacher report for academic year: ${academicYear}, teacherId: ${teacherId || 'all'}`);

    // Get teachers with assignments in the specified academic year
    const whereClause: any = {};
    if (teacherId) {
        whereClause.id = teacherId;
    }

    const teachers = await prisma.teacher.findMany({
        where: whereClause,
        include: {
            degree: true,
            department: true,
            assignments: {
                where: {
                    class: {
                        semester: { academicYear }
                    }
                },
                include: {
                    class: {
                        include: {
                            subject: true,
                            semester: true
                        }
                    }
                }
            }
        }
    });

    console.log(`📊 Found ${teachers.length} teachers to process`);

    // Get coefficient data for calculations
    const [paymentRate, teacherCoefficients, classCoefficientRules] = await Promise.all([
        prisma.paymentRate.findFirst({
            where: { academicYear },
            orderBy: { fromDate: 'desc' }
        }),
        prisma.teacherCoefficient.findMany({
            where: { academicYear },
            include: { degree: true }
        }),
        prisma.classCoefficientRule.findMany({
            where: {
                isActive: true,
                academicYear
            },
            orderBy: { minStudents: 'asc' }
        })
    ]);

    if (!paymentRate) {
        console.log(`❌ No payment rate found for academic year ${academicYear}`);
        return NextResponse.json({
            type: 'teacher',
            academicYear,
            teacherId,
            data: [],
            summary: { totalTeachers: 0, totalAmount: 0, totalClasses: 0 }
        });
    }

    const teacherReports = [];

    for (const teacher of teachers) {
        if (teacher.assignments.length === 0) continue;

        const teacherCoeff = teacherCoefficients.find(tc => tc.degreeId === teacher.degreeId);
        if (!teacherCoeff) continue;

        let totalAmount = 0;
        let totalClasses = 0;

        // Calculate for each assignment
        for (const assignment of teacher.assignments) {
            const classData = assignment.class;
            const subject = classData.subject;

            if (!subject.isActive) continue;

            const studentCount = classData.finalStudentCount ?? classData.studentCount;
            const classCoeff = classCoefficientRules.find(rule => {
                const maxStudents = rule.maxStudents || Number.MAX_SAFE_INTEGER;
                return studentCount >= rule.minStudents && studentCount <= maxStudents;
            });

            if (!classCoeff) continue;

            const convertedPeriods = subject.periods * (subject.coefficient + classCoeff.coefficient);
            const amount = convertedPeriods * teacherCoeff.coefficient * paymentRate.baseRate;

            totalAmount += amount;
            totalClasses += 1;
        }

        if (totalAmount > 0) {
            teacherReports.push({
                teacher,
                academicYear,
                totalAmount,
                totalClasses
            });
        }
    }

    console.log(`✅ Generated report for ${teacherReports.length} teachers with total amount: ${teacherReports.reduce((sum, r) => sum + r.totalAmount, 0)}`);

    return NextResponse.json({
        type: 'teacher',
        academicYear,
        teacherId,
        data: teacherReports,
        summary: {
            totalTeachers: teacherReports.length,
            totalAmount: teacherReports.reduce((sum, report) => sum + report.totalAmount, 0),
            totalClasses: teacherReports.reduce((sum, report) => sum + report.totalClasses, 0)
        }
    });
}

// UC4.2: Báo cáo tiền dạy của giáo viên một khoa
async function getDepartmentReport(academicYear: string, departmentId?: string | null) {
    console.log(`🔄 Generating department report for academic year: ${academicYear}, departmentId: ${departmentId || 'all'}`);

    // Get departments with teachers that have assignments
    const whereClause: any = {};
    if (departmentId) {
        whereClause.id = departmentId;
    }

    const departments = await prisma.department.findMany({
        where: whereClause,
        include: {
            teachers: {
                include: {
                    degree: true,
                    assignments: {
                        where: {
                            class: {
                                semester: { academicYear }
                            }
                        },
                        include: {
                            class: {
                                include: {
                                    subject: true,
                                    semester: true
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    // Get coefficient data for calculations
    const [paymentRate, teacherCoefficients, classCoefficientRules] = await Promise.all([
        prisma.paymentRate.findFirst({
            where: { academicYear },
            orderBy: { fromDate: 'desc' }
        }),
        prisma.teacherCoefficient.findMany({
            where: { academicYear },
            include: { degree: true }
        }),
        prisma.classCoefficientRule.findMany({
            where: {
                isActive: true,
                academicYear
            },
            orderBy: { minStudents: 'asc' }
        })
    ]);

    if (!paymentRate) {
        console.log(`❌ No payment rate found for academic year ${academicYear}`);
        return NextResponse.json({
            type: 'department',
            academicYear,
            departmentId,
            data: [],
            summary: { totalDepartments: 0, totalAmount: 0, totalTeachers: 0, totalClasses: 0 }
        });
    }

    const departmentReports = [];

    for (const department of departments) {
        const teacherReports = [];
        let deptTotalAmount = 0;
        let deptTotalClasses = 0;

        for (const teacher of department.teachers) {
            if (teacher.assignments.length === 0) continue;

            const teacherCoeff = teacherCoefficients.find(tc => tc.degreeId === teacher.degreeId);
            if (!teacherCoeff) continue;

            let teacherTotalAmount = 0;
            let teacherTotalClasses = 0;

            // Calculate for each assignment
            for (const assignment of teacher.assignments) {
                const classData = assignment.class;
                const subject = classData.subject;

                if (!subject.isActive) continue;

                const studentCount = classData.finalStudentCount ?? classData.studentCount;
                const classCoeff = classCoefficientRules.find(rule => {
                    const maxStudents = rule.maxStudents || Number.MAX_SAFE_INTEGER;
                    return studentCount >= rule.minStudents && studentCount <= maxStudents;
                });

                if (!classCoeff) continue;

                const convertedPeriods = subject.periods * (subject.coefficient + classCoeff.coefficient);
                const amount = convertedPeriods * teacherCoeff.coefficient * paymentRate.baseRate;

                teacherTotalAmount += amount;
                teacherTotalClasses += 1;
            }

            if (teacherTotalAmount > 0) {
                teacherReports.push({
                    teacher,
                    totalAmount: teacherTotalAmount,
                    totalClasses: teacherTotalClasses
                });

                deptTotalAmount += teacherTotalAmount;
                deptTotalClasses += teacherTotalClasses;
            }
        }

        if (teacherReports.length > 0) {
            departmentReports.push({
                department,
                academicYear,
                teachers: teacherReports,
                totalAmount: deptTotalAmount,
                totalTeachers: teacherReports.length,
                totalClasses: deptTotalClasses
            });
        }
    }

    console.log(`✅ Generated report for ${departmentReports.length} departments`);

    return NextResponse.json({
        type: 'department',
        academicYear,
        departmentId,
        data: departmentReports,
        summary: {
            totalDepartments: departmentReports.length,
            totalAmount: departmentReports.reduce((sum, dept) => sum + dept.totalAmount, 0),
            totalTeachers: departmentReports.reduce((sum, dept) => sum + dept.totalTeachers, 0),
            totalClasses: departmentReports.reduce((sum, dept) => sum + dept.totalClasses, 0)
        }
    });
}

// UC4.3: Báo cáo tiền dạy của giáo viên toàn trường
async function getUniversityReport(academicYear: string) {
    const payments = await prisma.teacherPayment.findMany({
        where: {
            semester: { academicYear }
        },
        include: {
            teacher: {
                include: {
                    degree: true,
                    department: true
                }
            },
            semester: true
        },
        orderBy: [
            { teacher: { department: { fullName: 'asc' } } },
            { teacher: { degree: { fullName: 'desc' } } },
            { teacher: { fullName: 'asc' } }
        ]
    });

    // Get statistics by degree
    const degreeStats = payments.reduce((acc: any, payment) => {
        const degreeKey = payment.teacher.degreeId;

        if (!acc[degreeKey]) {
            acc[degreeKey] = {
                degree: payment.teacher.degree,
                teacherCount: new Set(),
                totalAmount: 0,
                totalClasses: 0,
                averageAmount: 0
            };
        }

        acc[degreeKey].teacherCount.add(payment.teacherId);
        acc[degreeKey].totalAmount += payment.totalAmount;
        acc[degreeKey].totalClasses += (payment.calculation as any[])?.length || 0;

        return acc;
    }, {});

    // Convert Set to count and calculate average
    Object.values(degreeStats).forEach((stat: any) => {
        const teacherCount = stat.teacherCount.size;
        stat.teacherCount = teacherCount;
        stat.averageAmount = teacherCount > 0 ? stat.totalAmount / teacherCount : 0;
    });

    // Get top performing teachers
    const teacherStats = payments.reduce((acc: any, payment) => {
        const teacherKey = payment.teacherId;

        if (!acc[teacherKey]) {
            acc[teacherKey] = {
                teacher: payment.teacher,
                totalAmount: 0,
                totalClasses: 0,
                semesters: []
            };
        }

        acc[teacherKey].totalAmount += payment.totalAmount;
        acc[teacherKey].totalClasses += (payment.calculation as any[])?.length || 0;
        acc[teacherKey].semesters.push({
            semester: payment.semester,
            amount: payment.totalAmount
        });

        return acc;
    }, {});

    const topTeachers = Object.values(teacherStats)
        .sort((a: any, b: any) => b.totalAmount - a.totalAmount)
        .slice(0, 10);

    return NextResponse.json({
        type: 'university',
        academicYear,
        data: {
            departmentStats: await getDepartmentSummary(academicYear),
            degreeStats: Object.values(degreeStats),
            topTeachers,
            paymentsByMonth: await getPaymentsByMonth(academicYear)
        },
        summary: {
            totalAmount: Object.values(teacherStats).reduce((sum: number, teacher: any) => sum + teacher.totalAmount, 0),
            totalTeachers: Object.keys(teacherStats).length,
            totalClasses: Object.values(teacherStats).reduce((sum: number, teacher: any) => sum + teacher.totalClasses, 0),
            averagePaymentPerTeacher: Object.keys(teacherStats).length > 0
                ? Object.values(teacherStats).reduce((sum: number, teacher: any) => sum + teacher.totalAmount, 0) / Object.keys(teacherStats).length
                : 0
        }
    });
}

async function getDepartmentSummary(academicYear: string) {
    const departments = await prisma.department.findMany({
        include: {
            teachers: {
                include: {
                    teacherPayments: {
                        where: {
                            semester: { academicYear }
                        },
                        include: {
                            semester: true
                        }
                    }
                }
            }
        }
    });

    return departments.map(dept => {
        const teachersWithPayments = dept.teachers.filter(teacher => teacher.teacherPayments.length > 0);
        const totalAmount = teachersWithPayments.reduce((sum, teacher) =>
            sum + teacher.teacherPayments.reduce((tSum, payment) => tSum + payment.totalAmount, 0), 0
        );

        return {
            department: dept,
            teacherCount: teachersWithPayments.length,
            totalAmount,
            averageAmount: teachersWithPayments.length > 0 ? totalAmount / teachersWithPayments.length : 0
        };
    }).filter(stat => stat.teacherCount > 0);
}

async function getPaymentsByMonth(academicYear: string) {
    const payments = await prisma.teacherPayment.findMany({
        where: {
            semester: { academicYear }
        },
        include: {
            semester: true
        }
    });

    const monthlyStats = payments.reduce((acc: any, payment) => {
        const month = new Date(payment.calculatedAt).getMonth() + 1;

        if (!acc[month]) {
            acc[month] = {
                month,
                totalAmount: 0,
                teacherCount: new Set(),
                paymentCount: 0
            };
        }

        acc[month].totalAmount += payment.totalAmount;
        acc[month].teacherCount.add(payment.teacherId);
        acc[month].paymentCount += 1;

        return acc;
    }, {});

    return Object.values(monthlyStats).map((stat: any) => ({
        ...stat,
        teacherCount: stat.teacherCount.size
    }));
} 