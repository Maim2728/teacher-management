'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
    Subject,
    Semester,
    Class,
    Assignment,
    SubjectFormData,
    SemesterFormData,
    ClassFormData,
    AssignmentFormData,
    ClassStatistics,
    Teacher
} from '@/types';

// Action types
type Action =
    // Subject actions
    | { type: 'ADD_SUBJECT'; payload: SubjectFormData }
    | { type: 'UPDATE_SUBJECT'; payload: { id: string; data: SubjectFormData } }
    | { type: 'DELETE_SUBJECT'; payload: string }
    // Semester actions
    | { type: 'ADD_SEMESTER'; payload: SemesterFormData }
    | { type: 'UPDATE_SEMESTER'; payload: { id: string; data: SemesterFormData } }
    | { type: 'DELETE_SEMESTER'; payload: string }
    // Class actions
    | { type: 'ADD_CLASS'; payload: ClassFormData }
    | { type: 'UPDATE_CLASS'; payload: { id: string; data: ClassFormData } }
    | { type: 'DELETE_CLASS'; payload: string }
    // Assignment actions
    | { type: 'ADD_ASSIGNMENT'; payload: AssignmentFormData }
    | { type: 'UPDATE_ASSIGNMENT'; payload: { id: string; data: AssignmentFormData } }
    | { type: 'DELETE_ASSIGNMENT'; payload: string }
    // Load data
    | { type: 'LOAD_DATA'; payload: { subjects: Subject[]; semesters: Semester[]; classes: Class[]; assignments: Assignment[] } };

// State type
interface State {
    subjects: Subject[];
    semesters: Semester[];
    classes: Class[];
    assignments: Assignment[];
}

// Context type
interface ClassManagementContextType {
    state: State;
    dispatch: React.Dispatch<Action>;
    // Helper functions
    addSubject: (data: SubjectFormData) => void;
    updateSubject: (id: string, data: SubjectFormData) => void;
    deleteSubject: (id: string) => void;
    addSemester: (data: SemesterFormData) => void;
    updateSemester: (id: string, data: SemesterFormData) => void;
    deleteSemester: (id: string) => void;
    addClass: (data: ClassFormData) => void;
    updateClass: (id: string, data: ClassFormData) => void;
    deleteClass: (id: string) => void;
    addAssignment: (data: AssignmentFormData) => void;
    updateAssignment: (id: string, data: AssignmentFormData) => void;
    deleteAssignment: (id: string) => void;
    getClassStatistics: (teachers: Teacher[]) => ClassStatistics;
    generateClassCode: (subjectCode: string, semesterName: string) => string;
}

// Initial state
const initialState: State = {
    subjects: [],
    semesters: [],
    classes: [],
    assignments: []
};

