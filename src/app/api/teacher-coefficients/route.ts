import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teacher-coefficients - Lấy danh sách hệ số giáo viên
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const academicYear = searchParams.get('academicYear');

        const whereClause = academicYear ? { academicYear } : {};

        const coefficients = await prisma.teacherCoefficient.findMany({
            where: whereClause,
            include: {
                degree: true,
            },
            orderBy: [
                { academicYear: 'desc' },
                { coefficient: 'desc' },
            ],
        });

        return NextResponse.json(coefficients);
    } catch (error) {
        console.error('Error fetching teacher coefficients:', error);
        return NextResponse.json(
            { error: 'Failed to fetch teacher coefficients' },
            { status: 500 }
        );
    }
}

// POST /api/teacher-coefficients - Tạo hệ số giáo viên mới
export async function POST(request: NextRequest) {
    try {
        const { degreeId, academicYear, coefficient, description } = await request.json();

        // Validate input
        if (!degreeId || !academicYear || typeof coefficient !== 'number') {
            return NextResponse.json(
                { error: 'degreeId, academicYear and coefficient are required' },
                { status: 400 }
            );
        }

        if (coefficient <= 0) {
            return NextResponse.json(
                { error: 'coefficient must be positive' },
                { status: 400 }
            );
        }

        // Check if coefficient for this degree and academic year already exists
        const existing = await prisma.teacherCoefficient.findUnique({
            where: {
                degreeId_academicYear: {
                    degreeId,
                    academicYear
                }
            },
        });

        if (existing) {
            return NextResponse.json(
                { error: 'Coefficient for this degree and academic year already exists' },
                { status: 400 }
            );
        }

        const teacherCoeff = await prisma.teacherCoefficient.create({
            data: {
                degreeId,
                academicYear,
                coefficient,
                description,
            },
            include: {
                degree: true,
            },
        });

        return NextResponse.json(teacherCoeff, { status: 201 });
    } catch (error) {
        console.error('Error creating teacher coefficient:', error);
        return NextResponse.json(
            { error: 'Failed to create teacher coefficient' },
            { status: 500 }
        );
    }
} 