import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teacher-coefficients/history - Lấy lịch sử sao chép hệ số
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '20');
        const page = parseInt(searchParams.get('page') || '1');
        const skip = (page - 1) * limit;

        const [histories, total] = await Promise.all([
            prisma.coefficientHistory.findMany({
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.coefficientHistory.count(),
        ]);

        return NextResponse.json({
            histories,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });

    } catch (error) {
        console.error('Error fetching coefficient history:', error);
        return NextResponse.json(
            { error: 'Failed to fetch coefficient history' },
            { status: 500 }
        );
    }
} 