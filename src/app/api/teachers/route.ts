import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateDateOfBirth, validateEmail, validatePhone } from '@/lib/validation';

export async function GET() {
    try {
        const teachers = await prisma.teacher.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                department: true,
                degree: true,
                assignments: {
                    include: {
                        class: {
                            include: {
                                subject: true,
                                semester: true
                            }
                        }
                    }
                }
            }
        });

        return NextResponse.json(teachers);
    } catch (error) {
        console.error('Error fetching teachers:', error);
        return NextResponse.json(
            { error: 'Failed to fetch teachers' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { employeeCode, fullName, dateOfBirth, phone, email, departmentId, degreeId } = body;

        // Validate required fields
        if (!fullName?.trim()) {
            return NextResponse.json(
                { error: 'Họ tên không được để trống' },
                { status: 400 }
            );
        }

        // Validate date of birth
        const dateValidation = validateDateOfBirth(dateOfBirth);
        if (!dateValidation.isValid) {
            return NextResponse.json(
                { error: dateValidation.message },
                { status: 400 }
            );
        }

        // Validate email
        const emailValidation = validateEmail(email);
        if (!emailValidation.isValid) {
            return NextResponse.json(
                { error: emailValidation.message },
                { status: 400 }
            );
        }

        // Validate phone
        const phoneValidation = validatePhone(phone);
        if (!phoneValidation.isValid) {
            return NextResponse.json(
                { error: phoneValidation.message },
                { status: 400 }
            );
        }

        // Validate foreign key references
        if (!departmentId || !degreeId) {
            return NextResponse.json(
                { error: 'Vui lòng chọn khoa và bằng cấp' },
                { status: 400 }
            );
        }

        // Generate employee code if not provided
        let finalEmployeeCode = employeeCode;
        if (!finalEmployeeCode) {
            // Get highest existing employee code to avoid race conditions
            const lastTeacher = await prisma.teacher.findFirst({
                where: {
                    employeeCode: {
                        startsWith: 'GV'
                    }
                },
                orderBy: {
                    employeeCode: 'desc'
                }
            });

            let nextNumber = 1;
            if (lastTeacher) {
                const lastNumber = parseInt(lastTeacher.employeeCode.replace('GV', ''));
                nextNumber = isNaN(lastNumber) ? 1 : lastNumber + 1;
            }

            finalEmployeeCode = `GV${nextNumber.toString().padStart(4, '0')}`;
        }

        const teacher = await prisma.teacher.create({
            data: {
                employeeCode: finalEmployeeCode,
                fullName,
                dateOfBirth: new Date(dateOfBirth),
                phone,
                email,
                departmentId,
                degreeId,
            },
            include: {
                department: true,
                degree: true,
            }
        });

        return NextResponse.json(teacher, { status: 201 });
    } catch (error: any) {
        console.error('Error creating teacher:', error);

        // Handle Prisma unique constraint errors
        if (error.code === 'P2002') {
            const field = error.meta?.target?.[0];
            if (field === 'employeeCode') {
                return NextResponse.json(
                    { error: 'Mã giáo viên đã tồn tại' },
                    { status: 400 }
                );
            }
            if (field === 'email') {
                return NextResponse.json(
                    { error: 'Email đã được sử dụng' },
                    { status: 400 }
                );
            }
        }

        // Handle foreign key constraint errors
        if (error.code === 'P2003') {
            return NextResponse.json(
                { error: 'Khoa hoặc bằng cấp không tồn tại' },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to create teacher' },
            { status: 500 }
        );
    }
} 