import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const degrees = await prisma.degree.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { teachers: true }
                }
            }
        });

        return NextResponse.json(degrees);
    } catch (error) {
        console.error('Error fetching degrees:', error);
        return NextResponse.json(
            { error: 'Failed to fetch degrees' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { fullName, abbreviation } = body;

        // Validation
        if (!fullName || !abbreviation) {
            return NextResponse.json(
                { error: 'Full name and abbreviation are required' },
                { status: 400 }
            );
        }

        if (abbreviation.trim() === '') {
            return NextResponse.json(
                { error: 'Abbreviation cannot be empty' },
                { status: 400 }
            );
        }

        const degree = await prisma.degree.create({
            data: {
                fullName: fullName.trim(),
                abbreviation: abbreviation.trim(),
            },
        });

        return NextResponse.json(degree, { status: 201 });
    } catch (error) {
        const err: any = error;
        console.error('Error creating degree:', err);
        if (err.code === 'P2002') {
            return NextResponse.json(
                { error: 'Tên viết tắt bằng cấp đã tồn tại. Vui lòng chọn tên khác.' },
                { status: 409 }
            );
        }
        return NextResponse.json(
            { error: 'Failed to create degree' },
            { status: 500 }
        );
    }
} 