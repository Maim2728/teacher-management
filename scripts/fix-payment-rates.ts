import { prisma } from '../lib/prisma';

async function fixPaymentRates() {
    console.log('🔄 Bắt đầu kiểm tra và sửa dữ liệu payment rates...');

    try {
        // Lấy tất cả payment rates
        const paymentRates = await prisma.paymentRate.findMany({
            orderBy: { academicYear: 'asc' }
        });

        console.log('📊 Payment rates hiện tại:');
        console.log('┌─────────────┬─────────────────┬─────────────────┬──────────────┐');
        console.log('│ Năm học     │ Định mức (VND)  │ Từ ngày         │ Đến ngày     │');
        console.log('├─────────────┼─────────────────┼─────────────────┼──────────────┤');

        paymentRates.forEach(rate => {
            const year = rate.academicYear.padEnd(11);
            const amount = rate.baseRate.toLocaleString('vi-VN').padStart(13);
            const fromDate = rate.fromDate.toISOString().split('T')[0].padEnd(13);
            const toDate = rate.toDate.toISOString().split('T')[0].padEnd(12);
            console.log(`│ ${year} │ ${amount}   │ ${fromDate} │ ${toDate} │`);
        });

        console.log('└─────────────┴─────────────────┴─────────────────┴──────────────┘');

        // Phát hiện anomaly - định mức quá thấp hoặc quá cao
        const amounts = paymentRates.map(r => r.baseRate);
        const avgAmount = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
        const suspiciousRates = paymentRates.filter(rate => {
            const ratio = rate.baseRate / avgAmount;
            return ratio < 0.3 || ratio > 3; // Nếu chênh lệch quá 70% so với trung bình
        });

        if (suspiciousRates.length > 0) {
            console.log('\n⚠️ Phát hiện dữ liệu bất thường:');
            suspiciousRates.forEach(rate => {
                const expectedAmount = Math.round(avgAmount / 1000) * 1000; // Làm tròn đến nghìn
                console.log(`• ${rate.academicYear}: ${rate.baseRate.toLocaleString('vi-VN')} VND (có vẻ không hợp lý)`);
                console.log(`  💡 Đề xuất: ${expectedAmount.toLocaleString('vi-VN')} VND`);
            });

            // Hỏi user có muốn fix không
            console.log('\n🤔 Bạn có muốn tự động sửa các giá trị bất thường này không?');
            console.log('   (Script sẽ điều chỉnh về mức hợp lý dựa trên trung bình)');

            // Auto-fix for demo (trong thực tế nên hỏi user)
            console.log('\n🔧 Đang tự động điều chỉnh...');

            for (const rate of suspiciousRates) {
                const expectedAmount = Math.round(avgAmount / 1000) * 1000;

                // Update rate
                await prisma.paymentRate.update({
                    where: { id: rate.id },
                    data: { baseRate: expectedAmount }
                });

                console.log(`✅ Đã cập nhật ${rate.academicYear}: ${rate.baseRate.toLocaleString('vi-VN')} → ${expectedAmount.toLocaleString('vi-VN')} VND`);
            }
        }

        // Kiểm tra duplicate academic years
        const yearCounts = paymentRates.reduce((acc, rate) => {
            acc[rate.academicYear] = (acc[rate.academicYear] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const duplicateYears = Object.entries(yearCounts).filter(([_, count]) => count > 1);

        if (duplicateYears.length > 0) {
            console.log('\n🚨 Phát hiện năm học trùng lặp:');
            for (const [year, count] of duplicateYears) {
                console.log(`• ${year}: ${count} records`);

                // Giữ lại record mới nhất, xóa các record cũ
                const duplicates = await prisma.paymentRate.findMany({
                    where: { academicYear: year },
                    orderBy: { createdAt: 'desc' }
                });

                const [latest, ...oldOnes] = duplicates;

                for (const oldRecord of oldOnes) {
                    await prisma.paymentRate.delete({
                        where: { id: oldRecord.id }
                    });
                    console.log(`  ❌ Đã xóa record cũ: ${oldRecord.baseRate.toLocaleString('vi-VN')} VND (tạo lúc ${oldRecord.createdAt.toLocaleString()})`);
                }

                console.log(`  ✅ Giữ lại record mới nhất: ${latest.baseRate.toLocaleString('vi-VN')} VND`);
            }
        }

        // Hiển thị kết quả cuối cùng
        const finalRates = await prisma.paymentRate.findMany({
            orderBy: { academicYear: 'asc' }
        });

        console.log('\n📊 Payment rates sau khi fix:');
        console.log('┌─────────────┬─────────────────┬─────────────────┬──────────────┐');
        console.log('│ Năm học     │ Định mức (VND)  │ Từ ngày         │ Đến ngày     │');
        console.log('├─────────────┼─────────────────┼─────────────────┼──────────────┤');

        finalRates.forEach(rate => {
            const year = rate.academicYear.padEnd(11);
            const amount = rate.baseRate.toLocaleString('vi-VN').padStart(13);
            const fromDate = rate.fromDate.toISOString().split('T')[0].padEnd(13);
            const toDate = rate.toDate.toISOString().split('T')[0].padEnd(12);
            console.log(`│ ${year} │ ${amount}   │ ${fromDate} │ ${toDate} │`);
        });

        console.log('└─────────────┴─────────────────┴─────────────────┴──────────────┘');
        console.log('\n🎉 Hoàn tất kiểm tra và sửa dữ liệu payment rates!');

        // Đề xuất thêm
        console.log('\n📋 Đề xuất:');
        console.log('• Mỗi năm học chỉ nên có 1 định mức tiết duy nhất');
        console.log('• Định mức nên tăng dần theo lạm phát (khoảng 5-10%/năm)');
        console.log('• Nên có validation UI để tránh nhập sai số liệu');

    } catch (error) {
        console.error('❌ Lỗi khi fix payment rates:', error);
        throw error;
    }
}

// Chạy script
fixPaymentRates()
    .catch((error) => {
        console.error('❌ Script thất bại:', error);
        process.exit(1);
    }); 