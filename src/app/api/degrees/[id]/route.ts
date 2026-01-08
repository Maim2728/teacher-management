import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const degree = await prisma.degree.findUnique({
            where: { id: params.id },
            include: {
                teachers: true,
                _count: {
                    select: { teachers: true }
                }
            }
        });

        if (!degree) {
            return NextResponse.json(
                { error: 'Degree not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(degree);
    } catch (error) {
        console.error('Error fetching degree:', error);
        return NextResponse.json(
            { error: 'Failed to fetch degree' },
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
        const { fullName, abbreviation } = body;

        const degree = await prisma.degree.update({
            where: { id: params.id },
            data: {
                fullName,
                abbreviation,
            },
        });

        return NextResponse.json(degree);
    } catch (error: any) {
        console.error('Error updating degree:', error);
        if (error.code === 'P2002') {
            return NextResponse.json(
                { error: 'Tên viết tắt bằng cấp đã tồn tại. Vui lòng chọn tên khác.' },
                { status: 409 }
            );
        }
        return NextResponse.json(
            { error: 'Failed to update degree' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await prisma.degree.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ message: 'Degree deleted successfully' });
    } catch (error) {
        console.error('Error deleting degree:', error);
        return NextResponse.json(
            { error: 'Failed to delete degree' },
            { status: 500 }
        );
    }
} 