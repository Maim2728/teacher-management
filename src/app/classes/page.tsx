'use client';

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { useApiClassManagement } from '@/contexts/ApiClassManagementContext';
import { Class, ClassFormData, Subject, Semester } from '@/types';
import { Search, Plus, Edit, Trash2, BookOpen, Users, X, Check, AlertCircle, CheckCircle, Wand2 } from 'lucide-react';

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

export default function ClassesPage() {
    const { state, addClass, updateClass, deleteClass, loadClasses, loadSubjects, loadSemesters } = useApiClassManagement();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSemester, setSelectedSemester] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClass, setEditingClass] = useState<Class | null>(null);
    const [formData, setFormData] = useState<ClassFormData>({
        semesterId: '',
        subjectId: '',
        classCode: '',
        className: '',
        studentCount: 30,
        numberOfClasses: 1
    });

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

    // Auto-generate class code and name when subject and semester are selected for single class
    useEffect(() => {
        if (formData.subjectId && formData.semesterId && formData.numberOfClasses === 1 && !editingClass) {
            const subject = state.subjects.find(s => s.id === formData.subjectId);
            if (subject) {
                // Find existing classes for this subject to determine next number
                const existingClasses = state.classes.filter(c =>
                    c.subjectId === formData.subjectId && c.semesterId === formData.semesterId
                );

                const nextNumber = existingClasses.length + 1;
                const paddedNumber = nextNumber.toString().padStart(2, '0');
                const generatedClassCode = `${subject.code}.${paddedNumber}`;
                const generatedClassName = `${subject.name} - Lớp ${paddedNumber}`;

                setFormData(prev => ({
                    ...prev,
                    classCode: generatedClassCode,
                    className: generatedClassName
                }));
            }
        }
    }, [formData.subjectId, formData.semesterId, formData.numberOfClasses, state.subjects, state.classes, editingClass]);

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
                    loadClasses(),
                    loadSubjects(),
                    loadSemesters()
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

    // Check if semester is active (current date is between start and end date)
    const isSemesterActive = (semesterId: string) => {
        const semester = state.semesters.find(s => s.id === semesterId);
        if (!semester) return false;

        const currentDate = new Date();
        const startDate = new Date(semester.startDate);
        const endDate = new Date(semester.endDate);

        return currentDate >= startDate && currentDate <= endDate;
    };

    // Get current active semester
    const getCurrentSemester = () => {
        const currentDate = new Date();
        const activeSemester = state.semesters.find(semester => {
            const startDate = new Date(semester.startDate);
            const endDate = new Date(semester.endDate);
            return currentDate >= startDate && currentDate <= endDate;
        });
        return activeSemester;
    };

    // Get the most recent semester if no active semester
    const getDefaultSemester = () => {
        const activeSemester = getCurrentSemester();
        if (activeSemester) {
            return activeSemester;
        }

        // If no active semester, get the most recent one
        const sortedSemesters = [...state.semesters].sort((a, b) =>
            new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
        );
        return sortedSemesters[0] || null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            console.log('Submitting form data:', formData);

            // Validation
            if (!formData.semesterId || !formData.subjectId || !formData.studentCount) {
                showNotification({
                    title: 'Lỗi validation',
                    message: 'Vui lòng điền đầy đủ thông tin bắt buộc',
                    type: 'error'
                });
                return;
            }

            if (editingClass) {
                await updateClass(editingClass.id, formData);
            } else {
                await addClass(formData);
            }
            handleCloseModal();
            showNotification({
                title: 'Thành công',
                message: editingClass ? 'Cập nhật lớp học phần thành công' : 'Thêm lớp học phần thành công',
                type: 'success'
            });
        } catch (error) {
            console.error('Error submitting class:', error);
            console.error('Form data that failed:', formData);

            let errorMessage = 'Có lỗi xảy ra khi lưu lớp học phần!';
            if (error instanceof Error) {
                errorMessage = error.message;
            }

            showNotification({
                title: 'Lỗi',
                message: errorMessage,
                type: 'error'
            });
        }
    };

    const handleEdit = (classItem: Class) => {
        setEditingClass(classItem);
        setFormData({
            semesterId: classItem.semesterId,
            subjectId: classItem.subjectId,
            classCode: classItem.classCode,
            className: classItem.className,
            studentCount: classItem.studentCount,
            numberOfClasses: 1
        });
        setIsModalOpen(true);
    };

    // Handle opening add new class modal
    const handleAddNewClass = () => {
        const defaultSemester = getDefaultSemester();
        setFormData({
            semesterId: defaultSemester?.id || '',
            subjectId: '',
            classCode: '',
            className: '',
            studentCount: 30,
            numberOfClasses: 1
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        const classToDelete = state.classes.find(c => c.id === id);
        if (!classToDelete) return;

        showConfirm({
            title: 'Xác nhận xóa',
            message: `Bạn có chắc chắn muốn xóa lớp "${classToDelete.className}"?\nHành động này không thể hoàn tác.`,
            confirmText: 'Xóa',
            cancelText: 'Hủy',
            type: 'warning',
            onConfirm: async () => {
                try {
                    await deleteClass(id);
                    showNotification({
                        title: 'Thành công',
                        message: 'Đã xóa lớp học phần',
                        type: 'success'
                    });
                    closeConfirm();
                } catch (error) {
                    console.error('Error deleting class:', error);
                    showNotification({
                        title: 'Lỗi',
                        message: 'Có lỗi xảy ra khi xóa lớp học phần!',
                        type: 'error'
                    });
                    closeConfirm();
                }
            },
            onCancel: () => {
                closeConfirm();
            }
        });
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingClass(null);
        // Reset form with default semester
        const defaultSemester = getDefaultSemester();
        setFormData({
            semesterId: defaultSemester?.id || '',
            subjectId: '',
            classCode: '',
            className: '',
            studentCount: 30,
            numberOfClasses: 1
        });
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedSemester('');
    };

    const getSubjectName = (subjectId: string) => {
        const subject = state.subjects.find((s: Subject) => s.id === subjectId);
        return subject?.name || 'N/A';
    };

    const getSubjectCode = (subjectId: string) => {
        const subject = state.subjects.find((s: Subject) => s.id === subjectId);
        return subject?.code || 'N/A';
    };

    const getSemesterName = (semesterId: string) => {
        const semester = state.semesters.find((s: Semester) => s.id === semesterId);
        return semester ? `${semester.name} ${semester.academicYear}` : 'N/A';
    };

    const filteredClasses = state.classes
        .filter(classItem => {
            const subject = state.subjects.find((s: Subject) => s.id === classItem.subjectId);
            const semester = state.semesters.find((s: Semester) => s.id === classItem.semesterId);

            // Text search filter
            const matchesSearch = classItem.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
                classItem.classCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (subject?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (semester?.name || '').toLowerCase().includes(searchTerm.toLowerCase());

            // Semester filter
            const matchesSemester = !selectedSemester || classItem.semesterId === selectedSemester;

            return matchesSearch && matchesSemester;
        })
        .sort((a, b) => {
            const isActiveA = isSemesterActive(a.semesterId);
            const isActiveB = isSemesterActive(b.semesterId);

            // Lớp đang mở (active) lên trên, lớp đã đóng (inactive) xuống dưới
            if (isActiveA && !isActiveB) return -1;
            if (!isActiveA && isActiveB) return 1;

            // Nếu cùng trạng thái, sắp xếp theo tên lớp
            return a.className.localeCompare(b.className);
        });

    // Statistics
    const totalClasses = state.classes.length;
    const activeClasses = state.classes.filter(c => isSemesterActive(c.semesterId)).length;
    const totalStudents = state.classes.reduce((sum, c) => sum + c.studentCount, 0);

    return (
        <Layout
            title="Quản lý Lớp học phần"
            subtitle="Quản lý thông tin các lớp học phần"
        >
            <div className="p-6">
                {/* Header Actions */}
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-6 gap-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm lớp học phần..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent w-64"
                            />
                        </div>

                        <select
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        >
                            <option value="">Tất cả học kì</option>
                            {state.semesters.map((semester) => (
                                <option key={semester.id} value={semester.id}>
                                    {semester.name} {semester.academicYear}
                                </option>
                            ))}
                        </select>

                        {(searchTerm || selectedSemester) && (
                            <button
                                onClick={clearFilters}
                                className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                            >
                                <X className="w-4 h-4" />
                                <span>Xóa filter</span>
                            </button>
                        )}
                    </div>
                    <button
                        onClick={handleAddNewClass}
                        className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Thêm lớp học phần</span>
                    </button>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <BookOpen className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng lớp học phần</p>
                                <p className="text-2xl font-bold text-gray-900">{totalClasses}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <CheckCircle className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Lớp đang hoạt động</p>
                                <div className="flex items-baseline">
                                    <p className="text-2xl font-bold text-green-600">{activeClasses}</p>
                                    <p className="text-lg text-gray-500 ml-1">/ {totalClasses}</p>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    {totalClasses - activeClasses} lớp đã đóng
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Users className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng sinh viên</p>
                                <p className="text-2xl font-bold text-gray-900">{totalStudents}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Classes Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {/* Table Header with sorting info */}
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-medium text-gray-900">Danh sách lớp học phần</h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <div className="flex items-center">
                                    <div className="w-2 h-2 bg-green-600 rounded-full mr-2"></div>
                                    <span>Lớp đang mở (ưu tiên hiển thị)</span>
                                </div>
                                <div className="flex items-center">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full mr-2"></div>
                                    <span>Lớp đã đóng</span>
                                </div>
                            </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                            💡 Lớp đang mở được ưu tiên hiển thị ở phía trên danh sách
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
                                    const isActive = isSemesterActive(classItem.semesterId);

                                    return (
                                        <tr key={classItem.id} className={`hover:bg-gray-50 ${!isActive ? 'opacity-75 bg-gray-25' : ''}`}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-1">
                                                        <div className={`text-sm font-medium ${isActive ? 'text-gray-900' : 'text-gray-600'}`}>
                                                            {classItem.className}
                                                        </div>
                                                        <div className={`text-sm ${isActive ? 'text-gray-500' : 'text-gray-400'}`}>
                                                            {classItem.classCode}
                                                        </div>
                                                    </div>
                                                    {isActive && (
                                                        <div className="ml-2">
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                                <div className="w-1.5 h-1.5 bg-green-600 rounded-full mr-1"></div>
                                                                Đang mở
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
                                                <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                                                    {getSemesterName(classItem.semesterId)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {isActive ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        <CheckCircle className="w-3 h-3 mr-1" />
                                                        Đang mở
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                        <AlertCircle className="w-3 h-3 mr-1" />
                                                        Đã đóng
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                <div className="flex items-center">
                                                    <Users className="w-4 h-4 text-gray-400 mr-1" />
                                                    {classItem.studentCount}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                <button
                                                    onClick={() => handleEdit(classItem)}
                                                    className="text-purple-600 hover:text-purple-900 transition-colors"
                                                    title="Chỉnh sửa"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(classItem.id)}
                                                    className="text-red-600 hover:text-red-900 transition-colors"
                                                    title="Xóa"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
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
                                    {searchTerm || selectedSemester
                                        ? 'Không tìm thấy lớp học phần nào phù hợp với bộ lọc hiện tại'
                                        : 'Bắt đầu bằng cách thêm lớp học phần mới'
                                    }
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Add/Edit Class Modal */}
                {isModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
                            <div className="p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">
                                    {editingClass ? 'Chỉnh sửa lớp học phần' : 'Thêm lớp học phần mới'}
                                </h3>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="semesterId" className="block text-sm font-medium text-gray-700 mb-1">
                                                Kì học
                                                {!editingClass && getCurrentSemester() && (
                                                    <span className="ml-2 text-xs text-green-600 font-normal">
                                                        (Tự động chọn kì đang mở)
                                                    </span>
                                                )}
                                            </label>
                                            <select
                                                id="semesterId"
                                                value={formData.semesterId}
                                                onChange={(e) => setFormData({ ...formData, semesterId: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            >
                                                <option value="">Chọn kì học</option>
                                                {state.semesters.map((semester) => {
                                                    const isActive = getCurrentSemester()?.id === semester.id;
                                                    return (
                                                        <option key={semester.id} value={semester.id}>
                                                            {semester.name} {semester.academicYear}
                                                            {isActive ? ' (Đang mở)' : ''}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                            {!editingClass && getCurrentSemester() && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                    💡 Hệ thống đã tự động chọn kì học đang hoạt động: {getCurrentSemester()?.name} {getCurrentSemester()?.academicYear}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="subjectId" className="block text-sm font-medium text-gray-700 mb-1">
                                                Học phần
                                            </label>
                                            <select
                                                id="subjectId"
                                                value={formData.subjectId}
                                                onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            >
                                                <option value="">Chọn học phần</option>
                                                {state.subjects.map((subject) => (
                                                    <option key={subject.id} value={subject.id}>
                                                        {subject.code} - {subject.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {(formData.numberOfClasses && formData.numberOfClasses === 1) && (
                                        <>
                                            <div>
                                                <label htmlFor="classCode" className="block text-sm font-medium text-gray-700 mb-1">
                                                    <div className="flex items-center">
                                                        <span>Mã lớp</span>
                                                        <div className="ml-2 flex items-center text-xs text-green-600">
                                                            <Wand2 className="w-3 h-3 mr-1" />
                                                            Tự động tạo
                                                        </div>
                                                    </div>
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        id="classCode"
                                                        value={formData.classCode}
                                                        placeholder={formData.classCode ? '' : 'Chọn học phần để tự động tạo mã...'}
                                                        className={`w-full px-3 py-2 rounded-lg font-medium ${formData.classCode
                                                            ? 'bg-green-50 border border-green-300 text-green-800'
                                                            : 'bg-gray-50 border border-gray-300 text-gray-500'
                                                            }`}
                                                        readOnly
                                                    />
                                                    {formData.classCode && (
                                                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                                                            <Check className="w-4 h-4 text-green-600" />
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    💡 Mã lớp được tự động tạo dựa trên mã học phần và thứ tự
                                                </p>
                                            </div>

                                            <div>
                                                <label htmlFor="className" className="block text-sm font-medium text-gray-700 mb-1">
                                                    <div className="flex items-center">
                                                        <span>Tên lớp</span>
                                                        <div className="ml-2 flex items-center text-xs text-green-600">
                                                            <Wand2 className="w-3 h-3 mr-1" />
                                                            Tự động tạo
                                                        </div>
                                                    </div>
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        id="className"
                                                        value={formData.className}
                                                        placeholder={formData.className ? '' : 'Chọn học phần để tự động tạo tên...'}
                                                        className={`w-full px-3 py-2 rounded-lg font-medium ${formData.className
                                                            ? 'bg-green-50 border border-green-300 text-green-800'
                                                            : 'bg-gray-50 border border-gray-300 text-gray-500'
                                                            }`}
                                                        readOnly
                                                    />
                                                    {formData.className && (
                                                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                                                            <Check className="w-4 h-4 text-green-600" />
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    💡 Tên lớp được tự động tạo dựa trên tên học phần và số thứ tự
                                                </p>
                                            </div>
                                        </>
                                    )}

                                    {(formData.numberOfClasses && formData.numberOfClasses > 1) && (
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                            <div className="flex items-center">
                                                <BookOpen className="w-5 h-5 text-blue-600 mr-2" />
                                                <div>
                                                    <h4 className="text-sm font-medium text-blue-900">
                                                        Tạo nhiều lớp tự động
                                                    </h4>
                                                    <p className="text-sm text-blue-700 mt-1">
                                                        Hệ thống sẽ tự động tạo {formData.numberOfClasses} lớp với mã và tên khác nhau
                                                        (ví dụ: CNTT101.01, CNTT101.02, CNTT101.03, ...)
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="numberOfClasses" className="block text-sm font-medium text-gray-700 mb-1">
                                                Số lớp cần mở
                                            </label>
                                            <input
                                                type="number"
                                                id="numberOfClasses"
                                                value={formData.numberOfClasses !== undefined && formData.numberOfClasses !== null ? formData.numberOfClasses.toString() : ''}
                                                onChange={e => {
                                                    const val = e.target.value;
                                                    const newNumberOfClasses = val === '' ? 1 : parseInt(val, 10);

                                                    // Clear auto-generated fields when switching from 1 to multiple classes
                                                    if (formData.numberOfClasses === 1 && newNumberOfClasses > 1) {
                                                        setFormData({
                                                            ...formData,
                                                            numberOfClasses: newNumberOfClasses,
                                                            classCode: '',
                                                            className: ''
                                                        });
                                                    } else {
                                                        setFormData({
                                                            ...formData,
                                                            numberOfClasses: newNumberOfClasses
                                                        });
                                                    }
                                                }}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                min="1"
                                                max="10"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="studentCount" className="block text-sm font-medium text-gray-700 mb-1">
                                                Số lượng sinh viên
                                            </label>
                                            <input
                                                type="number"
                                                id="studentCount"
                                                value={formData.studentCount !== undefined && formData.studentCount !== null ? formData.studentCount.toString() : ''}
                                                onChange={e => {
                                                    const val = e.target.value;
                                                    setFormData({
                                                        ...formData,
                                                        studentCount: val === '' ? 0 : parseInt(val, 10)
                                                    });
                                                }}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                                min="1"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={handleCloseModal}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                        >
                                            Hủy
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors"
                                        >
                                            {editingClass ? 'Cập nhật' : 'Thêm'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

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
                                        <Check className="w-5 h-5 text-green-400" />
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