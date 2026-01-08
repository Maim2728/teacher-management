import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const semester = await prisma.semester.findUnique({
            where: { id },
            include: {
                classes: {
                    include: {
                        subject: true
                    }
                },
                _count: {
                    select: { classes: true }
                }
            }
        });

        if (!semester) {
            return NextResponse.json(
                { error: 'Semester not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(semester);
    } catch (error) {
        console.error('Error fetching semester:', error);
        return NextResponse.json(
            { error: 'Failed to fetch semester' },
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
        const { name, academicYear, startDate, endDate } = body;

        const semester = await prisma.semester.update({
            where: { id },
            data: {
                name,
                academicYear,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
            },
        });

        return NextResponse.json(semester);
    } catch (error) {
        console.error('Error updating semester:', error);
        return NextResponse.json(
            { error: 'Failed to update semester' },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { isCompleted } = body;

        const semester = await prisma.semester.update({
            where: { id },
            data: { isCompleted },
        });

        return NextResponse.json(semester);
    } catch (error) {
        console.error('Error updating semester completion status:', error);
        return NextResponse.json(
            { error: 'Failed to update semester completion status' },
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
        await prisma.semester.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'Semester deleted successfully' });
    } catch (error) {
        console.error('Error deleting semester:', error);
        return NextResponse.json(
            { error: 'Failed to delete semester' },
            { status: 500 }
        );
    }
} 