'use client';

import Layout from '@/components/Layout';
import { statisticsApi } from '@/lib/api';
import { useState, useEffect } from 'react';
import { ChartBar, Users, Building2, GraduationCap, Calendar, BookOpen, UserCheck } from 'lucide-react';

interface BackendStatistics {
    overview: {
        totalTeachers: number;
        totalDepartments: number;
        totalDegrees: number;
        totalSubjects: number;
        totalSemesters: number;
        totalClasses: number;
        totalAssignments: number;
    };
    teachersByDepartment: Array<{ name: string; count: number }>;
    teachersByDegree: Array<{ name: string; count: number }>;
    classesBySemester: Array<{ name: string; count: number }>;
    assignmentsByRole: Array<{ role: string; count: number }>;
    teacherWorkload: Array<{ name: string; employeeCode: string; assignments: number }>;
}

export default function ApiStatisticsPage() {
    const [backendStats, setBackendStats] = useState<BackendStatistics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadStatistics = async () => {
            try {
                setLoading(true);
                setError(null);
                const stats = await statisticsApi.get();
                setBackendStats(stats);
            } catch (error) {
                console.error('Error loading statistics:', error);
                setError('Failed to load statistics');
            } finally {
                setLoading(false);
            }
        };

        loadStatistics();
    }, []);

    if (loading) {
        return (
            <Layout
                title="Thống kê Hệ thống"
                subtitle="Đang tải dữ liệu thống kê..."
            >
                <div className="p-6">
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
                    </div>
                </div>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout
                title="Thống kê Hệ thống"
                subtitle="Có lỗi xảy ra khi tải dữ liệu"
            >
                <div className="p-6">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-600">{error}</p>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout
            title="Thống kê Hệ thống (Backend)"
            subtitle="Xem báo cáo và thống kê tổng quan từ database backend"
        >
            <div className="p-6">
                {/* Welcome banner */}
                <div className="bg-gradient-to-r from-orange-500 to-orange-700 rounded-lg p-6 text-white mb-6">
                    <div className="flex items-center">
                        <ChartBar className="w-10 h-10 mr-4" />
                        <div>
                            <h1 className="text-2xl font-bold">Thống kê Hệ thống (Backend)</h1>
                            <p className="text-orange-100 mt-1">Dữ liệu thống kê từ database backend</p>
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Users className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Tổng giáo viên</p>
                                <p className="text-2xl font-bold text-gray-900">{backendStats?.overview.totalTeachers || 0}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Building2 className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Số khoa</p>
                                <p className="text-2xl font-bold text-gray-900">{backendStats?.overview.totalDepartments || 0}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <BookOpen className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Lớp học phần</p>
                                <p className="text-2xl font-bold text-gray-900">{backendStats?.overview.totalClasses || 0}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <UserCheck className="w-6 h-6 text-orange-600" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Phân công</p>
                                <p className="text-2xl font-bold text-gray-900">{backendStats?.overview.totalAssignments || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Statistics Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Teachers by Department */}
                    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Giáo viên theo Khoa</h3>
                        <div className="space-y-4">
                            {backendStats?.teachersByDepartment.map((item, index) => {
                                const total = backendStats.overview.totalTeachers;
                                const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;

                                return (
                                    <div key={index} className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-medium text-gray-700">
                                                    {item.name}
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {item.count} giáo viên ({percentage}%)
                                                </span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                                                    style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Teachers by Degree */}
                    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Giáo viên theo Bằng cấp</h3>
                        <div className="space-y-4">
                            {backendStats?.teachersByDegree.map((item, index) => {
                                const total = backendStats.overview.totalTeachers;
                                const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;

                                return (
                                    <div key={index} className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-medium text-gray-700">
                                                    {item.name}
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {item.count} giáo viên ({percentage}%)
                                                </span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                                                    style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Teacher Workload */}
                <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Top 10 Giáo viên có nhiều phân công nhất</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">STT</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mã GV</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Họ tên</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số phân công</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {backendStats?.teacherWorkload.map((teacher, index) => (
                                    <tr key={teacher.employeeCode} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-gray-900">{index + 1}</td>
                                        <td className="px-4 py-3">
                                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                                                {teacher.employeeCode}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-medium text-gray-900">{teacher.name}</td>
                                        <td className="px-4 py-3">
                                            <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded">
                                                {teacher.assignments} phân công
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Layout>
    );
} 