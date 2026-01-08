import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const subject = await prisma.subject.findUnique({
            where: { id: id },
            include: {
                classes: {
                    include: {
                        semester: true
                    }
                },
                _count: {
                    select: { classes: true }
                }
            }
        });

        if (!subject) {
            return NextResponse.json(
                { error: 'Subject not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(subject);
    } catch (error) {
        console.error('Error fetching subject:', error);
        return NextResponse.json(
            { error: 'Failed to fetch subject' },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { code, name, credits, coefficient, periods } = body;

        const subject = await prisma.subject.update({
            where: { id: id },
            data: {
                code,
                name,
                credits: parseInt(credits),
                coefficient: parseFloat(coefficient),
                periods: parseInt(periods),
            },
        });

        return NextResponse.json(subject);
    } catch (error) {
        console.error('Error updating subject:', error);
        return NextResponse.json(
            { error: 'Failed to update subject' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.subject.delete({
            where: { id: id },
        });

        return NextResponse.json({ message: 'Subject deleted successfully' });
    } catch (error) {
        console.error('Error deleting subject:', error);
        return NextResponse.json(
            { error: 'Failed to delete subject' },
            { status: 500 }
        );
    }
} 