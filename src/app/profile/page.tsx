
"use client";

import { useFinance } from "@/components/FinanceProvider";
import type {
  DataPrecision,
  FinancialProfile,
  ProfileAmount,
  ProfileListItem,
} from "@/lib/finance";

const precisionOptions: {
  value: DataPrecision;
  label: string;
  disabled?: boolean;
}[] = [
  { value: "exact", label: "精确录入" },
  { value: "estimated", label: "估算数据" },
  {
    value: "derived",
    label: "系统推算（自动生成）",
    disabled: true,
  },
];

function AmountField({
  label,
  amount,
  onValueChange,
  onPrecisionChange,
  description,
}: {
  label: string;
  amount: ProfileAmount;
  onValueChange: (value: number) => void;
  onPrecisionChange: (value: DataPrecision) => void;
  description?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#39445A]">
        {label}
      </label>

      
<div className="flex gap-3">
  <div className="flex min-w-0 flex-1 items-center rounded-xl border border-[#E2E6EE] bg-white px-3 transition focus-within:border-[#3157D5] focus-within:ring-2 focus-within:ring-blue-100">
    <span className="shrink-0 text-sm text-[#9AA3B2]">
      ¥
    </span>

    {amount.precision === "estimated" && (
      <span className="ml-2 shrink-0 text-xs text-[#AAB1BD]">
        （约）
      </span>
    )}

    <input
      type="number"
      min="0"
      step="0.01"
      value={amount.value}
      onChange={(event) =>
        onValueChange(Math.max(0, Number(event.target.value) || 0))
      }
      className="w-full min-w-0 bg-transparent py-3 pl-2 text-sm text-[#172033] outline-none"
    />
  </div>

  <select
    value={amount.precision}
    onChange={(event) =>
      onPrecisionChange(event.target.value as DataPrecision)
    }
    className="w-32 rounded-xl border border-[#E2E6EE] bg-white px-2 text-xs text-[#596579] outline-none focus:border-[#3157D5]"
  >
    {precisionOptions.map((option) => (
      <option
        key={option.value}
        value={option.value}
        disabled={option.disabled}
      >
        {option.label}
      </option>
    ))}
  </select>
</div>


      {description && (
        <p className="mt-1.5 text-xs text-[#9AA3B2]">
          {description}
        </p>
      )}
    </div>
  );
}

