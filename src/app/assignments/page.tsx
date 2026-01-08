'use client';

import { useState, useEffect } from 'react';
import { Search, Trash2, UserCheck, Users, BookOpen, Calendar, CheckCircle, AlertCircle, X } from 'lucide-react';
import Layout from '@/components/Layout';
import { useApiTeacherManagement } from '@/contexts/ApiTeacherManagementContext';
import { useApiClassManagement } from '@/contexts/ApiClassManagementContext';

interface ConfirmationModal {
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    onConfirm: () => void;
    onCancel: () => void;
    type: 'info' | 'success' | 'warning' | 'error';
}

interface NotificationToast {
    isOpen: boolean;
    title: string;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    duration?: number;
}

export default function AssignmentsPage() {
    const { state: teacherState, loadTeachers } = useApiTeacherManagement();
    const { state: classState, addAssignment, deleteAssignment, loadClasses, loadSubjects, loadSemesters, loadAssignments } = useApiClassManagement();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSemester, setSelectedSemester] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // all, assigned, unassigned

    // Confirmation modal state
    const [confirmModal, setConfirmModal] = useState<ConfirmationModal>({
        isOpen: false,
        title: '',
        message: '',
        confirmText: 'Xác nhận',
        cancelText: 'Hủy',
        onConfirm: () => { },
        onCancel: () => { },
        type: 'info'
    });

    // Notification toast state
    const [notification, setNotification] = useState<NotificationToast>({
        isOpen: false,
        title: '',
        message: '',
        type: 'info',
        duration: 3000
    });

    // Auto hide notification
    useEffect(() => {
        if (notification.isOpen && notification.duration) {
            const timer = setTimeout(() => {
                setNotification(prev => ({ ...prev, isOpen: false }));
            }, notification.duration);
            return () => clearTimeout(timer);
        }
    }, [notification.isOpen, notification.duration]);

    // Helper functions for modals
    const showConfirm = (config: Omit<ConfirmationModal, 'isOpen'>) => {
        setConfirmModal({ ...config, isOpen: true });
    };

    const showNotification = (config: Omit<NotificationToast, 'isOpen'>) => {
        setNotification({ ...config, isOpen: true });
    };

    const closeConfirm = () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                await Promise.all([
                    loadTeachers(),
                    loadClasses(),
                    loadSubjects(),
                    loadSemesters(),
                    loadAssignments()
                ]);
            } catch (error) {
                console.error('Error loading data:', error);
                showNotification({
                    title: 'Lỗi tải dữ liệu',
                    message: 'Có lỗi xảy ra khi tải dữ liệu!',
                    type: 'error'
                });
            }
        };
        loadData();
    }, []);

    // Check if class has assigned teacher
    const hasAssignedTeacher = (classId: string) => {
        return classState.assignments.some(assignment => assignment.classId === classId);
    };

    // Get assigned teacher for a class
    const getAssignedTeacher = (classId: string) => {
        const assignment = classState.assignments.find(assignment => assignment.classId === classId);
        if (!assignment) return null;
        return teacherState.teachers.find(teacher => teacher.id === assignment.teacherId);
    };

    // Get assignment for a class
    const getAssignment = (classId: string) => {
        return classState.assignments.find(assignment => assignment.classId === classId);
    };

    // Check if a semester is completed/past
    const isSemesterCompleted = (semesterId: string) => {
        const semester = classState.semesters.find(s => s.id === semesterId);
        return semester?.isCompleted || false;
    };

    // Check if assignments can be modified for a class
    const canModifyAssignment = (classId: string) => {
        const classItem = classState.classes.find(c => c.id === classId);
        if (!classItem) return false;
        return !isSemesterCompleted(classItem.semesterId);
    };

    // Handle teacher assignment change
    const handleTeacherChange = async (classId: string, teacherId: string, previousTeacherId: string = '') => {
        // Check if modifications are allowed for this class
        if (!canModifyAssignment(classId)) {
            const classItem = classState.classes.find(c => c.id === classId);
            const semester = classState.semesters.find(s => s.id === classItem?.semesterId);
            showNotification({
                title: 'Không thể phân công',
                message: `Không thể phân công giảng viên cho kì đã kết thúc (${semester?.name} ${semester?.academicYear})`,
                type: 'warning'
            });

            // Reset dropdown to previous value
            const dropdown = document.querySelector(`select[data-class-id="${classId}"]`) as HTMLSelectElement;
            if (dropdown) dropdown.value = previousTeacherId;
            return;
        }

        try {
            console.log('Updating teacher assignment:', { classId, teacherId, previousTeacherId });

            // If no teacher selected (removing assignment)
            if (teacherId === '') {
                const existingAssignment = getAssignment(classId);
                if (existingAssignment) {
                    console.log('Found existing assignment to remove:', existingAssignment);

                    showConfirm({
                        title: 'Bỏ gán giảng viên',
                        message: 'Bạn có chắc chắn muốn bỏ gán giảng viên khỏi lớp này không?',
                        confirmText: 'Bỏ gán',
                        cancelText: 'Hủy',
                        type: 'warning',
                        onConfirm: async () => {
                            try {
                                console.log('Attempting to delete assignment:', existingAssignment.id);
                                await deleteAssignment(existingAssignment.id);
                                console.log('Assignment deleted successfully');
                                showNotification({
                                    title: 'Thành công',
                                    message: 'Đã bỏ gán giảng viên khỏi lớp',
                                    type: 'success'
                                });
                                closeConfirm();
                            } catch (error: any) {
                                console.error('Error deleting assignment:', error);
                                console.error('Assignment that failed to delete:', existingAssignment);

                                let errorMessage = 'Có lỗi xảy ra khi bỏ gán giảng viên';
                                if (error.message) {
                                    errorMessage = error.message;
                                }

                                showNotification({
                                    title: 'Lỗi',
                                    message: errorMessage,
                                    type: 'error'
                                });
                                // Reset dropdown
                                const dropdown = document.querySelector(`select[data-class-id="${classId}"]`) as HTMLSelectElement;
                                if (dropdown) dropdown.value = previousTeacherId;
                                closeConfirm();
                            }
                        },
                        onCancel: () => {
                            // Reset dropdown to previous value
                            const dropdown = document.querySelector(`select[data-class-id="${classId}"]`) as HTMLSelectElement;
                            if (dropdown) dropdown.value = previousTeacherId;
                            closeConfirm();
                        }
                    });
                } else {
                    console.log('No existing assignment found for class:', classId);
                }
                return;
            }

            // Get teacher and class info for confirmation
            const teacher = teacherState.teachers.find(t => t.id === teacherId);
            const classInfo = classState.classes.find(c => c.id === classId);

            if (!teacher || !classInfo) {
                console.error('Teacher or class not found:', { teacherId, classId });
                showNotification({
                    title: 'Lỗi',
                    message: 'Không tìm thấy thông tin giảng viên hoặc lớp!',
                    type: 'error'
                });
                return;
            }

            console.log('Found teacher and class:', { teacher: teacher.fullName, class: classInfo.className });

            // Show confirmation dialog
            showConfirm({
                title: 'Xác nhận gán giảng viên',
                message: `Bạn có chắc chắn muốn gán giảng viên này vào lớp?\n\n👨‍🏫 Giảng viên: ${teacher.employeeCode} - ${teacher.fullName}\n📚 Lớp: ${classInfo.classCode} - ${classInfo.className}\n🏫 Học phần: ${getSubjectCode(classInfo.subjectId)} - ${getSubjectName(classInfo.subjectId)}`,
                confirmText: 'Gán giảng viên',
                cancelText: 'Hủy',
                type: 'info',
                onConfirm: async () => {
                    try {
                        // Remove existing assignment if any
                        const existingAssignment = getAssignment(classId);
                        if (existingAssignment) {
                            console.log('Removing existing assignment before creating new one:', existingAssignment);
                            await deleteAssignment(existingAssignment.id);
                            console.log('Existing assignment removed successfully');
                        }

                        // Create new assignment
                        const assignmentData = {
                            classId: classId,
                            teacherId: teacherId,
                            role: 'Giảng viên chính' as 'Giảng viên chính' | 'Trợ giảng' | 'Phụ trách',
                            assignedDate: new Date().toISOString().split('T')[0]
                        };
                        console.log('Creating new assignment:', assignmentData);
                        await addAssignment(assignmentData);
                        console.log('New assignment created successfully');

                        showNotification({
                            title: 'Gán thành công!',
                            message: `${teacher.fullName} đã được gán dạy lớp ${classInfo.classCode}`,
                            type: 'success'
                        });
                        closeConfirm();
                    } catch (error: any) {
                        console.error('Error updating teacher assignment:', error);

                        // Reset dropdown to previous value on error
                        const dropdown = document.querySelector(`select[data-class-id="${classId}"]`) as HTMLSelectElement;
                        if (dropdown) dropdown.value = previousTeacherId;

                        let errorMessage = 'Có lỗi xảy ra khi gán giảng viên';
                        if (error.message) {
                            errorMessage = error.message;
                        }

                        showNotification({
                            title: 'Lỗi gán giảng viên',
                            message: errorMessage,
                            type: 'error'
                        });
                        closeConfirm();
                    }
                },
                onCancel: () => {
                    // Reset dropdown to previous value
                    const dropdown = document.querySelector(`select[data-class-id="${classId}"]`) as HTMLSelectElement;
                    if (dropdown) dropdown.value = previousTeacherId;
                    closeConfirm();
                }
            });

        } catch (error: any) {
            console.error('Error updating teacher assignment:', error);

            showNotification({
                title: 'Lỗi',
                message: error.message || 'Có lỗi xảy ra khi cập nhật phân công giảng viên',
                type: 'error'
            });
        }
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedSemester('');
        setStatusFilter('all');
    };

    const getSubjectName = (subjectId: string) => {
        const subject = classState.subjects.find(s => s.id === subjectId);
        return subject?.name || 'N/A';
    };

    const getSubjectCode = (subjectId: string) => {
        const subject = classState.subjects.find(s => s.id === subjectId);
        return subject?.code || 'N/A';
    };

    const getSemesterName = (semesterId: string) => {
        const semester = classState.semesters.find(s => s.id === semesterId);
        return semester ? `${semester.name} ${semester.academicYear}` : 'N/A';
    };

    const filteredClasses = classState.classes
        .filter(classItem => {
            const subject = classState.subjects.find(s => s.id === classItem.subjectId);
            const semester = classState.semesters.find(s => s.id === classItem.semesterId);
            const isAssigned = hasAssignedTeacher(classItem.id);
            const assignedTeacher = getAssignedTeacher(classItem.id);

            // Text search filter
            const matchesSearch = classItem.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
                classItem.classCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (subject?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (semester?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (assignedTeacher?.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (assignedTeacher?.employeeCode || '').toLowerCase().includes(searchTerm.toLowerCase());

            // Semester filter
            const matchesSemester = !selectedSemester || classItem.semesterId === selectedSemester;

            // Status filter
            const matchesStatus = statusFilter === 'all' ||
                (statusFilter === 'assigned' && isAssigned) ||
                (statusFilter === 'unassigned' && !isAssigned);

            return matchesSearch && matchesSemester && matchesStatus;
        })
        .sort((a, b) => {
            const isCompletedA = isSemesterCompleted(a.semesterId);
            const isCompletedB = isSemesterCompleted(b.semesterId);

            // Lớp đang hoạt động (chưa kết thúc) lên trên, lớp đã kết thúc xuống dưới
            if (!isCompletedA && isCompletedB) return -1;
            if (isCompletedA && !isCompletedB) return 1;

            // Nếu cùng trạng thái, sắp xếp theo tên lớp
            return a.className.localeCompare(b.className);
        });

    // Statistics
    const totalClasses = classState.classes.length;
    const assignedClasses = classState.classes.filter(c => hasAssignedTeacher(c.id)).length;
    const unassignedClasses = totalClasses - assignedClasses;
    const totalTeachers = new Set(classState.assignments.map(a => a.teacherId)).size;

    // Current semester statistics
    const currentClasses = classState.classes.filter(c => !isSemesterCompleted(c.semesterId));
    const currentAssignedClasses = currentClasses.filter(c => hasAssignedTeacher(c.id)).length;
    const currentUnassignedClasses = currentClasses.length - currentAssignedClasses;

    return (
        <Layout
            title="Phân công Giảng viên"
            subtitle="Quản lý phân công giảng viên cho các lớp học phần"
        >
            <div className="p-6">
                {/* Header Actions */}
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-6 gap-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm lớp học phần, giảng viên..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                            />
                        </div>

                        <select
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">Tất cả học kì</option>
                            {classState.semesters.map((semester) => (
                                <option key={semester.id} value={semester.id}>
                                    {semester.name} {semester.academicYear}
                                </option>
                            ))}
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="assigned">Đã có giảng viên</option>
                            <option value="unassigned">Chưa có giảng viên</option>
                        </select>

                        {(searchTerm || selectedSemester || statusFilter !== 'all') && (
                            <button
                                onClick={clearFilters}
                                className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                            >
                                <X className="w-4 h-4" />
                                <span>Xóa filter</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <BookOpen className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng lớp học phần</p>
                                <div className="flex items-baseline">
                                    <p className="text-2xl font-bold text-blue-600">{currentClasses.length}</p>
                                    <p className="text-lg text-gray-500 ml-1">/ {totalClasses}</p>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    {totalClasses - currentClasses.length} lớp đã kết thúc
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <CheckCircle className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Đã có giảng viên</p>
                                <p className="text-2xl font-bold text-gray-900">{assignedClasses}</p>
                                <p className="text-xs text-gray-500">Kì hiện tại: {currentAssignedClasses}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <AlertCircle className="w-6 h-6 text-orange-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Chưa có giảng viên</p>
                                <p className="text-2xl font-bold text-gray-900">{unassignedClasses}</p>
                                <p className="text-xs text-gray-500">Kì hiện tại: {currentUnassignedClasses}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <Users className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">GV được phân công</p>
                                <p className="text-2xl font-bold text-gray-900">{totalTeachers}</p>
                                <p className="text-xs text-gray-500">Tất cả các kì</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Legend for semester status */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center mb-2">
                        <AlertCircle className="w-5 h-5 text-blue-600 mr-2" />
                        <h3 className="text-sm font-medium text-blue-800">Thông tin quan trọng</h3>
                    </div>
                    <div className="text-sm text-blue-700 space-y-1">
                        <p>• <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full mr-2"><Calendar className="w-3 h-3 mr-1" />Kì hiện tại</span> Được ưu tiên hiển thị ở phía trên - Có thể phân công và chỉnh sửa giảng viên</p>
                        <p>• <span className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full mr-2"><Calendar className="w-3 h-3 mr-1" />Kì đã kết thúc</span> Hiển thị ở phía dưới - Chỉ xem thông tin, không thể chỉnh sửa</p>
                    </div>
                </div>

                {/* Classes Table with Teacher Assignment */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {/* Table Header with sorting info */}
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-medium text-gray-900">Danh sách phân công giảng viên</h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <div className="flex items-center">
                                    <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
                                    <span>Kì hiện tại (ưu tiên hiển thị)</span>
                                </div>
                                <div className="flex items-center">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full mr-2"></div>
                                    <span>Kì đã kết thúc</span>
                                </div>
                            </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                            💡 Lớp của kì hiện tại được ưu tiên hiển thị ở phía trên danh sách và có thể chỉnh sửa phân công
                        </p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thông tin lớp
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Học phần
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Kì học
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Giảng viên
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Trạng thái
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Số SV
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredClasses.map((classItem) => {
                                    const isAssigned = hasAssignedTeacher(classItem.id);
                                    const assignedTeacher = getAssignedTeacher(classItem.id);
                                    const isCompleted = isSemesterCompleted(classItem.semesterId);

                                    return (
                                        <tr key={classItem.id} className={`hover:bg-gray-50 ${isCompleted ? 'opacity-75 bg-gray-25' : ''}`}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-1">
                                                        <div className={`text-sm font-medium ${isCompleted ? 'text-gray-600' : 'text-gray-900'}`}>
                                                            {classItem.className}
                                                        </div>
                                                        <div className={`text-sm ${isCompleted ? 'text-gray-400' : 'text-gray-500'}`}>
                                                            {classItem.classCode}
                                                        </div>
                                                    </div>
                                                    {!isCompleted && (
                                                        <div className="ml-2">
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mr-1"></div>
                                                                Kì hiện tại
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    <span className="font-medium">{getSubjectCode(classItem.subjectId)}</span>
                                                    <div className="text-xs text-gray-500">{getSubjectName(classItem.subjectId)}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {isSemesterCompleted(classItem.semesterId) ? (
                                                    <span className="px-2 py-1 text-xs font-semibold bg-gray-100 text-gray-600 rounded-full flex items-center">
                                                        <Calendar className="w-3 h-3 mr-1" />
                                                        {getSemesterName(classItem.semesterId)} (Đã kết thúc)
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full flex items-center">
                                                        <Calendar className="w-3 h-3 mr-1" />
                                                        {getSemesterName(classItem.semesterId)}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {isSemesterCompleted(classItem.semesterId) ? (
                                                    // Read-only display for completed semesters
                                                    <div className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-600">
                                                        {assignedTeacher ? (
                                                            <span className="flex items-center">
                                                                <UserCheck className="w-4 h-4 mr-2 text-gray-500" />
                                                                {assignedTeacher.employeeCode} - {assignedTeacher.fullName}
                                                            </span>
                                                        ) : (
                                                            <span className="flex items-center text-gray-400">
                                                                <AlertCircle className="w-4 h-4 mr-2" />
                                                                Chưa phân công
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    // Editable dropdown for current/future semesters
                                                    <select
                                                        value={assignedTeacher?.id || ''}
                                                        onChange={(e) => handleTeacherChange(classItem.id, e.target.value, assignedTeacher?.id || '')}
                                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                                                        data-class-id={classItem.id}
                                                    >
                                                        <option value="">Chọn giảng viên</option>
                                                        {teacherState.teachers.map((teacher) => (
                                                            <option key={teacher.id} value={teacher.id}>
                                                                {teacher.employeeCode} - {teacher.fullName}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {isAssigned ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        <CheckCircle className="w-3 h-3 mr-1" />
                                                        Đã phân công
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                                        <AlertCircle className="w-3 h-3 mr-1" />
                                                        Chưa phân công
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                <div className="flex items-center">
                                                    <Users className="w-4 h-4 text-gray-400 mr-1" />
                                                    {classItem.studentCount}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                {isAssigned && !isSemesterCompleted(classItem.semesterId) && (
                                                    <button
                                                        onClick={() => handleTeacherChange(classItem.id, '', assignedTeacher?.id || '')}
                                                        className="text-red-600 hover:text-red-900 transition-colors"
                                                        title="Bỏ phân công"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                                {isAssigned && isSemesterCompleted(classItem.semesterId) && (
                                                    <span className="text-gray-400" title="Không thể sửa đổi kì đã kết thúc">
                                                        <Trash2 className="w-4 h-4" />
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {filteredClasses.length === 0 && (
                            <div className="text-center py-12">
                                <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">Không có lớp học phần</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm || selectedSemester || statusFilter !== 'all'
                                        ? 'Không tìm thấy lớp học phần nào phù hợp với bộ lọc hiện tại'
                                        : 'Chưa có lớp học phần nào để phân công'
                                    }
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Confirmation Modal */}
                {confirmModal.isOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
                            <div className="p-6">
                                <div className="flex items-center mb-4">
                                    {confirmModal.type === 'warning' && (
                                        <div className="flex-shrink-0 w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                                            <AlertCircle className="w-6 h-6 text-orange-600" />
                                        </div>
                                    )}
                                    {confirmModal.type === 'info' && (
                                        <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <UserCheck className="w-6 h-6 text-blue-600" />
                                        </div>
                                    )}
                                    <div className="ml-3">
                                        <h3 className="text-lg font-medium text-gray-900">
                                            {confirmModal.title}
                                        </h3>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <p className="text-sm text-gray-600 whitespace-pre-line">
                                        {confirmModal.message}
                                    </p>
                                </div>

                                <div className="flex justify-end space-x-3">
                                    <button
                                        onClick={confirmModal.onCancel}
                                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                    >
                                        {confirmModal.cancelText}
                                    </button>
                                    <button
                                        onClick={confirmModal.onConfirm}
                                        className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${confirmModal.type === 'warning'
                                            ? 'bg-orange-600 hover:bg-orange-700'
                                            : 'bg-blue-600 hover:bg-blue-700'
                                            }`}
                                    >
                                        {confirmModal.confirmText}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Notification Toast */}
                {notification.isOpen && (
                    <div className="fixed top-4 right-4 z-50 max-w-sm w-full">
                        <div className={`rounded-lg shadow-lg p-4 ${notification.type === 'success' ? 'bg-green-50 border-l-4 border-green-400' :
                            notification.type === 'error' ? 'bg-red-50 border-l-4 border-red-400' :
                                notification.type === 'warning' ? 'bg-orange-50 border-l-4 border-orange-400' :
                                    'bg-blue-50 border-l-4 border-blue-400'
                            }`}>
                            <div className="flex items-start">
                                <div className="flex-shrink-0">
                                    {notification.type === 'success' && (
                                        <CheckCircle className="w-5 h-5 text-green-400" />
                                    )}
                                    {notification.type === 'error' && (
                                        <X className="w-5 h-5 text-red-400" />
                                    )}
                                    {notification.type === 'warning' && (
                                        <AlertCircle className="w-5 h-5 text-orange-400" />
                                    )}
                                    {notification.type === 'info' && (
                                        <CheckCircle className="w-5 h-5 text-blue-400" />
                                    )}
                                </div>
                                <div className="ml-3 flex-1">
                                    <h3 className={`text-sm font-medium ${notification.type === 'success' ? 'text-green-800' :
                                        notification.type === 'error' ? 'text-red-800' :
                                            notification.type === 'warning' ? 'text-orange-800' :
                                                'text-blue-800'
                                        }`}>
                                        {notification.title}
                                    </h3>
                                    <p className={`mt-1 text-sm ${notification.type === 'success' ? 'text-green-700' :
                                        notification.type === 'error' ? 'text-red-700' :
                                            notification.type === 'warning' ? 'text-orange-700' :
                                                'text-blue-700'
                                        }`}>
                                        {notification.message}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setNotification(prev => ({ ...prev, isOpen: false }))}
                                    className={`ml-3 flex-shrink-0 ${notification.type === 'success' ? 'text-green-400 hover:text-green-600' :
                                        notification.type === 'error' ? 'text-red-400 hover:text-red-600' :
                                            notification.type === 'warning' ? 'text-orange-400 hover:text-orange-600' :
                                                'text-blue-400 hover:text-blue-600'
                                        }`}
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}