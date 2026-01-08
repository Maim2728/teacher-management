// Validation utilities for the Teacher Management System

export interface ValidationResult {
    isValid: boolean;
    message?: string;
}

/**
 * Validates date of birth for teachers
 * - Must be between 22-70 years old
 * - Cannot be in the future
 * - Must be a valid date
 */
export function validateDateOfBirth(dateOfBirth: string): ValidationResult {
    if (!dateOfBirth) {
        return { isValid: false, message: 'Vui lòng chọn ngày sinh' };
    }

    const birthDate = new Date(dateOfBirth);
    const currentDate = new Date();

    // Check if date is valid
    if (isNaN(birthDate.getTime())) {
        return { isValid: false, message: 'Ngày sinh không hợp lệ' };
    }

    // Check if birth date is not in the future
    if (birthDate > currentDate) {
        return { isValid: false, message: 'Ngày sinh không thể lớn hơn ngày hiện tại' };
    }

    // Calculate age
    const age = currentDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = currentDate.getMonth() - birthDate.getMonth();
    const finalAge = monthDiff < 0 || (monthDiff === 0 && currentDate.getDate() < birthDate.getDate())
        ? age - 1
        : age;

    // Check age range (22-70 years old)
    if (finalAge < 22) {
        return { isValid: false, message: 'Giáo viên phải từ 22 tuổi trở lên' };
    }

    if (finalAge > 70) {
        return { isValid: false, message: 'Giáo viên không được quá 70 tuổi' };
    }

    return { isValid: true };
}

/**
 * Calculates age from date of birth
 */
export function calculateAge(dateOfBirth: Date | string): number {
    const today = new Date();
    const birthDate = typeof dateOfBirth === 'string' ? new Date(dateOfBirth) : dateOfBirth;
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        return age - 1;
    }
    return age;
}

/**
 * Validates phone number (Vietnamese format)
 */
export function validatePhone(phone: string): ValidationResult {
    if (!phone) {
        return { isValid: false, message: 'Vui lòng nhập số điện thoại' };
    }

    const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
    if (!phoneRegex.test(phone)) {
        return { isValid: false, message: 'Số điện thoại không đúng định dạng' };
    }

    return { isValid: true };
}

/**
 * Validates email format
 */
export function validateEmail(email: string): ValidationResult {
    if (!email) {
        return { isValid: false, message: 'Vui lòng nhập email' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { isValid: false, message: 'Email không đúng định dạng' };
    }

    return { isValid: true };
} 