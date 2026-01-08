import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateDateOfBirth } from '@/lib/validation';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const teacher = await prisma.teacher.findUnique({
            where: { id: id },
            include: {
                department: true,
                degree: true,
                assignments: {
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

        if (!teacher) {
            return NextResponse.json(
                { error: 'Teacher not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(teacher);
    } catch (error) {
        console.error('Error fetching teacher:', error);
        return NextResponse.json(
            { error: 'Failed to fetch teacher' },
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
        const { employeeCode, fullName, dateOfBirth, phone, email, departmentId, degreeId } = body;

        // Validate date of birth
        const dateValidation = validateDateOfBirth(dateOfBirth);
        if (!dateValidation.isValid) {
            return NextResponse.json(
                { error: dateValidation.message },
                { status: 400 }
            );
        }

        const teacher = await prisma.teacher.update({
            where: { id: id },
            data: {
                employeeCode,
                fullName,
                dateOfBirth: new Date(dateOfBirth),
                phone,
                email,
                departmentId,
                degreeId,
            },
            include: {
                department: true,
                degree: true,
            }
        });

        return NextResponse.json(teacher);
    } catch (error) {
        console.error('Error updating teacher:', error);
        return NextResponse.json(
            { error: 'Failed to update teacher' },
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
        await prisma.teacher.delete({
            where: { id: id },
        });

        return NextResponse.json({ message: 'Teacher deleted successfully' });
    } catch (error) {
        console.error('Error deleting teacher:', error);
        return NextResponse.json(
            { error: 'Failed to delete teacher' },
            { status: 500 }
        );
    }
} 