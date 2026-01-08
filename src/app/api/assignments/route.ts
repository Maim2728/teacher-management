import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const assignments = await prisma.assignment.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                class: {
                    include: {
                        subject: true,
                        semester: true
                    }
                },
                teacher: {
                    include: {
                        department: true,
                        degree: true
                    }
                }
            }
        });

        return NextResponse.json(assignments);
    } catch (error) {
        console.error('Error fetching assignments:', error);
        return NextResponse.json(
            { error: 'Failed to fetch assignments' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { classId, teacherId, role, assignedDate } = body;

        // Check if class already has a teacher assigned
        const existingAssignment = await prisma.assignment.findUnique({
            where: { classId }
        });

        if (existingAssignment) {
            return NextResponse.json(
                { error: 'Lớp học này đã được phân công cho giáo viên khác' },
                { status: 400 }
            );
        }

        const assignment = await prisma.assignment.create({
            data: {
                classId,
                teacherId,
                role,
                assignedDate: new Date(assignedDate),
            },
            include: {
                class: {
                    include: {
                        subject: true,
                        semester: true
                    }
                },
                teacher: {
                    include: {
                        department: true,
                        degree: true
                    }
                }
            }
        });

        return NextResponse.json(assignment, { status: 201 });
    } catch (error) {
        console.error('Error creating assignment:', error);
        return NextResponse.json(
            { error: 'Failed to create assignment' },
            { status: 500 }
        );
    }
} 