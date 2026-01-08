'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Semester, Teacher, PaymentCalculationDetail } from '@/types';

interface PaymentCalculation {
    teacher: Teacher;
    semester: Semester;
    details: PaymentCalculationDetail[];
    totalAmount: number;
    calculatedAt: string;
}

export default function CalculatePaymentPage() {
    const [semesters, setSemesters] = useState<Semester[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedTeacher, setSelectedTeacher] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [teacherSearchTerm, setTeacherSearchTerm] = useState('');
    const [calculation, setCalculation] = useState<PaymentCalculation | null>(null);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        try {
            setInitialLoading(true);
            const [semestersRes, teachersRes, departmentsRes] = await Promise.all([
                fetch('/api/semesters'),
                fetch('/api/teachers'),
                fetch('/api/departments')
            ]);

            if (semestersRes.ok && teachersRes.ok && departmentsRes.ok) {
                const semestersData = await semestersRes.json();
                const teachersData = await teachersRes.json();
                const departmentsData = await departmentsRes.json();

                setSemesters(semestersData);
                setTeachers(teachersData);
                setDepartments(departmentsData);

                // Auto-select current semester if available
                const currentSemester = semestersData.find((s: Semester) => {
                    const now = new Date();
                    const start = new Date(s.startDate);
                    const end = new Date(s.endDate);
                    return now >= start && now <= end;
                });

                if (currentSemester) {
                    setSelectedSemester(currentSemester.id);
                }
            }
        } catch (error) {
            console.error('Error loading initial data:', error);
        } finally {
            setInitialLoading(false);
        }
    };

    const handleCalculate = async () => {
        if (!selectedSemester || !selectedTeacher) {
            alert('Vui lòng chọn kỳ học và giảng viên');
            return;
        }

        try {
            setLoading(true);
            setCalculation(null); // Clear previous calculation

            console.log('🚀 Starting payment calculation...');
            const startTime = Date.now();

            // Add timeout to prevent hanging
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Request timeout after 30 seconds')), 30000)
            );

            const fetchPromise = fetch('/api/teacher-payments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    semesterId: selectedSemester,
                    teacherId: selectedTeacher
                })
            });

            const response = await Promise.race([fetchPromise, timeoutPromise]) as Response;
            const duration = Date.now() - startTime;
            console.log(`⏱️ API call completed in ${duration}ms`);

            if (response.ok) {
                const result = await response.json();
                console.log('✅ Payment calculation successful:', result);
                setCalculation(result);

                // Show summary in console
                if (result.details && result.details.length > 0) {
                    console.log(`📊 Calculation summary: ${result.details.length} classes, total: ${result.totalAmount} VND`);
                }
                if (result.skippedClasses && result.skippedClasses.length > 0) {
                    console.log(`⚠️ Skipped ${result.skippedClasses.length} classes`);
                }
            } else {
                const error = await response.json();
                console.error('❌ API error:', error);
                alert(error.error || 'Có lỗi xảy ra khi tính toán');
            }
        } catch (error) {
            console.error('❌ Error calculating payment:', error);

            if (error instanceof Error) {
                if (error.message.includes('timeout')) {
                    alert('⏰ Yêu cầu bị timeout. Vui lòng thử lại hoặc kiểm tra kết nối mạng.');
                } else if (error.message.includes('fetch')) {
                    alert('🌐 Lỗi kết nối. Vui lòng kiểm tra kết nối mạng và thử lại.');
                } else {
                    alert('❌ Có lỗi xảy ra khi tính toán: ' + error.message);
                }
            } else {
                alert('❌ Có lỗi không xác định xảy ra khi tính toán');
            }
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

    // Filter and sort teachers based on selected department and search term
    const filteredTeachers = React.useMemo(() => {
        let filtered = teachers;

        // Filter by department if selected
        if (selectedDepartment) {
            filtered = filtered.filter(t => t.departmentId === selectedDepartment);
        }

        // Filter by search term if provided
        if (teacherSearchTerm.trim()) {
            const searchLower = teacherSearchTerm.toLowerCase().trim();
            filtered = filtered.filter(t =>
                t.fullName.toLowerCase().includes(searchLower) ||
                t.employeeCode.toLowerCase().includes(searchLower) ||
                t.email.toLowerCase().includes(searchLower)
            );
        }

        // Sort by department name, then by full name
        return filtered.sort((a, b) => {
            const deptA = departments.find(d => d.id === a.departmentId)?.abbreviation || '';
            const deptB = departments.find(d => d.id === b.departmentId)?.abbreviation || '';

            if (deptA !== deptB) {
                return deptA.localeCompare(deptB);
            }
            return a.fullName.localeCompare(b.fullName);
        });
    }, [teachers, departments, selectedDepartment, teacherSearchTerm]);

    // Clear selected teacher if it's not in filtered list
    React.useEffect(() => {
        if (selectedTeacher && !filteredTeachers.find(t => t.id === selectedTeacher)) {
            setSelectedTeacher('');
        }
    }, [filteredTeachers, selectedTeacher]);

    const selectedSemesterInfo = semesters.find(s => s.id === selectedSemester);
    const selectedTeacherInfo = teachers.find(t => t.id === selectedTeacher);

    if (initialLoading) {
        return (
            <Layout title="Tính tiền dạy" subtitle="Tính toán tiền dạy cho giảng viên theo kỳ">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout
            title="Tính tiền dạy"
            subtitle="Tính toán tiền dạy cho giảng viên theo kỳ"
        >
            <div className="p-6">
                {/* Selection Form */}
                <div className="bg-white rounded-lg shadow border border-gray-200 p-6 mb-6">
                    <h3 className="text-lg font-medium mb-4">Chọn thông tin tính toán</h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Kỳ học *
                            </label>
                            <select
                                value={selectedSemester}
                                onChange={(e) => setSelectedSemester(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                required
                            >
                                <option value="">Chọn kỳ học</option>
                                {semesters.map(semester => (
                                    <option key={semester.id} value={semester.id}>
                                        {semester.name} - {semester.academicYear}
                                    </option>
                                ))}
                            </select>
                        </div>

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
                                {departments.map(department => (
                                    <option key={department.id} value={department.id}>
                                        {department.abbreviation} - {department.fullName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Giảng viên *
                            </label>
                            <div className="space-y-2">
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={teacherSearchTerm}
                                        onChange={(e) => setTeacherSearchTerm(e.target.value)}
                                        className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Tìm kiếm theo tên, mã số hoặc email..."
                                    />
                                    <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                                    </svg>
                                </div>
                                <select
                                    value={selectedTeacher}
                                    onChange={(e) => setSelectedTeacher(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                >
                                    <option value="">
                                        {filteredTeachers.length > 0
                                            ? `Chọn giảng viên (${filteredTeachers.length} kết quả)`
                                            : 'Không tìm thấy giảng viên'
                                        }
                                    </option>
                                    {filteredTeachers.map(teacher => {
                                        const department = departments.find(d => d.id === teacher.departmentId);
                                        return (
                                            <option key={teacher.id} value={teacher.id}>
                                                {teacher.employeeCode} - {teacher.fullName}
                                                {!selectedDepartment && department && ` (${department.abbreviation})`}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>
                            <div className="text-xs text-gray-500 mt-1 space-y-1">
                                {selectedDepartment && (
                                    <p>📍 Khoa: {departments.find(d => d.id === selectedDepartment)?.abbreviation}</p>
                                )}
                                {teacherSearchTerm.trim() && (
                                    <p>🔍 Tìm kiếm: "{teacherSearchTerm}" - {filteredTeachers.length} kết quả</p>
                                )}
                                {!selectedDepartment && !teacherSearchTerm.trim() && (
                                    <p>💡 Mẹo: Chọn khoa hoặc tìm kiếm để thu hẹp danh sách</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={handleCalculate}
                            disabled={loading || !selectedSemester || !selectedTeacher}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Đang tính toán... (có thể mất vài giây)
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 002 2z"></path>
                                    </svg>
                                    Tính toán tiền dạy
                                </>
                            )}
                        </button>

                        {(selectedDepartment || teacherSearchTerm.trim()) && (
                            <button
                                onClick={() => {
                                    setSelectedDepartment('');
                                    setTeacherSearchTerm('');
                                    setSelectedTeacher('');
                                }}
                                className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                                </svg>
                                Xóa bộ lọc
                            </button>
                        )}
                    </div>

                    {loading && (
                        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-center text-blue-600">
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
                                <div>
                                    <p className="font-medium">Đang xử lý tính toán tiền dạy...</p>
                                    <p className="text-sm text-blue-500 mt-1">
                                        Hệ thống đang tính toán dựa trên các lớp phân công, hệ số và định mức.
                                        Quá trình này có thể mất 10-30 giây tùy thuộc vào số lượng lớp.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Calculation Results */}
                {calculation && (
                    <div className="space-y-6">
                        {/* Teacher & Semester Info */}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <h4 className="font-medium text-blue-900 mb-2">Thông tin giảng viên</h4>
                                    <div className="space-y-1 text-sm">
                                        <p><span className="font-medium">Mã số:</span> {selectedTeacherInfo?.employeeCode}</p>
                                        <p><span className="font-medium">Họ tên:</span> {selectedTeacherInfo?.fullName}</p>
                                        <p><span className="font-medium">Email:</span> {selectedTeacherInfo?.email}</p>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-medium text-blue-900 mb-2">Thông tin kỳ học</h4>
                                    <div className="space-y-1 text-sm">
                                        <p><span className="font-medium">Kỳ:</span> {selectedSemesterInfo?.name}</p>
                                        <p><span className="font-medium">Năm học:</span> {selectedSemesterInfo?.academicYear}</p>
                                        <p><span className="font-medium">Thời gian tính:</span> {new Date(calculation.calculatedAt).toLocaleString('vi-VN')}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Detailed Calculation Table */}
                        <div className="bg-white rounded-lg shadow border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h4 className="text-lg font-medium">Chi tiết tính toán tiền dạy</h4>
                                <p className="text-sm text-gray-600 mt-1">Danh sách lớp giảng dạy và tính toán chi tiết</p>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Lớp học phần
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Số tiết
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Số tiết quy đổi
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                SV
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Hệ số HP
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Hệ số lớp
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Hệ số GV
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Định mức
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Thành tiền
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {calculation.details.map((detail, index) => (
                                            <tr key={index} className="hover:bg-gray-50">
                                                <td className="px-4 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{detail.className}</div>
                                                    <div className="text-xs text-gray-500">{detail.subjectName}</div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {detail.periods}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                                                    {detail.convertedPeriods?.toFixed(2) || 'N/A'}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {detail.studentCount}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {detail.subjectCoefficient}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <span className={`text-sm font-medium ${detail.classCoefficient >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {detail.classCoefficient >= 0 ? '+' : ''}{detail.classCoefficient}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {detail.teacherCoefficient}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {formatCurrency(detail.baseRate)}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                                                    {formatCurrency(detail.amount)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Total Summary */}
                        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="text-lg font-medium text-green-900">Tổng tiền dạy</h4>
                                    <p className="text-sm text-green-700 mt-1">
                                        Tổng cộng {calculation.details.length} lớp học phần
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="text-3xl font-bold text-green-900">
                                        {formatCurrency(calculation.totalAmount)}
                                    </div>
                                    <div className="text-sm text-green-700">
                                        Kỳ {selectedSemesterInfo?.name} - {selectedSemesterInfo?.academicYear}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Calculation Formula */}
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                            <h4 className="font-medium text-gray-900 mb-3">Công thức tính toán</h4>
                            <div className="text-sm text-gray-700 space-y-3">
                                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                                    <p><strong>Tiền dạy mỗi lớp = Số tiết quy đổi × Hệ số giảng viên × Tiền dạy một tiết</strong></p>
                                    <p className="mt-1"><strong>Số tiết quy đổi = Số tiết thực tế × (Hệ số học phần + Hệ số lớp)</strong></p>
                                </div>
                                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                    <div>
                                        <p><strong>Hệ số học phần:</strong> Từ 1.0 đến 1.5 (tùy độ khó môn học)</p>
                                        <p><strong>Hệ số lớp:</strong> Theo số sinh viên (-0.3 đến +0.3)</p>
                                    </div>
                                    <div>
                                        <p><strong>Hệ số giảng viên:</strong> TS=2.5, ThS=2.0, TiS=1.7, PGS=2.0, GS=2.5</p>
                                        <p><strong>Tiền dạy một tiết:</strong> Định mức theo năm học</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* No Results Message */}
                {!calculation && !loading && (
                    <div className="bg-white rounded-lg shadow border border-gray-200 p-12 text-center">
                        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 002 2z"></path>
                        </svg>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có kết quả tính toán</h3>
                        <p className="text-gray-500">Vui lòng chọn kỳ học và giảng viên, sau đó nhấn "Tính toán tiền dạy"</p>
                    </div>
                )}
            </div>
        </Layout>
    );
}