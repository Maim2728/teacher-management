import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ApiTeacherManagementProvider } from "@/contexts/ApiTeacherManagementContext";
import { ApiClassManagementProvider } from "@/contexts/ApiClassManagementContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hệ thống Quản lý Giáo viên",
  description: "Hệ thống quản lý thông tin giáo viên, khoa, bằng cấp và lớp học phần",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ApiTeacherManagementProvider>
          <ApiClassManagementProvider>
            {children}
          </ApiClassManagementProvider>
        </ApiTeacherManagementProvider>
      </body>
    </html>
  );
}
