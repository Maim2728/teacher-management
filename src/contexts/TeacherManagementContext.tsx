'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
    Degree,
    Department,
    Teacher,
    DegreeFormData,
    DepartmentFormData,
    TeacherFormData,
    TeacherStatistics
} from '@/types';

// Action types
type Action =
    // Degree actions
    | { type: 'ADD_DEGREE'; payload: DegreeFormData }
    | { type: 'UPDATE_DEGREE'; payload: { id: string; data: DegreeFormData } }
    | { type: 'DELETE_DEGREE'; payload: string }
    // Department actions
    | { type: 'ADD_DEPARTMENT'; payload: DepartmentFormData }
    | { type: 'UPDATE_DEPARTMENT'; payload: { id: string; data: DepartmentFormData } }
    | { type: 'DELETE_DEPARTMENT'; payload: string }
    // Teacher actions
    | { type: 'ADD_TEACHER'; payload: TeacherFormData }
    | { type: 'UPDATE_TEACHER'; payload: { id: string; data: TeacherFormData } }
    | { type: 'DELETE_TEACHER'; payload: string }
    // Load data
    | { type: 'LOAD_DATA'; payload: { degrees: Degree[]; departments: Department[]; teachers: Teacher[] } };

// State type
interface State {
    degrees: Degree[];
    departments: Department[];
    teachers: Teacher[];
}

// Context type
interface TeacherManagementContextType {
    state: State;
    dispatch: React.Dispatch<Action>;
    // Helper functions
    addDegree: (data: DegreeFormData) => void;
    updateDegree: (id: string, data: DegreeFormData) => void;
    deleteDegree: (id: string) => void;
    addDepartment: (data: DepartmentFormData) => void;
    updateDepartment: (id: string, data: DepartmentFormData) => void;
    deleteDepartment: (id: string) => void;
    addTeacher: (data: TeacherFormData) => void;
    updateTeacher: (id: string, data: TeacherFormData) => void;
    deleteTeacher: (id: string) => void;
    getTeacherStatistics: () => TeacherStatistics;
    generateEmployeeCode: () => string;
}

// Initial state
const initialState: State = {
    degrees: [],
    departments: [],
    teachers: []
};

// Reducer
function teacherManagementReducer(state: State, action: Action): State {
    const now = new Date();

    switch (action.type) {
        case 'ADD_DEGREE':
            return {
                ...state,
                degrees: [...state.degrees, {
                    id: uuidv4(),
                    ...action.payload,
                    createdAt: now,
                    updatedAt: now
                }]
            };

        case 'UPDATE_DEGREE':
            return {
                ...state,
                degrees: state.degrees.map(degree =>
                    degree.id === action.payload.id
                        ? { ...degree, ...action.payload.data, updatedAt: now }
                        : degree
                )
            };

        case 'DELETE_DEGREE':
            return {
                ...state,
                degrees: state.degrees.filter(degree => degree.id !== action.payload)
            };

        case 'ADD_DEPARTMENT':
            return {
                ...state,
                departments: [...state.departments, {
                    id: uuidv4(),
                    ...action.payload,
                    createdAt: now,
                    updatedAt: now
                }]
            };

        case 'UPDATE_DEPARTMENT':
            return {
                ...state,
                departments: state.departments.map(department =>
                    department.id === action.payload.id
                        ? { ...department, ...action.payload.data, updatedAt: now }
                        : department
                )
            };

        case 'DELETE_DEPARTMENT':
            return {
                ...state,
                departments: state.departments.filter(department => department.id !== action.payload)
            };

        case 'ADD_TEACHER':
            return {
                ...state,
                teachers: [...state.teachers, {
                    id: uuidv4(),
                    ...action.payload,
                    employeeCode: action.payload.employeeCode || '',
                    dateOfBirth: new Date(action.payload.dateOfBirth),
                    createdAt: now,
                    updatedAt: now
                }]
            };

        case 'UPDATE_TEACHER':
            return {
                ...state,
                teachers: state.teachers.map(teacher =>
                    teacher.id === action.payload.id
                        ? {
                            ...teacher,
                            ...action.payload.data,
                            dateOfBirth: new Date(action.payload.data.dateOfBirth),
                            updatedAt: now
                        }
                        : teacher
                )
            };

        case 'DELETE_TEACHER':
            return {
                ...state,
                teachers: state.teachers.filter(teacher => teacher.id !== action.payload)
            };

        case 'LOAD_DATA':
            return {
                ...state,
                ...action.payload
            };

        default:
            return state;
    }
}

