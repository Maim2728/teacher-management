'use client';

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import {
    FileText,
    Download,
    Filter,
    BarChart3,
    Users,
    Building2,
    GraduationCap,
    TrendingUp,
    Calendar,
    DollarSign
} from 'lucide-react';

interface ReportData {
    type: string;
    academicYear: string;
    data: any;
    summary: any;
}

export default function ReportsPage() {
    const [reportType, setReportType] = useState<'teacher' | 'department' | 'university'>('teacher');
    const [academicYear, setAcademicYear] = useState('2024-2025');
    const [selectedTeacher, setSelectedTeacher] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [reportData, setReportData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(false);
    const [teachers, setTeachers] = useState([]);
    const [departments, setDepartments] = useState([]);

    // Load teachers and departments for dropdown
    useEffect(() => {
        const loadData = async () => {
            try {
                const [teachersRes, departmentsRes] = await Promise.all([
                    fetch('/api/teachers'),
                    fetch('/api/departments')
                ]);

                if (teachersRes.ok) {
                    const teachersData = await teachersRes.json();
                    setTeachers(teachersData);
                }

                if (departmentsRes.ok) {
                    const departmentsData = await departmentsRes.json();
                    setDepartments(departmentsData);
                }
            } catch (error) {
                console.error('Error loading data:', error);
            }
        };

        loadData();
    }, []);

    const generateReport = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                type: reportType,
                academicYear
            });

            if (reportType === 'teacher' && selectedTeacher) {
                params.append('teacherId', selectedTeacher);
            }
            if (reportType === 'department' && selectedDepartment) {
                params.append('departmentId', selectedDepartment);
            }

            const response = await fetch(`/api/reports?${params}`);
            if (response.ok) {
                const data = await response.json();
                setReportData(data);
            } else {
                const error = await response.json();
                alert(error.error || 'Có lỗi xảy ra khi tạo báo cáo');
            }
        } catch (error) {
            console.error('Error generating report:', error);
            alert('Có lỗi xảy ra khi tạo báo cáo');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    };

    const generateAcademicYearOptions = () => {
        const currentYear = new Date().getFullYear();
        const options = [];
        for (let i = currentYear - 2; i <= currentYear + 1; i++) {
            options.push(`${i}-${i + 1}`);
        }
        return options;
    };

    const exportReport = () => {
        if (!reportData) return;

        const dataStr = JSON.stringify(reportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `bao-cao-${reportType}-${academicYear}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <Layout
            title="Báo cáo tiền dạy"
            subtitle="Tạo và xem báo cáo tiền dạy theo giáo viên, khoa và toàn trường"
        >
            <div className="p-6">
                {/* Report Configuration */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <Filter className="w-5 h-5 mr-2 text-blue-600" />
                        Cấu hình báo cáo
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        {/* Report Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Loại báo cáo
                            </label>
                            <select
                                value={reportType}
                                onChange={(e) => setReportType(e.target.value as any)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="teacher">Báo cáo theo giáo viên</option>
                                <option value="department">Báo cáo theo khoa</option>
                                <option value="university">Báo cáo toàn trường</option>
                            </select>
                        </div>

                        {/* Academic Year */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Năm học
                            </label>
                            <select
                                value={academicYear}
                                onChange={(e) => setAcademicYear(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                {generateAcademicYearOptions().map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        </div>

                        {/* Teacher Selection - only for teacher report */}
                        {reportType === 'teacher' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Giáo viên (tùy chọn)
                                </label>
                                <select
                                    value={selectedTeacher}
                                    onChange={(e) => setSelectedTeacher(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">Tất cả giáo viên</option>
                                    {teachers.map((teacher: any) => (
                                        <option key={teacher?.id || Math.random()} value={teacher?.id || ''}>
                                            {teacher?.employeeCode || 'N/A'} - {teacher?.fullName || 'N/A'}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Department Selection - only for department report */}
                        {reportType === 'department' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Khoa (tùy chọn)
                                </label>
                                <select
                                    value={selectedDepartment}
                                    onChange={(e) => setSelectedDepartment(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">Tất cả khoa</option>
                                    {departments.map((dept: any) => (
                                        <option key={dept?.id || Math.random()} value={dept?.id || ''}>
                                            {dept?.abbreviation || 'N/A'} - {dept?.fullName || 'N/A'}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={generateReport}
                            disabled={loading}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Đang tạo báo cáo...
                                </>
                            ) : (
                                <>
                                    <BarChart3 className="w-4 h-4" />
                                    Tạo báo cáo
                                </>
                            )}
                        </button>

                        {reportData && (
                            <button
                                onClick={exportReport}
                                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                            >
                                <Download className="w-4 h-4" />
                                Xuất báo cáo
                            </button>
                        )}
                    </div>
                </div>

                {/* Report Results */}
                {reportData && (
                    <>
                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <div className="flex items-center">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                        <DollarSign className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-blue-600">Tổng tiền</p>
                                        <p className="text-2xl font-bold text-blue-900">
                                            {formatCurrency(reportData.summary.totalAmount)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                <div className="flex items-center">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                        <Users className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-green-600">Số giáo viên</p>
                                        <p className="text-2xl font-bold text-green-900">
                                            {reportData.summary.totalTeachers}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                <div className="flex items-center">
                                    <div className="p-2 bg-purple-100 rounded-lg">
                                        <FileText className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-purple-600">Số lớp</p>
                                        <p className="text-2xl font-bold text-purple-900">
                                            {reportData.summary.totalClasses}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                <div className="flex items-center">
                                    <div className="p-2 bg-orange-100 rounded-lg">
                                        <TrendingUp className="w-6 h-6 text-orange-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-orange-600">TB/giáo viên</p>
                                        <p className="text-2xl font-bold text-orange-900">
                                            {formatCurrency(reportData.summary.averagePaymentPerTeacher || (reportData.summary.totalAmount / reportData.summary.totalTeachers))}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Report Content based on type */}
                        {reportType === 'teacher' && (
                            <TeacherReport data={reportData.data} formatCurrency={formatCurrency} />
                        )}

                        {reportType === 'department' && (
                            <DepartmentReport data={reportData.data} formatCurrency={formatCurrency} />
                        )}

                        {reportType === 'university' && (
                            <UniversityReport data={reportData.data} formatCurrency={formatCurrency} />
                        )}
                    </>
                )}

                {/* Empty State */}
                {!reportData && !loading && (
                    <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Chưa có báo cáo</h3>
                        <p className="text-gray-600 mb-4">
                            Chọn loại báo cáo và năm học, sau đó nhấn "Tạo báo cáo" để xem kết quả
                        </p>
                    </div>
                )}
            </div>
        </Layout>
    );
}

// Component for Teacher Report
function TeacherReport({ data, formatCurrency }: { data: any[], formatCurrency: (amount: number) => string }) {
    // Safe check for data and filter out invalid entries
    const teachers = Array.isArray(data) ? data.filter(report => report?.teacher) : [];

    return (
        <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
                <h4 className="text-lg font-semibold">Báo cáo tiền dạy theo giáo viên</h4>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Giáo viên</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khoa</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bằng cấp</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số lớp</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tổng tiền</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {teachers.length > 0 ? (
                            teachers.map((teacherReport: any) => (
                                <tr key={teacherReport?.teacher?.id || Math.random()} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div>
                                            <div className="font-medium text-gray-900">{teacherReport?.teacher?.fullName || 'N/A'}</div>
                                            <div className="text-sm text-gray-500">{teacherReport?.teacher?.employeeCode || 'N/A'}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">
                                        {teacherReport?.teacher?.department?.abbreviation || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">
                                        {teacherReport?.teacher?.degree?.abbreviation || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">
                                        {teacherReport?.totalClasses || 0}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                        {formatCurrency(teacherReport?.totalAmount || 0)}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                    Không có dữ liệu báo cáo giáo viên
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// Component for Department Report
function DepartmentReport({ data, formatCurrency }: { data: any[], formatCurrency: (amount: number) => string }) {
    // Safe check for data and filter out invalid entries
    const departments = Array.isArray(data) ? data.filter(report => report?.department) : [];

    return (
        <div className="space-y-6">
            {departments.length > 0 ? (
                departments.map((deptReport: any) => (
                    <div key={deptReport?.department?.id || Math.random()} className="bg-white rounded-lg border border-gray-200">
                        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h4 className="text-lg font-semibold">{deptReport?.department?.fullName || 'N/A'}</h4>
                                    <p className="text-sm text-gray-600">{deptReport?.department?.abbreviation || 'N/A'}</p>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {formatCurrency(deptReport?.totalAmount || 0)}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        {deptReport?.totalTeachers || 0} giáo viên • {deptReport?.totalClasses || 0} lớp
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Giáo viên</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bằng cấp</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số lớp</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tổng tiền</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {(deptReport.teachers || []).length > 0 ? (
                                        (deptReport.teachers || []).map((teacherReport: any) => (
                                            <tr key={teacherReport?.teacher?.id || Math.random()} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <div className="font-medium text-gray-900">{teacherReport?.teacher?.fullName || 'N/A'}</div>
                                                        <div className="text-sm text-gray-500">{teacherReport?.teacher?.employeeCode || 'N/A'}</div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-900">
                                                    {teacherReport?.teacher?.degree?.abbreviation || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-900">
                                                    {teacherReport?.totalClasses || 0}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {formatCurrency(teacherReport?.totalAmount || 0)}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                                Không có giáo viên trong khoa này
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))
            ) : (
                <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
                    <p className="text-gray-500">Không có dữ liệu báo cáo theo khoa</p>
                </div>
            )}
        </div>
    );
}

// Component for University Report
function UniversityReport({ data, formatCurrency }: { data: any, formatCurrency: (amount: number) => string }) {
    // Safe checks for data
    if (!data) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
                <p className="text-gray-500">Không có dữ liệu báo cáo</p>
            </div>
        );
    }

    const departmentStats = data.departmentStats || [];
    const degreeStats = data.degreeStats || [];
    const topTeachers = data.topTeachers || [];

    return (
        <div className="space-y-6">
            {/* Department Summary */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h4 className="text-lg font-semibold flex items-center">
                        <Building2 className="w-5 h-5 mr-2 text-blue-600" />
                        Thống kê theo khoa
                    </h4>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khoa</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số GV</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tổng tiền</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">TB/GV</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {departmentStats.length > 0 ? (
                                departmentStats.map((stat: any) => (
                                    <tr key={stat?.department?.id || Math.random()} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="font-medium text-gray-900">{stat?.department?.fullName || 'N/A'}</div>
                                                <div className="text-sm text-gray-500">{stat?.department?.abbreviation || 'N/A'}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{stat?.teacherCount || 0}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {formatCurrency(stat?.totalAmount || 0)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                            {formatCurrency(stat?.averageAmount || 0)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                        Không có dữ liệu thống kê theo khoa
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Degree Statistics */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h4 className="text-lg font-semibold flex items-center">
                        <GraduationCap className="w-5 h-5 mr-2 text-purple-600" />
                        Thống kê theo bằng cấp
                    </h4>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bằng cấp</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số GV</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số lớp</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tổng tiền</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">TB/GV</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {degreeStats.length > 0 ? (
                                degreeStats.map((stat: any) => (
                                    <tr key={stat?.degree?.id || Math.random()} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="font-medium text-gray-900">{stat?.degree?.fullName || 'N/A'}</div>
                                                <div className="text-sm text-gray-500">{stat?.degree?.abbreviation || 'N/A'}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{stat?.teacherCount || 0}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{stat?.totalClasses || 0}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {formatCurrency(stat?.totalAmount || 0)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                            {formatCurrency(stat?.averageAmount || 0)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        Không có dữ liệu thống kê theo bằng cấp
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Top Teachers */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h4 className="text-lg font-semibold flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                        Top 10 giáo viên có thu nhập cao nhất
                    </h4>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hạng</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Giáo viên</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khoa</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số lớp</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tổng tiền</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {topTeachers.length > 0 ? (
                                topTeachers.map((teacher: any, index: number) => (
                                    <tr key={teacher?.teacher?.id || Math.random()} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${index < 3 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {index + 1}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="font-medium text-gray-900">{teacher?.teacher?.fullName || 'N/A'}</div>
                                                <div className="text-sm text-gray-500">{teacher?.teacher?.employeeCode || 'N/A'}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                            {teacher?.teacher?.department?.abbreviation || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                            {teacher?.totalClasses || 0}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {formatCurrency(teacher?.totalAmount || 0)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        Không có dữ liệu top giáo viên
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
} 