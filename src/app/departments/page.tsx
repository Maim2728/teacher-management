'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { useApiTeacherManagement } from '@/contexts/ApiTeacherManagementContext';
import { DepartmentFormData } from '@/types';
import { Plus, Edit, Trash2, Search, Building2 } from 'lucide-react';
import { format } from 'date-fns';

export default function DepartmentsPage() {
    const { state, addDepartment, updateDepartment, deleteDepartment } = useApiTeacherManagement();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDepartment, setEditingDepartment] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState<DepartmentFormData>({
        fullName: '',
        abbreviation: '',
        description: ''
    });

    const filteredDepartments = state.departments.filter(department =>
        department.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        department.abbreviation.toLowerCase().includes(searchTerm.toLowerCase()) ||
        department.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingDepartment) {
                await updateDepartment(editingDepartment, formData);
            } else {
                await addDepartment(formData);
            }
            handleCloseModal();
        } catch (error) {
            console.error('Error submitting department:', error);
            // You can add toast notification here
        }
    };

    const handleEdit = (department: any) => {
        setEditingDepartment(department.id);
        setFormData({
            fullName: department.fullName,
            abbreviation: department.abbreviation,
            description: department.description
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        // Check if department has teachers
        const hasTeachers = state.teachers.some(teacher => teacher.departmentId === id);
        if (hasTeachers) {
            alert('Không thể xóa khoa này vì vẫn còn giáo viên thuộc khoa!');
            return;
        }

        if (confirm('Bạn có chắc chắn muốn xóa khoa này?')) {
            try {
                await deleteDepartment(id);
            } catch (error) {
                console.error('Error deleting department:', error);
                alert('Có lỗi xảy ra khi xóa khoa!');
            }
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingDepartment(null);
        setFormData({
            fullName: '',
            abbreviation: '',
            description: ''
        });
    };

    const getTeacherCount = (departmentId: string) => {
        return state.teachers.filter(teacher => teacher.departmentId === departmentId).length;
    };

    return (
        <Layout
            title="Quản lý Khoa"
            subtitle="Quản lý thông tin các khoa, phòng ban trong trường"
        >
            <div className="p-6">
                <div className="mb-8">
                    <div className="flex items-center mb-4">
                        <Building2 className="w-8 h-8 text-green-600 mr-3" />
                        <h1 className="text-3xl font-bold text-gray-900">Quản lý Khoa</h1>
                    </div>
                    <p className="text-gray-600">
                        Quản lý thông tin các khoa, phòng ban trong trường
                    </p>
                </div>

                <div className="bg-white rounded-lg shadow-md">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm khoa..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                />
                            </div>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                                <Plus className="w-5 h-5 mr-2" />
                                Thêm khoa
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tên khoa
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Viết tắt
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Mô tả
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Số GV
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Ngày tạo
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredDepartments.map((department) => (
                                    <tr key={department.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {department.fullName}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">
                                                {department.abbreviation}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 max-w-xs truncate" title={department.description}>
                                                {department.description}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                                                {getTeacherCount(department.id)} giáo viên
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {format(department.createdAt, 'dd/MM/yyyy')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button
                                                onClick={() => handleEdit(department)}
                                                className="text-green-600 hover:text-green-900 transition-colors"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(department.id)}
                                                className="text-red-600 hover:text-red-900 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredDepartments.length === 0 && (
                            <div className="text-center py-12">
                                <Building2 className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">Không có khoa</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm ? 'Không tìm thấy khoa nào phù hợp' : 'Bắt đầu bằng cách thêm khoa mới'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Modal */}
                {isModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
                            <div className="p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">
                                    {editingDepartment ? 'Chỉnh sửa khoa' : 'Thêm khoa mới'}
                                </h3>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                                            Tên đầy đủ
                                        </label>
                                        <input
                                            type="text"
                                            id="fullName"
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                            placeholder="Ví dụ: Khoa Công nghệ Thông tin"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="abbreviation" className="block text-sm font-medium text-gray-700 mb-1">
                                            Tên viết tắt
                                        </label>
                                        <input
                                            type="text"
                                            id="abbreviation"
                                            value={formData.abbreviation}
                                            onChange={(e) => setFormData({ ...formData, abbreviation: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                            placeholder="Ví dụ: CNTT"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                                            Mô tả nhiệm vụ
                                        </label>
                                        <textarea
                                            id="description"
                                            rows={3}
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                                            placeholder="Mô tả về nhiệm vụ và hoạt động của khoa..."
                                            required
                                        />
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
                                            {editingDepartment ? 'Cập nhật' : 'Thêm'}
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