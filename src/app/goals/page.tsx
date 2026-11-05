
"use client";

import { useState } from "react";
import { useFinance } from "@/components/FinanceProvider";
import type { Goal } from "@/lib/finance";


const priorityLabels = {
  high: "高优先级",
  medium: "中优先级",
  low: "低优先级",
};

export default function GoalsPage() {
  const { goals, setGoals } = useFinance();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("0");
  const [deadline, setDeadline] = useState("2027-06-30");
  const [priority, setPriority] = useState<Goal["priority"]>("medium");

  const totalTarget = goals.reduce(
    (sum, goal) => sum + goal.target,
    0
  );

  const totalSaved = goals.reduce(
    (sum, goal) => sum + goal.saved,
    0
  );

  const overallProgress =
    totalTarget > 0
      ? Math.round((totalSaved / totalTarget) * 100)
      : 0;

  function resetForm() {
    setName("");
    setTarget("");
    setSaved("0");
    setDeadline("2027-06-30");
    setPriority("medium");
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(goal: Goal) {
    setEditingId(goal.id);
    setName(goal.name);
    setTarget(String(goal.target));
    setSaved(String(goal.saved));
    setDeadline(goal.deadline);
    setPriority(goal.priority);
    setShowForm(true);
  }

  function handleSave() {
    const parsedTarget = Number(target);
    const parsedSaved = Number(saved);

    if (
      !name.trim() ||
      !Number.isFinite(parsedTarget) ||
      !Number.isFinite(parsedSaved) ||
      parsedTarget <= 0 ||
      parsedSaved < 0 ||
      parsedSaved > parsedTarget ||
      !deadline
    ) {
      alert("请检查目标名称、金额和截止日期。已存金额不能大于目标金额。");
      return;
    }

    if (editingId !== null) {
      setGoals((previous) =>
        previous.map((goal) =>
          goal.id === editingId
            ? {
                ...goal,
                name: name.trim(),
                target: parsedTarget,
                saved: parsedSaved,
                deadline,
                priority,
              }
            : goal
        )
      );
    } else {
      const newGoal: Goal = {
        id: Date.now(),
        name: name.trim(),
        target: parsedTarget,
        saved: parsedSaved,
        deadline,
        priority,
      };

      setGoals((previous) => [...previous, newGoal]);
    }

    resetForm();
  }

  function handleDelete(id: number) {
    if (!window.confirm("确定要删除这个储蓄目标吗？")) {
      return;
    }

    setGoals((previous) =>
      previous.filter((goal) => goal.id !== id)
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#172033]">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* 页面标题 */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-[#778196]">
              SAVINGS GOALS
            </p>
            <h1 className="text-2xl font-bold">储蓄目标</h1>
            <p className="mt-2 text-sm text-[#778196]">
              把想实现的事情变成清晰、可执行的储蓄计划。
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="rounded-lg bg-[#3157D5] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            + 新建目标
          </button>
        </div>

        {/* 总览 */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "目标总金额",
              value: totalTarget,
              color: "text-[#172033]",
            },
            {
              label: "累计已存金额",
              value: totalSaved,
              color: "text-[#16A36A]",
            },
            {
              label: "整体完成率",
              value: overallProgress,
              suffix: "%",
              color: "text-[#3157D5]",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E9ECF2] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-[#778196]">{item.label}</p>
              <p className={`mt-3 text-2xl font-bold ${item.color}`}>
                {item.suffix
                  ? `${item.value}${item.suffix}`
                  : `¥${item.value.toLocaleString()}`}
              </p>
            </div>
          ))}
        </section>

        {/* 新建 / 编辑表单 */}
        {showForm && (
          <section className="mb-8 rounded-2xl border border-[#E9ECF2] bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-bold">
                  {editingId !== null ? "编辑储蓄目标" : "新建储蓄目标"}
                </h2>
                <p className="mt-1 text-xs text-[#778196]">
                  填写目标信息，建立你的储蓄计划。
                </p>
              </div>

              <button
                onClick={resetForm}
                className="text-sm text-[#778196] hover:text-[#172033]"
              >
                取消
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  目标名称
                </label>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="例如：购买新电脑"
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  目标金额（元）
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={target}
                  onChange={(event) => setTarget(event.target.value)}
                  placeholder="6000"
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  当前已存金额（元）
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={saved}
                  onChange={(event) => setSaved(event.target.value)}
                  placeholder="0"
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  计划完成日期
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(event) => setDeadline(event.target.value)}
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  目标优先级
                </label>
                <select
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value as Goal["priority"])
                  }
                  className="w-full rounded-xl border border-[#E1E5ED] bg-white px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
                >
                  <option value="high">高优先级</option>
                  <option value="medium">中优先级</option>
                  <option value="low">低优先级</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={resetForm}
                className="rounded-lg border border-[#E1E5ED] px-5 py-2.5 text-sm font-medium text-[#778196] hover:bg-gray-50"
              >
                取消
              </button>

              <button
                onClick={handleSave}
                className="rounded-lg bg-[#3157D5] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                保存目标
              </button>
            </div>
          </section>
        )}

        {/* 目标列表 */}
        <section className="rounded-2xl border border-[#E9ECF2] bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-bold">我的目标</h2>
            <p className="mt-1 text-xs text-[#778196]">
              共 {goals.length} 个储蓄目标
            </p>
          </div>

          {goals.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-[#778196]">
                还没有储蓄目标，创建一个开始规划吧。
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 text-sm font-medium text-[#3157D5] hover:underline"
              >
                + 创建第一个目标
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {goals.map((goal) => {
                const progress = Math.min(
                  100,
                  Math.round((goal.saved / goal.target) * 100)
                );

                const remaining = Math.max(
                  0,
                  goal.target - goal.saved
                );

                return (
                  <div
                    key={goal.id}
                    className="rounded-xl border border-[#E9ECF2] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{goal.name}</h3>
                        <p className="mt-2 text-xs text-[#778196]">
                          截止日期：{goal.deadline}
                        </p>
                      </div>

                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                          goal.priority === "high"
                            ? "bg-red-50 text-red-600"
                            : goal.priority === "medium"
                              ? "bg-blue-50 text-blue-600"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {priorityLabels[goal.priority]}
                      </span>
                    </div>

                    <div className="mt-6 flex items-end justify-between">
                      <div>
                        <p className="text-xs text-[#9AA3B2]">
                          当前已存
                        </p>
                        <p className="mt-1 text-xl font-bold text-[#16A36A]">
                          ¥{goal.saved.toLocaleString()}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-[#9AA3B2]">
                          目标金额
                        </p>
                        <p className="mt-1 text-lg font-semibold">
                          ¥{goal.target.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-[#778196]">
                          完成进度
                        </span>
                        <span className="font-semibold text-[#3157D5]">
                          {progress}%
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-[#EEF1F6]">
                        <div
                          className="h-full rounded-full bg-[#3157D5] transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <p className="mt-3 text-xs text-[#778196]">
                        {remaining > 0
                          ? `距离目标还差 ¥${remaining.toLocaleString()}`
                          : "恭喜你，已经完成这个目标！"}
                      </p>
                    </div>

                    <div className="mt-5 flex justify-end gap-3 border-t border-[#F0F2F6] pt-4">
                      <button
                        onClick={() => handleEdit(goal)}
                        className="text-sm font-medium text-[#3157D5] hover:underline"
                      >
                        编辑
                      </button>

                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="text-sm font-medium text-red-500 hover:underline"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <footer className="py-8 text-center text-xs text-[#A0A8B5]">
          Campus Finance · 让每一笔钱都有计划
        </footer>
      </div>
    </div>
  );
}
