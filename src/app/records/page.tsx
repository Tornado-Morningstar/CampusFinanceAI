
"use client";

import { useState } from "react";
import { useFinance } from "@/components/FinanceProvider";
import type { Transaction, TransactionType } from "@/lib/finance";

const categories = {
  income: ["生活费", "兼职", "奖学金", "其他收入"],
  expense: ["餐饮", "饮品", "交通", "学习", "购物", "娱乐", "生活", "其他支出"],
};

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function RecordsPage() {
  const { transactions, setTransactions } = useFinance();

  const [type, setType] = useState<TransactionType>("expense");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("餐饮");
  const [date, setDate] = useState(getToday());
  const [filter, setFilter] = useState<"all" | TransactionType>("all");
  const [editingId, setEditingId] = useState<number | null>(null);

  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const filteredTransactions = transactions.filter(
    (item) => filter === "all" || item.type === filter
  );

  function resetForm() {
    setType("expense");
    setName("");
    setAmount("");
    setCategory("餐饮");
    setDate(getToday());
    setEditingId(null);
  }

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    setCategory(categories[nextType][0]);
  }

  function handleSubmit() {
    const parsedAmount = Number(amount);

    if (!name.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      alert("请填写有效的记录名称和金额。");
      return;
    }

    if (!date) {
      alert("请选择记录日期。");
      return;
    }

    if (editingId !== null) {
      // 更新已有记录
      setTransactions((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: name.trim(),
                amount: parsedAmount,
                category,
                date,
                type,
              }
            : item
        )
      );
    } else {
      // 新增记录
      const newTransaction: Transaction = {
        id: Date.now(),
        name: name.trim(),
        category,
        date,
        amount: parsedAmount,
        type,
      };

      setTransactions((previous) => [newTransaction, ...previous]);
    }

    resetForm();
  }

  function handleEdit(item: Transaction) {
    setEditingId(item.id);
    setType(item.type);
    setName(item.name);
    setAmount(String(item.amount));
    setCategory(item.category);
    setDate(item.date);
  }

  function handleDelete(id: number) {
    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    );

    if (editingId === id) {
      resetForm();
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#172033]">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <p className="mb-2 text-sm text-[#778196]">FINANCIAL RECORDS</p>
          <h1 className="text-2xl font-bold">收支记录</h1>
          <p className="mt-2 text-sm text-[#778196]">
            记录每一笔收入与支出，了解资金流向。
          </p>
        </div>

        {/* 收支概览 */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "累计收入", value: income, color: "text-[#16A36A]" },
            { label: "累计支出", value: expense, color: "text-[#172033]" },
            { label: "当前结余", value: income - expense, color: "text-[#3157D5]" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E9ECF2] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-[#778196]">{item.label}</p>
              <p className={`mt-3 text-2xl font-bold ${item.color}`}>
                ¥{item.value.toLocaleString("zh-CN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
          {/* 新增 / 编辑记录 */}
          <div className="rounded-2xl border border-[#E9ECF2] bg-white p-6 shadow-sm xl:col-span-2">
            <h2 className="font-bold">
              {editingId !== null ? "编辑记录" : "记一笔"}
            </h2>
            <p className="mt-1 text-xs text-[#778196]">
              {editingId !== null
                ? "修改记录信息后保存"
                : "添加一条新的收支记录"}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-[#F3F5F9] p-1">
              <button
                onClick={() => handleTypeChange("expense")}
                className={`rounded-lg py-2.5 text-sm font-medium transition ${
                  type === "expense"
                    ? "bg-white text-[#3157D5] shadow-sm"
                    : "text-[#778196]"
                }`}
              >
                支出
              </button>
              <button
                onClick={() => handleTypeChange("income")}
                className={`rounded-lg py-2.5 text-sm font-medium transition ${
                  type === "income"
                    ? "bg-white text-[#16A36A] shadow-sm"
                    : "text-[#778196]"
                }`}
              >
                收入
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  金额（元）
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="请输入金额"
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-lg outline-none focus:border-[#3157D5] focus:ring-2 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  记录名称
                </label>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="例如：食堂午餐"
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-sm outline-none focus:border-[#3157D5] focus:ring-2 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  分类
                </label>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-xl border border-[#E1E5ED] bg-white px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
                >
                  {categories[type].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  日期
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
                />
              </div>

              <button
                onClick={handleSubmit}
                className={`w-full rounded-xl py-3 text-sm font-semibold text-white transition ${
                  type === "income"
                    ? "bg-[#16A36A] hover:bg-emerald-700"
                    : "bg-[#3157D5] hover:bg-blue-700"
                }`}
              >
                {editingId !== null ? "保存修改" : "保存记录"}
              </button>

              {editingId !== null && (
                <button
                  onClick={resetForm}
                  className="w-full rounded-xl border border-[#E1E5ED] py-3 text-sm font-medium text-[#778196] transition hover:bg-[#F7F8FA]"
                >
                  取消编辑
                </button>
              )}
            </div>
          </div>

          {/* 记录列表 */}
          <div className="rounded-2xl border border-[#E9ECF2] bg-white p-6 shadow-sm xl:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">全部记录</h2>
                <p className="mt-1 text-xs text-[#778196]">
                  共 {filteredTransactions.length} 条记录
                </p>
              </div>

              <select
                value={filter}
                onChange={(event) =>
                  setFilter(event.target.value as "all" | TransactionType)
                }
                className="rounded-lg border border-[#E1E5ED] bg-white px-3 py-2 text-sm outline-none"
              >
                <option value="all">全部类型</option>
                <option value="income">仅收入</option>
                <option value="expense">仅支出</option>
              </select>
            </div>

            <div className="mt-5 divide-y divide-[#F0F2F6]">
              {filteredTransactions.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#9AA3B2]">
                  暂无符合条件的记录
                </p>
              ) : (
                filteredTransactions.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${
                          item.type === "income"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.type === "income" ? "入" : "支"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-[#9AA3B2]">
                          {item.category} · {item.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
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

                      <button
                        onClick={() => handleEdit(item)}
                        title="编辑记录"
                        className="rounded-lg px-2 py-1 text-xs text-[#3157D5] transition hover:bg-blue-50"
                      >
                        编辑
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        title="删除记录"
                        className="rounded-lg px-2 py-1 text-xs text-[#9AA3B2] transition hover:bg-red-50 hover:text-red-500"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <footer className="py-8 text-center text-xs text-[#A0A8B5]">
          Campus Finance · 让每一笔钱都有计划
        </footer>
      </div>
    </div>
  );
}
