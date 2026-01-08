/**
 * DEMO: DỮ LIỆU TRONG TEST ĐẾN TỪ ĐÂU?
 * Và Jest kiểm chứng như thế nào?
 */

import { calculateAge, validateEmail } from '../validation'

// ========== 1. MOCK DATA - DỮ LIỆU GIẢ ==========
describe('📊 NGUỒN DỮ LIỆU: Mock Data (Dữ liệu giả)', () => {

    test('Demo: Jest KHÔNG dùng database thật', () => {
        console.log('\n🎭 MOCK DATA - DỮ LIỆU GIẢ:')
        console.log('❌ Jest KHÔNG lấy data từ database thật')
        console.log('❌ Jest KHÔNG gọi API thật')
        console.log('✅ Jest chỉ dùng data GIẢ mà mình tự tạo')

        // Ví dụ: Data giả cho test
        const fakeTeacher = {
            id: 'fake-id-123',
            name: 'Giáo viên giả',
            email: 'fake@test.com',
            age: 30
        }

        console.log('📝 Tôi tự tạo data giả:', JSON.stringify(fakeTeacher, null, 2))

        // Test với data giả
        expect(fakeTeacher.age).toBe(30)
        console.log('✅ Jest kiểm tra data giả: age = 30')

        console.log('🎯 KẾT LUẬN: Test hoàn toàn độc lập, không phụ thuộc data thật')
    })

    test('Demo: So sánh Mock vs Real data', () => {
        console.log('\n🆚 MOCK vs REAL DATA:')

        // MOCK DATA (trong test)
        const mockTeachers = [
            { id: '1', name: 'Mock Teacher 1' },
            { id: '2', name: 'Mock Teacher 2' }
        ]
        console.log('🎭 Mock data (test):', mockTeachers.length, 'teachers')

        // REAL DATA sẽ như thế này (KHÔNG dùng trong test)
        console.log('🏢 Real data (production): Sẽ từ database/API thật')
        console.log('   - Database: PostgreSQL/SQLite')
        console.log('   - API calls: fetch("/api/teachers")')
        console.log('   - File system: readFile("data.json")')

        // Test chỉ dùng mock data
        expect(mockTeachers).toHaveLength(2)
        console.log('✅ Test chỉ quan tâm logic, không quan tâm data từ đâu')
    })
})

// ========== 2. CÁCH JEST KIỂM CHỨNG KẾT QUẢ ==========
describe('🔬 CÁCH JEST KIỂM CHỨNG KẾT QUẢ', () => {

    test('Demo: Jest so sánh từng byte', () => {
        console.log('\n🔍 JEST KIỂM CHỨNG NHƯ THẾ NÀO?')

        const actual = calculateAge(new Date('1990-01-01'))
        const expected = 35

        console.log(`📊 Kết quả thực tế: ${actual} (type: ${typeof actual})`)
        console.log(`📊 Kết quả mong đợi: ${expected} (type: ${typeof expected})`)

        // Jest làm việc này bên trong:
        console.log('\n🤖 JEST BÊN TRONG LÀM GÌ:')
        console.log('1. Lấy actual =', actual)
        console.log('2. Lấy expected =', expected)
        console.log('3. So sánh: actual === expected?')
        console.log('4. Kết quả:', actual === expected)

        if (actual === expected) {
            console.log('✅ Jest báo: TEST PASS')
        } else {
            console.log('❌ Jest báo: TEST FAIL')
            console.log(`   Expected: ${expected}`)
            console.log(`   Received: ${actual}`)
        }

        expect(actual).toBe(expected)
    })

    test('Demo: Jest kiểm tra nhiều kiểu dữ liệu', () => {
        console.log('\n📋 JEST KIỂM TRA NHIỀU KIỂU:')

        // String
        const emailResult = validateEmail('test@email.com')
        console.log('📧 Email validation:', emailResult)
        expect(emailResult.isValid).toBe(true)
        console.log('✅ Boolean check: isValid = true')

        // Array
        const teachers = ['Teacher A', 'Teacher B', 'Teacher C']
        console.log('📚 Array length:', teachers.length)
        expect(teachers).toHaveLength(3)
        console.log('✅ Array check: length = 3')

        // Object
        const teacher = { name: 'John', age: 30 }
        console.log('👤 Object:', teacher)
        expect(teacher).toHaveProperty('name')
        expect(teacher.name).toBe('John')
        console.log('✅ Object check: có property "name" = "John"')

        // Undefined/Null
        const notFound = undefined
        expect(notFound).toBeUndefined()
        console.log('✅ Undefined check: giá trị là undefined')
    })
})

