'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { useApiClassManagement } from '@/contexts/ApiClassManagementContext';
import { Semester, SemesterFormData } from '@/types';
import { Search, Plus, Edit, Trash2, Calendar, Clock } from 'lucide-react';

export default function SemestersPage() {
    const { state, addSemester, updateSemester, updateSemesterStatus, deleteSemester } = useApiClassManagement();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
    const [formData, setFormData] = useState<SemesterFormData>({
        name: '',
        academicYear: '',
        startDate: '',
        endDate: ''
    });

    // Helper function to format dates for input
    const formatDateForInput = (date: Date | string) => {
        if (typeof date === 'string') {
            return date.split('T')[0]; // Remove time part if present
        }
        return date.toISOString().split('T')[0];
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingSemester) {
                await updateSemester(editingSemester.id, formData);
            } else {
                await addSemester(formData);
            }
            handleCloseModal();
        } catch (error) {
            console.error('Error submitting semester:', error);
        }
    };

    const handleEdit = (semester: Semester) => {
        setEditingSemester(semester);

        setFormData({
            name: semester.name,
            academicYear: semester.academicYear,
            startDate: formatDateForInput(semester.startDate),
            endDate: formatDateForInput(semester.endDate)
        });
        setIsModalOpen(true);
    };

    const handleToggleCompletion = async (semester: Semester) => {
        const newStatus = !semester.isCompleted;
        const action = newStatus ? 'đánh dấu hoàn thành' : 'bỏ đánh dấu hoàn thành';

        if (confirm(`Bạn có chắc chắn muốn ${action} học kỳ "${semester.name} - ${semester.academicYear}"?`)) {
            try {
                await updateSemesterStatus(semester.id, newStatus);
            } catch (error) {
                console.error('Error updating semester status:', error);
                alert('Có lỗi xảy ra khi cập nhật trạng thái học kỳ!');
            }
        }
    };

    const handleDelete = async (id: string) => {
        // Check if semester has classes
        const hasClasses = state.classes.some(cls => cls.semesterId === id);
        if (hasClasses) {
            alert('Không thể xóa học kỳ này vì vẫn còn lớp học phần!');
            return;
        }

        if (confirm('Bạn có chắc chắn muốn xóa học kỳ này?')) {
            try {
                await deleteSemester(id);
            } catch (error) {
                console.error('Error deleting semester:', error);
                alert('Có lỗi xảy ra khi xóa học kỳ!');
            }
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingSemester(null);
        setFormData({
            name: '',
            academicYear: '',
            startDate: '',
            endDate: ''
        });
    };

    const formatDate = (date: Date | string) => {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        return dateObj.toLocaleDateString('vi-VN');
    };

    const getDuration = (startDate: Date | string, endDate: Date | string) => {
        const startDateObj = typeof startDate === 'string' ? new Date(startDate) : startDate;
        const endDateObj = typeof endDate === 'string' ? new Date(endDate) : endDate;
        const diffTime = Math.abs(endDateObj.getTime() - startDateObj.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const weeks = Math.floor(diffDays / 7);
        return `${weeks} tuần`;
    };

    const filteredSemesters = state.semesters.filter(semester =>
        semester.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        semester.academicYear.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Layout
            title="Quản lý Kì học"
            subtitle="Quản lý thông tin các kì học trong năm"
        >
            <div className="p-6">
                {/* Header Actions */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm kì học..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent w-64"
                            />
                        </div>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Thêm kì học</span>
                    </button>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Calendar className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng kì học</p>
                                <p className="text-2xl font-bold text-gray-900">{state.semesters.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Clock className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Kì đang diễn ra</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {state.semesters.filter(s => {
                                        const now = new Date();
                                        const startDate = typeof s.startDate === 'string' ? new Date(s.startDate) : s.startDate;
                                        const endDate = typeof s.endDate === 'string' ? new Date(s.endDate) : s.endDate;
                                        return startDate <= now && endDate >= now;
                                    }).length}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <Calendar className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Kì đã hoàn thành</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {state.semesters.filter(s => s.isCompleted).length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Semesters Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tên kì
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Năm học
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Ngày bắt đầu
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Ngày kết thúc
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thời lượng
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Trạng thái
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Hoàn thành
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredSemesters.map((semester) => {
                                    const now = new Date();
                                    const startDate = typeof semester.startDate === 'string' ? new Date(semester.startDate) : semester.startDate;
                                    const endDate = typeof semester.endDate === 'string' ? new Date(semester.endDate) : semester.endDate;
                                    const isActive = startDate <= now && endDate >= now;
                                    const isPast = endDate < now;
                                    const isFuture = startDate > now;

                                    let statusColor = 'bg-gray-100 text-gray-800';
                                    let statusText = 'Chưa bắt đầu';

                                    if (isActive) {
                                        statusColor = 'bg-green-100 text-green-800';
                                        statusText = 'Đang diễn ra';
                                    } else if (isPast) {
                                        statusColor = 'bg-red-100 text-red-800';
                                        statusText = 'Đã kết thúc';
                                    }

                                    return (
                                        <tr key={semester.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="px-2 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">
                                                    {semester.name}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">{semester.academicYear}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {formatDate(semester.startDate)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {formatDate(semester.endDate)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {getDuration(semester.startDate, semester.endDate)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColor}`}>
                                                    {statusText}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <button
                                                    onClick={() => handleToggleCompletion(semester)}
                                                    className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${semester.isCompleted
                                                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                                        : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                                                        }`}
                                                >
                                                    {semester.isCompleted ? 'Đã hoàn thành' : 'Chưa hoàn thành'}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                <button
                                                    onClick={() => handleEdit(semester)}
                                                    className="text-green-600 hover:text-green-900 transition-colors"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(semester.id)}
                                                    className="text-red-600 hover:text-red-900 transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {filteredSemesters.length === 0 && (
                            <div className="text-center py-12">
                                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">Không có kì học</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm ? 'Không tìm thấy kì học nào phù hợp' : 'Bắt đầu bằng cách thêm kì học mới'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Modal */}
                {isModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
                            <div className="p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">
                                    {editingSemester ? 'Chỉnh sửa kì học' : 'Thêm kì học mới'}
                                </h3>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                                                Tên kì
                                            </label>
                                            <select
                                                id="name"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                                required
                                            >
                                                <option value="">Chọn kì</option>
                                                <option value="HK1">HK1</option>
                                                <option value="HK2">HK2</option>
                                                <option value="HK3">HK3 (Hè)</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700 mb-1">
                                                Năm học
                                            </label>
                                            <input
                                                type="text"
                                                id="academicYear"
                                                value={formData.academicYear}
                                                onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                                placeholder="2024-2025"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                                                Ngày bắt đầu
                                            </label>
                                            <input
                                                type="date"
                                                id="startDate"
                                                value={formData.startDate}
                                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
                                                Ngày kết thúc
                                            </label>
                                            <input
                                                type="date"
                                                id="endDate"
                                                value={formData.endDate}
                                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                                required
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
                                            className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                                        >
                                            {editingSemester ? 'Cập nhật' : 'Thêm'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
} 