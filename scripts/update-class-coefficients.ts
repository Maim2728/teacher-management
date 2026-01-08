import { prisma } from '../lib/prisma';

async function updateClassCoefficients() {
    console.log('🔄 Bắt đầu cập nhật hệ số lớp học theo bảng năm học 2024-2025...');

    try {
        // Xóa tất cả rules cũ
        await prisma.classCoefficientRule.deleteMany({});
        console.log('✅ Đã xóa các hệ số cũ');

        // Tạo hệ số mới theo bảng
        const academicYear = '2024-2025';
        const newRules = [
            {
                academicYear,
                minStudents: 0,
                maxStudents: 20,
                coefficient: -0.3,
                description: 'Lớp rất nhỏ (0-20 sinh viên)',
                isActive: true,
            },
            {
                academicYear,
                minStudents: 20,
                maxStudents: 27,
                coefficient: -0.2,
                description: 'Lớp nhỏ (20-27 sinh viên)',
                isActive: true,
            },
            {
                academicYear,
                minStudents: 30,
                maxStudents: 39,
                coefficient: -0.1,
                description: 'Lớp nhỏ vừa (30-39 sinh viên)',
                isActive: true,
            },
            {
                academicYear,
                minStudents: 40,
                maxStudents: 47,
                coefficient: 0.0,
                description: 'Lớp chuẩn (40-47 sinh viên)',
                isActive: true,
            },
            {
                academicYear,
                minStudents: 50,
                maxStudents: 59,
                coefficient: 0.1,
                description: 'Lớp lớn (50-59 sinh viên)',
                isActive: true,
            },
            {
                academicYear,
                minStudents: 60,
                maxStudents: 69,
                coefficient: 0.2,
                description: 'Lớp rất lớn (60-69 sinh viên)',
                isActive: true,
            },
        ];

        for (const rule of newRules) {
            await prisma.classCoefficientRule.create({
                data: rule,
            });
        }

        console.log('✅ Đã tạo các hệ số mới');
        console.log('📊 Bảng hệ số lớp học mới:');
        console.log('┌─────┬─────────┬─────────┬─────────┬──────────────────────────┐');
        console.log('│ STT │   Min   │   Max   │ Hệ số   │        Mô tả             │');
        console.log('├─────┼─────────┼─────────┼─────────┼──────────────────────────┤');

        newRules.forEach((rule, index) => {
            const stt = (index + 1).toString().padStart(3);
            const min = rule.minStudents.toString().padStart(5);
            const max = rule.maxStudents.toString().padStart(5);
            const coeff = rule.coefficient.toString().padStart(5);
            const desc = rule.description.padEnd(24);
            console.log(`│ ${stt} │ ${min}   │ ${max}   │ ${coeff}   │ ${desc} │`);
        });

        console.log('└─────┴─────────┴─────────┴─────────┴──────────────────────────┘');
        console.log('🎉 Cập nhật hệ số lớp học hoàn tất!');
        console.log('');
        console.log('📋 Lưu ý:');
        console.log('• Khoảng 28-29 sinh viên: Không có hệ số (cần xử lý riêng)');
        console.log('• Khoảng 48-49 sinh viên: Không có hệ số (cần xử lý riêng)');
        console.log('• Lớp > 69 sinh viên: Không có hệ số (cần xử lý riêng)');

    } catch (error) {
        console.error('❌ Lỗi khi cập nhật hệ số:', error);
        throw error;
    }
}

// Chạy script
updateClassCoefficients()
    .catch((error) => {
        console.error('❌ Script thất bại:', error);
        process.exit(1);
    }); 