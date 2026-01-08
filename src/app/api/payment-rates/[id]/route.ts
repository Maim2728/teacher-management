import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../generated/prisma';

const prisma = new PrismaClient();

// PUT /api/payment-rates/[id] - Cập nhật định mức tiền
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        const body = await request.json();
        const { baseRate, academicYear, fromDate, toDate, description, isActive } = body;

        // Validate required fields
        if (baseRate !== undefined && (!academicYear || !fromDate || !toDate)) {
            return NextResponse.json(
                { error: 'Base rate, academic year, from date, and to date are required' },
                { status: 400 }
            );
        }

        // Validate date range if dates are provided
        if (fromDate && toDate) {
            const startDate = new Date(fromDate);
            const endDate = new Date(toDate);
            if (startDate >= endDate) {
                return NextResponse.json(
                    { error: 'From date must be before to date' },
                    { status: 400 }
                );
            }
        }

        // Check if payment rate for this academic year already exists (excluding current record)
        if (academicYear) {
            const existingRate = await prisma.paymentRate.findFirst({
                where: {
                    academicYear,
                    id: { not: id }
                }
            });

            if (existingRate) {
                return NextResponse.json(
                    { error: `Payment rate for academic year ${academicYear} already exists. Each academic year can only have one payment rate.` },
                    { status: 400 }
                );
            }
        }

        // If activating this rate, deactivate others
        if (isActive === true) {
            await prisma.paymentRate.updateMany({
                where: {
                    isActive: true,
                    id: { not: id }
                },
                data: { isActive: false }
            });
        }

        const updateData: any = {};
        if (baseRate !== undefined) updateData.baseRate = parseFloat(baseRate);
        if (academicYear !== undefined) updateData.academicYear = academicYear;
        if (fromDate !== undefined) updateData.fromDate = new Date(fromDate);
        if (toDate !== undefined) updateData.toDate = new Date(toDate);
        if (description !== undefined) updateData.description = description || null;
        if (isActive !== undefined) updateData.isActive = isActive;

        const updatedPaymentRate = await prisma.paymentRate.update({
            where: { id },
            data: updateData
        });

        return NextResponse.json({
            ...updatedPaymentRate,
            fromDate: updatedPaymentRate.fromDate.toISOString(),
            toDate: updatedPaymentRate.toDate.toISOString(),
            createdAt: updatedPaymentRate.createdAt.toISOString(),
            updatedAt: updatedPaymentRate.updatedAt.toISOString()
        });
    } catch (error) {
        console.error('Error updating payment rate:', error);
        if (error.code === 'P2025') {
            return NextResponse.json(
                { error: 'Payment rate not found' },
                { status: 404 }
            );
        }
        return NextResponse.json(
            { error: 'Failed to update payment rate' },
            { status: 500 }
        );
    }
}

// DELETE /api/payment-rates/[id] - Xóa định mức tiền
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;

        // Check if this is the active rate
        const paymentRate = await prisma.paymentRate.findUnique({
            where: { id }
        });

        if (!paymentRate) {
            return NextResponse.json(
                { error: 'Payment rate not found' },
                { status: 404 }
            );
        }

        if (paymentRate.isActive) {
            return NextResponse.json(
                { error: 'Cannot delete active payment rate' },
                { status: 400 }
            );
        }

        await prisma.paymentRate.delete({
            where: { id }
        });

        return NextResponse.json({ message: 'Payment rate deleted successfully' });
    } catch (error) {
        console.error('Error deleting payment rate:', error);
        if (error.code === 'P2025') {
            return NextResponse.json(
                { error: 'Payment rate not found' },
                { status: 404 }
            );
        }
        return NextResponse.json(
            { error: 'Failed to delete payment rate' },
            { status: 500 }
        );
    }
} 