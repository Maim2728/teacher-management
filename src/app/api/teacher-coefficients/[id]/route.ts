import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const { coefficient, description } = await request.json();

        // Validate input
        if (typeof coefficient !== 'number' || coefficient <= 0) {
            return NextResponse.json(
                { error: 'coefficient must be a positive number' },
                { status: 400 }
            );
        }

        const updatedCoeff = await prisma.teacherCoefficient.update({
            where: { id },
            data: {
                coefficient,
                description,
            },
            include: {
                degree: true,
            },
        });

        return NextResponse.json(updatedCoeff);
    } catch (error: any) {
        console.error('Error updating teacher coefficient:', error);

        if (error.code === 'P2025') {
            return NextResponse.json(
                { error: 'Teacher coefficient not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to update teacher coefficient' },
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

        // Check if teacher coefficient exists
        const existingCoeff = await prisma.teacherCoefficient.findUnique({
            where: { id },
            include: { degree: true }
        });

        if (!existingCoeff) {
            return NextResponse.json(
                { error: 'Teacher coefficient not found' },
                { status: 404 }
            );
        }

        // Lấy năm học của hệ số
        const coeffAcademicYear = existingCoeff.academicYear;

        // Tìm kỳ học đang mở (isCompleted == false, startDate <= now <= endDate)
        const now = new Date();
        const openSemester = await prisma.semester.findFirst({
            where: {
                isCompleted: false,
                startDate: { lte: now },
                endDate: { gte: now }
            }
        });

        if (openSemester && openSemester.academicYear === coeffAcademicYear) {
            return NextResponse.json(
                { error: 'Không thể xóa hệ số giáo viên của năm học đang có kỳ học mở.' },
                { status: 400 }
            );
        }

        // Delete the teacher coefficient
        await prisma.teacherCoefficient.delete({
            where: { id },
        });

        return NextResponse.json(
            {
                message: 'Teacher coefficient deleted successfully',
                deletedCoefficient: existingCoeff
            }
        );
    } catch (error: any) {
        console.error('Error deleting teacher coefficient:', error);

        if (error.code === 'P2025') {
            return NextResponse.json(
                { error: 'Teacher coefficient not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to delete teacher coefficient' },
            { status: 500 }
        );
    }
} 