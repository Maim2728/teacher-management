'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { degreesApi, departmentsApi, teachersApi, ApiError } from '../lib/api';
import {
    Degree,
    Department,
    Teacher,
    DegreeFormData,
    DepartmentFormData,
    TeacherFormData,
    TeacherStatistics
} from '@/types';

// State type
interface State {
    degrees: Degree[];
    departments: Department[];
    teachers: Teacher[];
    loading: boolean;
    error: string | null;
}

// Context type
interface ApiTeacherManagementContextType {
    state: State;
    // Degree functions
    loadDegrees: () => Promise<void>;
    addDegree: (data: DegreeFormData) => Promise<void>;
    updateDegree: (id: string, data: DegreeFormData) => Promise<void>;
    deleteDegree: (id: string) => Promise<void>;
    // Department functions
    loadDepartments: () => Promise<void>;
    addDepartment: (data: DepartmentFormData) => Promise<void>;
    updateDepartment: (id: string, data: DepartmentFormData) => Promise<void>;
    deleteDepartment: (id: string) => Promise<void>;
    // Teacher functions
    loadTeachers: () => Promise<void>;
    addTeacher: (data: TeacherFormData) => Promise<void>;
    updateTeacher: (id: string, data: TeacherFormData) => Promise<void>;
    deleteTeacher: (id: string) => Promise<void>;
    // Helper functions
    getTeacherStatistics: () => TeacherStatistics;
    generateEmployeeCode: () => string;
    // Utility functions
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

// Initial state
const initialState: State = {
    degrees: [],
    departments: [],
    teachers: [],
    loading: false,
    error: null
};

// Context
const ApiTeacherManagementContext = createContext<ApiTeacherManagementContextType | undefined>(undefined);

// Provider component
export function ApiTeacherManagementProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<State>(initialState);

    // Utility functions
    const setLoading = (loading: boolean) => {
        setState(prev => ({ ...prev, loading }));
    };

    const setError = (error: string | null) => {
        setState(prev => ({ ...prev, error }));
    };

