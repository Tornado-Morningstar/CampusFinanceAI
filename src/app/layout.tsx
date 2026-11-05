
import { FinanceProvider } from "@/components/FinanceProvider";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Campus Finance | 大学生智能财务助手",
  description:
    "面向大学生的 AI 个人财务规划助手，帮助你管理生活费、制定储蓄计划并模拟消费决策。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen">
        <FinanceProvider>
          <div className="flex min-h-screen">
            <Sidebar />

            <main className="min-w-0 flex-1">
              {children}
            </main>
          </div>
        </FinanceProvider>
      </body>
    </html>
  );
}
