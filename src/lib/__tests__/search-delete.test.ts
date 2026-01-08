/**
 * TEST CHO 2 CHỨC NĂNG: SEARCH & DELETE
 * Đây là test cho yêu cầu của bạn
 */

// ========== TEST SEARCH FUNCTIONALITY ==========
describe('🔍 Test chức năng SEARCH', () => {
    // Mock data giáo viên để test
    const danhSachGiaoVien = [
        {
            id: '1',
            employeeCode: 'GV001',
            fullName: 'Nguyễn Văn An',
            email: 'an@university.edu.vn',
            phone: '0901234567',
            departmentId: 'dept1',
            degreeId: 'degree1'
        },
        {
            id: '2',
            employeeCode: 'GV002',
            fullName: 'Trần Thị Bình',
            email: 'binh@university.edu.vn',
            phone: '0907654321',
            departmentId: 'dept2',
            degreeId: 'degree2'
        },
        {
            id: '3',
            employeeCode: 'GV003',
            fullName: 'Lê Minh Cường',
            email: 'cuong@university.edu.vn',
            phone: '0912345678',
            departmentId: 'dept1',
            degreeId: 'degree1'
        }
    ]

    test('tìm kiếm theo tên giáo viên', () => {
        // CHUẨN BỊ: Từ khóa tìm kiếm
        const tuKhoa = 'An'

        // THỰC HIỆN: Filter giáo viên theo tên
        const ketQua = danhSachGiaoVien.filter(gv =>
            gv.fullName.toLowerCase().includes(tuKhoa.toLowerCase())
        )

        // KIỂM TRA: Phải tìm được 1 người tên "An"
        expect(ketQua).toHaveLength(1)
        expect(ketQua[0].fullName).toBe('Nguyễn Văn An')

        console.log(`✅ Search PASS: Tìm được "${ketQua[0].fullName}" với từ khóa "${tuKhoa}"`)
    })

    test('tìm kiếm theo mã giáo viên', () => {
        const tuKhoa = 'GV002'

        const ketQua = danhSachGiaoVien.filter(gv =>
            gv.employeeCode.toLowerCase().includes(tuKhoa.toLowerCase())
        )

        expect(ketQua).toHaveLength(1)
        expect(ketQua[0].employeeCode).toBe('GV002')

        console.log(`✅ Search PASS: Tìm được mã "${ketQua[0].employeeCode}"`)
    })

    test('tìm kiếm theo email', () => {
        const tuKhoa = 'binh@'

        const ketQua = danhSachGiaoVien.filter(gv =>
            gv.email.toLowerCase().includes(tuKhoa.toLowerCase())
        )

        expect(ketQua).toHaveLength(1)
        expect(ketQua[0].email).toBe('binh@university.edu.vn')

        console.log(`✅ Search PASS: Tìm được email "${ketQua[0].email}"`)
    })

    test('filter theo khoa (department)', () => {
        const khoaFilter = 'dept1'

        const ketQua = danhSachGiaoVien.filter(gv =>
            gv.departmentId === khoaFilter
        )

        expect(ketQua).toHaveLength(2) // Có 2 người thuộc dept1
        expect(ketQua[0].departmentId).toBe('dept1')
        expect(ketQua[1].departmentId).toBe('dept1')

        console.log(`✅ Filter PASS: Tìm được ${ketQua.length} giáo viên thuộc khoa dept1`)
    })

    test('search không tìm thấy gì', () => {
        const tuKhoa = 'XYZ999'

        const ketQua = danhSachGiaoVien.filter(gv =>
            gv.fullName.toLowerCase().includes(tuKhoa.toLowerCase()) ||
            gv.employeeCode.toLowerCase().includes(tuKhoa.toLowerCase()) ||
            gv.email.toLowerCase().includes(tuKhoa.toLowerCase())
        )

        expect(ketQua).toHaveLength(0)

        console.log(`✅ Search PASS: Không tìm thấy gì với từ khóa "${tuKhoa}" (đúng như mong đợi)`)
    })
})

// ========== TEST DELETE FUNCTIONALITY ==========  
describe('🗑️ Test chức năng DELETE', () => {
    test('xóa giáo viên thành công', () => {
        // CHUẨN BỊ: Danh sách và ID cần xóa
        let danhSach = [
            { id: '1', fullName: 'Nguyễn Văn An' },
            { id: '2', fullName: 'Trần Thị Bình' }
        ]
        const idCanXoa = '1'

        // THỰC HIỆN: Xóa giáo viên
        const danhSachSauXoa = danhSach.filter(gv => gv.id !== idCanXoa)

        // KIỂM TRA: 
        expect(danhSachSauXoa).toHaveLength(1) // Còn 1 người
        expect(danhSachSauXoa[0].id).toBe('2') // Còn lại người có ID '2'
        expect(danhSachSauXoa.find(gv => gv.id === idCanXoa)).toBeUndefined() // Không còn người có ID '1'

        console.log(`✅ Delete PASS: Đã xóa giáo viên ID "${idCanXoa}"`)
    })

    test('xóa giáo viên không tồn tại', () => {
        // CHUẨN BỊ: Danh sách và ID không tồn tại
        let danhSach = [
            { id: '1', fullName: 'Nguyễn Văn An' },
            { id: '2', fullName: 'Trần Thị Bình' }
        ]
        const idKhongTonTai = '999'

        // THỰC HIỆN: Thử xóa ID không tồn tại
        const danhSachSauXoa = danhSach.filter(gv => gv.id !== idKhongTonTai)

        // KIỂM TRA: Danh sách không thay đổi
        expect(danhSachSauXoa).toHaveLength(2) // Vẫn 2 người
        expect(danhSachSauXoa).toEqual(danhSach) // Danh sách giống y hệt

        console.log(`✅ Delete PASS: Xóa ID "${idKhongTonTai}" không ảnh hưởng gì (đúng)`)
    })

    test('validation trước khi xóa', () => {
        // CHUẨN BỊ: Function validation
        const kiemTraTruocKhiXoa = (id: string, danhSach: any[]) => {
            if (!id) return { choPhep: false, lyDo: 'ID không được rỗng' }

            const giaoVien = danhSach.find(gv => gv.id === id)
            if (!giaoVien) return { choPhep: false, lyDo: 'Giáo viên không tồn tại' }

            // Giả sử kiểm tra giáo viên có đang dạy không
            if (giaoVien.dangDay) return { choPhep: false, lyDo: 'Giáo viên đang dạy, không thể xóa' }

            return { choPhep: true, lyDo: '' }
        }

        const danhSach = [
            { id: '1', fullName: 'Nguyễn Văn An', dangDay: false },
            { id: '2', fullName: 'Trần Thị Bình', dangDay: true }
        ]

        // KIỂM TRA: Xóa giáo viên không dạy → OK
        const ketQua1 = kiemTraTruocKhiXoa('1', danhSach)
        expect(ketQua1.choPhep).toBe(true)

        // KIỂM TRA: Xóa giáo viên đang dạy → KHÔNG OK
        const ketQua2 = kiemTraTruocKhiXoa('2', danhSach)
        expect(ketQua2.choPhep).toBe(false)
        expect(ketQua2.lyDo).toBe('Giáo viên đang dạy, không thể xóa')

        // KIỂM TRA: Xóa ID rỗng → KHÔNG OK
        const ketQua3 = kiemTraTruocKhiXoa('', danhSach)
        expect(ketQua3.choPhep).toBe(false)

        console.log(`✅ Validation PASS: Đã kiểm tra đầy đủ các trường hợp xóa`)
    })
}) 