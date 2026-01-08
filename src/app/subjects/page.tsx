'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { useApiClassManagement } from '@/contexts/ApiClassManagementContext';
import { Subject, SubjectFormData } from '@/types';
import { Search, Plus, Edit, Trash2, FileText, BookOpen } from 'lucide-react';

export default function SubjectsPage() {
    const { state, addSubject, updateSubject, deleteSubject } = useApiClassManagement();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
    const [formData, setFormData] = useState<SubjectFormData>({
        code: '',
        name: '',
        credits: 3,
        coefficient: 1.0,
        periods: 45
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingSubject) {
                await updateSubject(editingSubject, formData);
            } else {
                await addSubject(formData);
            }
            handleCloseModal();
        } catch (error) {
            console.error('Error submitting subject:', error);
        }
    };

    const handleEdit = (subject: Subject) => {
        setEditingSubject(subject);
        setFormData({
            code: subject.code,
            name: subject.name,
            credits: subject.credits,
            coefficient: subject.coefficient,
            periods: subject.periods
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        // Check if subject has classes
        const hasClasses = state.classes.some(cls => cls.subjectId === id);
        if (hasClasses) {
            alert('Không thể xóa học phần này vì vẫn còn lớp học phần!');
            return;
        }

        if (confirm('Bạn có chắc chắn muốn xóa học phần này?')) {
            try {
                await deleteSubject(id);
            } catch (error) {
                console.error('Error deleting subject:', error);
                alert('Có lỗi xảy ra khi xóa học phần!');
            }
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingSubject(null);
        setFormData({
            code: '',
            name: '',
            credits: 3,
            coefficient: 1.0,
            periods: 45
        });
    };

    const filteredSubjects = state.subjects.filter(subject =>
        subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subject.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Layout
            title="Quản lý Học phần"
            subtitle="Quản lý thông tin các học phần trong trường"
        >
            <div className="p-6">
                {/* Header Actions */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm học phần..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                            />
                        </div>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Thêm học phần</span>
                    </button>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <FileText className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng học phần</p>
                                <p className="text-2xl font-bold text-gray-900">{state.subjects.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <BookOpen className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng tín chỉ</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {state.subjects.reduce((sum, s) => sum + s.credits, 0)}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <FileText className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng số tiết</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {state.subjects.reduce((sum, s) => sum + s.periods, 0)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Subjects Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Mã học phần
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tên học phần
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Số tín chỉ
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Hệ số
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Số tiết
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredSubjects.map((subject) => (
                                    <tr key={subject.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                                                {subject.code}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{subject.name}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {subject.credits}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {subject.coefficient}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {subject.periods}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button
                                                onClick={() => handleEdit(subject)}
                                                className="text-blue-600 hover:text-blue-900 transition-colors"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(subject.id)}
                                                className="text-red-600 hover:text-red-900 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredSubjects.length === 0 && (
                            <div className="text-center py-12">
                                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">Không có học phần</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm ? 'Không tìm thấy học phần nào phù hợp' : 'Bắt đầu bằng cách thêm học phần mới'}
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
                                    {editingSubject ? 'Chỉnh sửa học phần' : 'Thêm học phần mới'}
                                </h3>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
                                            Mã học phần
                                        </label>
                                        <input
                                            type="text"
                                            id="code"
                                            value={formData.code}
                                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="Ví dụ: CNTT101"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                                            Tên học phần
                                        </label>
                                        <input
                                            type="text"
                                            id="name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="Ví dụ: Lập trình cơ bản"
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="credits" className="block text-sm font-medium text-gray-700 mb-1">
                                                Số tín chỉ
                                            </label>
                                            <input
                                                type="number"
                                                id="credits"
                                                value={formData.credits}
                                                onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                min="1"
                                                max="10"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="coefficient" className="block text-sm font-medium text-gray-700 mb-1">
                                                Hệ số
                                            </label>
                                            <input
                                                type="number"
                                                id="coefficient"
                                                value={formData.coefficient}
                                                onChange={(e) => setFormData({ ...formData, coefficient: parseFloat(e.target.value) })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                step="0.1"
                                                min="0.5"
                                                max="2.0"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="periods" className="block text-sm font-medium text-gray-700 mb-1">
                                            Số tiết
                                        </label>
                                        <input
                                            type="number"
                                            id="periods"
                                            value={formData.periods}
                                            onChange={(e) => setFormData({ ...formData, periods: parseInt(e.target.value) })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            min="15"
                                            max="120"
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
                                            {editingSubject ? 'Cập nhật' : 'Thêm'}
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