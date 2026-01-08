/**
 * GIẢI THÍCH: TESTING HOẠT ĐỘNG NHƯ THẾ NÀO?
 * Đây là demo từng bước Jest chạy
 */

// ========== BƯỚC 1: CHUẨN BỊ FUNCTION CẦN TEST ==========
function congHaiSo(a: number, b: number): number {
    console.log(`🔧 Function được gọi: congHaiSo(${a}, ${b})`)
    const ketQua = a + b
    console.log(`🔧 Function trả về: ${ketQua}`)
    return ketQua
}

function kiemTraTuoi(tuoi: number): string {
    console.log(`🔧 Function được gọi: kiemTraTuoi(${tuoi})`)

    if (tuoi < 18) {
        console.log(`🔧 Function trả về: "trẻ em"`)
        return "trẻ em"
    } else if (tuoi >= 18 && tuoi < 60) {
        console.log(`🔧 Function trả về: "người lớn"`)
        return "người lớn"
    } else {
        console.log(`🔧 Function trả về: "cao tuổi"`)
        return "cao tuổi"
    }
}

// ========== BƯỚC 2: VIẾT TEST ==========
describe('📚 GIẢI THÍCH: Cách Test hoạt động', () => {

    test('🧪 Test đơn giản: 2 + 3 = 5', () => {
        console.log('\n=== BẮT ĐẦU TEST ===')
        console.log('👤 Tôi (Jest) sẽ kiểm tra function congHaiSo...')

        // BƯỚC 2A: CHUẨN BỊ input
        console.log('📝 BƯỚC 1: Chuẩn bị input')
        const so1 = 2
        const so2 = 3
        const mongDoi = 5
        console.log(`   - Số 1: ${so1}`)
        console.log(`   - Số 2: ${so2}`)
        console.log(`   - Kết quả mong đợi: ${mongDoi}`)

        // BƯỚC 2B: THỰC HIỆN function
        console.log('🚀 BƯỚC 2: Chạy function')
        const ketQuaThucTe = congHaiSo(so1, so2)
        console.log(`   - Kết quả thực tế: ${ketQuaThucTe}`)

        // BƯỚC 2C: SO SÁNH kết quả
        console.log('⚖️ BƯỚC 3: So sánh kết quả')
        console.log(`   - Mong đợi: ${mongDoi}`)
        console.log(`   - Thực tế: ${ketQuaThucTe}`)

        if (ketQuaThucTe === mongDoi) {
            console.log('✅ KẾT QUẢ: TEST PASS! Function hoạt động đúng')
        } else {
            console.log('❌ KẾT QUẢ: TEST FAIL! Function có lỗi')
        }

        // Jest assertion
        expect(ketQuaThucTe).toBe(mongDoi)
        console.log('=== KẾT THÚC TEST ===\n')
    })

    test('🧪 Test phức tạp hơn: Kiểm tra nhiều trường hợp', () => {
        console.log('\n=== TEST NHIỀU TRƯỜNG HỢP ===')

        // Test case 1: Trẻ em
        console.log('📋 Test case 1: Trẻ em (tuổi < 18)')
        const ketQua1 = kiemTraTuoi(15)
        expect(ketQua1).toBe("trẻ em")
        console.log('✅ Pass: Tuổi 15 → "trẻ em"')

        // Test case 2: Người lớn
        console.log('📋 Test case 2: Người lớn (18 ≤ tuổi < 60)')
        const ketQua2 = kiemTraTuoi(30)
        expect(ketQua2).toBe("người lớn")
        console.log('✅ Pass: Tuổi 30 → "người lớn"')

        // Test case 3: Cao tuổi
        console.log('📋 Test case 3: Cao tuổi (tuổi ≥ 60)')
        const ketQua3 = kiemTraTuoi(65)
        expect(ketQua3).toBe("cao tuổi")
        console.log('✅ Pass: Tuổi 65 → "cao tuổi"')

        console.log('🎉 Tất cả test cases đều PASS!')
        console.log('=== KẾT THÚC TEST NHIỀU TRƯỜNG HỢP ===\n')
    })

    test('🧪 Demo test FAIL để xem chuyện gì xảy ra', () => {
        console.log('\n=== DEMO TEST FAIL ===')
        console.log('👤 Tôi (Jest) sẽ cố tình tạo test fail...')

        const ketQua = congHaiSo(2, 3) // = 5
        console.log(`🤔 Function trả về: ${ketQua}`)
        console.log(`🤔 Nhưng tôi sẽ expect nó bằng 10 (cố tình sai)`)

        try {
            expect(ketQua).toBe(10) // Cố tình sai để demo
        } catch (error) {
            console.log('❌ Như dự đoán: Test đã FAIL!')
            console.log(`❌ Lỗi: Expected 10 but received ${ketQua}`)

            // Fix lại để test pass
            console.log('🔧 Fixing: Thay đổi expect về đúng...')
            expect(ketQua).toBe(5) // Đúng rồi!
            console.log('✅ Fixed: Test đã PASS!')
        }

        console.log('=== KẾT THÚC DEMO FAIL ===\n')
    })
})

// ========== BƯỚC 3: GIẢI THÍCH QUY TRÌNH JEST ==========
describe('🔍 GIẢI THÍCH: Jest Framework làm gì?', () => {

    test('Jest hoạt động như một "robot kiểm tra"', () => {
        console.log('\n🤖 JEST LÀ ROBOT KIỂM TRA:')
        console.log('1. 📁 Jest tìm tất cả file .test.ts/.test.js')
        console.log('2. 📖 Jest đọc từng test case')
        console.log('3. 🏃 Jest chạy từng test một')
        console.log('4. ⚖️ Jest so sánh expect() với actual result')
        console.log('5. 📊 Jest báo cáo: PASS/FAIL')
        console.log('6. 📈 Jest tổng hợp kết quả cuối')

        // Đây chỉ là demo, không test gì cả
        expect(true).toBe(true)
        console.log('✅ Demo: Jest đã hoàn thành quy trình!')
    })
}) 