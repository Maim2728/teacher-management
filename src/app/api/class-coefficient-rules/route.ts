import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const academicYear = searchParams.get('academicYear') || '2024-2025';

        const rules = await prisma.classCoefficientRule.findMany({
            where: {
                isActive: true,
                academicYear
            },
            orderBy: { minStudents: 'asc' },
        });

        return NextResponse.json(rules);
    } catch (error) {
        console.error('Error fetching class coefficient rules:', error);
        return NextResponse.json(
            { error: 'Failed to fetch class coefficient rules' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const { academicYear, minStudents, maxStudents, coefficient, description } = await request.json();

        // Validate input
        if (!academicYear || typeof academicYear !== 'string') {
            return NextResponse.json(
                { error: 'academicYear is required and must be a string' },
                { status: 400 }
            );
        }

        if (typeof minStudents !== 'number' || minStudents < 0) {
            return NextResponse.json(
                { error: 'minStudents must be a non-negative number' },
                { status: 400 }
            );
        }

        if (typeof coefficient !== 'number') {
            return NextResponse.json(
                { error: 'coefficient must be a number' },
                { status: 400 }
            );
        }

        if (maxStudents !== undefined && maxStudents !== null) {
            if (typeof maxStudents !== 'number' || maxStudents < minStudents) {
                return NextResponse.json(
                    { error: 'maxStudents must be greater than or equal to minStudents' },
                    { status: 400 }
                );
            }
        }

        // Check for overlapping ranges in the same academic year
        const existingRules = await prisma.classCoefficientRule.findMany({
            where: {
                isActive: true,
                academicYear
            },
        });

        for (const rule of existingRules) {
            const ruleMax = rule.maxStudents || Number.MAX_SAFE_INTEGER;
            const newMax = maxStudents || Number.MAX_SAFE_INTEGER;

            // Check if ranges overlap
            if (
                (minStudents >= rule.minStudents && minStudents <= ruleMax) ||
                (newMax >= rule.minStudents && newMax <= ruleMax) ||
                (minStudents <= rule.minStudents && newMax >= ruleMax)
            ) {
                return NextResponse.json(
                    { error: `Range conflicts with existing rule in ${academicYear}: ${rule.minStudents}-${rule.maxStudents || '∞'} students` },
                    { status: 400 }
                );
            }
        }

        const rule = await prisma.classCoefficientRule.create({
            data: {
                academicYear,
                minStudents,
                maxStudents,
                coefficient,
                description,
            },
        });

        return NextResponse.json(rule, { status: 201 });
    } catch (error) {
        console.error('Error creating class coefficient rule:', error);
        return NextResponse.json(
            { error: 'Failed to create class coefficient rule' },
            { status: 500 }
        );
    }
} 