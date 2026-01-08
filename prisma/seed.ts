import { PrismaClient } from '../src/generated/prisma';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create Degrees
    const degrees = await Promise.all([
        prisma.degree.upsert({
            where: { abbreviation: 'TS' },
            update: {},
            create: {
                fullName: 'Tiến sĩ',
                abbreviation: 'TS',
            },
        }),
        prisma.degree.upsert({
            where: { abbreviation: 'ThS' },
            update: {},
            create: {
                fullName: 'Thạc sĩ',
                abbreviation: 'ThS',
            },
        }),
        prisma.degree.upsert({
            where: { abbreviation: 'KS' },
            update: {},
            create: {
                fullName: 'Kỹ sư',
                abbreviation: 'KS',
            },
        }),
        prisma.degree.upsert({
            where: { abbreviation: 'CN' },
            update: {},
            create: {
                fullName: 'Cử nhân',
                abbreviation: 'CN',
            },
        }),
    ]);

    console.log('✅ Created degrees');

    // Create Departments
    const departments = await Promise.all([
        prisma.department.upsert({
            where: { abbreviation: 'CNTT' },
            update: {},
            create: {
                fullName: 'Khoa Công nghệ thông tin',
                abbreviation: 'CNTT',
                description: 'Khoa đào tạo về công nghệ thông tin và khoa học máy tính',
            },
        }),
        prisma.department.upsert({
            where: { abbreviation: 'DTVT' },
            update: {},
            create: {
                fullName: 'Khoa Điện tử - Viễn thông',
                abbreviation: 'DTVT',
                description: 'Khoa đào tạo về điện tử và viễn thông',
            },
        }),
        prisma.department.upsert({
            where: { abbreviation: 'CK' },
            update: {},
            create: {
                fullName: 'Khoa Cơ khí',
                abbreviation: 'CK',
                description: 'Khoa đào tạo về cơ khí và chế tạo máy',
            },
        }),
        prisma.department.upsert({
            where: { abbreviation: 'XD' },
            update: {},
            create: {
                fullName: 'Khoa Xây dựng',
                abbreviation: 'XD',
                description: 'Khoa đào tạo về xây dựng và kiến trúc',
            },
        }),
    ]);

    console.log('✅ Created departments');

    // Create Teachers
    const teachers = await Promise.all([
        prisma.teacher.upsert({
            where: { employeeCode: 'GV0001' },
            update: {},
            create: {
                employeeCode: 'GV0001',
                fullName: 'Nguyễn Văn An',
                dateOfBirth: new Date('1980-01-15'),
                phone: '0123456789',
                email: 'nguyenvanan@example.com',
                departmentId: departments[0].id,
                degreeId: degrees[0].id,
            },
        }),
        prisma.teacher.upsert({
            where: { employeeCode: 'GV0002' },
            update: {},
            create: {
                employeeCode: 'GV0002',
                fullName: 'Trần Thị Bình',
                dateOfBirth: new Date('1985-03-20'),
                phone: '0987654321',
                email: 'tranthibinh@example.com',
                departmentId: departments[0].id,
                degreeId: degrees[1].id,
            },
        }),
        prisma.teacher.upsert({
            where: { employeeCode: 'GV0003' },
            update: {},
            create: {
                employeeCode: 'GV0003',
                fullName: 'Lê Minh Cường',
                dateOfBirth: new Date('1982-07-10'),
                phone: '0369852147',
                email: 'leminhcuong@example.com',
                departmentId: departments[1].id,
                degreeId: degrees[0].id,
            },
        }),
        prisma.teacher.upsert({
            where: { employeeCode: 'GV0004' },
            update: {},
            create: {
                employeeCode: 'GV0004',
                fullName: 'Phạm Thu Dung',
                dateOfBirth: new Date('1987-11-25'),
                phone: '0741258963',
                email: 'phamthudung@example.com',
                departmentId: departments[1].id,
                degreeId: degrees[1].id,
            },
        }),
        prisma.teacher.upsert({
            where: { employeeCode: 'GV0005' },
            update: {},
            create: {
                employeeCode: 'GV0005',
                fullName: 'Hoàng Văn Em',
                dateOfBirth: new Date('1979-05-08'),
                phone: '0852963741',
                email: 'hoangvanem@example.com',
                departmentId: departments[2].id,
                degreeId: degrees[0].id,
            },
        }),
        prisma.teacher.upsert({
            where: { employeeCode: 'GV0006' },
            update: {},
            create: {
                employeeCode: 'GV0006',
                fullName: 'Vũ Thị Phương',
                dateOfBirth: new Date('1984-09-14'),
                phone: '0963741852',
                email: 'vuthiphuong@example.com',
                departmentId: departments[2].id,
                degreeId: degrees[1].id,
            },
        }),
        prisma.teacher.upsert({
            where: { employeeCode: 'GV0007' },
            update: {},
            create: {
                employeeCode: 'GV0007',
                fullName: 'Đỗ Minh Giang',
                dateOfBirth: new Date('1981-12-03'),
                phone: '0147258369',
                email: 'dominggiang@example.com',
                departmentId: departments[3].id,
                degreeId: degrees[0].id,
            },
        }),
        prisma.teacher.upsert({
            where: { employeeCode: 'GV0008' },
            update: {},
            create: {
                employeeCode: 'GV0008',
                fullName: 'Bùi Thị Hoa',
                dateOfBirth: new Date('1986-04-18'),
                phone: '0258369147',
                email: 'buithihoa@example.com',
                departmentId: departments[3].id,
                degreeId: degrees[1].id,
            },
        }),
    ]);

    console.log('✅ Created teachers');

    // Create Subjects
    const subjects = await Promise.all([
        prisma.subject.upsert({
            where: { code: 'CNTT101' },
            update: {},
            create: {
                code: 'CNTT101',
                name: 'Lập trình căn bản',
                credits: 3,
                coefficient: 1.0,
                periods: 45,
            },
        }),
        prisma.subject.upsert({
            where: { code: 'CNTT201' },
            update: {},
            create: {
                code: 'CNTT201',
                name: 'Cấu trúc dữ liệu và giải thuật',
                credits: 4,
                coefficient: 1.2,
                periods: 60,
            },
        }),
        prisma.subject.upsert({
            where: { code: 'DTVT101' },
            update: {},
            create: {
                code: 'DTVT101',
                name: 'Mạch điện tử',
                credits: 3,
                coefficient: 1.0,
                periods: 45,
            },
        }),
        prisma.subject.upsert({
            where: { code: 'CK101' },
            update: {},
            create: {
                code: 'CK101',
                name: 'Cơ học kỹ thuật',
                credits: 3,
                coefficient: 1.1,
                periods: 45,
            },
        }),
    ]);

    console.log('✅ Created subjects');

    // Create Semesters
    const semesters = await Promise.all([
        // Past completed semesters
        prisma.semester.upsert({
            where: { id: 'semester-2023-1' },
            update: {},
            create: {
                id: 'semester-2023-1',
                name: 'Học kỳ 1',
                academicYear: '2023-2024',
                startDate: new Date('2023-09-01'),
                endDate: new Date('2023-12-31'),
                isCompleted: true,
            },
        }),
        prisma.semester.upsert({
            where: { id: 'semester-2023-2' },
            update: {},
            create: {
                id: 'semester-2023-2',
                name: 'Học kỳ 2',
                academicYear: '2023-2024',
                startDate: new Date('2024-01-15'),
                endDate: new Date('2024-05-31'),
                isCompleted: true,
            },
        }),
        // Current academic year semesters
        prisma.semester.upsert({
            where: { id: 'semester-1' },
            update: {},
            create: {
                id: 'semester-1',
                name: 'Học kỳ 1',
                academicYear: '2024-2025',
                startDate: new Date('2024-09-01'),
                endDate: new Date('2024-12-31'),
                isCompleted: true, // This semester has ended
            },
        }),
        prisma.semester.upsert({
            where: { id: 'semester-2' },
            update: {},
            create: {
                id: 'semester-2',
                name: 'Học kỳ 2',
                academicYear: '2024-2025',
                startDate: new Date('2025-01-15'),
                endDate: new Date('2025-05-31'),
                isCompleted: true, // This semester has also ended
            },
        }),
        // Current semester
        prisma.semester.upsert({
            where: { id: 'semester-2025-1' },
            update: {},
            create: {
                id: 'semester-2025-1',
                name: 'Học kỳ 1',
                academicYear: '2025-2026',
                startDate: new Date('2025-09-01'),
                endDate: new Date('2025-12-31'),
                isCompleted: false, // Current semester
            },
        }),
    ]);

    console.log('✅ Created semesters');

    // Create Classes
    const classes = await Promise.all([
        // Classes from past semester 2023-2024 HK1 (completed)
        prisma.class.upsert({
            where: { classCode: 'CNTT101.01.2023' },
            update: {},
            create: {
                classCode: 'CNTT101.01.2023',
                className: 'Lập trình căn bản - Lớp 01 (2023-2024 HK1)',
                studentCount: 48,
                finalStudentCount: 46,
                semesterId: semesters[0].id, // semester-2023-1
                subjectId: subjects[0].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'CNTT201.01.2023' },
            update: {},
            create: {
                classCode: 'CNTT201.01.2023',
                className: 'Cấu trúc dữ liệu và giải thuật - Lớp 01 (2023-2024 HK1)',
                studentCount: 40,
                finalStudentCount: 38,
                semesterId: semesters[0].id, // semester-2023-1
                subjectId: subjects[1].id,
            },
        }),
        // Classes from past semester 2023-2024 HK2 (completed)
        prisma.class.upsert({
            where: { classCode: 'DTVT101.01.2023' },
            update: {},
            create: {
                classCode: 'DTVT101.01.2023',
                className: 'Mạch điện tử - Lớp 01 (2023-2024 HK2)',
                studentCount: 35,
                finalStudentCount: 33,
                semesterId: semesters[1].id, // semester-2023-2
                subjectId: subjects[2].id,
            },
        }),
        // Classes from past semester 2024-2025 HK1 (completed)
        prisma.class.upsert({
            where: { classCode: 'CNTT101.01' },
            update: {},
            create: {
                classCode: 'CNTT101.01',
                className: 'Lập trình căn bản - Lớp 01 (2024-2025 HK1)',
                studentCount: 45,
                finalStudentCount: 43,
                semesterId: semesters[2].id, // semester-1
                subjectId: subjects[0].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'CNTT101.02' },
            update: {},
            create: {
                classCode: 'CNTT101.02',
                className: 'Lập trình căn bản - Lớp 02 (2024-2025 HK1)',
                studentCount: 42,
                finalStudentCount: 41,
                semesterId: semesters[2].id, // semester-1
                subjectId: subjects[0].id,
            },
        }),
        // Classes from past semester 2024-2025 HK2 (completed)
        prisma.class.upsert({
            where: { classCode: 'CNTT201.01' },
            update: {},
            create: {
                classCode: 'CNTT201.01',
                className: 'Cấu trúc dữ liệu và giải thuật - Lớp 01 (2024-2025 HK2)',
                studentCount: 38,
                semesterId: semesters[3].id, // semester-2
                subjectId: subjects[1].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'CNTT201.02' },
            update: {},
            create: {
                classCode: 'CNTT201.02',
                className: 'Cấu trúc dữ liệu và giải thuật - Lớp 02 (2024-2025 HK2)',
                studentCount: 42,
                semesterId: semesters[3].id, // semester-2
                subjectId: subjects[1].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'CNTT201.03' },
            update: {},
            create: {
                classCode: 'CNTT201.03',
                className: 'Cấu trúc dữ liệu và giải thuật - Lớp 03 (2024-2025 HK2)',
                studentCount: 45,
                semesterId: semesters[3].id, // semester-2
                subjectId: subjects[1].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'CNTT201.04' },
            update: {},
            create: {
                classCode: 'CNTT201.04',
                className: 'Cấu trúc dữ liệu và giải thuật - Lớp 04 (2024-2025 HK2)',
                studentCount: 40,
                semesterId: semesters[3].id, // semester-2
                subjectId: subjects[1].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'DTVT101.01' },
            update: {},
            create: {
                classCode: 'DTVT101.01',
                className: 'Mạch điện tử - Lớp 01 (2024-2025 HK2)',
                studentCount: 35,
                semesterId: semesters[3].id, // semester-2
                subjectId: subjects[2].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'DTVT101.03' },
            update: {},
            create: {
                classCode: 'DTVT101.03',
                className: 'Mạch điện tử - Lớp 03 (2024-2025 HK2)',
                studentCount: 38,
                semesterId: semesters[3].id, // semester-2
                subjectId: subjects[2].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'DTVT101.04' },
            update: {},
            create: {
                classCode: 'DTVT101.04',
                className: 'Mạch điện tử - Lớp 04 (2024-2025 HK2)',
                studentCount: 33,
                semesterId: semesters[3].id, // semester-2
                subjectId: subjects[2].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'DTVT101.08' },
            update: {},
            create: {
                classCode: 'DTVT101.08',
                className: 'Mạch điện tử - Lớp 08 (2024-2025 HK2)',
                studentCount: 41,
                semesterId: semesters[3].id, // semester-2
                subjectId: subjects[2].id,
            },
        }),
        prisma.class.upsert({
            where: { classCode: 'CK101.01' },
            update: {},
            create: {
                classCode: 'CK101.01',
                className: 'Cơ học kỹ thuật - Lớp 01 (2024-2025 HK2)',
                studentCount: 30,
                semesterId: semesters[3].id, // semester-2
                subjectId: subjects[3].id,
            },
        }),
        // Classes from current semester 2025-2026 HK1 (active)
        prisma.class.upsert({
            where: { classCode: 'CNTT101.01.2025' },
            update: {},
            create: {
                classCode: 'CNTT101.01.2025',
                className: 'Lập trình căn bản - Lớp 01 (2025-2026 HK1)',
                studentCount: 50,
                semesterId: semesters[4].id, // semester-2025-1
                subjectId: subjects[0].id,
            },
        }),
    ]);

    console.log('✅ Created classes');

    // Create Assignments
    const assignments = await Promise.all([
        // Assignments for past semesters (2023-2024)
        prisma.assignment.upsert({
            where: { classId: classes[0].id }, // CNTT101.01.2023
            update: {},
            create: {
                classId: classes[0].id,
                teacherId: teachers[0].id, // Nguyễn Văn An
                role: 'Giảng viên chính',
                assignedDate: new Date('2023-08-15'),
            },
        }),
        prisma.assignment.upsert({
            where: { classId: classes[1].id }, // CNTT201.01.2023
            update: {},
            create: {
                classId: classes[1].id,
                teacherId: teachers[1].id, // Trần Thị Bình
                role: 'Giảng viên chính',
                assignedDate: new Date('2023-08-15'),
            },
        }),
        prisma.assignment.upsert({
            where: { classId: classes[2].id }, // DTVT101.01.2023
            update: {},
            create: {
                classId: classes[2].id,
                teacherId: teachers[2].id, // Lê Minh Cường
                role: 'Giảng viên chính',
                assignedDate: new Date('2024-01-10'),
            },
        }),
        // Assignments for past semester 2024-2025 HK1 (completed)
        prisma.assignment.upsert({
            where: { classId: classes[3].id }, // CNTT101.01
            update: {},
            create: {
                classId: classes[3].id,
                teacherId: teachers[0].id, // Nguyễn Văn An
                role: 'Giảng viên chính',
                assignedDate: new Date('2024-08-15'),
            },
        }),
        prisma.assignment.upsert({
            where: { classId: classes[4].id }, // CNTT101.02
            update: {},
            create: {
                classId: classes[4].id,
                teacherId: teachers[1].id, // Trần Thị Bình
                role: 'Giảng viên chính',
                assignedDate: new Date('2024-08-15'),
            },
        }),
        // Assignments for completed semester 2024-2025 HK2 (some assigned, some not)
        prisma.assignment.upsert({
            where: { classId: classes[5].id }, // CNTT201.01
            update: {},
            create: {
                classId: classes[5].id,
                teacherId: teachers[0].id, // Nguyễn Văn An
                role: 'Giảng viên chính',
                assignedDate: new Date('2025-01-10'),
            },
        }),
        prisma.assignment.upsert({
            where: { classId: classes[6].id }, // CNTT201.02
            update: {},
            create: {
                classId: classes[6].id,
                teacherId: teachers[7].id, // GV0008 - Bùi Thị Hoa
                role: 'Giảng viên chính',
                assignedDate: new Date('2025-01-10'),
            },
        }),
        prisma.assignment.upsert({
            where: { classId: classes[12].id }, // DTVT101.08
            update: {},
            create: {
                classId: classes[12].id,
                teacherId: teachers[7].id, // GV0008 - Bùi Thị Hoa
                role: 'Giảng viên chính',
                assignedDate: new Date('2025-01-10'),
            },
        }),
        // Note: Other classes in semester-2 are left unassigned to match the screenshot
        // classes[14] (current semester 2025-2026) should not have assignments yet
    ]);

    console.log('✅ Created assignments');

    // Create Payment Rates
    const paymentRates = await Promise.all([
        prisma.paymentRate.upsert({
            where: { academicYear: '2024-2025' },
            update: {},
            create: {
                baseRate: 120000, // 120,000 VND per period
                academicYear: '2024-2025',
                fromDate: new Date('2024-09-01'),
                toDate: new Date('2025-05-31'),
                isActive: true,
                description: 'Định mức áp dụng từ năm học 2024-2025',
            },
        }),
    ]);

    console.log('✅ Created payment rates');

    // Create Teacher Coefficients
    const teacherCoefficients = await Promise.all([
        prisma.teacherCoefficient.upsert({
            where: {
                degreeId_academicYear: {
                    degreeId: degrees[0].id,
                    academicYear: '2024-2025'
                }
            }, // Tiến sĩ
            update: {},
            create: {
                degreeId: degrees[0].id,
                academicYear: '2024-2025',
                coefficient: 2.5,
                description: 'Hệ số cho Tiến sĩ',
            },
        }),
        prisma.teacherCoefficient.upsert({
            where: {
                degreeId_academicYear: {
                    degreeId: degrees[1].id,
                    academicYear: '2024-2025'
                }
            }, // Thạc sĩ
            update: {},
            create: {
                degreeId: degrees[1].id,
                academicYear: '2024-2025',
                coefficient: 2.0,
                description: 'Hệ số cho Thạc sĩ',
            },
        }),
        prisma.teacherCoefficient.upsert({
            where: {
                degreeId_academicYear: {
                    degreeId: degrees[2].id,
                    academicYear: '2024-2025'
                }
            }, // Kỹ sư
            update: {},
            create: {
                degreeId: degrees[2].id,
                academicYear: '2024-2025',
                coefficient: 1.5,
                description: 'Hệ số cho Kỹ sư',
            },
        }),
    ]);

    console.log('✅ Created teacher coefficients');

    // Create Class Coefficient Rules - Theo bảng năm học 2024-2025
    const classCoefficientRules = await Promise.all([
        prisma.classCoefficientRule.upsert({
            where: {
                academicYear_minStudents_maxStudents: {
                    academicYear: '2024-2025',
                    minStudents: 0,
                    maxStudents: 20
                }
            },
            update: {},
            create: {
                academicYear: '2024-2025',
                minStudents: 0,
                maxStudents: 20,
                coefficient: -0.3,
                description: 'Lớp rất nhỏ (0-20 sinh viên)',
                isActive: true,
            },
        }),
        prisma.classCoefficientRule.upsert({
            where: {
                academicYear_minStudents_maxStudents: {
                    academicYear: '2024-2025',
                    minStudents: 20,
                    maxStudents: 27
                }
            },
            update: {},
            create: {
                academicYear: '2024-2025',
                minStudents: 20,
                maxStudents: 27,
                coefficient: -0.2,
                description: 'Lớp nhỏ (20-27 sinh viên)',
                isActive: true,
            },
        }),
        prisma.classCoefficientRule.upsert({
            where: {
                academicYear_minStudents_maxStudents: {
                    academicYear: '2024-2025',
                    minStudents: 30,
                    maxStudents: 39
                }
            },
            update: {},
            create: {
                academicYear: '2024-2025',
                minStudents: 30,
                maxStudents: 39,
                coefficient: -0.1,
                description: 'Lớp nhỏ vừa (30-39 sinh viên)',
                isActive: true,
            },
        }),
        prisma.classCoefficientRule.upsert({
            where: {
                academicYear_minStudents_maxStudents: {
                    academicYear: '2024-2025',
                    minStudents: 40,
                    maxStudents: 47
                }
            },
            update: {},
            create: {
                academicYear: '2024-2025',
                minStudents: 40,
                maxStudents: 47,
                coefficient: 0.0,
                description: 'Lớp chuẩn (40-47 sinh viên)',
                isActive: true,
            },
        }),
        prisma.classCoefficientRule.upsert({
            where: {
                academicYear_minStudents_maxStudents: {
                    academicYear: '2024-2025',
                    minStudents: 50,
                    maxStudents: 59
                }
            },
            update: {},
            create: {
                academicYear: '2024-2025',
                minStudents: 50,
                maxStudents: 59,
                coefficient: 0.1,
                description: 'Lớp lớn (50-59 sinh viên)',
                isActive: true,
            },
        }),
        prisma.classCoefficientRule.upsert({
            where: {
                academicYear_minStudents_maxStudents: {
                    academicYear: '2024-2025',
                    minStudents: 60,
                    maxStudents: 69
                }
            },
            update: {},
            create: {
                academicYear: '2024-2025',
                minStudents: 60,
                maxStudents: 69,
                coefficient: 0.2,
                description: 'Lớp rất lớn (60-69 sinh viên)',
                isActive: true,
            },
        }),
    ]);

    console.log('✅ Created class coefficient rules');

    // Update semester to be completed (to allow payment calculation)
    await prisma.semester.update({
        where: { id: semesters[0].id },
        data: { isCompleted: true },
    });

    console.log('✅ Updated semester status');

    console.log('🎉 Seeding completed successfully!');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    }); 