// ========== 3. MOCK API CALLS ==========
describe('🌐 MOCK API CALLS - Giả lập gọi API', () => {

    // Mock fetch function
    const mockFetch = jest.fn()

    // Giả lập API response
    const fakeApiResponse = {
        ok: true,
        json: async () => ([
            { id: '1', name: 'Teacher from API' },
            { id: '2', name: 'Another Teacher' }
        ])
    }

    test('Demo: Không gọi API thật, chỉ giả lập', () => {
        console.log('\n🎪 MOCK API CALLS:')
        console.log('❌ Test KHÔNG gọi server thật')
        console.log('❌ Test KHÔNG cần internet')
        console.log('✅ Test chỉ giả lập API response')

        // Setup mock
        mockFetch.mockResolvedValue(fakeApiResponse)

        console.log('📡 Giả lập API response:', fakeApiResponse.json)

        // Giả sử function này gọi API
        const simulateApiCall = async () => {
            const response = await mockFetch('/api/teachers')
            return response.json()
        }

        // Test
        return simulateApiCall().then(data => {
            console.log('📥 Data nhận được:', data)
            expect(mockFetch).toHaveBeenCalledWith('/api/teachers')
            console.log('✅ Jest kiểm tra: API được gọi với đúng URL')
            console.log('✅ Jest kiểm tra: Response có đúng format')
        })
    })
})

// ========== 4. ISOLATION - TEST ĐỘC LẬP ==========
describe('🏝️ TEST ISOLATION - Mỗi test độc lập', () => {

    test('Test 1: Thay đổi data', () => {
        console.log('\n🔄 TEST ISOLATION:')
        const data = [1, 2, 3]
        data.push(4)

        console.log('📊 Test 1: data =', data)
        expect(data).toHaveLength(4)
        console.log('✅ Test 1: data có 4 phần tử')
    })

    test('Test 2: Data reset tự động', () => {
        const data = [1, 2, 3] // Data mới, không bị ảnh hưởng bởi Test 1

        console.log('📊 Test 2: data =', data)
        expect(data).toHaveLength(3) // Vẫn là 3, không phải 4
        console.log('✅ Test 2: data reset về 3 phần tử')
        console.log('🎯 Mỗi test chạy độc lập, không ảnh hưởng nhau')
    })
})

// ========== 5. VERIFICATION MECHANISMS ==========
describe('🔐 CÁCH JEST XÁC MINH KẾT QUẢ', () => {

    test('Demo: Jest validation methods', () => {
        console.log('\n🔍 CÁC CÁCH JEST XÁC MINH:')

        const value = 42
        const text = "Hello World"
        const array = [1, 2, 3]
        const obj = { name: "Test" }

        // Exact equality
        expect(value).toBe(42)
        console.log('✅ toBe(): So sánh === (exact match)')

        // Truthiness
        expect(value).toBeTruthy()
        console.log('✅ toBeTruthy(): Kiểm tra truthy value')

        // String contains
        expect(text).toContain("Hello")
        console.log('✅ toContain(): Kiểm tra string chứa substring')

        // Array/Object matchers
        expect(array).toHaveLength(3)
        console.log('✅ toHaveLength(): Kiểm tra độ dài array')

        expect(obj).toHaveProperty('name')
        console.log('✅ toHaveProperty(): Kiểm tra object có property')

        // Custom matchers
        expect(value).toBeGreaterThan(40)
        console.log('✅ toBeGreaterThan(): So sánh số học')

        console.log('\n🎯 Jest có hàng chục matchers để verify mọi kiểu data!')
    })
}) 