import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const assignment = await prisma.assignment.findUnique({
            where: { id: params.id },
            include: {
                class: {
                    include: {
                        subject: true,
                        semester: true
                    }
                },
                teacher: {
                    include: {
                        department: true,
                        degree: true
                    }
                }
            }
        });

        if (!assignment) {
            return NextResponse.json(
                { error: 'Assignment not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(assignment);
    } catch (error) {
        console.error('Error fetching assignment:', error);
        return NextResponse.json(
            { error: 'Failed to fetch assignment' },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const { classId, teacherId, role, assignedDate } = body;

        const assignment = await prisma.assignment.update({
            where: { id: params.id },
            data: {
                classId,
                teacherId,
                role,
                assignedDate: new Date(assignedDate),
            },
            include: {
                class: {
                    include: {
                        subject: true,
                        semester: true
                    }
                },
                teacher: {
                    include: {
                        department: true,
                        degree: true
                    }
                }
            }
        });

        return NextResponse.json(assignment);
    } catch (error) {
        console.error('Error updating assignment:', error);
        return NextResponse.json(
            { error: 'Failed to update assignment' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        console.log('Attempting to delete assignment with ID:', params.id);

        // First check if assignment exists
        const existingAssignment = await prisma.assignment.findUnique({
            where: { id: params.id },
            include: {
                class: {
                    select: {
                        classCode: true,
                        className: true
                    }
                },
                teacher: {
                    select: {
                        fullName: true,
                        employeeCode: true
                    }
                }
            }
        });

        if (!existingAssignment) {
            console.log('Assignment not found:', params.id);
            return NextResponse.json(
                { error: 'Assignment not found' },
                { status: 404 }
            );
        }

        console.log('Found assignment to delete:', {
            id: existingAssignment.id,
            classCode: existingAssignment.class.classCode,
            teacherName: existingAssignment.teacher.fullName
        });

        // Delete the assignment
        await prisma.assignment.delete({
            where: { id: params.id },
        });

        console.log('Assignment deleted successfully:', params.id);
        return NextResponse.json({
            message: 'Assignment deleted successfully',
            deletedAssignment: {
                id: params.id,
                classCode: existingAssignment.class.classCode,
                teacherName: existingAssignment.teacher.fullName
            }
        });

    } catch (error: any) {
        console.error('Error deleting assignment:', error);
        console.error('Error details:', {
            message: error.message,
            code: error.code,
            meta: error.meta
        });

        // Provide more specific error messages
        let errorMessage = 'Failed to delete assignment';

        if (error.code === 'P2025') {
            errorMessage = 'Assignment not found or already deleted';
        } else if (error.code === 'P2003') {
            errorMessage = 'Cannot delete assignment due to related records';
        } else if (error.message) {
            errorMessage = `Database error: ${error.message}`;
        }

        return NextResponse.json(
            {
                error: errorMessage,
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            },
            { status: 500 }
        );
    }
} 