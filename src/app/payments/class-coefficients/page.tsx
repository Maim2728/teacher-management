'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { ClassCoefficientRule } from '@/types';

export default function ClassCoefficientsPage() {
    const [classCoeffRules, setClassCoeffRules] = useState<ClassCoefficientRule[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [showCopyModal, setShowCopyModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [selectedYear, setSelectedYear] = useState('2024-2025');
    const [formData, setFormData] = useState({
        academicYear: '2024-2025',
        minStudents: '',
        maxStudents: '',
        coefficient: '',
        description: '',
    });
    const [copyData, setCopyData] = useState({
        sourceYear: '2024-2025',
        targetYear: '2025-2026',
        notes: '',
        forceOverwrite: false,
    });
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadClassCoeffRules();
    }, [selectedYear]);

    const loadClassCoeffRules = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/class-coefficient-rules?academicYear=${selectedYear}`);
            if (response.ok) {
                setClassCoeffRules(await response.json());
            }
        } catch (error) {
            console.error('Error loading class coefficient rules:', error);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            academicYear: selectedYear,
            minStudents: '',
            maxStudents: '',
            coefficient: '',
            description: ''
        });
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (rule: ClassCoefficientRule) => {
        setFormData({
            academicYear: rule.academicYear,
            minStudents: rule.minStudents.toString(),
            maxStudents: rule.maxStudents ? rule.maxStudents.toString() : '',
            coefficient: rule.coefficient.toString(),
            description: rule.description || '',
        });
        setEditingId(rule.id);
        setShowForm(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.minStudents || !formData.coefficient) return;

        try {
            setSubmitting(true);
            const url = editingId
                ? `/api/class-coefficient-rules/${editingId}`
                : '/api/class-coefficient-rules';

            const method = editingId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    academicYear: formData.academicYear,
                    minStudents: parseInt(formData.minStudents),
                    maxStudents: formData.maxStudents ? parseInt(formData.maxStudents) : null,
                    coefficient: parseFloat(formData.coefficient),
                    description: formData.description || undefined,
                }),
            });

            if (response.ok) {
                resetForm();
                loadClassCoeffRules();
            } else {
                const error = await response.json();
                alert(error.error || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error saving class coefficient rule:', error);
            alert('Có lỗi xảy ra');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (ruleId: string) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa quy tắc này? Hành động này không thể hoàn tác.')) return;
        try {
            setSubmitting(true);
            const response = await fetch(`/api/class-coefficient-rules/${ruleId}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                loadClassCoeffRules();
            } else {
                const error = await response.json();
                alert(error.error || 'Có lỗi xảy ra khi xóa quy tắc.');
            }
        } catch (error) {
            console.error('Error deleting rule:', error);
            alert('Có lỗi xảy ra khi xóa quy tắc.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCopy = async () => {
        if (!copyData.sourceYear || !copyData.targetYear) {
            alert('Vui lòng chọn năm học nguồn và đích');
            return;
        }

        if (copyData.sourceYear === copyData.targetYear) {
            alert('Năm học nguồn và đích không thể giống nhau');
            return;
        }

        try {
            setSubmitting(true);
            const response = await fetch('/api/class-coefficient-rules/copy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(copyData),
            });

            if (response.ok) {
                const result = await response.json();
                alert(`✅ ${result.message}`);
                setShowCopyModal(false);
                setCopyData(prev => ({ ...prev, forceOverwrite: false }));
                // Refresh if target year is currently selected
                if (selectedYear === copyData.targetYear) {
                    loadClassCoeffRules();
                }
            } else {
                const error = await response.json();

                if (response.status === 409 && error.existingRules) {
                    // Conflict: target year already has rules
                    const existingCount = error.existingRules.length;
                    const message = `❌ ${error.error}\n\n` +
                        `Năm ${copyData.targetYear} đã có ${existingCount} quy tắc:\n` +
                        error.existingRules.map(r => `• ${r.minStudents}-${r.maxStudents || '∞'} SV: ${r.coefficient}`).join('\n') +
                        `\n\n💡 ${error.suggestion}`;

                    alert(message);
                } else {
                    alert(error.error || 'Có lỗi xảy ra khi sao chép');
                }
            }
        } catch (error) {
            console.error('Error copying rules:', error);
            alert('Có lỗi xảy ra khi sao chép');
        } finally {
            setSubmitting(false);
        }
    };

    const generateAcademicYearOptions = () => {
        const currentYear = new Date().getFullYear();
        const options = [];
        for (let i = currentYear - 2; i <= currentYear + 3; i++) {
            options.push(`${i}-${i + 1}`);
        }
        return options;
    };

    if (loading) {
        return (
            <Layout title="Hệ số lớp học" subtitle="Thiết lập hệ số theo số sinh viên">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout
            title="Hệ số lớp học"
            subtitle="Thiết lập hệ số theo số sinh viên"
        >
            <div className="p-6">
                {/* Year Selector and Actions */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Năm học
                                </label>
                                <select
                                    value={selectedYear}
                                    onChange={(e) => setSelectedYear(e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    {generateAcademicYearOptions().map((year: string) => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="sm:mt-6">
                                <p className="text-gray-600 text-sm">
                                    Thiết lập hệ số tính lương dựa trên số lượng sinh viên trong lớp.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                onClick={() => setShowCopyModal(true)}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                                </svg>
                                Sao chép từ năm khác
                            </button>
                            <button
                                onClick={() => setShowForm(!showForm)}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                {showForm ? 'Hủy' : 'Thêm quy tắc mới'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Form */}
                {showForm && (
                    <div className="bg-gray-50 rounded-lg p-6 mb-6">
                        <h4 className="text-lg font-medium mb-4">
                            {editingId ? 'Chỉnh sửa quy tắc' : 'Thêm quy tắc hệ số lớp'}
                        </h4>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Năm học *
                                    </label>
                                    <select
                                        value={formData.academicYear}
                                        onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    >
                                        {generateAcademicYearOptions().map((year: string) => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Số sinh viên tối thiểu *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.minStudents}
                                        onChange={(e) => setFormData({ ...formData, minStudents: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Số sinh viên tối đa
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={formData.maxStudents}
                                        onChange={(e) => setFormData({ ...formData, maxStudents: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Để trống nếu không giới hạn"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Để trống = không giới hạn</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Hệ số *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="-1"
                                        max="5"
                                        value={formData.coefficient}
                                        onChange={(e) => setFormData({ ...formData, coefficient: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="0.0"
                                        required
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Hệ số có thể âm (VD: -0.3 cho lớp nhỏ)</p>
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
                                    placeholder="Lớp nhỏ (1-15 sinh viên)"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                                >
                                    {submitting ? 'Đang lưu...' : (editingId ? 'Cập nhật' : 'Lưu quy tắc')}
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

                {/* Rules List */}
                <div className="bg-white rounded-lg border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h4 className="text-lg font-medium">Danh sách quy tắc hệ số lớp</h4>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Khoảng sinh viên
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
                                {classCoeffRules.length > 0 ? (
                                    classCoeffRules.map((rule) => (
                                        <tr key={rule.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {rule.minStudents} - {rule.maxStudents || '∞'} sinh viên
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className={`text-sm font-bold ${rule.coefficient >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {rule.coefficient >= 0 ? '+' : ''}{rule.coefficient}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">
                                                    {rule.description || '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm space-x-3">
                                                <button
                                                    onClick={() => handleEdit(rule)}
                                                    className="text-blue-600 hover:text-blue-800 font-medium"
                                                >
                                                    Chỉnh sửa
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(rule.id)}
                                                    className="font-medium text-red-600 hover:text-red-800"
                                                >
                                                    Xóa
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                            Chưa có quy tắc nào được thiết lập
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Copy Modal */}
                {showCopyModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                            <h3 className="text-lg font-medium mb-4">Sao chép hệ số lớp học</h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Từ năm học
                                    </label>
                                    <select
                                        value={copyData.sourceYear}
                                        onChange={(e) => setCopyData({ ...copyData, sourceYear: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        {generateAcademicYearOptions().map((year: string) => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Đến năm học
                                    </label>
                                    <select
                                        value={copyData.targetYear}
                                        onChange={(e) => setCopyData({ ...copyData, targetYear: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        {generateAcademicYearOptions().map((year: string) => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Ghi chú (tùy chọn)
                                    </label>
                                    <textarea
                                        value={copyData.notes}
                                        onChange={(e) => setCopyData({ ...copyData, notes: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        rows={3}
                                        placeholder="Ghi chú về việc sao chép hệ số..."
                                    />
                                </div>

                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="forceOverwrite"
                                        checked={copyData.forceOverwrite}
                                        onChange={(e) => setCopyData({ ...copyData, forceOverwrite: e.target.checked })}
                                        className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor="forceOverwrite" className="ml-2 text-sm text-gray-700">
                                        <span className="font-medium text-red-600">Ghi đè dữ liệu cũ</span>
                                        <span className="text-gray-500 block text-xs mt-1">
                                            ⚠️ Xóa tất cả quy tắc hiện có trong năm đích và thay thế bằng dữ liệu mới
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={handleCopy}
                                    disabled={submitting}
                                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                                >
                                    {submitting ? 'Đang sao chép...' : 'Sao chép'}
                                </button>
                                <button
                                    onClick={() => {
                                        setShowCopyModal(false);
                                        setCopyData(prev => ({ ...prev, forceOverwrite: false }));
                                    }}
                                    className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                                >
                                    Hủy
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
} 