'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { PaymentRate } from '@/types';

export default function PaymentRatesPage() {
    const [paymentRates, setPaymentRates] = useState<PaymentRate[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'table' | 'detailed'>('table'); // New state for view mode
    const [formData, setFormData] = useState({
        baseRate: '',
        academicYear: '',
        fromDate: '',
        toDate: '',
        description: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPaymentRates();
    }, []);

    const loadPaymentRates = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/payment-rates');
            if (response.ok) {
                setPaymentRates(await response.json());
            }
        } catch (error) {
            console.error('Error loading payment rates:', error);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            baseRate: '',
            academicYear: '',
            fromDate: '',
            toDate: '',
            description: ''
        });
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (rate: PaymentRate) => {
        setFormData({
            baseRate: rate.baseRate.toString(),
            academicYear: rate.academicYear,
            fromDate: rate.fromDate.toString().split('T')[0],
            toDate: rate.toDate.toString().split('T')[0],
            description: rate.description || '',
        });
        setEditingId(rate.id);
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Bạn có chắc chắn muốn xóa định mức này?')) {
            return;
        }

        try {
            const response = await fetch(`/api/payment-rates/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                loadPaymentRates();
            } else {
                const error = await response.json();
                alert(error.error || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error deleting payment rate:', error);
            alert('Có lỗi xảy ra');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.baseRate || !formData.academicYear || !formData.fromDate || !formData.toDate) return;

        try {
            setSubmitting(true);
            const url = editingId ? `/api/payment-rates/${editingId}` : '/api/payment-rates';
            const method = editingId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    baseRate: parseFloat(formData.baseRate),
                    academicYear: formData.academicYear,
                    fromDate: formData.fromDate,
                    toDate: formData.toDate,
                    description: formData.description || undefined,
                }),
            });

            if (response.ok) {
                resetForm();
                loadPaymentRates();
            } else {
                const error = await response.json();
                // Hiển thị thông báo lỗi chi tiết hơn
                if (error.error.includes('already exists')) {
                    alert(`⚠️ Lỗi: ${error.error}\n\n💡 Gợi ý: Mỗi năm học chỉ được có một định mức tiết duy nhất. Vui lòng chỉnh sửa định mức hiện có hoặc chọn năm học khác.`);
                } else {
                    alert(error.error || 'Có lỗi xảy ra');
                }
            }
        } catch (error) {
            console.error('Error saving payment rate:', error);
            alert('Có lỗi xảy ra');
        } finally {
            setSubmitting(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('vi-VN');
    };

    // Generate academic year options
    const generateAcademicYearOptions = () => {
        const currentYear = new Date().getFullYear();
        const options = [];
        for (let i = currentYear - 2; i <= currentYear + 3; i++) {
            options.push(`${i}-${i + 1}`);
        }
        return options;
    };

    // Auto-fill dates based on academic year
    const handleAcademicYearChange = (academicYear: string) => {
        setFormData({ ...formData, academicYear });

        if (academicYear) {
            const startYear = parseInt(academicYear.split('-')[0]);
            const fromDate = `${startYear}-09-01`; // Typically starts in September
            const toDate = `${startYear + 1}-05-31`; // Typically ends in May
            setFormData(prev => ({
                ...prev,
                academicYear,
                fromDate,
                toDate
            }));
        }
    };

    if (loading) {
        return (
            <Layout title="Thiết lập định mức tiết" subtitle="Quản lý định mức giờ giảng theo năm học">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout
            title="Thiết lập định mức tiết"
            subtitle="Quản lý định mức giờ giảng theo năm học và khoảng thời gian"
        >
            <div className="p-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                                </svg>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-blue-600">Định mức năm nay</p>
                                <p className="text-2xl font-bold text-blue-900">
                                    {(() => {
                                        const currentYear = new Date().getFullYear();
                                        const currentAcademicYear = `${currentYear}-${currentYear + 1}`;
                                        const currentRate = paymentRates.find(rate => rate.academicYear === currentAcademicYear);
                                        return currentRate?.baseRate
                                            ? formatCurrency(currentRate.baseRate)
                                            : 'Chưa thiết lập';
                                    })()}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                                </svg>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-green-600">Năm học mới nhất</p>
                                <p className="text-2xl font-bold text-green-900">
                                    {paymentRates.length > 0
                                        ? paymentRates[0].academicYear
                                        : 'Chưa có dữ liệu'
                                    }
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                                </svg>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-purple-600">Tổng số định mức</p>
                                <p className="text-2xl font-bold text-purple-900">{paymentRates.length}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end items-center gap-4 mb-6">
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
                            onClick={() => setShowForm(!showForm)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                            </svg>
                            {showForm ? 'Hủy' : 'Thiết lập định mức mới'}
                        </button>
                    </div>
                </div>

                {/* Add New Payment Rate Form */}
                {showForm && (
                    <div className="bg-gray-50 rounded-lg p-6 mb-6 border border-gray-200">
                        <h4 className="text-lg font-medium mb-4 text-gray-800">
                            {editingId ? 'Chỉnh sửa định mức tiết' : 'Thiết lập định mức tiết mới'}
                        </h4>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Năm học *
                                    </label>
                                    <select
                                        value={formData.academicYear}
                                        onChange={(e) => handleAcademicYearChange(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    >
                                        <option value="">Chọn năm học</option>
                                        {generateAcademicYearOptions().map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Định mức tiền/tiết (VND) *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.baseRate}
                                        onChange={(e) => setFormData({ ...formData, baseRate: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="120000"
                                        min="0"
                                        step="1000"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Từ ngày *
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.fromDate}
                                        onChange={(e) => setFormData({ ...formData, fromDate: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Đến ngày *
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.toDate}
                                        onChange={(e) => setFormData({ ...formData, toDate: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                                    placeholder="Mô tả về định mức này..."
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                                >
                                    {submitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            Đang lưu...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                            </svg>
                                            {editingId ? 'Cập nhật định mức' : 'Lưu định mức'}
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                                >
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Payment Rates Display - Table or Detailed View */}
                {viewMode === 'table' ? (
                    /* Simple Table View */
                    <div className="bg-white rounded-lg border border-gray-200">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h4 className="text-lg font-medium">Bảng định mức theo năm học</h4>
                            <p className="text-sm text-gray-600 mt-1">
                                STT, năm học, định mức (số tiền/tiết)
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
                                            Định mức (VND/tiết)
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Áp dụng từ - đến
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Thao tác
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {paymentRates.length > 0 ? (
                                        paymentRates.map((rate, index) => (
                                            <tr key={rate.id} className={`hover:bg-gray-50`}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {index + 1}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900 flex items-center gap-2">
                                                        {rate.academicYear}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {formatCurrency(rate.baseRate)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {formatDate(rate.fromDate.toString())} - {formatDate(rate.toDate.toString())}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-3">
                                                    <button
                                                        onClick={() => handleEdit(rate)}
                                                        className="text-blue-600 hover:text-blue-800 font-medium"
                                                    >
                                                        Sửa
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(rate.id)}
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
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                                                    </svg>
                                                    <p>Chưa có định mức tiết nào được thiết lập</p>
                                                    <p className="text-sm mt-1">Hãy tạo định mức đầu tiên bằng cách nhấn nút "Thiết lập định mức mới"</p>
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
                            <h4 className="text-lg font-medium">Lịch sử định mức tiết</h4>
                            <p className="text-sm text-gray-600 mt-1">
                                Danh sách các định mức đã thiết lập theo thời gian
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Năm học
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Định mức (VND/tiết)
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Áp dụng từ - đến
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Mô tả
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Ngày tạo
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Thao tác
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {paymentRates.length > 0 ? (
                                        paymentRates.map((rate) => (
                                            <tr key={rate.id} className={`hover:bg-gray-50`}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900 flex items-center gap-2">
                                                        {rate.academicYear}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {formatCurrency(rate.baseRate)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {formatDate(rate.fromDate.toString())} - {formatDate(rate.toDate.toString())}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-900">
                                                        {rate.description || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">
                                                        {formatDate(rate.createdAt.toString())}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-3">
                                                    <button
                                                        onClick={() => handleEdit(rate)}
                                                        className="text-blue-600 hover:text-blue-800 font-medium"
                                                    >
                                                        Sửa
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(rate.id)}
                                                        className="text-red-600 hover:text-red-800 font-medium"
                                                    >
                                                        Xóa
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                                <div className="flex flex-col items-center">
                                                    <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                                                    </svg>
                                                    <p>Chưa có định mức tiết nào được thiết lập</p>
                                                    <p className="text-sm mt-1">Hãy tạo định mức đầu tiên bằng cách nhấn nút "Thiết lập định mức mới"</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
} 