    // Degree functions
    const loadDegrees = async () => {
        try {
            setLoading(true);
            setError(null);
            const degrees = await degreesApi.getAll();
            setState(prev => ({ ...prev, degrees }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to load degrees';
            setError(errorMessage);
            console.error('Error loading degrees:', error);
        } finally {
            setLoading(false);
        }
    };

    const addDegree = async (data: DegreeFormData) => {
        try {
            setLoading(true);
            setError(null);
            const newDegree = await degreesApi.create(data);
            setState(prev => ({
                ...prev,
                degrees: [...prev.degrees, newDegree]
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to add degree';
            setError(errorMessage);
            console.error('Error adding degree:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateDegree = async (id: string, data: DegreeFormData) => {
        try {
            setLoading(true);
            setError(null);
            const updatedDegree = await degreesApi.update(id, data);
            setState(prev => ({
                ...prev,
                degrees: prev.degrees.map(degree =>
                    degree.id === id ? updatedDegree : degree
                )
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to update degree';
            setError(errorMessage);
            console.error('Error updating degree:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const deleteDegree = async (id: string) => {
        try {
            setLoading(true);
            setError(null);
            await degreesApi.delete(id);
            setState(prev => ({
                ...prev,
                degrees: prev.degrees.filter(degree => degree.id !== id)
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to delete degree';
            setError(errorMessage);
            console.error('Error deleting degree:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Department functions
    const loadDepartments = async () => {
        try {
            setLoading(true);
            setError(null);
            const departments = await departmentsApi.getAll();
            setState(prev => ({ ...prev, departments }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to load departments';
            setError(errorMessage);
            console.error('Error loading departments:', error);
        } finally {
            setLoading(false);
        }
    };

    const addDepartment = async (data: DepartmentFormData) => {
        try {
            setLoading(true);
            setError(null);
            const newDepartment = await departmentsApi.create(data);
            setState(prev => ({
                ...prev,
                departments: [...prev.departments, newDepartment]
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to add department';
            setError(errorMessage);
            console.error('Error adding department:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateDepartment = async (id: string, data: DepartmentFormData) => {
        try {
            setLoading(true);
            setError(null);
            const updatedDepartment = await departmentsApi.update(id, data);
            setState(prev => ({
                ...prev,
                departments: prev.departments.map(department =>
                    department.id === id ? updatedDepartment : department
                )
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to update department';
            setError(errorMessage);
            console.error('Error updating department:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const deleteDepartment = async (id: string) => {
        try {
            setLoading(true);
            setError(null);
            await departmentsApi.delete(id);
            setState(prev => ({
                ...prev,
                departments: prev.departments.filter(department => department.id !== id)
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to delete department';
            setError(errorMessage);
            console.error('Error deleting department:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Teacher functions
    const loadTeachers = async () => {
        try {
            setLoading(true);
            setError(null);
            const teachers = await teachersApi.getAll();
            setState(prev => ({ ...prev, teachers }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to load teachers';
            setError(errorMessage);
            console.error('Error loading teachers:', error);
        } finally {
            setLoading(false);
        }
    };

    const addTeacher = async (data: TeacherFormData) => {
        try {
            setLoading(true);
            setError(null);
            const newTeacher = await teachersApi.create(data);
            setState(prev => ({
                ...prev,
                teachers: [...prev.teachers, newTeacher]
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to add teacher';
            setError(errorMessage);
            console.error('Error adding teacher:', error);
            // Create a proper error object with message for UI handling
            const formattedError = new Error(errorMessage);
            formattedError.name = 'ValidationError';
            throw formattedError;
        } finally {
            setLoading(false);
        }
    };

    const updateTeacher = async (id: string, data: TeacherFormData) => {
        try {
            setLoading(true);
            setError(null);
            const updatedTeacher = await teachersApi.update(id, data);
            setState(prev => ({
                ...prev,
                teachers: prev.teachers.map(teacher =>
                    teacher.id === id ? updatedTeacher : teacher
                )
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to update teacher';
            setError(errorMessage);
            console.error('Error updating teacher:', error);
            // Create a proper error object with message for UI handling
            const formattedError = new Error(errorMessage);
            formattedError.name = 'ValidationError';
            throw formattedError;
        } finally {
            setLoading(false);
        }
    };

    const deleteTeacher = async (id: string) => {
        try {
            setLoading(true);
            setError(null);
            await teachersApi.delete(id);
            setState(prev => ({
                ...prev,
                teachers: prev.teachers.filter(teacher => teacher.id !== id)
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to delete teacher';
            setError(errorMessage);
            console.error('Error deleting teacher:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Helper functions
    const generateEmployeeCode = (): string => {
        const existingCodes = state.teachers.map(teacher => teacher.employeeCode);
        let counter = 1;
        let newCode: string;

        do {
            newCode = `GV${counter.toString().padStart(4, '0')}`;
            counter++;
        } while (existingCodes.includes(newCode));

        return newCode;
    };

    const getTeacherStatistics = (): TeacherStatistics => {
        const totalTeachers = state.teachers.length;

        // Calculate average age
        const currentYear = new Date().getFullYear();
        const ages = state.teachers.map(teacher => currentYear - new Date(teacher.dateOfBirth).getFullYear());
        const averageAge = ages.length > 0 ? Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length) : 0;

        // Age distribution
        const ageDistribution = [
            { ageRange: '20-30', count: ages.filter(age => age >= 20 && age <= 30).length },
            { ageRange: '31-40', count: ages.filter(age => age >= 31 && age <= 40).length },
            { ageRange: '41-50', count: ages.filter(age => age >= 41 && age <= 50).length },
            { ageRange: '51-60', count: ages.filter(age => age >= 51 && age <= 60).length },
            { ageRange: '60+', count: ages.filter(age => age > 60).length }
        ];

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

        return {
            totalTeachers,
            teachersByDepartment,
            teachersByDegree,
            averageAge,
            ageDistribution
        };
    };

    // Load initial data
    useEffect(() => {
        const loadInitialData = async () => {
            await Promise.all([
                loadDegrees(),
                loadDepartments(),
                loadTeachers()
            ]);
        };

        loadInitialData();
    }, []);

    const contextValue: ApiTeacherManagementContextType = {
        state,
        loadDegrees,
        addDegree,
        updateDegree,
        deleteDegree,
        loadDepartments,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        loadTeachers,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        getTeacherStatistics,
        generateEmployeeCode,
        setLoading,
        setError
    };

    return (
        <ApiTeacherManagementContext.Provider value={contextValue}>
            {children}
        </ApiTeacherManagementContext.Provider>
    );
}

// Hook to use the context
export function useApiTeacherManagement() {
    const context = useContext(ApiTeacherManagementContext);
    if (context === undefined) {
        throw new Error('useApiTeacherManagement must be used within an ApiTeacherManagementProvider');
    }
    return context;
} 