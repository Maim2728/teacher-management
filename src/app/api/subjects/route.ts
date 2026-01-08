import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const subjects = await prisma.subject.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { classes: true }
                }
            }
        });

        return NextResponse.json(subjects);
    } catch (error) {
        console.error('Error fetching subjects:', error);
        return NextResponse.json(
            { error: 'Failed to fetch subjects' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        console.log('Received subject data:', body);

        const { code, name, credits, coefficient, periods } = body;

        // Validate required fields
        if (!code || !name || credits === undefined || coefficient === undefined || periods === undefined) {
            return NextResponse.json(
                { error: 'Missing required fields: code, name, credits, coefficient, periods' },
                { status: 400 }
            );
        }

        // Validate and convert numeric fields
        const parsedCredits = parseInt(credits);
        const parsedCoefficient = parseFloat(coefficient);
        const parsedPeriods = parseInt(periods);

        if (isNaN(parsedCredits) || parsedCredits <= 0) {
            return NextResponse.json(
                { error: 'Credits must be a positive integer' },
                { status: 400 }
            );
        }

        if (isNaN(parsedCoefficient) || parsedCoefficient <= 0) {
            return NextResponse.json(
                { error: 'Coefficient must be a positive number' },
                { status: 400 }
            );
        }

        if (isNaN(parsedPeriods) || parsedPeriods <= 0) {
            return NextResponse.json(
                { error: 'Periods must be a positive integer' },
                { status: 400 }
            );
        }

        // Validate code format (optional - you can customize this)
        if (!/^[A-Z0-9]+$/.test(code)) {
            return NextResponse.json(
                { error: 'Subject code must contain only uppercase letters and numbers' },
                { status: 400 }
            );
        }

        console.log('Creating subject with validated data:', {
            code,
            name,
            credits: parsedCredits,
            coefficient: parsedCoefficient,
            periods: parsedPeriods
        });

        const subject = await prisma.subject.create({
            data: {
                code: code.trim().toUpperCase(),
                name: name.trim(),
                credits: parsedCredits,
                coefficient: parsedCoefficient,
                periods: parsedPeriods,
            },
        });

        console.log('Subject created successfully:', subject.id);
        return NextResponse.json(subject, { status: 201 });

    } catch (error: any) {
        console.error('Error creating subject:', error);
        console.error('Error details:', {
            message: error.message,
            code: error.code,
            meta: error.meta
        });

        // Handle specific Prisma errors
        let errorMessage = 'Failed to create subject';
        let statusCode = 500;

        if (error.code === 'P2002') {
            // Unique constraint violation
            const target = error.meta?.target;
            if (target && target.includes('code')) {
                errorMessage = 'Subject code already exists. Please use a different code.';
                statusCode = 409; // Conflict
            } else {
                errorMessage = 'A subject with this information already exists';
                statusCode = 409;
            }
        } else if (error.code === 'P2000') {
            // Value too long for column
            errorMessage = 'One or more fields exceed the maximum length';
            statusCode = 400;
        } else if (error.code === 'P2001') {
            // Record not found (shouldn't happen for create)
            errorMessage = 'Database constraint error';
            statusCode = 400;
        } else if (error.message) {
            errorMessage = `Database error: ${error.message}`;
        }

        return NextResponse.json(
            {
                error: errorMessage,
                details: process.env.NODE_ENV === 'development' ? {
                    originalError: error.message,
                    code: error.code,
                    meta: error.meta
                } : undefined
            },
            { status: statusCode }
        );
    }
} 