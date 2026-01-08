'use client';

import { useState, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useApiTeacherManagement } from '@/contexts/ApiTeacherManagementContext';
import { ChartBar, Users, Building2, GraduationCap, Calendar, Search, Filter } from 'lucide-react';
import { calculateAge } from '@/lib/validation';

export default function StatisticsPage() {
    const { state } = useApiTeacherManagement();
    const [searchTerm, setSearchTerm] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('');
    const [degreeFilter, setDegreeFilter] = useState('');

    // Filter teachers based on search and filters
    const filteredTeachers = useMemo(() => {
        return state.teachers.filter(teacher => {
            const matchesSearch = teacher.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                teacher.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                teacher.email.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesDepartment = !departmentFilter || teacher.departmentId === departmentFilter;
            const matchesDegree = !degreeFilter || teacher.degreeId === degreeFilter;

            return matchesSearch && matchesDepartment && matchesDegree;
        });
    }, [state.teachers, searchTerm, departmentFilter, degreeFilter]);

    // Calculate filtered statistics
    const filteredStatistics = useMemo(() => {
        const totalTeachers = filteredTeachers.length;

        // Calculate average age
        const ages = filteredTeachers.map(teacher => calculateAge(teacher.dateOfBirth));
        const averageAge = ages.length > 0 ? Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length) : 0;

        return {
            totalTeachers,
            averageAge
        };
    }, [filteredTeachers]);

    const clearFilters = () => {
        setSearchTerm('');
        setDepartmentFilter('');
        setDegreeFilter('');
    };

    const hasActiveFilters = searchTerm || departmentFilter || degreeFilter;

    return (
        <Layout
            title="Thống kê Giáo viên"
            subtitle="Xem báo cáo và thống kê về giáo viên, khoa và bằng cấp"
        >
            <div className="p-6">
                {/* Header with integrated filters */}
                <div className="bg-white rounded-lg shadow-sm mb-6 border border-gray-200">
                    {/* Title Section */}
                    <div className="bg-gradient-to-r from-orange-500 to-orange-700 rounded-t-lg p-6 text-white">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <ChartBar className="w-8 h-8 mr-3" />
                                <div>
                                    <h1 className="text-2xl font-bold">Thống kê Giáo viên</h1>
                                    <p className="text-orange-100 mt-1">
                                        {hasActiveFilters ? 'Danh sách được lọc theo tiêu chí đã chọn' : 'Tổng quan về đội ngũ giáo viên trong nhà trường'}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right text-orange-100">
                                <div className="text-2xl font-bold">{filteredStatistics.totalTeachers}</div>
                                <div className="text-sm">
                                    {hasActiveFilters ? `${filteredStatistics.totalTeachers}/${state.teachers.length} giáo viên` : 'Tổng giáo viên'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filters Section */}
                    <div className="p-6">
                        <div className="flex flex-col gap-4">
                            {/* Search Row */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="Tìm kiếm giáo viên..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>
                                <div className="text-sm text-gray-500">
                                    Hiển thị {filteredStatistics.totalTeachers} / {state.teachers.length} giáo viên
                                </div>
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
                                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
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
                                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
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
                            </div>
                        </div>
                    </div>
                </div>

                {/* Teachers List */}
                <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-900">
                            {hasActiveFilters ? 'Danh sách Giáo viên (đã lọc)' : 'Danh sách Giáo viên'}
                        </h3>
                        <span className="text-sm text-gray-500">
                            {hasActiveFilters
                                ? `${filteredStatistics.totalTeachers} / ${state.teachers.length} giáo viên`
                                : `Tổng cộng: ${filteredStatistics.totalTeachers} giáo viên`
                            }
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">STT</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mã GV</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Họ tên</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khoa</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bằng cấp</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tuổi</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredTeachers.map((teacher, index) => {
                                    const department = state.departments.find(d => d.id === teacher.departmentId);
                                    const degree = state.degrees.find(d => d.id === teacher.degreeId);
                                    const age = calculateAge(teacher.dateOfBirth);

                                    return (
                                        <tr key={teacher.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-gray-900">{index + 1}</td>
                                            <td className="px-4 py-3">
                                                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                                                    {teacher.employeeCode}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-medium text-gray-900">{teacher.fullName}</td>
                                            <td className="px-4 py-3">
                                                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                                                    {department?.abbreviation || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded">
                                                    {degree?.abbreviation || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600">{age} tuổi</td>
                                            <td className="px-4 py-3 text-gray-600">{teacher.email}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {filteredTeachers.length === 0 && (
                            <div className="text-center py-8">
                                <Users className="mx-auto h-12 w-12 text-gray-400" />
                                <p className="mt-2 text-sm text-gray-500">
                                    {hasActiveFilters ? 'Không tìm thấy giáo viên nào phù hợp với bộ lọc' : 'Chưa có giáo viên nào trong hệ thống'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
} 