function ProfileListEditor({
  title,
  description,
  items,
  onChange,
  namePlaceholder,
}: {
  title: string;
  description: string;
  items: ProfileListItem[];
  onChange: (items: ProfileListItem[]) => void;
  namePlaceholder: string;
}) {
  function updateItem(
    id: number,
    updater: (item: ProfileListItem) => ProfileListItem
  ) {
    onChange(
      items.map((item) =>
        item.id === id ? updater(item) : item
      )
    );
  }

  function addItem() {
    onChange([
      ...items,
      {
        id: Date.now(),
        name: "",
        amount: {
          value: 0,
          precision: "estimated",
        },
      },
    ]);
  }

  function removeItem(id: number) {
    onChange(items.filter((item) => item.id !== id));
  }

  return (
    <section className="rounded-2xl border border-[#E9ECF2] bg-white p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-[#172033]">
            {title}
          </h3>
          <p className="mt-1 text-xs text-[#8B95A5]">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={addItem}
          className="shrink-0 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-[#3157D5] transition hover:bg-blue-100"
        >
          + 添加
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DDE2EB] py-8 text-center text-sm text-[#9AA3B2]">
          暂无数据，点击右上角添加
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="grid gap-3 rounded-xl bg-[#F8F9FB] p-4 md:grid-cols-[1fr_1fr_130px_auto] md:items-end"
            >
              <div>
                <label className="mb-2 block text-xs text-[#7C8798]">
                  名称
                </label>
                <input
                  value={item.name}
                  onChange={(event) =>
                    updateItem(item.id, (current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder={namePlaceholder}
                  className="w-full rounded-lg border border-[#E2E6EE] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#3157D5]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs text-[#7C8798]">
                  金额（元）
                </label>
<div className="flex items-center rounded-lg border border-[#E2E6EE] bg-white px-3 focus-within:border-[#3157D5]">
  <span className="shrink-0 text-xs text-[#9AA3B2]">
    ¥
  </span>

  {item.amount.precision === "estimated" && (
    <span className="ml-1.5 shrink-0 text-xs text-[#AAB1BD]">
      （约）
    </span>
  )}

<input
    type="number"
    min="0"
    step="0.01"
    value={item.amount.value}
    onChange={(event) =>
    updateItem(item.id, (current) => ({
        ...current,
        amount: {
        ...current.amount,
        value: Math.max(
            0,
            Number(event.target.value) || 0
        ),
        },
    }))
    }
    className="w-full min-w-0 bg-transparent py-2.5 pl-2 text-sm outline-none"
/>
</div>
              </div>

              <div>
                <label className="mb-2 block text-xs text-[#7C8798]">
                  数据精度
                </label>
                <select
                  value={item.amount.precision}
                  onChange={(event) =>
                    updateItem(item.id, (current) => ({
                      ...current,
                      amount: {
                        ...current.amount,
                        precision: event.target.value as DataPrecision,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-[#E2E6EE] bg-white px-2 py-2.5 text-xs outline-none focus:border-[#3157D5]"
                >
                  {precisionOptions.map((option) => (
<option
  key={option.value}
  value={option.value}
  disabled={option.disabled}
>
  {option.label}
</option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="rounded-lg px-3 py-2.5 text-xs text-red-500 transition hover:bg-red-50"
              >
                删除
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function ProfilePage() {
  const { profile, setProfile } = useFinance();

  function updateAmount(
    key: "currentSavings" | "monthlyAllowance" | "averageMonthlySurplus",
    value: number
  ) {
    setProfile((previous) => ({
      ...previous,
      [key]: {
        ...previous[key],
        value,
      },
    }));
  }

  function updatePrecision(
    key: "currentSavings" | "monthlyAllowance" | "averageMonthlySurplus",
    precision: DataPrecision
  ) {
    setProfile((previous) => ({
      ...previous,
      [key]: {
        ...previous[key],
        precision,
      },
    }));
  }

  function updateProfile<K extends keyof FinancialProfile>(
    key: K,
    value: FinancialProfile[K]
  ) {
    setProfile((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] px-6 py-8 lg:px-10">
      <div className="mx-auto max-w-5xl">
        {/* 页面标题 */}
        <div className="mb-8">
          <p className="text-sm font-medium text-[#3157D5]">
            PERSONAL FINANCE
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#172033]">
            我的财务档案
          </h1>

          <p className="mt-2 text-sm text-[#8993A3]">
            建立个人财务画像，为 AI 财务分析和储蓄规划提供依据。
          </p>
        </div>

        {/* 数据说明 */}
        <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex gap-3">
            <span className="text-lg text-[#3157D5]">ⓘ</span>
            <div>
              <p className="text-sm font-medium text-[#3157D5]">
                关于档案数据
              </p>
              <p className="mt-1 text-xs leading-6 text-[#62749C]">
                财务档案用于描述你的整体财务状况。请为每项金额标记数据精度：
                精确录入表示你掌握准确数值，估算数据表示大致范围，
                系统推算则表示由系统根据其他信息计算得出。
                档案数据与收支记录分开保存，不会直接重复计入账户余额。
              </p>
            </div>
          </div>
        </div>

        {/* 模式切换 */}
        <section className="mb-6 rounded-2xl border border-[#E9ECF2] bg-white p-6">
          <div className="mb-4">
            <h2 className="font-semibold text-[#172033]">
              选择档案录入方式
            </h2>
            <p className="mt-1 text-xs text-[#8B95A5]">
              可以先使用快速模式，之后随时补充详细数据。
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <button
              type="button"
              onClick={() => updateProfile("mode", "quick")}
              className={`rounded-xl border p-4 text-left transition ${
                profile.mode === "quick"
                  ? "border-[#3157D5] bg-blue-50"
                  : "border-[#E5E8EF] hover:border-blue-200"
              }`}
            >
              <p className="font-semibold text-[#172033]">
                快速模式
              </p>
              <p className="mt-1 text-xs leading-5 text-[#8B95A5]">
                只需填写生活费、月结余和存款，快速建立基础财务画像。
              </p>
            </button>

            <button
              type="button"
              onClick={() => updateProfile("mode", "detailed")}
              className={`rounded-xl border p-4 text-left transition ${
                profile.mode === "detailed"
                  ? "border-[#3157D5] bg-blue-50"
                  : "border-[#E5E8EF] hover:border-blue-200"
              }`}
            >
              <p className="font-semibold text-[#172033]">
                详细模式
              </p>
              <p className="mt-1 text-xs leading-5 text-[#8B95A5]">
                进一步填写收入来源、固定支出和分类预算，获得更精细的分析。
              </p>
            </button>
          </div>
        </section>

        {/* 共用数据 */}
        <section className="mb-6 rounded-2xl border border-[#E9ECF2] bg-white p-6">
          <div className="mb-5">
            <h2 className="font-semibold text-[#172033]">
              当前财务状况
            </h2>
            <p className="mt-1 text-xs text-[#8B95A5]">
              两种录入模式共用此项数据。
            </p>
          </div>

          <AmountField
            label="当前存款"
            amount={profile.currentSavings}
            onValueChange={(value) =>
              updateAmount("currentSavings", value)
            }
            onPrecisionChange={(precision) =>
              updatePrecision("currentSavings", precision)
            }
            description="填写目前实际拥有的储蓄金额，不需要把未来收入计入其中。"
          />
        </section>

        {/* 快速模式 */}
        {profile.mode === "quick" && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-[#E9ECF2] bg-white p-6">
              <div className="mb-5">
                <h2 className="font-semibold text-[#172033]">
                  每月财务概况
                </h2>
                <p className="mt-1 text-xs text-[#8B95A5]">
                  使用月度平均值即可，不要求逐笔统计。
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <AmountField
                  label="每月生活费 / 可支配收入"
                  amount={profile.monthlyAllowance}
                  onValueChange={(value) =>
                    updateAmount("monthlyAllowance", value)
                  }
                  onPrecisionChange={(precision) =>
                    updatePrecision("monthlyAllowance", precision)
                  }
                  description="例如家里每月提供的生活费、兼职收入等。"
                />

                <AmountField
                  label="平均每月结余"
                  amount={profile.averageMonthlySurplus}
                  onValueChange={(value) =>
                    updateAmount("averageMonthlySurplus", value)
                  }
                  onPrecisionChange={(precision) =>
                    updatePrecision("averageMonthlySurplus", precision)
                  }
                  description="扣除日常开支后，平均每月能够留下的钱。"
                />
              </div>
            </section>

            <section className="rounded-2xl border border-[#E9ECF2] bg-white p-6">
              <h2 className="font-semibold text-[#172033]">
                消费习惯与补充说明
              </h2>

              <p className="mb-4 mt-1 text-xs text-[#8B95A5]">
                可以描述消费偏好、消费规律或特殊情况，帮助 AI 理解你的财务状况。
              </p>

              <textarea
                value={profile.spendingHabits}
                onChange={(event) =>
                  updateProfile("spendingHabits", event.target.value)
                }
                rows={5}
                placeholder="例如：平时主要在学校食堂吃饭，每月娱乐消费约 200 元；购物消费不固定，偶尔会有较大额支出……"
                className="w-full resize-y rounded-xl border border-[#E2E6EE] bg-white p-4 text-sm leading-6 text-[#39445A] outline-none transition focus:border-[#3157D5] focus:ring-2 focus:ring-blue-100"
              />
            </section>
          </div>
        )}

        {/* 详细模式 */}
        {profile.mode === "detailed" && (
          <div className="space-y-6">
            <ProfileListEditor
              title="收入来源"
              description="记录每月相对稳定的收入来源及其月均金额。"
              items={profile.incomeSources}
              namePlaceholder="例如：生活费、兼职"
              onChange={(items) =>
                updateProfile("incomeSources", items)
              }
            />

            <ProfileListEditor
              title="固定支出"
              description="记录每月相对固定、通常无法轻易削减的支出。"
              items={profile.fixedExpenses}
              namePlaceholder="例如：房租、会员订阅"
              onChange={(items) =>
                updateProfile("fixedExpenses", items)
              }
            />

            <ProfileListEditor
              title="分类预算"
              description="为不同消费类别设定每月预算上限。"
              items={profile.categoryBudgets}
              namePlaceholder="例如：餐饮、交通"
              onChange={(items) =>
                updateProfile("categoryBudgets", items)
              }
            />
          </div>
        )}

        {/* 保存状态 */}
        <div className="mt-6 flex items-center justify-between rounded-xl bg-white px-5 py-4">
          <p className="text-xs text-[#8B95A5]">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-green-500" />
            修改内容将自动保存到当前浏览器
          </p>

          <span className="text-xs text-[#9AA3B2]">
            Campus Finance
          </span>
        </div>
      </div>
    </div>
  );
}
