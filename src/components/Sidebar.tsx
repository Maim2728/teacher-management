'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { useState } from 'react';
import {
    Home,
    Users,
    GraduationCap,
    Building2,
    ChartBar,
    BookOpen,
    Settings,
    ChevronDown,
    ChevronRight,
    Calendar,
    FileText,
    UserCheck,
    BarChart3,
    DollarSign,
    Calculator,
    TrendingUp,
    Award,
    PieChart
} from 'lucide-react';

const menuItems = [
    {
        name: 'Trang chủ',
        href: '/',
        icon: Home
    },
    {
        name: 'Quản lý Giáo viên',
        icon: Users,
        children: [
            {
                name: 'Giáo viên',
                href: '/teachers',
                icon: Users
            },
            {
                name: 'Khoa',
                href: '/departments',
                icon: Building2
            },
            {
                name: 'Bằng cấp',
                href: '/degrees',
                icon: GraduationCap
            },
            {
                name: 'Thống kê',
                href: '/statistics',
                icon: ChartBar
            }
        ]
    },
    {
        name: 'Quản lý Lớp học phần',
        icon: BookOpen,
        children: [
            {
                name: 'Học phần',
                href: '/subjects',
                icon: FileText
            },
            {
                name: 'Kì học',
                href: '/semesters',
                icon: Calendar
            },
            {
                name: 'Lớp học phần',
                href: '/classes',
                icon: BookOpen
            },
            {
                name: 'Phân công GV',
                href: '/assignments',
                icon: UserCheck
            },
            {
                name: 'Thống kê lớp',
                href: '/class-statistics',
                icon: BarChart3
            }
        ]
    },
    {
        name: 'Tính tiền dạy',
        icon: DollarSign,
        children: [
            {
                name: 'Định mức tiết',
                href: '/payments/rates',
                icon: DollarSign
            },
            {
                name: 'Hệ số giáo viên',
                href: '/payments/teacher-coefficients',
                icon: Award
            },
            {
                name: 'Hệ số lớp học',
                href: '/payments/class-coefficients',
                icon: TrendingUp
            },
            {
                name: 'Tính tiền dạy',
                href: '/payments/calculate',
                icon: Calculator
            }
        ]
    },
    {
        name: 'Báo cáo',
        href: '/reports',
        icon: PieChart
    },
    {
        name: 'Hệ thống',
        href: '/system',
        icon: Settings
    }
];

export default function Sidebar() {
    const pathname = usePathname();
    const [expandedItems, setExpandedItems] = useState<string[]>(['Quản lý Giáo viên', 'Quản lý Lớp học phần', 'Tính tiền dạy']);

    const toggleExpanded = (itemName: string) => {
        setExpandedItems(prev =>
            prev.includes(itemName)
                ? prev.filter(name => name !== itemName)
                : [...prev, itemName]
        );
    };

    const isActive = (href: string) => pathname === href;
    const isParentActive = (children: any[]) =>
        children?.some(child => pathname === child.href);

    return (
        <div className="w-64 bg-white shadow-lg h-screen flex flex-col">
            {/* Logo/Header */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <div className="font-bold text-gray-900">Hệ thống Quản lý</div>
                        <div className="text-sm text-gray-500">Trường Đại học</div>
                    </div>
                </div>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 p-4 space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const hasChildren = item.children && item.children.length > 0;
                    const isExpanded = expandedItems.includes(item.name);
                    const itemIsActive = item.href ? isActive(item.href) : isParentActive(item.children || []);

                    return (
                        <div key={item.name}>
                            {hasChildren ? (
                                <button
                                    onClick={() => toggleExpanded(item.name)}
                                    className={clsx(
                                        'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200',
                                        itemIsActive
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'text-gray-700 hover:bg-gray-100'
                                    )}
                                >
                                    <div className="flex items-center space-x-3">
                                        <Icon className="w-5 h-5" />
                                        <span>{item.name}</span>
                                    </div>
                                    {isExpanded ? (
                                        <ChevronDown className="w-4 h-4" />
                                    ) : (
                                        <ChevronRight className="w-4 h-4" />
                                    )}
                                </button>
                            ) : (
                                <Link
                                    href={item.href || '#'}
                                    className={clsx(
                                        'flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200',
                                        itemIsActive
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'text-gray-700 hover:bg-gray-100'
                                    )}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{item.name}</span>
                                </Link>
                            )}

                            {/* Submenu */}
                            {hasChildren && isExpanded && (
                                <div className="ml-4 mt-2 space-y-1">
                                    {item.children?.map((child) => {
                                        const ChildIcon = child.icon;
                                        const childIsActive = isActive(child.href);

                                        return (
                                            <Link
                                                key={child.name}
                                                href={child.href}
                                                className={clsx(
                                                    'flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors duration-200',
                                                    childIsActive
                                                        ? 'bg-blue-50 text-blue-700 font-medium'
                                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                                )}
                                            >
                                                <ChildIcon className="w-4 h-4" />
                                                <span>{child.name}</span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200">
                <div className="text-xs text-gray-500 text-center">
                    Phiên bản 1.0.0
                </div>
            </div>
        </div>
    );
} 