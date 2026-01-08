'use client';

import { useState, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useApiClassManagement } from '@/contexts/ApiClassManagementContext';
import { useApiTeacherManagement } from '@/contexts/ApiTeacherManagementContext';
import { BarChart3, PieChart, TrendingUp, Users, BookOpen, Calendar, Award, Clock, Filter, Download, FileSpreadsheet, FileText, X, Search } from 'lucide-react';

export default function ClassStatisticsPage() {
    const { state: classState } = useApiClassManagement();
    const { state: teacherState } = useApiTeacherManagement();

    // Filter states
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Get unique academic years
    const academicYears = useMemo(() => {
        const years = new Set(classState.semesters.map(s => s.academicYear));
        return Array.from(years).sort();
    }, [classState.semesters]);

    // Get departments from teachers
    const departments = useMemo(() => {
        const deptMap = new Map();
        teacherState.teachers.forEach(teacher => {
            if (teacher.department) {
                deptMap.set(teacher.department.id, teacher.department);
            }
        });
        return Array.from(deptMap.values());
    }, [teacherState.teachers]);

    // Filter classes based on selected filters
    const filteredClasses = useMemo(() => {
        return classState.classes.filter(cls => {
            const semester = classState.semesters.find(s => s.id === cls.semesterId);
            const subject = classState.subjects.find(s => s.id === cls.subjectId);

            if (!semester || !subject) return false;

            // Semester filter
            if (selectedSemester && cls.semesterId !== selectedSemester) return false;

            // Year filter
            if (selectedYear && semester.academicYear !== selectedYear) return false;

            // Department filter (through assignments)
            if (selectedDepartment) {
                const assignment = classState.assignments.find(a => a.classId === cls.id);
                if (assignment) {
                    const teacher = teacherState.teachers.find(t => t.id === assignment.teacherId);
                    if (!teacher || teacher.departmentId !== selectedDepartment) return false;
                } else {
                    return false; // No assignment means no department
                }
            }

            // Search filter
            if (searchTerm) {
                const searchLower = searchTerm.toLowerCase();
                if (!subject.name.toLowerCase().includes(searchLower) &&
                    !subject.code.toLowerCase().includes(searchLower) &&
                    !cls.className.toLowerCase().includes(searchLower) &&
                    !cls.classCode.toLowerCase().includes(searchLower)) {
                    return false;
                }
            }

            return true;
        });
    }, [classState.classes, classState.semesters, classState.subjects, classState.assignments, teacherState.teachers, selectedSemester, selectedYear, selectedDepartment, searchTerm]);

    // Generate statistics table data
    const statisticsData = useMemo(() => {
        const subjectStats = new Map();

        filteredClasses.forEach(cls => {
            const subject = classState.subjects.find(s => s.id === cls.subjectId);
            if (!subject) return;

            const key = subject.id;
            if (!subjectStats.has(key)) {
                subjectStats.set(key, {
                    subjectId: subject.id,
                    subjectCode: subject.code,
                    subjectName: subject.name,
                    credits: subject.credits,
                    periods: subject.periods,
                    totalClasses: 0,
                    openClasses: 0,
                    totalStudents: 0,
                    departments: new Set()
                });
            }

            const stats = subjectStats.get(key);
            stats.totalClasses += 1;
            stats.totalStudents += cls.studentCount;

            // Check if class is "open" (has teacher assigned)
            const hasAssignment = classState.assignments.some(a => a.classId === cls.id);
            if (hasAssignment) {
                stats.openClasses += 1;
            }

            // Track departments
            const assignment = classState.assignments.find(a => a.classId === cls.id);
            if (assignment) {
                const teacher = teacherState.teachers.find(t => t.id === assignment.teacherId);
                if (teacher && teacher.department) {
                    stats.departments.add(teacher.department.abbreviation);
                }
            }
        });

        return Array.from(subjectStats.values()).map((item, index) => ({
            ...item,
            stt: index + 1,
            departmentList: Array.from(item.departments).join(', ') || 'Chưa phân công'
        }));
    }, [filteredClasses, classState.subjects, classState.assignments, teacherState.teachers]);

    // Export functions
    const exportToExcel = () => {
        const csvContent = [
            ['STT', 'Mã HP', 'Tên học phần', 'Số tín chỉ', 'Số tiết', 'Tổng lớp', 'Lớp đang mở', 'Tổng SV'],
            ...statisticsData.map(item => [
                item.stt,
                item.subjectCode,
                item.subjectName,
                item.credits,
                item.periods,
                item.totalClasses,
                item.openClasses,
                item.totalStudents
            ])
        ].map(row => row.join('\t')).join('\n');

        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `thong-ke-lop-hoc-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    const exportToPDF = () => {
        window.print();
    };

    const clearFilters = () => {
        setSelectedSemester('');
        setSelectedYear('');
        setSelectedDepartment('');
        setSearchTerm('');
    };

    const hasFilters = selectedSemester || selectedYear || selectedDepartment || searchTerm;

    return (
        <Layout
            title="Thống kê Lớp học phần"
            subtitle="Báo cáo chi tiết về lớp học phần theo học phần"
        >
            <div className="p-6">
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-6 text-white mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold mb-2">Thống kê Lớp học phần</h2>
                            <p className="text-indigo-100">
                                Tổng quan về {statisticsData.length} học phần với {statisticsData.reduce((sum, item) => sum + item.totalClasses, 0)} lớp
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-3xl font-bold">{statisticsData.reduce((sum, item) => sum + item.openClasses, 0)}</div>
                            <div className="text-sm text-indigo-100">Lớp đang mở</div>
                        </div>
                    </div>
                </div>

                {/* Filters and Export */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        {/* Filters */}
                        <div className="flex flex-col sm:flex-row gap-4 flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm học phần..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-full sm:w-64"
                                />
                            </div>

                            <select
                                value={selectedSemester}
                                onChange={(e) => setSelectedSemester(e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                                <option value="">Tất cả học kì</option>
                                {classState.semesters.map((semester) => (
                                    <option key={semester.id} value={semester.id}>
                                        {semester.name} {semester.academicYear}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                                <option value="">Tất cả năm học</option>
                                {academicYears.map((year) => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                                <option value="">Tất cả khoa</option>
                                {departments.map((dept) => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.abbreviation} - {dept.fullName}
                                    </option>
                                ))}
                            </select>

                            {hasFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                    <span>Xóa filter</span>
                                </button>
                            )}
                        </div>

                        {/* Export buttons */}
                        <div className="flex gap-2">
                            <button
                                onClick={exportToExcel}
                                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                                <FileSpreadsheet className="w-4 h-4" />
                                <span>Excel</span>
                            </button>
                            <button
                                onClick={exportToPDF}
                                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                            >
                                <FileText className="w-4 h-4" />
                                <span>PDF</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Statistics Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                            <BarChart3 className="w-5 h-5 mr-2 text-indigo-600" />
                            Thống kê theo Học phần
                        </h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        STT
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Mã HP
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tên học phần
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Số tín chỉ
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Số tiết
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tổng lớp
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Lớp đang mở
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tổng SV
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {statisticsData.map((item) => (
                                    <tr key={item.subjectId} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {item.stt}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-semibold bg-indigo-100 text-indigo-800 rounded-full">
                                                {item.subjectCode}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900">{item.subjectName}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {item.credits}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {item.periods}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                                                {item.totalClasses} lớp
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${item.openClasses === item.totalClasses
                                                    ? 'bg-green-100 text-green-800'
                                                    : item.openClasses > 0
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {item.openClasses} lớp
                                                </span>
                                                <span className="ml-2 text-xs text-gray-500">
                                                    ({Math.round((item.openClasses / item.totalClasses) * 100)}%)
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            <div className="flex items-center">
                                                <Users className="w-4 h-4 text-gray-400 mr-1" />
                                                {item.totalStudents}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {statisticsData.length === 0 && (
                            <div className="text-center py-12">
                                <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">Không có dữ liệu</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {hasFilters ? 'Không tìm thấy học phần nào phù hợp với bộ lọc hiện tại' : 'Chưa có lớp học phần nào'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                                <BookOpen className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng học phần</p>
                                <p className="text-2xl font-bold text-gray-900">{statisticsData.length}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Calendar className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng lớp</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {statisticsData.reduce((sum, item) => sum + item.totalClasses, 0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <TrendingUp className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Lớp đang mở</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {statisticsData.reduce((sum, item) => sum + item.openClasses, 0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <Users className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng sinh viên</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {statisticsData.reduce((sum, item) => sum + item.totalStudents, 0)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
} 