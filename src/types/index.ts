// Types cho hệ thống quản lý giáo viên

export interface Degree {
    id: string;
    fullName: string; // Tên đầy đủ
    abbreviation: string; // Tên viết tắt
    createdAt: Date;
    updatedAt: Date;
}

export interface Department {
    id: string;
    fullName: string; // Tên đầy đủ
    abbreviation: string; // Tên viết tắt
    description: string; // Mô tả nhiệm vụ của khoa
    createdAt: Date;
    updatedAt: Date;
}

export interface Teacher {
    id: string;
    employeeCode: string; // Mã số (có thể nhập vào hoặc sinh ra)
    fullName: string; // Họ tên
    dateOfBirth: Date; // Ngày sinh
    phone: string; // Điện thoại
    email: string; // Email
    departmentId: string; // Thuộc khoa
    degreeId: string; // Bằng cấp
    createdAt: Date;
    updatedAt: Date;
}

// Types cho hệ thống quản lý lớp học phần

export interface Subject {
    id: string;
    code: string; // Mã số học phần
    name: string; // Tên học phần
    credits: number; // Số tín chỉ
    coefficient: number; // Hệ số học phần
    periods: number; // Số tiết
    createdAt: Date;
    updatedAt: Date;
}

export interface Semester {
    id: string;
    name: string; // Tên kì (HK1, HK2, HK3)
    academicYear: string; // Năm học (2023-2024)
    startDate: Date; // Ngày bắt đầu
    endDate: Date; // Ngày kết thúc
    isCompleted: boolean; // Trạng thái đã hoàn thành
    createdAt: Date;
    updatedAt: Date;
}

export interface Class {
    id: string;
    semesterId: string; // Thuộc kì
    subjectId: string; // Thuộc học phần
    classCode: string; // Mã lớp
    className: string; // Tên lớp
    studentCount: number; // Số sinh viên
    createdAt: Date;
    updatedAt: Date;
}

export interface Assignment {
    id: string;
    classId: string; // Lớp học phần
    teacherId: string; // Giảng viên được phân công
    role: 'Giảng viên chính' | 'Trợ giảng' | 'Phụ trách'; // Vai trò
    assignedDate: Date; // Ngày phân công
    createdAt: Date;
    updatedAt: Date;
}

// Types cho hệ thống tính tiền dạy (UC3)

