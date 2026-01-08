/**
 * TEST DEMO - Test đầu tiên cho Teacher Management System
 * Đây là demo để hiểu cách test hoạt động
 */

import { calculateAge, validateEmail } from '../validation'

// ========== TEST 1: TÍNH TUỔI ==========
describe('Demo: Test tính tuổi', () => {
    test('tính tuổi người sinh năm 2000', () => {
        // CHUẨN BỊ: Tạo ngày sinh 1/1/2000
        const ngaySinh = new Date('2000-01-01')

        // THỰC HIỆN: Gọi function tính tuổi
        const tuoi = calculateAge(ngaySinh)

        // KIỂM TRA: Năm 2025 - 2000 = 25 tuổi
        expect(tuoi).toBe(25)

        console.log(`✅ Test PASS: Người sinh 2000 hiện tại ${tuoi} tuổi`)
    })

    test('tính tuổi người sinh năm 1990', () => {
        const ngaySinh = new Date('1990-06-15')
        const tuoi = calculateAge(ngaySinh)

        // 2025 - 1990 = 35 tuổi  
        expect(tuoi).toBe(35)

        console.log(`✅ Test PASS: Người sinh 1990 hiện tại ${tuoi} tuổi`)
    })
})

// ========== TEST 2: KIỂM TRA EMAIL ==========
describe('Demo: Test kiểm tra email', () => {
    test('email hợp lệ', () => {
        // CHUẨN BỊ: Email đúng format
        const email = 'giaovien@university.edu.vn'

        // THỰC HIỆN: Kiểm tra email
        const ketQua = validateEmail(email)

        // KIỂM TRA: Phải trả về { isValid: true }
        expect(ketQua.isValid).toBe(true)

        console.log(`✅ Test PASS: Email "${email}" hợp lệ`)
    })

    test('email không hợp lệ', () => {
        // CHUẨN BỊ: Email sai format
        const emailSai = 'email-sai-format'

        // THỰC HIỆN: Kiểm tra email sai
        const ketQua = validateEmail(emailSai)

        // KIỂM TRA: Phải trả về { isValid: false }
        expect(ketQua.isValid).toBe(false)
        expect(ketQua.message).toBe('Email không đúng định dạng')

        console.log(`✅ Test PASS: Email "${emailSai}" không hợp lệ như mong đợi`)
    })
}) 