// Context
const TeacherManagementContext = createContext<TeacherManagementContextType | undefined>(undefined);

// Provider component
export function TeacherManagementProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(teacherManagementReducer, initialState);

    // Load initial data (mock data for now)
    useEffect(() => {
        const mockDegrees: Degree[] = [
            {
                id: '1',
                fullName: 'Tiến sĩ',
                abbreviation: 'TS',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '2',
                fullName: 'Thạc sĩ',
                abbreviation: 'ThS',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '3',
                fullName: 'Cử nhân',
                abbreviation: 'CN',
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        const mockDepartments: Department[] = [
            {
                id: '1',
                fullName: 'Khoa Công nghệ Thông tin',
                abbreviation: 'CNTT',
                description: 'Đào tạo và nghiên cứu trong lĩnh vực công nghệ thông tin',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '2',
                fullName: 'Khoa Kinh tế',
                abbreviation: 'KT',
                description: 'Đào tạo và nghiên cứu trong lĩnh vực kinh tế và quản trị',
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        const mockTeachers: Teacher[] = [
            {
                id: '1',
                employeeCode: 'GV001',
                fullName: 'Nguyễn Văn An',
                dateOfBirth: new Date('1985-05-15'),
                phone: '0123456789',
                email: 'nva@university.edu.vn',
                departmentId: '1',
                degreeId: '1',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '2',
                employeeCode: 'GV002',
                fullName: 'Trần Thị Bình',
                dateOfBirth: new Date('1980-03-20'),
                phone: '0987654321',
                email: 'ttb@university.edu.vn',
                departmentId: '1',
                degreeId: '2',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '3',
                employeeCode: 'GV003',
                fullName: 'Lê Minh Cường',
                dateOfBirth: new Date('1975-12-10'),
                phone: '0123987456',
                email: 'lmc@university.edu.vn',
                departmentId: '2',
                degreeId: '1',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '4',
                employeeCode: 'GV004',
                fullName: 'Phạm Thị Dung',
                dateOfBirth: new Date('1990-08-25'),
                phone: '0789123456',
                email: 'ptd@university.edu.vn',
                departmentId: '2',
                degreeId: '3',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '5',
                employeeCode: 'GV005',
                fullName: 'Hoàng Văn Em',
                dateOfBirth: new Date('1988-11-05'),
                phone: '0456789123',
                email: 'hve@university.edu.vn',
                departmentId: '1',
                degreeId: '2',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '6',
                employeeCode: 'GV006',
                fullName: 'Vũ Thị Phượng',
                dateOfBirth: new Date('1983-07-18'),
                phone: '0321654987',
                email: 'vtp@university.edu.vn',
                departmentId: '2',
                degreeId: '1',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '7',
                employeeCode: 'GV007',
                fullName: 'Đặng Quốc Gia',
                dateOfBirth: new Date('1970-01-30'),
                phone: '0654321789',
                email: 'dqg@university.edu.vn',
                departmentId: '1',
                degreeId: '1',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '8',
                employeeCode: 'GV008',
                fullName: 'Ngô Thị Hoa',
                dateOfBirth: new Date('1992-04-12'),
                phone: '0147258369',
                email: 'nth@university.edu.vn',
                departmentId: '2',
                degreeId: '3',
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        dispatch({
            type: 'LOAD_DATA',
            payload: {
                degrees: mockDegrees,
                departments: mockDepartments,
                teachers: mockTeachers
            }
        });
    }, []);

    // Helper functions
    const addDegree = (data: DegreeFormData) => {
        dispatch({ type: 'ADD_DEGREE', payload: data });
    };

    const updateDegree = (id: string, data: DegreeFormData) => {
        dispatch({ type: 'UPDATE_DEGREE', payload: { id, data } });
    };

    const deleteDegree = (id: string) => {
        dispatch({ type: 'DELETE_DEGREE', payload: id });
    };

    const addDepartment = (data: DepartmentFormData) => {
        dispatch({ type: 'ADD_DEPARTMENT', payload: data });
    };

    const updateDepartment = (id: string, data: DepartmentFormData) => {
        dispatch({ type: 'UPDATE_DEPARTMENT', payload: { id, data } });
    };

    const deleteDepartment = (id: string) => {
        dispatch({ type: 'DELETE_DEPARTMENT', payload: id });
    };

    const addTeacher = (data: TeacherFormData) => {
        const employeeCode = data.employeeCode || generateEmployeeCode();
        dispatch({ type: 'ADD_TEACHER', payload: { ...data, employeeCode } });
    };

    const updateTeacher = (id: string, data: TeacherFormData) => {
        dispatch({ type: 'UPDATE_TEACHER', payload: { id, data } });
    };

    const deleteTeacher = (id: string) => {
        dispatch({ type: 'DELETE_TEACHER', payload: id });
    };

    const generateEmployeeCode = (): string => {
        const existingCodes = state.teachers.map(t => t.employeeCode);
        let counter = 1;
        let code = `GV${counter.toString().padStart(3, '0')}`;

        while (existingCodes.includes(code)) {
            counter++;
            code = `GV${counter.toString().padStart(3, '0')}`;
        }

        return code;
    };

    const getTeacherStatistics = (): TeacherStatistics => {
        const totalTeachers = state.teachers.length;

        // Teachers by department
        const teachersByDepartment = state.departments.map(department => ({
            department,
            count: state.teachers.filter(teacher => teacher.departmentId === department.id).length
        }));

        // Teachers by degree
        const teachersByDegree = state.degrees.map(degree => ({
            degree,
            count: state.teachers.filter(teacher => teacher.degreeId === degree.id).length
        }));

        // Calculate average age
        const currentYear = new Date().getFullYear();
        const ages = state.teachers.map(teacher =>
            currentYear - teacher.dateOfBirth.getFullYear()
        );
        const averageAge = ages.length > 0 ? Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length) : 0;

        // Age distribution
        const ageRanges = [
            { label: 'Dưới 30', min: 0, max: 29 },
            { label: '30-39', min: 30, max: 39 },
            { label: '40-49', min: 40, max: 49 },
            { label: '50-59', min: 50, max: 59 },
            { label: 'Trên 60', min: 60, max: 200 }
        ];

        const ageDistribution = ageRanges.map(range => ({
            ageRange: range.label,
            count: ages.filter(age => age >= range.min && age <= range.max).length
        }));

        return {
            totalTeachers,
            teachersByDepartment,
            teachersByDegree,
            averageAge,
            ageDistribution
        };
    };

    const value: TeacherManagementContextType = {
        state,
        dispatch,
        addDegree,
        updateDegree,
        deleteDegree,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        getTeacherStatistics,
        generateEmployeeCode
    };

    return (
        <TeacherManagementContext.Provider value={value}>
            {children}
        </TeacherManagementContext.Provider>
    );
}

// Hook to use the context
export function useTeacherManagement() {
    const context = useContext(TeacherManagementContext);
    if (context === undefined) {
        throw new Error('useTeacherManagement must be used within a TeacherManagementProvider');
    }
    return context;
} 