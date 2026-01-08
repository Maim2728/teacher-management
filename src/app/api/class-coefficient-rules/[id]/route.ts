import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const { id } = params;

        // Handle toggle active status
        if ('isActive' in body) {
            const updatedRule = await prisma.classCoefficientRule.update({
                where: { id },
                data: { isActive: body.isActive },
            });
            return NextResponse.json(updatedRule);
        }

        // Handle full update
        const { academicYear, minStudents, maxStudents, coefficient, description } = body;

        // Validate input
        if (academicYear && typeof academicYear !== 'string') {
            return NextResponse.json(
                { error: 'academicYear must be a string' },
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

        const updateData: any = {
            minStudents,
            maxStudents,
            coefficient,
            description,
        };

        if (academicYear) {
            updateData.academicYear = academicYear;
        }

        const updatedRule = await prisma.classCoefficientRule.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json(updatedRule);
    } catch (error: any) {
        console.error('Error updating class coefficient rule:', error);

        if (error.code === 'P2025') {
            return NextResponse.json(
                { error: 'Class coefficient rule not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to update class coefficient rule' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        // Tìm rule
        const rule = await prisma.classCoefficientRule.findUnique({ where: { id } });
        if (!rule) {
            return NextResponse.json(
                { error: 'Class coefficient rule not found' },
                { status: 404 }
            );
        }
        // Lấy năm học của rule
        const ruleAcademicYear = rule.academicYear;
        // Tìm kỳ học đang mở
        const now = new Date();
        const openSemester = await prisma.semester.findFirst({
            where: {
                isCompleted: false,
                startDate: { lte: now },
                endDate: { gte: now }
            }
        });
        if (openSemester && openSemester.academicYear === ruleAcademicYear) {
            return NextResponse.json(
                { error: 'Không thể xóa hệ số lớp học của năm học đang có kỳ học mở.' },
                { status: 400 }
            );
        }
        // Xóa rule
        await prisma.classCoefficientRule.delete({ where: { id } });
        return NextResponse.json({ message: 'Class coefficient rule deleted successfully', deletedRule: rule });
    } catch (error: any) {
        console.error('Error deleting class coefficient rule:', error);
        if (error.code === 'P2025') {
            return NextResponse.json(
                { error: 'Class coefficient rule not found' },
                { status: 404 }
            );
        }
        return NextResponse.json(
            { error: 'Failed to delete class coefficient rule' },
            { status: 500 }
        );
    }
} 