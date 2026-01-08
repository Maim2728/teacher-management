import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const classItem = await prisma.class.findUnique({
            where: { id: id },
            include: {
                semester: true,
                subject: true,
                assignments: {
                    include: {
                        teacher: {
                            include: {
                                department: true,
                                degree: true
                            }
                        }
                    }
                }
            }
        });

        if (!classItem) {
            return NextResponse.json(
                { error: 'Class not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(classItem);
    } catch (error) {
        console.error('Error fetching class:', error);
        return NextResponse.json(
            { error: 'Failed to fetch class' },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { semesterId, subjectId, classCode, className, studentCount, finalStudentCount } = body;

        const updateData: any = {
            semesterId,
            subjectId,
            classCode,
            className,
            studentCount: parseInt(studentCount),
        };

        // Only update finalStudentCount if provided
        if (finalStudentCount !== undefined) {
            updateData.finalStudentCount = parseInt(finalStudentCount);
        }

        const classItem = await prisma.class.update({
            where: { id: id },
            data: updateData,
            include: {
                semester: true,
                subject: true,
            }
        });

        return NextResponse.json(classItem);
    } catch (error) {
        console.error('Error updating class:', error);
        return NextResponse.json(
            { error: 'Failed to update class' },
            { status: 500 }
        );
    }
}

// PATCH method specifically for finalizing student count
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { finalStudentCount } = body;

        if (finalStudentCount === undefined) {
            return NextResponse.json(
                { error: 'finalStudentCount is required' },
                { status: 400 }
            );
        }

        const classItem = await prisma.class.update({
            where: { id: id },
            data: {
                finalStudentCount: parseInt(finalStudentCount),
            },
            include: {
                semester: true,
                subject: true,
            }
        });

        return NextResponse.json(classItem);
    } catch (error) {
        console.error('Error finalizing student count:', error);
        return NextResponse.json(
            { error: 'Failed to finalize student count' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.class.delete({
            where: { id: id },
        });

        return NextResponse.json({ message: 'Class deleted successfully' });
    } catch (error) {
        console.error('Error deleting class:', error);
        return NextResponse.json(
            { error: 'Failed to delete class' },
            { status: 500 }
        );
    }
} 