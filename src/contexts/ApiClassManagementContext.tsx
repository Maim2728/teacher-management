'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { subjectsApi, semestersApi, classesApi, assignmentsApi, ApiError } from '../lib/api';
import {
    Subject,
    Semester,
    Class,
    Assignment,
    SubjectFormData,
    SemesterFormData,
    ClassFormData,
    AssignmentFormData
} from '@/types';

// State type
interface State {
    subjects: Subject[];
    semesters: Semester[];
    classes: Class[];
    assignments: Assignment[];
    loading: boolean;
    error: string | null;
}

// Context type
interface ApiClassManagementContextType {
    state: State;
    // Subject functions
    loadSubjects: () => Promise<void>;
    addSubject: (data: SubjectFormData) => Promise<void>;
    updateSubject: (id: string, data: SubjectFormData) => Promise<void>;
    deleteSubject: (id: string) => Promise<void>;
    // Semester functions
    loadSemesters: () => Promise<void>;
    addSemester: (data: SemesterFormData) => Promise<void>;
    updateSemester: (id: string, data: SemesterFormData) => Promise<void>;
    updateSemesterStatus: (id: string, isCompleted: boolean) => Promise<void>;
    deleteSemester: (id: string) => Promise<void>;
    // Class functions
    loadClasses: () => Promise<void>;
    addClass: (data: ClassFormData) => Promise<void>;
    updateClass: (id: string, data: ClassFormData) => Promise<void>;
    deleteClass: (id: string) => Promise<void>;
    // Assignment functions
    loadAssignments: () => Promise<void>;
    addAssignment: (data: AssignmentFormData) => Promise<void>;
    updateAssignment: (id: string, data: AssignmentFormData) => Promise<void>;
    deleteAssignment: (id: string) => Promise<void>;
    // Utility functions
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

// Initial state
const initialState: State = {
    subjects: [],
    semesters: [],
    classes: [],
    assignments: [],
    loading: false,
    error: null
};

// Context
const ApiClassManagementContext = createContext<ApiClassManagementContextType | undefined>(undefined);

// Provider component
export function ApiClassManagementProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<State>(initialState);

    // Utility functions
    const setLoading = (loading: boolean) => {
        setState(prev => ({ ...prev, loading }));
    };

    const setError = (error: string | null) => {
        setState(prev => ({ ...prev, error }));
    };

