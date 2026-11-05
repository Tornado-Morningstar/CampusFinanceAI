
"use client";

import { useState } from "react";
import Link from "next/link";
import { useFinance } from "@/components/FinanceProvider";
import {
  analyzeGoal,
  analyzeLedger,
  analyzeProfile,
  formatMoney,
} from "@/lib/finance-analysis";

export default function Home() {
  const [message, setMessage] = useState("");
  const [chatReply, setChatReply] = useState("");

  const { transactions, goals, profile } = useFinance();

  const ledger = analyzeLedger(transactions);
  const profileAnalysis = analyzeProfile(profile);

  const {
    monthlyIncome,
    monthlyExpense,
    monthlySurplus,
    totalBalance,
    expenseRatio,
    surplusRatio,
    monthlyIncomeCount,
  } = ledger;

  const recentTransactions = [...transactions]
    .sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      return dateCompare !== 0 ? dateCompare : b.id - a.id;
    })
    .slice(0, 4);

  const goalAnalyses = goals.map((goal) => ({
    goal,
    analysis: analyzeGoal(
      goal,
      profileAnalysis.estimatedMonthlySurplus
    ),
  }));

  function handleChat() {
    if (!message.trim()) return;

    setChatReply(
      `根据你的财务档案，目前记录的月均收入为 ¥${formatMoney(
        profileAnalysis.monthlyIncome
      )}，预计月均结余为 ¥${formatMoney(
        profileAnalysis.estimatedMonthlySurplus
      )}。\n\n你的问题是：“${message}”。进入完整 AI 助手，可以进一步结合储蓄目标进行分析。`
    );

    setMessage("");
  }

  const overviewCards = [
    {
      label: "账本累计净额",
      value: `¥ ${formatMoney(totalBalance)}`,
      note: "全部收入减去全部支出",
      color: "text-[#172033]",
    },
    {
      label: "本月收入",
      value: `¥ ${formatMoney(monthlyIncome)}`,
      note: `${monthlyIncomeCount} 笔收入记录`,
      color: "text-[#16A36A]",
    },
    {
      label: "本月支出",
      value: `¥ ${formatMoney(monthlyExpense)}`,
      note: `占收入的 ${expenseRatio.toFixed(1)}%`,
      color: "text-[#172033]",
    },
    {
      label: "本月结余",
      value: `¥ ${formatMoney(monthlySurplus)}`,
      note: `结余率 ${surplusRatio.toFixed(1)}%`,
      color: "text-[#3157D5]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#172033]">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* 页面标题 */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-[#778196]">
              {new Date().getFullYear()}年
              {new Date().getMonth() + 1}月 · 财务概览
            </p>

            <h1 className="text-2xl font-bold tracking-tight">
              你的财务工作台
            </h1>

            <p className="mt-2 text-sm text-[#778196]">
              清楚了解每一笔钱，让每个目标都有计划。
            </p>
          </div>

          <Link
            href="/records"
            className="rounded-lg bg-[#3157D5] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            + 记一笔
          </Link>
        </div>

        {/* 账本概览 */}
        <section className="mb-8">
          <div className="mb-4">
            <h2 className="font-bold">实际收支概览</h2>
            <p className="mt-1 text-xs text-[#778196]">
              根据你已经录入的收支流水统计
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {overviewCards.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#E9ECF2] bg-white p-5 shadow-sm"
              >
                <p className="text-sm text-[#778196]">
                  {item.label}
                </p>

                <p className={`mt-4 text-2xl font-bold tracking-tight ${item.color}`}>
                  {item.value}
                </p>

                <p className="mt-2 text-xs text-[#9AA3B2]">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 财务档案摘要 */}
        <section className="mb-8 rounded-2xl border border-[#E9ECF2] bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">我的财务档案</h2>
              <p className="mt-1 text-xs text-[#778196]">
                根据个人财务档案估算的月度财务能力
              </p>
            </div>

            <Link
              href="/profile"
              className="text-sm font-medium text-[#3157D5] hover:underline"
            >
              编辑财务档案 →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <p className="text-xs text-[#8B95A5]">当前存款</p>
              <p className="mt-2 text-xl font-bold">
                ¥{formatMoney(profileAnalysis.currentSavings)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#8B95A5]">月均收入</p>
              <p className="mt-2 text-xl font-bold">
                ¥{formatMoney(profileAnalysis.monthlyIncome)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#8B95A5]">预计月均支出</p>
              <p className="mt-2 text-xl font-bold">
                ¥{formatMoney(profileAnalysis.plannedMonthlyExpenses)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#8B95A5]">预计月均结余</p>
              <p className={`mt-2 text-xl font-bold ${
                profileAnalysis.estimatedMonthlySurplus >= 0
                  ? "text-[#16A36A]"
                  : "text-red-500"
              }`}>
                ¥{formatMoney(profileAnalysis.estimatedMonthlySurplus)}
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-[#F0F2F6] pt-4">
            <div className="mb-2 flex justify-between text-xs">
              <span className="text-[#778196]">
                档案完善程度
              </span>
              <span className="font-semibold text-[#3157D5]">
                {profileAnalysis.completionRate}%
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-[#EEF1F6]">
              <div
                className="h-full rounded-full bg-[#3157D5] transition-all"
                style={{
                  width: `${profileAnalysis.completionRate}%`,
                }}
              />
            </div>

            <p className="mt-3 text-xs leading-5 text-[#9AA3B2]">
              {profile.mode === "quick"
                ? "快速模式：月均收入和结余来自用户填写，属于个人财务估算。"
                : "详细模式：预计支出由固定支出与分类预算合计得出，不代表实际消费。"}
              当前存款与账本累计净额分别展示，不会重复相加。
            </p>
          </div>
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

              <Link
                href="/goals"
                className="text-sm font-medium text-[#3157D5] hover:underline"
              >
                查看全部 →
              </Link>
            </div>

            <div className="space-y-7">
              {goalAnalyses.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#9AA3B2]">
                  暂无储蓄目标，创建一个开始规划吧。
                </p>
              ) : (
                goalAnalyses.map(({ goal, analysis }, index) => {
                  const progress =
                    goal.target > 0
                      ? Math.min(
                          100,
                          Math.round((goal.saved / goal.target) * 100)
                        )
                      : 0;

                  const deadlineDate = new Date(
                    `${goal.deadline}T00:00:00`
                  );

                  const deadlineLabel =
                    `${deadlineDate.getFullYear()}年${deadlineDate.getMonth() + 1}月`;

                  const color =
                    index % 2 === 0
                      ? "bg-blue-600"
                      : "bg-emerald-500";

                  return (
                    <div key={goal.id}>
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">
                            {goal.name}
                          </p>

                          <p className="mt-1 text-xs text-[#9AA3B2]">
                            计划于 {deadlineLabel} 完成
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

                      <div className="mb-2 h-2.5 overflow-hidden rounded-full bg-[#EEF1F6]">
                        <div
                          className={`h-full rounded-full ${color}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <p className="text-xs text-[#8B95A5]">
                        {analysis.isCompleted
                          ? "目标已完成"
                          : analysis.deadlinePassed
                            ? "已超过目标截止日期"
                            : `还需每月储蓄约 ¥${formatMoney(
                                analysis.requiredMonthlySavings
                              )}`}
                        {" · "}
                        {analysis.isFeasible
                          ? "按档案结余估算，目前可行"
                          : "目前月均结余不足，建议调整计划"}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            <Link
              href="/goals"
              className="mt-7 block w-full rounded-xl border border-dashed border-[#D7DDE8] py-3 text-center text-sm font-medium text-[#778196] transition hover:border-[#3157D5] hover:text-[#3157D5]"
            >
              + 添加新的储蓄目标
            </Link>
          </div>

          {/* AI 助手 */}
          <div className="rounded-2xl bg-[#233B83] p-6 text-white shadow-sm lg:col-span-2">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-xl">
                ✦
              </div>

              <div>
                <h2 className="font-bold">AI 财务助手</h2>
                <p className="text-xs text-blue-200">
                  你的个人财务规划顾问
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-white/10 p-4">
              <p className="text-sm leading-7 text-blue-50">
                你好！根据你的财务档案，你的预计月均结余为 ¥
                {formatMoney(profileAnalysis.estimatedMonthlySurplus)}。
                你可以告诉我近期的储蓄目标，我来帮你评估。
              </p>
            </div>

            {chatReply && (
              <div className="mt-4 whitespace-pre-wrap rounded-xl bg-white/10 p-4 text-sm leading-6 text-blue-50">
                {chatReply}
              </div>
            )}

            <div className="mt-5">
              <p className="mb-2 text-xs text-blue-200">
                你可以试着问我
              </p>

              <button
                onClick={() =>
                  setMessage("我想在六个月内攒够6000元买电脑，应该怎么安排？")
                }
                className="mb-2 block w-full rounded-lg border border-white/20 px-3 py-2 text-left text-xs text-blue-100 transition hover:bg-white/10"
              >
                如何在六个月内攒够 6000 元？
              </button>

              <button
                onClick={() =>
                  setMessage("我每个月可以拿出多少钱用于储蓄？")
                }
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
              当前使用本地财务数据和规则进行模拟分析，尚未连接真实 AI。
            </p>

            <Link
              href="/assistant"
              className="mt-4 block text-center text-sm font-medium text-blue-100 hover:text-white hover:underline"
            >
              进入完整 AI 助手 →
            </Link>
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

            <Link
              href="/records"
              className="text-sm font-medium text-[#3157D5] hover:underline"
            >
              全部记录 →
            </Link>
          </div>

          <div className="divide-y divide-[#F0F2F6]">
            {recentTransactions.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#9AA3B2]">
                暂无收支记录。
              </p>
            ) : (
              recentTransactions.map((item) => (
                <div
                  key={item.id}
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
                      <p className="text-sm font-medium">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-[#9AA3B2]">
                        {item.category} ·{" "}
                        {new Date(`${item.date}T00:00:00`).toLocaleDateString(
                          "zh-CN",
                          { month: "2-digit", day: "2-digit" }
                        )}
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
              ))
            )}
          </div>
        </section>

        <footer className="py-8 text-center text-xs text-[#A0A8B5]">
          Campus Finance · 让每一笔钱都有计划
        </footer>
      </div>
    </div>
  );
}
