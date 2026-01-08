'use client';

import Layout from '@/components/Layout';
import { useApiTeacherManagement } from '@/contexts/ApiTeacherManagementContext';
import { Users, GraduationCap, Building2, BookOpen, TrendingUp, Clock, Plus } from 'lucide-react';

export default function Home() {
  const { state, getTeacherStatistics } = useApiTeacherManagement();
  const statistics = getTeacherStatistics();

  return (
    <Layout
      title="Trang chủ"
      subtitle="Chào mừng bạn đến với hệ thống quản lý giáo viên"
    >
      <div className="p-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 text-white mb-6">
          <h2 className="text-2xl font-bold mb-2">Chào mừng đến với Hệ thống Quản lý Giáo viên</h2>
          <p className="text-blue-100">Theo dõi và quản lý thông tin giáo viên, khoa, bằng cấp một cách hiệu quả</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Tổng Giáo viên</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.totalTeachers}</p>
                <p className="text-xs text-gray-500">Giáo viên đang hoạt động</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Lớp học phần</p>
                <p className="text-2xl font-bold text-gray-900">10</p>
                <p className="text-xs text-gray-500">Kì học kỳ I</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Tổng Học phần</p>
                <p className="text-2xl font-bold text-gray-900">{state.departments.length}</p>
                <p className="text-xs text-gray-500">Trong chương trình</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <GraduationCap className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Sinh viên</p>
                <p className="text-2xl font-bold text-gray-900">466</p>
                <p className="text-xs text-gray-500">Đang ký học kì này</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Current Semester */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-blue-600" />
                Kì học hiện tại
              </h3>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">Học kỳ 2024-2025</p>
              <div className="bg-gray-100 rounded-lg p-4 mb-4">
                <div className="text-3xl font-bold text-blue-600 mb-1">10</div>
                <div className="text-sm text-gray-600">Lớp học phần</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-600 mb-1">466</div>
                <div className="text-sm text-gray-600">Sinh viên</div>
              </div>
              <div className="mt-4 text-center">
                <div className="text-purple-600 font-medium">47</div>
                <div className="text-xs text-gray-500">Sĩ số trung bình/lớp</div>
              </div>
              <div className="text-xs text-gray-500 mt-2">1/9/2024 - 15/1/2025</div>
            </div>
          </div>

          {/* Teachers by Department */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Giáo viên theo Khoa</h3>
            <p className="text-sm text-gray-600 mb-4">Phân bố giáo viên theo từng khoa</p>
            <div className="space-y-3">
              {statistics.teachersByDepartment.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-900">{item.department?.abbreviation || 'N/A'}</span>
                  </div>
                  <span className="text-sm text-gray-600">{item.count} giáo viên</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Teachers */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Giáo viên mới thêm</h3>
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                Xem tất cả
              </button>
            </div>
            <div className="space-y-3">
              {state.teachers.slice(0, 3).map((teacher, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">{teacher.fullName}</div>
                    <div className="text-xs text-gray-500">{teacher.employeeCode}</div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {teacher.createdAt ? new Date(teacher.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                  </div>
                </div>
              ))}

              {state.teachers.length === 0 && (
                <div className="text-center py-4">
                  <Users className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">Chưa có giáo viên nào</p>
                </div>
              )}
            </div>
          </div>

          {/* Class Status */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Trạng thái Lớp học phần</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Đang diễn ra</span>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">8 lớp</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Sắp bắt đầu</span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">2 lớp</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Đã kết thúc</span>
                <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">0 lớp</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <button className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
                <Plus className="w-4 h-4 mr-2" />
                Thêm lớp học phần mới
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
