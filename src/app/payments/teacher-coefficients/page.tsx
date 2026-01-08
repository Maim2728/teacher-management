'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { TeacherCoefficient, Degree, CoefficientHistory } from '@/types';

export default function TeacherCoefficientsPage() {
    const [teacherCoefficients, setTeacherCoefficients] = useState<TeacherCoefficient[]>([]);
    const [degrees, setDegrees] = useState<Degree[]>([]);
    const [histories, setHistories] = useState<CoefficientHistory[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [showCopyModal, setShowCopyModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deletingCoeff, setDeletingCoeff] = useState<TeacherCoefficient | null>(null);
    const [viewMode, setViewMode] = useState<'table' | 'detailed'>('table');
    const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');
    const [selectedYear, setSelectedYear] = useState('2024-2025');
    const [formData, setFormData] = useState({
        degreeId: '',
        academicYear: '2024-2025',
        coefficient: '',
        description: '',
    });
    const [copyData, setCopyData] = useState({
        sourceYear: '2024-2025',
        targetYear: '2025-2026',
        notes: '',
    });
    const [previewData, setPreviewData] = useState<TeacherCoefficient[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [selectedYear]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [coeffsRes, degreesRes] = await Promise.all([
                fetch(`/api/teacher-coefficients?academicYear=${selectedYear}`),
                fetch('/api/degrees'),
            ]);

            if (coeffsRes.ok) {
                setTeacherCoefficients(await coeffsRes.json());
            }
            if (degreesRes.ok) {
                setDegrees(await degreesRes.json());
            }
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadHistory = async () => {
        try {
            const res = await fetch('/api/teacher-coefficients/history');
            if (res.ok) {
                const data = await res.json();
                setHistories(data.histories);
            }
        } catch (error) {
            console.error('Error loading history:', error);
        }
    };

    const resetForm = () => {
        setFormData({
            degreeId: '',
            academicYear: selectedYear,
            coefficient: '',
            description: ''
        });
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (coeff: TeacherCoefficient) => {
        setFormData({
            degreeId: coeff.degreeId,
            academicYear: coeff.academicYear,
            coefficient: coeff.coefficient.toString(),
            description: coeff.description || '',
        });
        setEditingId(coeff.id);
        setShowForm(true);
    };

    const handleDelete = (coeff: TeacherCoefficient) => {
        setDeletingCoeff(coeff);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!deletingCoeff) return;

        try {
            setSubmitting(true);
            const response = await fetch(`/api/teacher-coefficients/${deletingCoeff.id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                const result = await response.json();
                alert(`Đã xóa hệ số ${deletingCoeff.degree.fullName} (${deletingCoeff.coefficient}) thành công!`);
                setShowDeleteModal(false);
                setDeletingCoeff(null);
                loadData(); // Reload data
            } else {
                const error = await response.json();
                alert(error.error || 'Có lỗi xảy ra khi xóa hệ số');
            }
        } catch (error) {
            console.error('Error deleting teacher coefficient:', error);
            alert('Có lỗi xảy ra khi xóa hệ số');
        } finally {
            setSubmitting(false);
        }
    };

    const cancelDelete = () => {
        setShowDeleteModal(false);
        setDeletingCoeff(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.degreeId || !formData.coefficient || !formData.academicYear) return;

        try {
            setSubmitting(true);
            const url = editingId
                ? `/api/teacher-coefficients/${editingId}`
                : '/api/teacher-coefficients';

            const method = editingId ? 'PUT' : 'POST';

            const body = editingId ? {
                coefficient: parseFloat(formData.coefficient),
                description: formData.description || undefined,
            } : {
                degreeId: formData.degreeId,
                academicYear: formData.academicYear,
                coefficient: parseFloat(formData.coefficient),
                description: formData.description || undefined,
            };

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (response.ok) {
                resetForm();
                loadData();
            } else {
                const error = await response.json();
                alert(error.error || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error saving teacher coefficient:', error);
            alert('Có lỗi xảy ra');
        } finally {
            setSubmitting(false);
        }
    };

    const loadPreview = async (sourceYear: string) => {
        try {
            const res = await fetch(`/api/teacher-coefficients/copy?sourceYear=${sourceYear}`);
            if (res.ok) {
                const data = await res.json();
                setPreviewData(data.coefficients);
            } else {
                setPreviewData([]);
            }
        } catch (error) {
            console.error('Error loading preview:', error);
            setPreviewData([]);
        }
    };

    const handleCopy = async () => {
        if (!copyData.sourceYear || !copyData.targetYear) {
            alert('Vui lòng nhập đầy đủ năm học nguồn và năm học đích');
            return;
        }

        if (copyData.sourceYear === copyData.targetYear) {
            alert('Năm học nguồn và năm học đích không được giống nhau');
            return;
        }

        try {
            setSubmitting(true);
            const response = await fetch('/api/teacher-coefficients/copy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(copyData),
            });

            if (response.ok) {
                const result = await response.json();
                alert(result.message);
                setShowCopyModal(false);
                if (copyData.targetYear === selectedYear) {
                    loadData();
                }
            } else {
                const error = await response.json();
                alert(error.error || 'Có lỗi xảy ra khi sao chép');
            }
        } catch (error) {
            console.error('Error copying coefficients:', error);
            alert('Có lỗi xảy ra khi sao chép');
        } finally {
            setSubmitting(false);
        }
    };

    const getAvailableDegrees = () => {
        const usedDegreeIds = teacherCoefficients.map(c => c.degreeId);
        return degrees.filter(d => !usedDegreeIds.includes(d.id) || d.id === formData.degreeId);
    };

    // Generate academic year options
    const generateAcademicYearOptions = () => {
        const currentYear = new Date().getFullYear();
        const options = [];
        for (let i = currentYear - 3; i <= currentYear + 3; i++) {
            options.push(`${i}-${i + 1}`);
        }
        return options;
    };

    if (loading) {
        return (
            <Layout title="Hệ số giáo viên" subtitle="Thiết lập hệ số theo bằng cấp">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout
            title="Hệ số giáo viên"
            subtitle="Thiết lập hệ số theo bằng cấp và năm học"
        >
            <div className="p-6">
                {/* Tabs */}
                <div className="mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            <button
                                onClick={() => setActiveTab('current')}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'current'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                Hệ số hiện tại
                            </button>
                            <button
                                onClick={() => {
                                    setActiveTab('history');
                                    loadHistory();
                                }}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'history'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                Lịch sử sao chép
                            </button>
                        </nav>
                    </div>
                </div>

                {activeTab === 'current' ? (
                    // Tab Hệ số hiện tại
                    <>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                            <div className="flex items-center gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Năm học
                                    </label>
                                    <select
                                        value={selectedYear}
                                        onChange={(e) => setSelectedYear(e.target.value)}
                                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        {generateAcademicYearOptions().map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="pt-6">
                                    <p className="text-gray-600 text-sm">
                                        Thiết lập hệ số tính lương cho từng bằng cấp.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                {/* View Mode Toggle */}
                                <div className="flex bg-gray-100 rounded-lg p-1">
                                    <button
                                        onClick={() => setViewMode('table')}
                                        className={`px-3 py-1 text-sm rounded-md transition-colors ${viewMode === 'table'
                                            ? 'bg-white text-blue-600 shadow-sm'
                                            : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        Bảng
                                    </button>
                                    <button
                                        onClick={() => setViewMode('detailed')}
                                        className={`px-3 py-1 text-sm rounded-md transition-colors ${viewMode === 'detailed'
                                            ? 'bg-white text-blue-600 shadow-sm'
                                            : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        Chi tiết
                                    </button>
                                </div>

                                <button
                                    onClick={() => {
                                        setShowCopyModal(true);
                                        loadPreview(copyData.sourceYear);
                                    }}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                                    </svg>
                                    Sao chép hệ số
                                </button>

                                <button
                                    onClick={() => setShowForm(!showForm)}
                                    disabled={degrees.length === teacherCoefficients.length && !editingId}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                    </svg>
                                    {showForm ? 'Hủy' : 'Thêm hệ số'}
                                </button>
                            </div>
                        </div>

                        {/* Form */}
                        {showForm && (
                            <div className="bg-gray-50 rounded-lg p-6 mb-6 border border-gray-200">
                                <h4 className="text-lg font-medium mb-4">
                                    {editingId ? 'Chỉnh sửa hệ số' : 'Thêm hệ số giáo viên'}
                                </h4>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Bằng cấp *
                                            </label>
                                            <select
                                                value={formData.degreeId}
                                                onChange={(e) => setFormData({ ...formData, degreeId: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                                disabled={editingId !== null}
                                            >
                                                <option value="">Chọn bằng cấp</option>
                                                {getAvailableDegrees().map((degree) => (
                                                    <option key={degree.id} value={degree.id}>
                                                        {degree.fullName} ({degree.abbreviation})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Năm học *
                                            </label>
                                            <select
                                                value={formData.academicYear}
                                                onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                                disabled={editingId !== null}
                                            >
                                                {generateAcademicYearOptions().map(year => (
                                                    <option key={year} value={year}>{year}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Hệ số *
                                            </label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                min="0.1"
                                                max="10"
                                                value={formData.coefficient}
                                                onChange={(e) => setFormData({ ...formData, coefficient: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="2.5"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Mô tả
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Hệ số cho Tiến sĩ"
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                                        >
                                            {submitting ? 'Đang lưu...' : (editingId ? 'Cập nhật' : 'Lưu hệ số')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                                        >
                                            Hủy
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Table Display */}
                        {viewMode === 'table' ? (
                            /* Simple Table View */
                            <div className="bg-white rounded-lg border border-gray-200">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h4 className="text-lg font-medium">Bảng hệ số giáo viên năm {selectedYear}</h4>
                                    <p className="text-sm text-gray-600 mt-1">
                                        STT, năm học, hệ số theo bằng cấp
                                    </p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    STT
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Năm học
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Bằng cấp
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Hệ số
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Thao tác
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {teacherCoefficients.length > 0 ? (
                                                teacherCoefficients.map((coeff, index) => (
                                                    <tr key={coeff.id} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {index + 1}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {coeff.academicYear}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {coeff.degree.fullName}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                {coeff.degree.abbreviation}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-bold text-blue-600">
                                                                {coeff.coefficient}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-3">
                                                            <button
                                                                onClick={() => handleEdit(coeff)}
                                                                className="text-blue-600 hover:text-blue-800 font-medium"
                                                            >
                                                                Sửa
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(coeff)}
                                                                className="text-red-600 hover:text-red-800 font-medium"
                                                            >
                                                                Xóa
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                                        <div className="flex flex-col items-center">
                                                            <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                                                            </svg>
                                                            <p>Chưa có hệ số nào cho năm {selectedYear}</p>
                                                            <p className="text-sm mt-1">Hãy tạo hệ số mới hoặc sao chép từ năm trước</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            /* Detailed View */
                            <div className="bg-white rounded-lg border border-gray-200">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h4 className="text-lg font-medium">Chi tiết hệ số giáo viên năm {selectedYear}</h4>
                                    <p className="text-sm text-gray-600 mt-1">
                                        Thông tin chi tiết về hệ số theo từng bằng cấp
                                    </p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Bằng cấp
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Hệ số
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Mô tả
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Thao tác
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {teacherCoefficients.length > 0 ? (
                                                teacherCoefficients.map((coeff) => (
                                                    <tr key={coeff.id} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {coeff.degree.fullName}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                {coeff.degree.abbreviation}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-bold text-blue-600">
                                                                {coeff.coefficient}x
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="text-sm text-gray-900">
                                                                {coeff.description || '-'}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap space-x-3">
                                                            <button
                                                                onClick={() => handleEdit(coeff)}
                                                                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                            >
                                                                Chỉnh sửa
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(coeff)}
                                                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                                                            >
                                                                Xóa
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                                        Chưa có hệ số nào cho năm {selectedYear}
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    // Tab Lịch sử
                    <div className="bg-white rounded-lg border border-gray-200">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h4 className="text-lg font-medium">Lịch sử sao chép hệ số</h4>
                            <p className="text-sm text-gray-600 mt-1">
                                Theo dõi các lần sao chép hệ số giữa các năm học
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Thời gian
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Từ năm
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Sang năm
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Số lượng
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Ghi chú
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {histories.length > 0 ? (
                                        histories.map((history) => (
                                            <tr key={history.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {new Date(history.createdAt).toLocaleString('vi-VN')}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {history.sourceYear}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {history.targetYear}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-bold text-blue-600">
                                                        {history.copiedCount} hệ số
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-900">
                                                        {history.notes || '-'}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                                <div className="flex flex-col items-center">
                                                    <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                                                    </svg>
                                                    <p>Chưa có lịch sử sao chép nào</p>
                                                    <p className="text-sm mt-1">Lịch sử sẽ hiển thị khi bạn thực hiện sao chép hệ số</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Copy Modal */}
                {showCopyModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[80vh] overflow-y-auto">
                            <h3 className="text-lg font-medium mb-4">Sao chép hệ số từ năm học trước</h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Left side - Copy settings */}
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Năm học nguồn
                                        </label>
                                        <select
                                            value={copyData.sourceYear}
                                            onChange={(e) => {
                                                setCopyData({ ...copyData, sourceYear: e.target.value });
                                                loadPreview(e.target.value);
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            {generateAcademicYearOptions().map(year => (
                                                <option key={year} value={year}>{year}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Năm học đích
                                        </label>
                                        <select
                                            value={copyData.targetYear}
                                            onChange={(e) => setCopyData({ ...copyData, targetYear: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            {generateAcademicYearOptions().map(year => (
                                                <option key={year} value={year}>{year}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Ghi chú
                                        </label>
                                        <textarea
                                            value={copyData.notes}
                                            onChange={(e) => setCopyData({ ...copyData, notes: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            rows={3}
                                            placeholder="Ghi chú về việc sao chép..."
                                        />
                                    </div>
                                </div>

                                {/* Right side - Preview */}
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                                        Xem trước hệ số sẽ được sao chép từ {copyData.sourceYear}
                                    </h4>
                                    <div className="border border-gray-200 rounded-lg max-h-60 overflow-y-auto">
                                        {previewData.length > 0 ? (
                                            <table className="w-full text-sm">
                                                <thead className="bg-gray-50 sticky top-0">
                                                    <tr>
                                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                            Bằng cấp
                                                        </th>
                                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                            Hệ số
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200">
                                                    {previewData.map((coeff) => (
                                                        <tr key={coeff.id}>
                                                            <td className="px-3 py-2 text-gray-900">
                                                                {coeff.degree.fullName}
                                                            </td>
                                                            <td className="px-3 py-2 font-medium text-blue-600">
                                                                {coeff.coefficient}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        ) : (
                                            <div className="p-4 text-center text-gray-500">
                                                Không có hệ số nào trong năm {copyData.sourceYear}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-6 border-t border-gray-200 mt-6">
                                <button
                                    onClick={handleCopy}
                                    disabled={submitting || previewData.length === 0}
                                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                                >
                                    {submitting ? 'Đang sao chép...' : `Sao chép ${previewData.length} hệ số`}
                                </button>
                                <button
                                    onClick={() => setShowCopyModal(false)}
                                    className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                                >
                                    Hủy
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {showDeleteModal && deletingCoeff && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                            <h3 className="text-lg font-medium mb-4 text-red-600">⚠️ Xác nhận xóa hệ số</h3>

                            <div className="mb-6">
                                <p className="text-gray-700 mb-4">
                                    Bạn có chắc chắn muốn xóa hệ số này không?
                                </p>

                                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Bằng cấp:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {deletingCoeff.degree.fullName} ({deletingCoeff.degree.abbreviation})
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Năm học:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {deletingCoeff.academicYear}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Hệ số:</span>
                                            <span className="text-sm font-bold text-blue-600">
                                                {deletingCoeff.coefficient}
                                            </span>
                                        </div>
                                        {deletingCoeff.description && (
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Mô tả:</span>
                                                <span className="text-sm text-gray-900">
                                                    {deletingCoeff.description}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <p className="text-sm text-red-600 mt-4">
                                    ⚠️ Hành động này không thể hoàn tác!
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={cancelDelete}
                                    disabled={submitting}
                                    className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    disabled={submitting}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                                >
                                    {submitting ? 'Đang xóa...' : 'Xác nhận xóa'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
} 