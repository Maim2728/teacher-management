'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { useApiTeacherManagement } from '@/contexts/ApiTeacherManagementContext';
import { TeacherFormData } from '@/types';
import { validateDateOfBirth, calculateAge } from '@/lib/validation';
import { Plus, Edit, Trash2, Search, Users, Mail, Phone, Calendar, User, AlertCircle, Filter } from 'lucide-react';
import { format } from 'date-fns';

export default function TeachersPage() {
    const { state, addTeacher, updateTeacher, deleteTeacher, generateEmployeeCode } = useApiTeacherManagement();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTeacher, setEditingTeacher] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('');
    const [degreeFilter, setDegreeFilter] = useState('');
    const [dateOfBirthError, setDateOfBirthError] = useState<string>('');
    const [formData, setFormData] = useState<TeacherFormData>({
        employeeCode: '',
        fullName: '',
        dateOfBirth: '',
        phone: '',
        email: '',
        departmentId: '',
        degreeId: ''
    });

    // Note: validateDateOfBirth is now imported from @/lib/validation

    const filteredTeachers = state.teachers.filter(teacher => {
        const matchesSearch = teacher.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            teacher.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
            teacher.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            teacher.phone.includes(searchTerm);

        const matchesDepartment = !departmentFilter || teacher.departmentId === departmentFilter;
        const matchesDegree = !degreeFilter || teacher.degreeId === degreeFilter;

        return matchesSearch && matchesDepartment && matchesDegree;
    });

    const clearFilters = () => {
        setSearchTerm('');
        setDepartmentFilter('');
        setDegreeFilter('');
    };

    const hasActiveFilters = searchTerm || departmentFilter || degreeFilter;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate date of birth before submitting
        const dateValidation = validateDateOfBirth(formData.dateOfBirth);
        if (!dateValidation.isValid) {
            setDateOfBirthError(dateValidation.message || '');
            return;
        }

        try {
            if (editingTeacher) {
                await updateTeacher(editingTeacher, formData);
            } else {
                await addTeacher(formData);
            }
            handleCloseModal();
        } catch (error) {
            console.error('Error submitting teacher:', error);
            // If the error is from server validation, display it
            if (error && typeof error === 'object' && 'message' in error) {
                alert(`Lỗi: ${error.message}`);
            } else {
                alert('Có lỗi xảy ra khi lưu thông tin giáo viên!');
            }
        }
    };

    const handleDateOfBirthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setFormData({ ...formData, dateOfBirth: value });

        // Validate immediately when user changes date
        if (value) {
            const validation = validateDateOfBirth(value);
            if (!validation.isValid) {
                setDateOfBirthError(validation.message || '');
            } else {
                setDateOfBirthError('');
            }
        } else {
            setDateOfBirthError('');
        }
    };

    const handleEdit = (teacher: any) => {
        setEditingTeacher(teacher.id);
        setFormData({
            employeeCode: teacher.employeeCode,
            fullName: teacher.fullName,
            dateOfBirth: format(teacher.dateOfBirth, 'yyyy-MM-dd'),
            phone: teacher.phone,
            email: teacher.email,
            departmentId: teacher.departmentId,
            degreeId: teacher.degreeId
        });
        setDateOfBirthError(''); // Clear any previous errors
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Bạn có chắc chắn muốn xóa giáo viên này?')) {
            try {
                await deleteTeacher(id);
            } catch (error) {
                console.error('Error deleting teacher:', error);
                alert('Có lỗi xảy ra khi xóa giáo viên!');
            }
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTeacher(null);
        setDateOfBirthError(''); // Clear errors
        setFormData({
            employeeCode: '',
            fullName: '',
            dateOfBirth: '',
            phone: '',
            email: '',
            departmentId: '',
            degreeId: ''
        });
    };

    const getDepartmentName = (departmentId: string) => {
        const department = state.departments.find(d => d.id === departmentId);
        return department ? department.abbreviation : 'N/A';
    };

    const getDegreeName = (degreeId: string) => {
        const degree = state.degrees.find(d => d.id === degreeId);
        return degree ? degree.abbreviation : 'N/A';
    };

    // Note: calculateAge is now imported from @/lib/validation

    const handleGenerateCode = () => {
        const newCode = generateEmployeeCode();
        setFormData({ ...formData, employeeCode: newCode });
    };

    return (
        <Layout
            title="Quản lý Giáo viên"
            subtitle="Quản lý hồ sơ và thông tin cá nhân của giáo viên"
        >
            <div className="p-6">
                <div className="mb-8">
                    <div className="flex items-center mb-4">
                        <Users className="w-8 h-8 text-purple-600 mr-3" />
                        <h1 className="text-3xl font-bold text-gray-900">Quản lý Giáo viên</h1>
                    </div>
                    <p className="text-gray-600">
                        Quản lý hồ sơ và thông tin cá nhân của giáo viên
                    </p>
                </div>

                <div className="bg-white rounded-lg shadow-md">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex flex-col gap-4">
                            {/* Search and Add Button Row */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="Tìm kiếm giáo viên..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                </div>
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                                >
                                    <Plus className="w-5 h-5 mr-2" />
                                    Thêm giáo viên
                                </button>
                            </div>

                            {/* Filters Row */}
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <Filter className="w-4 h-4" />
                                    Lọc theo:
                                </div>

                                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                                    <select
                                        value={departmentFilter}
                                        onChange={(e) => setDepartmentFilter(e.target.value)}
                                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                                    >
                                        <option value="">Tất cả khoa</option>
                                        {state.departments.map((department) => (
                                            <option key={department.id} value={department.id}>
                                                {department.abbreviation} - {department.fullName}
                                            </option>
                                        ))}
                                    </select>

                                    <select
                                        value={degreeFilter}
                                        onChange={(e) => setDegreeFilter(e.target.value)}
                                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                                    >
                                        <option value="">Tất cả bằng cấp</option>
                                        {state.degrees.map((degree) => (
                                            <option key={degree.id} value={degree.id}>
                                                {degree.abbreviation} - {degree.fullName}
                                            </option>
                                        ))}
                                    </select>

                                    {hasActiveFilters && (
                                        <button
                                            onClick={clearFilters}
                                            className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap"
                                        >
                                            Xóa bộ lọc
                                        </button>
                                    )}
                                </div>

                                {/* Results counter */}
                                <div className="text-sm text-gray-500 whitespace-nowrap">
                                    {filteredTeachers.length} / {state.teachers.length} giáo viên
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Giáo viên
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Liên hệ
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Khoa
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Bằng cấp
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tuổi
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredTeachers.map((teacher) => (
                                    <tr key={teacher.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 flex-shrink-0">
                                                    <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                                                        <User className="h-5 w-5 text-purple-600" />
                                                    </div>
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {teacher.fullName}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {teacher.employeeCode}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900 flex items-center">
                                                <Mail className="w-4 h-4 mr-1 text-gray-400" />
                                                {teacher.email}
                                            </div>
                                            <div className="text-sm text-gray-500 flex items-center">
                                                <Phone className="w-4 h-4 mr-1 text-gray-400" />
                                                {teacher.phone}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">
                                                {getDepartmentName(teacher.departmentId)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                                                {getDegreeName(teacher.degreeId)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {calculateAge(teacher.dateOfBirth)} tuổi
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button
                                                onClick={() => handleEdit(teacher)}
                                                className="text-purple-600 hover:text-purple-900 transition-colors"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(teacher.id)}
                                                className="text-red-600 hover:text-red-900 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredTeachers.length === 0 && (
                            <div className="text-center py-12">
                                <Users className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">Không có giáo viên</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm ? 'Không tìm thấy giáo viên nào phù hợp' : 'Bắt đầu bằng cách thêm giáo viên mới'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Modal */}
                {isModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">
                                    {editingTeacher ? 'Chỉnh sửa giáo viên' : 'Thêm giáo viên mới'}
                                </h3>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="employeeCode" className="block text-sm font-medium text-gray-700 mb-1">
                                                Mã giáo viên
                                            </label>
                                            <div className="flex">
                                                <input
                                                    type="text"
                                                    id="employeeCode"
                                                    value={formData.employeeCode}
                                                    onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                    placeholder="Ví dụ: GV001"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleGenerateCode}
                                                    className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg hover:bg-gray-200 transition-colors text-sm"
                                                >
                                                    Tự động
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                                                Họ và tên
                                            </label>
                                            <input
                                                type="text"
                                                id="fullName"
                                                value={formData.fullName}
                                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                placeholder="Ví dụ: Nguyễn Văn An"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-1">
                                                Ngày sinh
                                            </label>
                                            <input
                                                type="date"
                                                id="dateOfBirth"
                                                value={formData.dateOfBirth}
                                                onChange={handleDateOfBirthChange}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${dateOfBirthError ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                                    }`}
                                                min={new Date(new Date().getFullYear() - 70, 0, 1).toISOString().split('T')[0]}
                                                max={new Date(new Date().getFullYear() - 22, 11, 31).toISOString().split('T')[0]}
                                                required
                                            />
                                            {dateOfBirthError && (
                                                <div className="flex items-center mt-1 text-red-500 text-xs">
                                                    <AlertCircle className="w-3 h-3 mr-1" />
                                                    {dateOfBirthError}
                                                </div>
                                            )}
                                            <p className="text-gray-500 text-xs mt-1">
                                                Giáo viên phải từ 22 đến 70 tuổi
                                            </p>
                                        </div>

                                        <div>
                                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                                                Số điện thoại
                                            </label>
                                            <input
                                                type="tel"
                                                id="phone"
                                                value={formData.phone}
                                                onChange={(e) => {
                                                    // Chỉ cho phép nhập số
                                                    const value = e.target.value.replace(/[^0-9]/g, '');
                                                    setFormData({ ...formData, phone: value });
                                                }}
                                                onKeyPress={(e) => {
                                                    // Ngăn không cho nhập ký tự không phải số
                                                    if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'Tab' && e.key !== 'Enter') {
                                                        e.preventDefault();
                                                    }
                                                }}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                placeholder="Ví dụ: 0123456789"
                                                maxLength={11}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                            placeholder="Ví dụ: nva@university.edu.vn"
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="departmentId" className="block text-sm font-medium text-gray-700 mb-1">
                                                Khoa
                                            </label>
                                            <select
                                                id="departmentId"
                                                value={formData.departmentId}
                                                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            >
                                                <option value="">Chọn khoa</option>
                                                {state.departments.map((department) => (
                                                    <option key={department.id} value={department.id}>
                                                        {department.fullName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label htmlFor="degreeId" className="block text-sm font-medium text-gray-700 mb-1">
                                                Bằng cấp
                                            </label>
                                            <select
                                                id="degreeId"
                                                value={formData.degreeId}
                                                onChange={(e) => setFormData({ ...formData, degreeId: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            >
                                                <option value="">Chọn bằng cấp</option>
                                                {state.degrees.map((degree) => (
                                                    <option key={degree.id} value={degree.id}>
                                                        {degree.fullName}
                                                    </option>
                                                ))}
                                            </select>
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
                                            disabled={!!dateOfBirthError}
                                            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${dateOfBirthError
                                                ? 'bg-gray-400 cursor-not-allowed'
                                                : 'bg-purple-600 hover:bg-purple-700'
                                                }`}
                                        >
                                            {editingTeacher ? 'Cập nhật' : 'Thêm'}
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