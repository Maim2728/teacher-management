import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const semesters = await prisma.semester.findMany({
            orderBy: { startDate: 'desc' },
            include: {
                _count: {
                    select: { classes: true }
                }
            }
        });

        return NextResponse.json(semesters);
    } catch (error) {
        console.error('Error fetching semesters:', error);
        return NextResponse.json(
            { error: 'Failed to fetch semesters' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, academicYear, startDate, endDate } = body;

        const semester = await prisma.semester.create({
            data: {
                name,
                academicYear,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
            },
        });

        return NextResponse.json(semester, { status: 201 });
    } catch (error) {
        console.error('Error creating semester:', error);
        return NextResponse.json(
            { error: 'Failed to create semester' },
            { status: 500 }
        );
    }
} 