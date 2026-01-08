'use client';

import { Bell, User } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
    title: string;
    subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfile, setShowProfile] = useState(false);

    return (
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                    {subtitle && (
                        <p className="text-gray-600 mt-1">{subtitle}</p>
                    )}
                </div>

                <div className="flex items-center space-x-4">
                    {/* Notifications */}
                    <div className="relative">
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <Bell className="w-6 h-6" />
                            {/* Notification badge */}
                            <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                3
                            </span>
                        </button>

                        {/* Notification dropdown */}
                        {showNotifications && (
                            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                                <div className="p-4 border-b border-gray-200">
                                    <h3 className="font-medium text-gray-900">Thông báo</h3>
                                </div>
                                <div className="max-h-64 overflow-y-auto">
                                    <div className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100">
                                        <div className="text-sm font-medium text-gray-900">Giáo viên mới được thêm</div>
                                        <div className="text-xs text-gray-500 mt-1">Vừa xong</div>
                                    </div>
                                    <div className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100">
                                        <div className="text-sm font-medium text-gray-900">Cập nhật thông tin khoa</div>
                                        <div className="text-xs text-gray-500 mt-1">2 phút trước</div>
                                    </div>
                                    <div className="p-3 hover:bg-gray-50 cursor-pointer">
                                        <div className="text-sm font-medium text-gray-900">Báo cáo thống kê tuần</div>
                                        <div className="text-xs text-gray-500 mt-1">1 giờ trước</div>
                                    </div>
                                </div>
                                <div className="p-3 border-t border-gray-200">
                                    <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                                        Xem tất cả thông báo
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Profile */}
                    <div className="relative">
                        <button
                            onClick={() => setShowProfile(!showProfile)}
                            className="flex items-center space-x-3 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm font-medium text-gray-900">Admin</div>
                                <div className="text-xs text-gray-500">Quản trị viên</div>
                            </div>
                        </button>

                        {/* Profile dropdown */}
                        {showProfile && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                                <div className="p-3 border-b border-gray-200">
                                    <div className="text-sm font-medium text-gray-900">Admin</div>
                                    <div className="text-xs text-gray-500">admin@university.edu.vn</div>
                                </div>
                                <div className="py-2">
                                    <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                        Thông tin cá nhân
                                    </button>
                                    <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                        Cài đặt
                                    </button>
                                    <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                        Hỗ trợ
                                    </button>
                                </div>
                                <div className="border-t border-gray-200 py-2">
                                    <button className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                                        Đăng xuất
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
} 