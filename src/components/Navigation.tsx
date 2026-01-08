'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import {
    GraduationCap,
    Building2,
    Users,
    ChartBar,
    Home
} from 'lucide-react';

const navigationItems = [
    {
        name: 'Trang chủ',
        href: '/',
        icon: Home
    },
    {
        name: 'Quản lý Bằng cấp',
        href: '/degrees',
        icon: GraduationCap
    },
    {
        name: 'Quản lý Khoa',
        href: '/departments',
        icon: Building2
    },
    {
        name: 'Quản lý Giáo viên',
        href: '/teachers',
        icon: Users
    },
    {
        name: 'Thống kê',
        href: '/statistics',
        icon: ChartBar
    }
];

export default function Navigation() {
    const pathname = usePathname();

    return (
        <nav className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <div className="flex-shrink-0 flex items-center">
                            <h1 className="text-xl font-bold text-gray-900">
                                Hệ thống Quản lý Giáo viên
                            </h1>
                        </div>
                        <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                            {navigationItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;

                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={clsx(
                                            'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200',
                                            isActive
                                                ? 'border-blue-500 text-gray-900'
                                                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                        )}
                                    >
                                        <Icon className="w-4 h-4 mr-2" />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            <div className="sm:hidden">
                <div className="pt-2 pb-3 space-y-1">
                    {navigationItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={clsx(
                                    'flex items-center pl-3 pr-4 py-2 border-l-4 text-base font-medium transition-colors duration-200',
                                    isActive
                                        ? 'bg-blue-50 border-blue-500 text-blue-700'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50 hover:border-gray-300'
                                )}
                            >
                                <Icon className="w-5 h-5 mr-3" />
                                {item.name}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
} 