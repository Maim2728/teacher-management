import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        // Get basic counts
        const totalTeachers = await prisma.teacher.count();
        const totalDepartments = await prisma.department.count();
        const totalDegrees = await prisma.degree.count();
        const totalSubjects = await prisma.subject.count();
        const totalSemesters = await prisma.semester.count();
        const totalClasses = await prisma.class.count();
        const totalAssignments = await prisma.assignment.count();

        // Get teachers by department
        const teachersByDepartment = await prisma.department.findMany({
            select: {
                fullName: true,
                _count: {
                    select: { teachers: true }
                }
            }
        });

        // Get teachers by degree
        const teachersByDegree = await prisma.degree.findMany({
            select: {
                abbreviation: true,
                _count: {
                    select: { teachers: true }
                }
            }
        });

        // Get classes by semester
        const classesBySemester = await prisma.semester.findMany({
            select: {
                name: true,
                academicYear: true,
                _count: {
                    select: { classes: true }
                }
            }
        });

        // Get assignments by role
        const assignmentsByRole = await prisma.assignment.groupBy({
            by: ['role'],
            _count: {
                role: true
            }
        });

        // Get teacher workload (number of assignments per teacher)
        const teacherWorkload = await prisma.teacher.findMany({
            select: {
                fullName: true,
                employeeCode: true,
                _count: {
                    select: { assignments: true }
                }
            },
            orderBy: {
                assignments: {
                    _count: 'desc'
                }
            },
            take: 10
        });

        return NextResponse.json({
            overview: {
                totalTeachers,
                totalDepartments,
                totalDegrees,
                totalSubjects,
                totalSemesters,
                totalClasses,
                totalAssignments
            },
            teachersByDepartment: teachersByDepartment.map(dept => ({
                name: dept.fullName,
                count: dept._count.teachers
            })),
            teachersByDegree: teachersByDegree.map(degree => ({
                name: degree.abbreviation,
                count: degree._count.teachers
            })),
            classesBySemester: classesBySemester.map(semester => ({
                name: `${semester.name} ${semester.academicYear}`,
                count: semester._count.classes
            })),
            assignmentsByRole: assignmentsByRole.map(assignment => ({
                role: assignment.role,
                count: assignment._count.role
            })),
            teacherWorkload: teacherWorkload.map(teacher => ({
                name: teacher.fullName,
                employeeCode: teacher.employeeCode,
                assignments: teacher._count.assignments
            }))
        });
    } catch (error) {
        console.error('Error fetching statistics:', error);
        return NextResponse.json(
            { error: 'Failed to fetch statistics' },
            { status: 500 }
        );
    }
} 