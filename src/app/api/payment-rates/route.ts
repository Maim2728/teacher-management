import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/payment-rates - Lấy danh sách định mức tiền
export async function GET() {
    try {
        const paymentRates = await prisma.paymentRate.findMany({
            orderBy: { fromDate: 'desc' }
        });

        // Convert dates to ISO strings
        const formattedRates = paymentRates.map(rate => ({
            ...rate,
            fromDate: rate.fromDate.toISOString(),
            toDate: rate.toDate.toISOString(),
            createdAt: rate.createdAt.toISOString(),
            updatedAt: rate.updatedAt.toISOString()
        }));

        return NextResponse.json(formattedRates);
    } catch (error) {
        console.error('Error fetching payment rates:', error);
        return NextResponse.json(
            { error: 'Failed to fetch payment rates' },
            { status: 500 }
        );
    }
}

// POST /api/payment-rates - Tạo định mức tiền mới
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { baseRate, academicYear, fromDate, toDate, description } = body;

        // Validate required fields
        if (!baseRate || !academicYear || !fromDate || !toDate) {
            return NextResponse.json(
                { error: 'Base rate, academic year, from date, and to date are required' },
                { status: 400 }
            );
        }

        // Validate date range
        const startDate = new Date(fromDate);
        const endDate = new Date(toDate);
        if (startDate >= endDate) {
            return NextResponse.json(
                { error: 'From date must be before to date' },
                { status: 400 }
            );
        }

        // Check if payment rate for this academic year already exists
        const existingRate = await prisma.paymentRate.findFirst({
            where: { academicYear }
        });

        if (existingRate) {
            return NextResponse.json(
                { error: `Payment rate for academic year ${academicYear} already exists. Please edit or delete the existing rate first.` },
                { status: 400 }
            );
        }

        const newPaymentRate = await prisma.paymentRate.create({
            data: {
                baseRate: parseFloat(baseRate),
                academicYear,
                fromDate: startDate,
                toDate: endDate,
                description: description || null,
                isActive: true // Keep for backwards compatibility
            }
        });

        return NextResponse.json({
            ...newPaymentRate,
            fromDate: newPaymentRate.fromDate.toISOString(),
            toDate: newPaymentRate.toDate.toISOString(),
            createdAt: newPaymentRate.createdAt.toISOString(),
            updatedAt: newPaymentRate.updatedAt.toISOString()
        });
    } catch (error) {
        console.error('Error creating payment rate:', error);
        return NextResponse.json(
            { error: 'Failed to create payment rate' },
            { status: 500 }
        );
    }
} 