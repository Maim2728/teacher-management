/** 
 * Jest Configuration đơn giản cho Teacher Management System
 * Bắt đầu với config cơ bản nhất
 */

module.exports = {
    // Môi trường test: Node.js (đơn giản nhất)
    testEnvironment: 'node',

    // Đường dẫn alias để import dễ dàng
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
    },

    // Tìm file test trong thư mục __tests__ hoặc file .test.ts/.test.js
    testMatch: [
        '<rootDir>/src/**/__tests__/**/*.{js,ts}',
        '<rootDir>/src/**/*.{test,spec}.{js,ts}'
    ],

    // Support TypeScript
    preset: 'ts-jest',

    // Bỏ qua các thư mục không cần test
    testPathIgnorePatterns: [
        '<rootDir>/.next/',
        '<rootDir>/node_modules/'
    ]
} 