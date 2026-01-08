import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/teacher-coefficients/copy - Sao chép hệ số từ năm học này sang năm học khác
export async function POST(request: NextRequest) {
    try {
        const { sourceYear, targetYear, notes } = await request.json();

        // Validate input
        if (!sourceYear || !targetYear) {
            return NextResponse.json(
                { error: 'sourceYear and targetYear are required' },
                { status: 400 }
            );
        }

        if (sourceYear === targetYear) {
            return NextResponse.json(
                { error: 'Source year and target year must be different' },
                { status: 400 }
            );
        }

        // Lấy hệ số từ năm nguồn
        const sourceCoefficients = await prisma.teacherCoefficient.findMany({
            where: { academicYear: sourceYear },
            include: { degree: true },
        });

        if (sourceCoefficients.length === 0) {
            return NextResponse.json(
                { error: 'No coefficients found for source year' },
                { status: 404 }
            );
        }

        // Kiểm tra xem năm đích đã có hệ số chưa
        const existingTargetCoeffs = await prisma.teacherCoefficient.findMany({
            where: { academicYear: targetYear },
        });

        // Xóa hệ số cũ của năm đích (nếu có)
        if (existingTargetCoeffs.length > 0) {
            await prisma.teacherCoefficient.deleteMany({
                where: { academicYear: targetYear },
            });
        }

        // Sao chép hệ số sang năm đích
        const copiedCoefficients = await Promise.all(
            sourceCoefficients.map(coeff =>
                prisma.teacherCoefficient.create({
                    data: {
                        degreeId: coeff.degreeId,
                        academicYear: targetYear,
                        coefficient: coeff.coefficient,
                        description: coeff.description,
                    },
                    include: {
                        degree: true,
                    },
                })
            )
        );

        // Lưu lịch sử
        const historyData = sourceCoefficients.map(coeff => ({
            degree: coeff.degree.fullName,
            coefficient: coeff.coefficient,
            description: coeff.description,
        }));

        await prisma.coefficientHistory.create({
            data: {
                sourceYear,
                targetYear,
                copiedCount: copiedCoefficients.length,
                copiedData: historyData,
                notes: notes || `Sao chép ${copiedCoefficients.length} hệ số từ năm ${sourceYear} sang ${targetYear}`,
            },
        });

        return NextResponse.json({
            success: true,
            copiedCount: copiedCoefficients.length,
            coefficients: copiedCoefficients,
            message: `Đã sao chép ${copiedCoefficients.length} hệ số từ năm ${sourceYear} sang ${targetYear}`,
        });

    } catch (error) {
        console.error('Error copying teacher coefficients:', error);
        return NextResponse.json(
            { error: 'Failed to copy teacher coefficients' },
            { status: 500 }
        );
    }
}

// GET /api/teacher-coefficients/copy?sourceYear=2023-2024 - Xem trước hệ số sẽ được sao chép
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const sourceYear = searchParams.get('sourceYear');

        if (!sourceYear) {
            return NextResponse.json(
                { error: 'sourceYear parameter is required' },
                { status: 400 }
            );
        }

        const sourceCoefficients = await prisma.teacherCoefficient.findMany({
            where: { academicYear: sourceYear },
            include: { degree: true },
            orderBy: { coefficient: 'desc' },
        });

        return NextResponse.json({
            sourceYear,
            coefficients: sourceCoefficients,
            count: sourceCoefficients.length,
        });

    } catch (error) {
        console.error('Error fetching source coefficients:', error);
        return NextResponse.json(
            { error: 'Failed to fetch source coefficients' },
            { status: 500 }
        );
    }
} 