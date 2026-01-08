'use client';

import React from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { DollarSign, Calculator, Award, TrendingUp, FileSpreadsheet, ChevronRight } from 'lucide-react';

const PAYMENT_FEATURES = [
    {
        id: 'rates',
        title: 'Định mức tiết',
        description: 'Thiết lập giá tiền chuẩn cho 1 tiết dạy',
        icon: DollarSign,
        href: '/payments/rates',
        color: 'bg-green-500',
    },
    {
        id: 'teacher-coefficients',
        title: 'Hệ số giáo viên',
        description: 'Thiết lập hệ số theo bằng cấp',
        icon: Award,
        href: '/payments/teacher-coefficients',
        color: 'bg-blue-500',
    },
    {
        id: 'class-coefficients',
        title: 'Hệ số lớp học',
        description: 'Thiết lập hệ số theo số sinh viên',
        icon: TrendingUp,
        href: '/payments/class-coefficients',
        color: 'bg-purple-500',
    },
    {
        id: 'calculate',
        title: 'Tính tiền dạy',
        description: 'Tính toán tiền dạy cho từng giáo viên',
        icon: Calculator,
        href: '/payments/calculate',
        color: 'bg-orange-500',
    },
    {
        id: 'statistics',
        title: 'Thống kê thanh toán',
        description: 'Xem báo cáo và thống kê thanh toán',
        icon: FileSpreadsheet,
        href: '/payments/statistics',
        color: 'bg-indigo-500',
    },
];

export default function PaymentsPage() {
    return (
        <Layout
            title="Tính tiền dạy"
            subtitle="Quản lý định mức, hệ số và tính toán tiền dạy cho giáo viên"
        >
            <div className="p-6">
                {/* Welcome Banner */}
                <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-lg p-6 text-white mb-6">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-white bg-opacity-20 rounded-lg">
                            <DollarSign className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold mb-2">Hệ thống tính tiền dạy</h2>
                            <p className="text-green-100">Quản lý định mức tiền, hệ số và tính toán lương dạy một cách tự động và chính xác</p>
                        </div>
                    </div>
                </div>

                {/* Feature List - Vertical Layout */}
                <div className="bg-white rounded-lg shadow border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900">Chức năng hệ thống</h3>
                        <p className="text-sm text-gray-600 mt-1">Chọn chức năng bạn muốn sử dụng</p>
                    </div>

                    <div className="divide-y divide-gray-200">
                        {PAYMENT_FEATURES.map((feature, index) => {
                            const Icon = feature.icon;

                            return (
                                <Link
                                    key={feature.id}
                                    href={feature.href}
                                    className="group block hover:bg-gray-50 transition-colors duration-200"
                                >
                                    <div className="px-6 py-4 flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <div className={`p-3 rounded-lg ${feature.color} text-white group-hover:scale-105 transition-transform duration-200`}>
                                                <Icon className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h4 className="text-lg font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                                                    {feature.title}
                                                </h4>
                                                <p className="text-sm text-gray-600 mt-1">
                                                    {feature.description}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center text-gray-400 group-hover:text-blue-600 transition-colors">
                                            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Định mức hiện tại</p>
                                <p className="text-2xl font-bold text-green-600">120,000 VND</p>
                                <p className="text-xs text-gray-500">Mỗi tiết dạy</p>
                            </div>
                            <div className="p-3 bg-green-100 rounded-lg">
                                <DollarSign className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Hệ số giáo viên</p>
                                <p className="text-2xl font-bold text-blue-600">3 cấp</p>
                                <p className="text-xs text-gray-500">Theo bằng cấp</p>
                            </div>
                            <div className="p-3 bg-blue-100 rounded-lg">
                                <Award className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Quy tắc lớp</p>
                                <p className="text-2xl font-bold text-purple-600">4 mức</p>
                                <p className="text-xs text-gray-500">Theo số sinh viên</p>
                            </div>
                            <div className="p-3 bg-purple-100 rounded-lg">
                                <TrendingUp className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
} 