    // Subject functions
    const loadSubjects = async () => {
        try {
            setLoading(true);
            setError(null);
            const subjects = await subjectsApi.getAll();
            setState(prev => ({ ...prev, subjects }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to load subjects';
            setError(errorMessage);
            console.error('Error loading subjects:', error);
        } finally {
            setLoading(false);
        }
    };

    const addSubject = async (data: SubjectFormData) => {
        try {
            setLoading(true);
            setError(null);
            const newSubject = await subjectsApi.create(data);
            setState(prev => ({
                ...prev,
                subjects: [...prev.subjects, newSubject]
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to add subject';
            setError(errorMessage);
            console.error('Error adding subject:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateSubject = async (id: string, data: SubjectFormData) => {
        try {
            setLoading(true);
            setError(null);
            const updatedSubject = await subjectsApi.update(id, data);
            setState(prev => ({
                ...prev,
                subjects: prev.subjects.map(subject =>
                    subject.id === id ? updatedSubject : subject
                )
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to update subject';
            setError(errorMessage);
            console.error('Error updating subject:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const deleteSubject = async (id: string) => {
        try {
            setLoading(true);
            setError(null);
            await subjectsApi.delete(id);
            setState(prev => ({
                ...prev,
                subjects: prev.subjects.filter(subject => subject.id !== id)
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to delete subject';
            setError(errorMessage);
            console.error('Error deleting subject:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Semester functions
    const loadSemesters = async () => {
        try {
            setLoading(true);
            setError(null);
            const semesters = await semestersApi.getAll();
            setState(prev => ({ ...prev, semesters }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to load semesters';
            setError(errorMessage);
            console.error('Error loading semesters:', error);
        } finally {
            setLoading(false);
        }
    };

    const addSemester = async (data: SemesterFormData) => {
        try {
            setLoading(true);
            setError(null);
            const newSemester = await semestersApi.create(data);
            setState(prev => ({
                ...prev,
                semesters: [...prev.semesters, newSemester]
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to add semester';
            setError(errorMessage);
            console.error('Error adding semester:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateSemester = async (id: string, data: SemesterFormData) => {
        try {
            setLoading(true);
            setError(null);
            const updatedSemester = await semestersApi.update(id, data);
            setState(prev => ({
                ...prev,
                semesters: prev.semesters.map(semester =>
                    semester.id === id ? updatedSemester : semester
                )
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to update semester';
            setError(errorMessage);
            console.error('Error updating semester:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateSemesterStatus = async (id: string, isCompleted: boolean) => {
        await fetch(`/api/semesters/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isCompleted }),
        });
        await loadSemesters();
    };

    const deleteSemester = async (id: string) => {
        try {
            setLoading(true);
            setError(null);
            await semestersApi.delete(id);
            setState(prev => ({
                ...prev,
                semesters: prev.semesters.filter(semester => semester.id !== id)
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to delete semester';
            setError(errorMessage);
            console.error('Error deleting semester:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Class functions
    const loadClasses = async () => {
        try {
            setLoading(true);
            setError(null);
            const classes = await classesApi.getAll();
            setState(prev => ({ ...prev, classes }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to load classes';
            setError(errorMessage);
            console.error('Error loading classes:', error);
        } finally {
            setLoading(false);
        }
    };

    const addClass = async (data: ClassFormData) => {
        try {
            setLoading(true);
            setError(null);
            const newClasses = await classesApi.create(data);
            // Backend returns array of classes (for multiple class creation)
            const classesArray = Array.isArray(newClasses) ? newClasses : [newClasses];
            setState(prev => ({
                ...prev,
                classes: [...prev.classes, ...classesArray]
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to add class';
            setError(errorMessage);
            console.error('Error adding class:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateClass = async (id: string, data: ClassFormData) => {
        try {
            setLoading(true);
            setError(null);
            const updatedClass = await classesApi.update(id, data);
            setState(prev => ({
                ...prev,
                classes: prev.classes.map(classItem =>
                    classItem.id === id ? updatedClass : classItem
                )
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to update class';
            setError(errorMessage);
            console.error('Error updating class:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const deleteClass = async (id: string) => {
        try {
            setLoading(true);
            setError(null);
            await classesApi.delete(id);
            setState(prev => ({
                ...prev,
                classes: prev.classes.filter(classItem => classItem.id !== id)
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to delete class';
            setError(errorMessage);
            console.error('Error deleting class:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Assignment functions
    const loadAssignments = async () => {
        try {
            setLoading(true);
            setError(null);
            const assignments = await assignmentsApi.getAll();
            setState(prev => ({ ...prev, assignments }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to load assignments';
            setError(errorMessage);
            console.error('Error loading assignments:', error);
        } finally {
            setLoading(false);
        }
    };

    const addAssignment = async (data: AssignmentFormData) => {
        try {
            setLoading(true);
            setError(null);
            const newAssignment = await assignmentsApi.create(data);
            setState(prev => ({
                ...prev,
                assignments: [...prev.assignments, newAssignment]
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to add assignment';
            setError(errorMessage);
            console.error('Error adding assignment:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateAssignment = async (id: string, data: AssignmentFormData) => {
        try {
            setLoading(true);
            setError(null);
            const updatedAssignment = await assignmentsApi.update(id, data);
            setState(prev => ({
                ...prev,
                assignments: prev.assignments.map(assignment =>
                    assignment.id === id ? updatedAssignment : assignment
                )
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to update assignment';
            setError(errorMessage);
            console.error('Error updating assignment:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const deleteAssignment = async (id: string) => {
        try {
            setLoading(true);
            setError(null);
            await assignmentsApi.delete(id);
            setState(prev => ({
                ...prev,
                assignments: prev.assignments.filter(assignment => assignment.id !== id)
            }));
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : 'Failed to delete assignment';
            setError(errorMessage);
            console.error('Error deleting assignment:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Load initial data
    useEffect(() => {
        const loadInitialData = async () => {
            await Promise.all([
                loadSubjects(),
                loadSemesters(),
                loadClasses(),
                loadAssignments()
            ]);
        };

        loadInitialData();
    }, []);

    const contextValue: ApiClassManagementContextType = {
        state,
        loadSubjects,
        addSubject,
        updateSubject,
        deleteSubject,
        loadSemesters,
        addSemester,
        updateSemester,
        updateSemesterStatus,
        deleteSemester,
        loadClasses,
        addClass,
        updateClass,
        deleteClass,
        loadAssignments,
        addAssignment,
        updateAssignment,
        deleteAssignment,
        setLoading,
        setError
    };

    return (
        <ApiClassManagementContext.Provider value={contextValue}>
            {children}
        </ApiClassManagementContext.Provider>
    );
}

// Hook to use the context
export function useApiClassManagement() {
    const context = useContext(ApiClassManagementContext);
    if (context === undefined) {
        throw new Error('useApiClassManagement must be used within an ApiClassManagementProvider');
    }
    return context;
} 