// Reducer
function classManagementReducer(state: State, action: Action): State {
    const now = new Date();

    switch (action.type) {
        case 'ADD_SUBJECT':
            return {
                ...state,
                subjects: [...state.subjects, {
                    id: uuidv4(),
                    ...action.payload,
                    createdAt: now,
                    updatedAt: now
                }]
            };

        case 'UPDATE_SUBJECT':
            return {
                ...state,
                subjects: state.subjects.map(subject =>
                    subject.id === action.payload.id
                        ? { ...subject, ...action.payload.data, updatedAt: now }
                        : subject
                )
            };

        case 'DELETE_SUBJECT':
            return {
                ...state,
                subjects: state.subjects.filter(subject => subject.id !== action.payload)
            };

        case 'ADD_SEMESTER':
            return {
                ...state,
                semesters: [...state.semesters, {
                    id: uuidv4(),
                    ...action.payload,
                    startDate: new Date(action.payload.startDate),
                    endDate: new Date(action.payload.endDate),
                    createdAt: now,
                    updatedAt: now
                }]
            };

        case 'UPDATE_SEMESTER':
            return {
                ...state,
                semesters: state.semesters.map(semester =>
                    semester.id === action.payload.id
                        ? {
                            ...semester,
                            ...action.payload.data,
                            startDate: new Date(action.payload.data.startDate),
                            endDate: new Date(action.payload.data.endDate),
                            updatedAt: now
                        }
                        : semester
                )
            };

        case 'DELETE_SEMESTER':
            return {
                ...state,
                semesters: state.semesters.filter(semester => semester.id !== action.payload)
            };

        case 'ADD_CLASS':
            return {
                ...state,
                classes: [...state.classes, {
                    id: uuidv4(),
                    ...action.payload,
                    createdAt: now,
                    updatedAt: now
                }]
            };

        case 'UPDATE_CLASS':
            return {
                ...state,
                classes: state.classes.map(classItem =>
                    classItem.id === action.payload.id
                        ? { ...classItem, ...action.payload.data, updatedAt: now }
                        : classItem
                )
            };

        case 'DELETE_CLASS':
            return {
                ...state,
                classes: state.classes.filter(classItem => classItem.id !== action.payload)
            };

        case 'ADD_ASSIGNMENT':
            return {
                ...state,
                assignments: [...state.assignments, {
                    id: uuidv4(),
                    ...action.payload,
                    assignedDate: new Date(action.payload.assignedDate),
                    createdAt: now,
                    updatedAt: now
                }]
            };

        case 'UPDATE_ASSIGNMENT':
            return {
                ...state,
                assignments: state.assignments.map(assignment =>
                    assignment.id === action.payload.id
                        ? {
                            ...assignment,
                            ...action.payload.data,
                            assignedDate: new Date(action.payload.data.assignedDate),
                            updatedAt: now
                        }
                        : assignment
                )
            };

        case 'DELETE_ASSIGNMENT':
            return {
                ...state,
                assignments: state.assignments.filter(assignment => assignment.id !== action.payload)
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
const ClassManagementContext = createContext<ClassManagementContextType | undefined>(undefined);

// Provider component
export function ClassManagementProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(classManagementReducer, initialState);

    // Load initial data (mock data for now)
    useEffect(() => {
        const mockSubjects: Subject[] = [
            {
                id: '1',
                code: 'CNTT101',
                name: 'Lập trình cơ bản',
                credits: 3,
                coefficient: 1.0,
                periods: 45,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '2',
                code: 'CNTT201',
                name: 'Cấu trúc dữ liệu và giải thuật',
                credits: 4,
                coefficient: 1.2,
                periods: 60,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '3',
                code: 'KT101',
                name: 'Kinh tế học đại cương',
                credits: 3,
                coefficient: 1.0,
                periods: 45,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '4',
                code: 'CNTT301',
                name: 'Phát triển ứng dụng Web',
                credits: 4,
                coefficient: 1.3,
                periods: 60,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        const mockSemesters: Semester[] = [
            {
                id: '1',
                name: 'HK1',
                academicYear: '2024-2025',
                startDate: new Date('2024-09-01'),
                endDate: new Date('2024-12-31'),
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '2',
                name: 'HK2',
                academicYear: '2024-2025',
                startDate: new Date('2025-01-15'),
                endDate: new Date('2025-05-31'),
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        const mockClasses: Class[] = [
            {
                id: '1',
                semesterId: '1',
                subjectId: '1',
                classCode: 'CNTT101.01',
                className: 'Lập trình cơ bản - Lớp 01',
                studentCount: 45,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '2',
                semesterId: '1',
                subjectId: '1',
                classCode: 'CNTT101.02',
                className: 'Lập trình cơ bản - Lớp 02',
                studentCount: 42,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '3',
                semesterId: '1',
                subjectId: '2',
                classCode: 'CNTT201.01',
                className: 'Cấu trúc dữ liệu - Lớp 01',
                studentCount: 38,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '4',
                semesterId: '2',
                subjectId: '4',
                classCode: 'CNTT301.01',
                className: 'Phát triển Web - Lớp 01',
                studentCount: 35,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        const mockAssignments: Assignment[] = [
            {
                id: '1',
                classId: '1',
                teacherId: '1', // Assuming teacher with id '1' exists
                role: 'Giảng viên chính',
                assignedDate: new Date('2024-01-15'),
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '2',
                classId: '2',
                teacherId: '2',
                role: 'Giảng viên chính',
                assignedDate: new Date('2024-01-20'),
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: '3',
                classId: '3',
                teacherId: '1',
                role: 'Trợ giảng',
                assignedDate: new Date('2024-02-01'),
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        dispatch({
            type: 'LOAD_DATA',
            payload: {
                subjects: mockSubjects,
                semesters: mockSemesters,
                classes: mockClasses,
                assignments: mockAssignments
            }
        });
    }, []);

    // Helper functions
    const addSubject = (data: SubjectFormData) => {
        dispatch({ type: 'ADD_SUBJECT', payload: data });
    };

    const updateSubject = (id: string, data: SubjectFormData) => {
        dispatch({ type: 'UPDATE_SUBJECT', payload: { id, data } });
    };

    const deleteSubject = (id: string) => {
        dispatch({ type: 'DELETE_SUBJECT', payload: id });
    };

    const addSemester = (data: SemesterFormData) => {
        dispatch({ type: 'ADD_SEMESTER', payload: data });
    };

    const updateSemester = (id: string, data: SemesterFormData) => {
        dispatch({ type: 'UPDATE_SEMESTER', payload: { id, data } });
    };

    const deleteSemester = (id: string) => {
        dispatch({ type: 'DELETE_SEMESTER', payload: id });
    };

    const addClass = (data: ClassFormData) => {
        const numberOfClasses = data.numberOfClasses || 1;
        const subject = state.subjects.find(s => s.id === data.subjectId);
        const semester = state.semesters.find(s => s.id === data.semesterId);

        if (!subject || !semester) return;

        // Lấy số lớp hiện có cho học phần này trong kì học này
        const existingClasses = state.classes.filter(c =>
            c.subjectId === data.subjectId && c.semesterId === data.semesterId
        );

        // Tạo nhiều lớp nếu numberOfClasses > 1
        for (let i = 1; i <= numberOfClasses; i++) {
            const classNumber = existingClasses.length + i;
            const classCode = data.classCode || `${subject.code}.${classNumber.toString().padStart(2, '0')}`;
            const className = data.className || `${subject.name} - Lớp ${classNumber.toString().padStart(2, '0')}`;

            const classData: ClassFormData = {
                semesterId: data.semesterId,
                subjectId: data.subjectId,
                classCode,
                className,
                studentCount: data.studentCount
            };

            dispatch({ type: 'ADD_CLASS', payload: classData });
        }
    };

    const updateClass = (id: string, data: ClassFormData) => {
        dispatch({ type: 'UPDATE_CLASS', payload: { id, data } });
    };

    const deleteClass = (id: string) => {
        dispatch({ type: 'DELETE_CLASS', payload: id });
    };

    const addAssignment = (data: AssignmentFormData) => {
        dispatch({ type: 'ADD_ASSIGNMENT', payload: data });
    };

    const updateAssignment = (id: string, data: AssignmentFormData) => {
        dispatch({ type: 'UPDATE_ASSIGNMENT', payload: { id, data } });
    };

    const deleteAssignment = (id: string) => {
        dispatch({ type: 'DELETE_ASSIGNMENT', payload: id });
    };

    const generateClassCode = (subjectCode: string, semesterName: string): string => {
        const existingClasses = state.classes.filter(c => {
            const subject = state.subjects.find(s => s.id === c.subjectId);
            const semester = state.semesters.find(s => s.id === c.semesterId);
            return subject?.code === subjectCode && semester?.name === semesterName;
        });

        const nextNumber = existingClasses.length + 1;
        return `${subjectCode}.${nextNumber.toString().padStart(2, '0')}`;
    };

    const getClassStatistics = (teachers: Teacher[]): ClassStatistics => {
        const totalClasses = state.classes.length;
        const totalSubjects = state.subjects.length;
        const totalSemesters = state.semesters.length;

        // Classes by semester
        const classesBySemester = state.semesters.map(semester => ({
            semester,
            count: state.classes.filter(c => c.semesterId === semester.id).length
        }));

        // Classes by subject
        const classesBySubject = state.subjects.map(subject => ({
            subject,
            count: state.classes.filter(c => c.subjectId === subject.id).length
        }));

        // Average students per class
        const averageStudentsPerClass = totalClasses > 0
            ? Math.round(state.classes.reduce((sum, c) => sum + c.studentCount, 0) / totalClasses)
            : 0;

        // Teaching load
        const teachingLoad = teachers.map(teacher => {
            const assignedClasses = state.assignments.filter(a => a.teacherId === teacher.id);
            const classCount = assignedClasses.length;
            const totalStudents = assignedClasses.reduce((sum, assignment) => {
                const classItem = state.classes.find(c => c.id === assignment.classId);
                return sum + (classItem?.studentCount || 0);
            }, 0);

            return {
                teacher,
                classCount,
                totalStudents
            };
        }).filter(load => load.classCount > 0);

        return {
            totalClasses,
            totalSubjects,
            totalSemesters,
            classesBySemester,
            classesBySubject,
            averageStudentsPerClass,
            teachingLoad
        };
    };

    return (
        <ClassManagementContext.Provider value={{
            state,
            dispatch,
            addSubject,
            updateSubject,
            deleteSubject,
            addSemester,
            updateSemester,
            deleteSemester,
            addClass,
            updateClass,
            deleteClass,
            addAssignment,
            updateAssignment,
            deleteAssignment,
            getClassStatistics,
            generateClassCode
        }}>
            {children}
        </ClassManagementContext.Provider>
    );
}

// Hook to use the context
export function useClassManagement() {
    const context = useContext(ClassManagementContext);
    if (context === undefined) {
        throw new Error('useClassManagement must be used within a ClassManagementProvider');
    }
    return context;
} 