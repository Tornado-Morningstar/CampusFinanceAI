
"use client";

import { useState } from "react";

const initialGoals = [
  {
    name: "购买新电脑",
    saved: 3200,
    target: 6000,
    deadline: "2027年5月",
    color: "bg-blue-600",
  },
  {
    name: "假期旅行",
    saved: 800,
    target: 2000,
    deadline: "2027年3月",
    color: "bg-emerald-500",
  },
];

const transactions = [
  { name: "生活费", category: "收入", date: "11月05日", amount: 2500, type: "income" },
  { name: "食堂午餐", category: "餐饮", date: "11月05日", amount: 18, type: "expense" },
  { name: "咖啡", category: "饮品", date: "11月04日", amount: 22, type: "expense" },
  { name: "课程资料", category: "学习", date: "11月03日", amount: 45, type: "expense" },
];

export default function Home() {
  const [activeNav, setActiveNav] = useState("工作台");
  const [message, setMessage] = useState("");
  const [chatReply, setChatReply] = useState("");

  const navItems = ["工作台", "收支记录", "储蓄目标", "AI 助手"];

  function handleChat() {
    if (!message.trim()) return;

    setChatReply(
      `我已经收到你的问题：“${message}”。接下来我会结合你的财务档案，分析收支情况并给出规划建议。`
    );
    setMessage("");
  }

  return (
    <main className="min-h-screen bg-[#F7F8FA] text-[#172033]">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-10 border-b border-[#E9ECF2] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3157D5] text-lg font-bold text-white">
              C
            </div>
            <span className="text-lg font-bold tracking-tight">
              Campus Finance
            </span>
          </div>

          <nav className="hidden items-center gap-2 md:flex">
            {navItems.map((item) => (
              <button
                key={item}
                onClick={() => setActiveNav(item)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeNav === item
                    ? "bg-blue-50 text-[#3157D5]"
                    : "text-[#778196] hover:bg-gray-50 hover:text-[#172033]"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-[#778196] sm:block">
              我的账户
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-[#3157D5]">
              U
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* 页面标题 */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-[#778196]">2026年11月 · 财务概览</p>
            <h1 className="text-2xl font-bold tracking-tight">
              你的财务工作台
            </h1>
            <p className="mt-2 text-sm text-[#778196]">
              清楚了解每一笔钱，让每个目标都有计划。
            </p>
          </div>
          <button className="rounded-lg bg-[#3157D5] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700">
            + 记一笔
          </button>
        </div>

        {/* 财务概览 */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "当前总余额", value: "¥ 3,680.00", note: "可用于日常安排", color: "text-[#172033]" },
            { label: "本月收入", value: "¥ 2,500.00", note: "主要来自生活费", color: "text-[#16A36A]" },
            { label: "本月支出", value: "¥ 820.00", note: "占收入的 32.8%", color: "text-[#172033]" },
            { label: "本月结余", value: "¥ 1,680.00", note: "结余率 67.2%", color: "text-[#3157D5]" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E9ECF2] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-[#778196]">{item.label}</p>
              <p className={`mt-4 text-2xl font-bold tracking-tight ${item.color}`}>
                {item.value}
              </p>
              <p className="mt-2 text-xs text-[#9AA3B2]">{item.note}</p>
            </div>
          ))}
        </section>

        {/* 中间区域 */}
        <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* 储蓄目标 */}
          <div className="rounded-2xl border border-[#E9ECF2] bg-white p-6 shadow-sm lg:col-span-3">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-bold">我的储蓄目标</h2>
                <p className="mt-1 text-xs text-[#778196]">
                  持续追踪每一个想实现的计划
                </p>
              </div>
              <button
                onClick={() => setActiveNav("储蓄目标")}
                className="text-sm font-medium text-[#3157D5] hover:underline"
              >
                查看全部 →
              </button>
            </div>

            <div className="space-y-7">
              {initialGoals.map((goal) => {
                const progress = Math.round((goal.saved / goal.target) * 100);

                return (
                  <div key={goal.name}>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{goal.name}</p>
                        <p className="mt-1 text-xs text-[#9AA3B2]">
                          计划于 {goal.deadline} 完成
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">
                          ¥{goal.saved.toLocaleString()}{" "}
                          <span className="font-normal text-[#9AA3B2]">
                            / ¥{goal.target.toLocaleString()}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-[#778196]">
                          {progress}% 已完成
                        </p>
                      </div>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-[#EEF1F6]">
                      <div
                        className={`h-full rounded-full ${goal.color}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setActiveNav("储蓄目标")}
              className="mt-7 w-full rounded-xl border border-dashed border-[#D7DDE8] py-3 text-sm font-medium text-[#778196] transition hover:border-[#3157D5] hover:text-[#3157D5]"
            >
              + 添加新的储蓄目标
            </button>
          </div>

          {/* AI 助手 */}
          <div className="rounded-2xl bg-[#233B83] p-6 text-white shadow-sm lg:col-span-2">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-xl">
                ✦
              </div>
              <div>
                <h2 className="font-bold">AI 财务助手</h2>
                <p className="text-xs text-blue-200">你的个人财务规划顾问</p>
              </div>
            </div>

            <div className="rounded-xl bg-white/10 p-4">
              <p className="text-sm leading-7 text-blue-50">
                你好！根据当前的模拟数据，你本月已经结余 ¥1,680。
                你可以告诉我近期的储蓄目标，我来帮你评估是否可行。
              </p>
            </div>

            {chatReply && (
              <div className="mt-4 rounded-xl bg-white/10 p-4 text-sm leading-6 text-blue-50">
                {chatReply}
              </div>
            )}

            <div className="mt-5">
              <p className="mb-2 text-xs text-blue-200">你可以试着问我</p>
              <button
                onClick={() => setMessage("我想在六个月内攒够6000元买电脑，应该怎么安排？")}
                className="mb-2 block w-full rounded-lg border border-white/20 px-3 py-2 text-left text-xs text-blue-100 transition hover:bg-white/10"
              >
                如何在六个月内攒够 6000 元？
              </button>
              <button
                onClick={() => setMessage("我每个月可以拿出多少钱用于储蓄？")}
                className="block w-full rounded-lg border border-white/20 px-3 py-2 text-left text-xs text-blue-100 transition hover:bg-white/10"
              >
                我每个月应该存多少钱？
              </button>
            </div>

            <div className="mt-5 flex gap-2">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleChat();
                }}
                placeholder="输入你的财务问题..."
                className="min-w-0 flex-1 rounded-lg border border-white/20 bg-white px-3 py-3 text-sm text-[#172033] outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-blue-300"
              />
              <button
                onClick={handleChat}
                className="rounded-lg bg-white px-4 text-sm font-semibold text-[#3157D5] transition hover:bg-blue-50"
              >
                发送
              </button>
            </div>
            <p className="mt-3 text-xs text-blue-200">
              当前为界面演示，AI 回复使用模拟数据。
            </p>
          </div>
        </section>

        {/* 最近收支 */}
        <section className="rounded-2xl border border-[#E9ECF2] bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-bold">最近收支</h2>
              <p className="mt-1 text-xs text-[#778196]">
                查看近期的资金流动情况
              </p>
            </div>
            <button
              onClick={() => setActiveNav("收支记录")}
              className="text-sm font-medium text-[#3157D5] hover:underline"
            >
              全部记录 →
            </button>
          </div>

          <div className="divide-y divide-[#F0F2F6]">
            {transactions.map((item, index) => (
              <div
                key={`${item.name}-${index}`}
                className="flex items-center justify-between py-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold ${
                      item.type === "income"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {item.type === "income" ? "入" : "支"}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="mt-1 text-xs text-[#9AA3B2]">
                      {item.category} · {item.date}
                    </p>
                  </div>
                </div>
                <p
                  className={`text-sm font-semibold ${
                    item.type === "income"
                      ? "text-[#16A36A]"
                      : "text-[#172033]"
                  }`}
                >
                  {item.type === "income" ? "+" : "-"}¥
                  {item.amount.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="py-8 text-center text-xs text-[#A0A8B5]">
          Campus Finance · 让每一笔钱都有计划
        </footer>
      </div>
    </main>
  );
}