export interface PaymentRate {
    id: string;
    baseRate: number;
    academicYear: string;
    fromDate: Date;
    toDate: Date;
    isActive: boolean;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface TeacherCoefficient {
    id: string;
    degreeId: string;
    academicYear: string;
    coefficient: number;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
    degree: Degree;
}

export interface CoefficientHistory {
    id: string;
    sourceYear: string;
    targetYear: string;
    copiedCount: number;
    copiedData: Array<{
        degree: string;
        coefficient: number;
        description?: string;
    }>;
    performedBy?: string;
    notes?: string;
    createdAt: Date;
}

export interface ClassCoefficient {
    id: string;
    classId: string; // Lớp học phần
    coefficient: number; // Hệ số lớp
    createdAt: Date;
    updatedAt: Date;
}

export interface TeacherPayment {
    id: string;
    teacherId: string;
    semesterId: string;
    totalAmount: number;
    calculation: PaymentCalculationDetail[];
    calculatedAt: Date;
    createdAt: Date;
    updatedAt: Date;
    teacher: Teacher;
    semester: Semester;
}

export interface PaymentCalculationDetail {
    classId: string;
    className: string;
    subjectName: string;
    subjectCoefficient: number;
    periods: number;
    convertedPeriods: number;
    studentCount: number;
    classCoefficient: number;
    teacherCoefficient: number;
    baseRate: number;
    amount: number; // = convertedPeriods × teacherCoefficient × baseRate
}

// Form data types
export interface DegreeFormData {
    fullName: string;
    abbreviation: string;
}

export interface DepartmentFormData {
    fullName: string;
    abbreviation: string;
    description: string;
}

export interface TeacherFormData {
    employeeCode?: string;
    fullName: string;
    dateOfBirth: string; // ISO date string for form input
    phone: string;
    email: string;
    departmentId: string;
    degreeId: string;
}

export interface SubjectFormData {
    code: string;
    name: string;
    credits: number;
    coefficient: number;
    periods: number;
}

export interface SemesterFormData {
    name: string;
    academicYear: string;
    startDate: string; // ISO date string for form input
    endDate: string; // ISO date string for form input
}

export interface ClassFormData {
    semesterId: string;
    subjectId: string;
    classCode?: string; // Optional vì có thể tự động tạo
    className?: string; // Optional vì có thể tự động tạo
    studentCount: number;
    numberOfClasses?: number; // Số lượng lớp cần mở
}

export interface AssignmentFormData {
    classId: string;
    teacherId: string;
    role: 'Giảng viên chính' | 'Trợ giảng' | 'Phụ trách';
    assignedDate: string; // ISO date string for form input
}

// Form data types cho hệ thống tính tiền dạy (UC3)

export interface PaymentRateFormData {
    baseRate: number;
    academicYear: string;
    fromDate: string;
    toDate: string;
    description?: string;
}

export interface TeacherCoefficientFormData {
    degreeId: string;
    academicYear: string;
    coefficient: number;
    description?: string;
}

export interface ClassCoefficientFormData {
    classId: string;
    coefficient: number;
}

export interface TeacherPaymentFormData {
    teacherId: string;
    semesterId: string;
}

// Statistics types
export interface TeacherStatistics {
    totalTeachers: number;
    teachersByDepartment: Array<{
        department: Department;
        count: number;
    }>;
    teachersByDegree: Array<{
        degree: Degree;
        count: number;
    }>;
    averageAge: number;
    ageDistribution: Array<{
        ageRange: string;
        count: number;
    }>;
}

export interface ClassStatistics {
    totalClasses: number;
    totalSubjects: number;
    totalSemesters: number;
    classesBySemester: Array<{
        semester: Semester;
        count: number;
    }>;
    classesBySubject: Array<{
        subject: Subject;
        count: number;
    }>;
    averageStudentsPerClass: number;
    teachingLoad: Array<{
        teacher: Teacher;
        classCount: number;
        totalStudents: number;
    }>;
}

export interface PaymentStatistics {
    totalPayments: number;
    averagePaymentPerTeacher: number;
    paymentsBySemester: Array<{
        semester: Semester;
        totalAmount: number;
        teacherCount: number;
    }>;
    paymentsByDegree: Array<{
        degree: Degree;
        totalAmount: number;
        teacherCount: number;
        averageAmount: number;
    }>;
}

export interface ClassCoefficientRule {
    id: string;
    academicYear: string;
    minStudents: number;
    maxStudents?: number;
    coefficient: number;
    description?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface ClassCoefficientRuleFormData {
    minStudents: number;
    maxStudents?: number;
    coefficient: number;
    description?: string;
}

// Report types for UC4
export interface ReportRequest {
    type: 'teacher' | 'department' | 'university';
    academicYear: string;
    teacherId?: string;
    departmentId?: string;
}

export interface ReportResponse {
    type: string;
    academicYear: string;
    data: any;
    summary: {
        totalAmount: number;
        totalTeachers: number;
        totalClasses: number;
        averagePaymentPerTeacher?: number;
        totalDepartments?: number;
    };
}

export interface TeacherReportData {
    teacher: Teacher;
    academicYear: string;
    semesters: Array<{
        semester: Semester;
        amount: number;
        calculation: PaymentCalculationDetail[];
        calculatedAt: Date;
    }>;
    totalAmount: number;
    totalClasses: number;
}

export interface DepartmentReportData {
    department: Department;
    academicYear: string;
    teachers: TeacherReportData[];
    totalAmount: number;
    totalTeachers: number;
    totalClasses: number;
}

export interface UniversityReportData {
    departmentStats: Array<{
        department: Department;
        teacherCount: number;
        totalAmount: number;
        averageAmount: number;
    }>;
    degreeStats: Array<{
        degree: Degree;
        teacherCount: number;
        totalAmount: number;
        totalClasses: number;
        averageAmount: number;
    }>;
    topTeachers: Array<{
        teacher: Teacher;
        totalAmount: number;
        totalClasses: number;
        semesters: Array<{
            semester: Semester;
            amount: number;
        }>;
    }>;
    paymentsByMonth: Array<{
        month: number;
        totalAmount: number;
        teacherCount: number;
        paymentCount: number;
    }>;
} 