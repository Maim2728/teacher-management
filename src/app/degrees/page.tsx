'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { useApiTeacherManagement } from '@/contexts/ApiTeacherManagementContext';
import { DegreeFormData } from '@/types';
import { Plus, Edit, Trash2, Search, GraduationCap } from 'lucide-react';
import { format } from 'date-fns';

export default function DegreesPage() {
    const { state, addDegree, updateDegree, deleteDegree } = useApiTeacherManagement();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDegree, setEditingDegree] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState<DegreeFormData>({
        fullName: '',
        abbreviation: ''
    });

    const filteredDegrees = state.degrees.filter(degree =>
        degree.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        degree.abbreviation.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingDegree) {
                await updateDegree(editingDegree, formData);
            } else {
                await addDegree(formData);
            }
            handleCloseModal();
        } catch (error) {
            console.error('Error submitting degree:', error);
        }
    };

    const handleEdit = (degree: any) => {
        setEditingDegree(degree.id);
        setFormData({
            fullName: degree.fullName,
            abbreviation: degree.abbreviation
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        // Check if degree has teachers
        const hasTeachers = state.teachers.some(teacher => teacher.degreeId === id);
        if (hasTeachers) {
            alert('Không thể xóa bằng cấp này vì vẫn còn giáo viên có bằng cấp này!');
            return;
        }

        if (confirm('Bạn có chắc chắn muốn xóa bằng cấp này?')) {
            try {
                await deleteDegree(id);
            } catch (error) {
                console.error('Error deleting degree:', error);
                alert('Có lỗi xảy ra khi xóa bằng cấp!');
            }
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingDegree(null);
        setFormData({
            fullName: '',
            abbreviation: ''
        });
    };

    return (
        <Layout
            title="Quản lý Bằng cấp"
            subtitle="Quản lý danh mục các loại bằng cấp và trình độ học vấn"
        >
            <div className="p-6">
                <div className="mb-8">
                    <div className="flex items-center mb-4">
                        <GraduationCap className="w-8 h-8 text-blue-600 mr-3" />
                        <h1 className="text-3xl font-bold text-gray-900">Quản lý Bằng cấp</h1>
                    </div>
                    <p className="text-gray-600">
                        Quản lý danh mục các loại bằng cấp và trình độ học vấn
                    </p>
                </div>

                <div className="bg-white rounded-lg shadow-md">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm bằng cấp..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <Plus className="w-5 h-5 mr-2" />
                                Thêm bằng cấp
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tên đầy đủ
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tên viết tắt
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
                                {filteredDegrees.map((degree) => (
                                    <tr key={degree.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {degree.fullName}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                                                {degree.abbreviation}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {format(degree.createdAt, 'dd/MM/yyyy')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button
                                                onClick={() => handleEdit(degree)}
                                                className="text-blue-600 hover:text-blue-900 transition-colors"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(degree.id)}
                                                className="text-red-600 hover:text-red-900 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredDegrees.length === 0 && (
                            <div className="text-center py-12">
                                <GraduationCap className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">Không có bằng cấp</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm ? 'Không tìm thấy bằng cấp nào phù hợp' : 'Bắt đầu bằng cách thêm bằng cấp mới'}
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
                                    {editingDegree ? 'Chỉnh sửa bằng cấp' : 'Thêm bằng cấp mới'}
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
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="Ví dụ: Tiến sĩ"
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
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="Ví dụ: TS"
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
                                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                                        >
                                            {editingDegree ? 'Cập nhật' : 'Thêm'}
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