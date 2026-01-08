import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const classes = await prisma.class.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                semester: true,
                subject: true,
                assignments: {
                    include: {
                        teacher: true
                    }
                },
                _count: {
                    select: { assignments: true }
                }
            }
        });

        return NextResponse.json(classes);
    } catch (error) {
        console.error('Error fetching classes:', error);
        return NextResponse.json(
            { error: 'Failed to fetch classes' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        console.log('POST /api/classes - Request body:', body);

        const { semesterId, subjectId, classCode, className, studentCount, numberOfClasses } = body;

        // Validation
        if (!semesterId || !subjectId || !studentCount) {
            console.log('Missing required fields:', { semesterId, subjectId, studentCount });
            return NextResponse.json(
                { error: 'Missing required fields: semesterId, subjectId, studentCount' },
                { status: 400 }
            );
        }

        console.log('Extracted fields:', { semesterId, subjectId, classCode, className, studentCount, numberOfClasses });

        const subject = await prisma.subject.findUnique({
            where: { id: subjectId }
        });

        if (!subject) {
            console.log('Subject not found for id:', subjectId);
            return NextResponse.json(
                { error: 'Subject not found' },
                { status: 404 }
            );
        }

        console.log('Found subject:', subject);

        const classes = [];
        const numClasses = numberOfClasses || 1;

        // Get existing classes for this subject and semester
        const existingClasses = await prisma.class.findMany({
            where: {
                subjectId,
                semesterId
            }
        });

        for (let i = 1; i <= numClasses; i++) {
            const classNumber = existingClasses.length + i;
            const finalClassCode = classCode || `${subject.code}.${classNumber.toString().padStart(2, '0')}`;
            const finalClassName = className || `${subject.name} - Lớp ${classNumber.toString().padStart(2, '0')}`;

            console.log(`Creating class ${i}/${numClasses}:`, {
                semesterId,
                subjectId,
                classCode: finalClassCode,
                className: finalClassName,
                studentCount: parseInt(studentCount),
            });

            try {
                const newClass = await prisma.class.create({
                    data: {
                        semesterId,
                        subjectId,
                        classCode: finalClassCode,
                        className: finalClassName,
                        studentCount: parseInt(studentCount),
                    },
                    include: {
                        semester: true,
                        subject: true,
                    }
                });
                console.log('Successfully created class:', newClass.id);
                classes.push(newClass);
            } catch (error: any) {
                console.log('Error creating class:', error);
                if (error.code === 'P2002') {
                    console.log('Class code already exists, trying with different number...');
                    // Nếu classCode đã tồn tại, thử tạo với số thứ tự khác
                    const newClassNumber = existingClasses.length + numClasses + i;
                    const retryClassCode = `${subject.code}.${newClassNumber.toString().padStart(2, '0')}`;
                    const retryClassName = `${subject.name} - Lớp ${newClassNumber.toString().padStart(2, '0')}`;

                    console.log('Retrying with:', { retryClassCode, retryClassName });

                    const newClass = await prisma.class.create({
                        data: {
                            semesterId,
                            subjectId,
                            classCode: retryClassCode,
                            className: retryClassName,
                            studentCount: parseInt(studentCount),
                        },
                        include: {
                            semester: true,
                            subject: true,
                        }
                    });
                    console.log('Successfully created class on retry:', newClass.id);
                    classes.push(newClass);
                } else {
                    console.log('Non-duplicate error, throwing:', error);
                    throw error;
                }
            }
        }

        console.log('Successfully created all classes:', classes.length);
        return NextResponse.json(classes, { status: 201 });
    } catch (error) {
        console.error('Error creating class:', error);
        return NextResponse.json(
            { error: 'Failed to create class' },
            { status: 500 }
        );
    }
} 