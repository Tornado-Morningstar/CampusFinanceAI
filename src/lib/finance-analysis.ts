
import type {
  FinancialProfile,
  Goal,
  Transaction,
} from "@/lib/finance";

// ==================== 通用格式 ====================

export function formatMoney(value: number): string {
  return value.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function getCurrentMonth(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

// ==================== 账本分析 ====================

export function analyzeLedger(
  transactions: Transaction[],
  date = new Date()
) {
  const currentMonth = getCurrentMonth(date);

  const monthlyTransactions = transactions.filter((item) =>
    item.date.startsWith(currentMonth)
  );

  const monthlyIncome = monthlyTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const monthlyExpense = monthlyTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const monthlySurplus = monthlyIncome - monthlyExpense;

  return {
    currentMonth,
    monthlyTransactions,
    monthlyIncome,
    monthlyExpense,
    monthlySurplus,
    monthlyIncomeCount: monthlyTransactions.filter(
      (item) => item.type === "income"
    ).length,
    monthlyExpenseCount: monthlyTransactions.filter(
      (item) => item.type === "expense"
    ).length,
    totalIncome,
    totalExpense,
    totalBalance: totalIncome - totalExpense,
    expenseRatio:
      monthlyIncome > 0 ? (monthlyExpense / monthlyIncome) * 100 : 0,
    surplusRatio:
      monthlyIncome > 0 ? (monthlySurplus / monthlyIncome) * 100 : 0,
  };
}

// ==================== 财务档案分析 ====================

export function analyzeProfile(profile: FinancialProfile) {
  const isQuickMode = profile.mode === "quick";

  // 只读取当前模式允许使用的字段。
  const monthlyIncome = isQuickMode
    ? profile.monthlyAllowance.value
    : profile.incomeSources.reduce(
        (sum, item) => sum + item.amount.value,
        0
      );

  const fixedExpenses = isQuickMode
    ? 0
    : profile.fixedExpenses.reduce(
        (sum, item) => sum + item.amount.value,
        0
      );

  const categoryBudgets = isQuickMode
    ? 0
    : profile.categoryBudgets.reduce(
        (sum, item) => sum + item.amount.value,
        0
      );

  const estimatedMonthlySurplus = isQuickMode
    ? profile.averageMonthlySurplus.value
    : monthlyIncome - fixedExpenses - categoryBudgets;

  const plannedMonthlyExpenses = isQuickMode
    ? monthlyIncome - estimatedMonthlySurplus
    : fixedExpenses + categoryBudgets;

  const expenseRatio =
    monthlyIncome > 0
      ? (plannedMonthlyExpenses / monthlyIncome) * 100
      : 0;

  // 当前模式专属数据。
  // 快速模式不返回详细模式的分类预算。
  // 详细模式不返回快速模式的消费习惯。
  const categoryBudgetItems = isQuickMode
    ? []
    : profile.categoryBudgets.map((item) => ({
        name: item.name,
        amount: item.amount.value,
        precision: item.amount.precision,
      }));

  const spendingHabits = isQuickMode
    ? profile.spendingHabits
    : "";

  // 只根据当前模式实际使用的数据判断是否存在估算值。
  const usedEstimatedData = isQuickMode
    ? [
        profile.currentSavings,
        profile.monthlyAllowance,
        profile.averageMonthlySurplus,
      ].some((item) => item.precision === "estimated")
    : [
        profile.currentSavings,
        ...profile.incomeSources.map((item) => item.amount),
        ...profile.fixedExpenses.map((item) => item.amount),
        ...profile.categoryBudgets.map((item) => item.amount),
      ].some((item) => item.precision === "estimated");

  // 档案完整度：只统计当前模式下需要填写的项目。
  const requiredFields = isQuickMode
    ? [
        profile.currentSavings.value,
        profile.monthlyAllowance.value,
        profile.averageMonthlySurplus.value,
        profile.spendingHabits.trim() ? 1 : 0,
      ]
    : [
        profile.currentSavings.value,
        profile.incomeSources.length > 0 ? 1 : 0,
        profile.fixedExpenses.length > 0 ? 1 : 0,
        profile.categoryBudgets.length > 0 ? 1 : 0,
      ];

  const completedFields = requiredFields.filter(
    (value) => value > 0
  ).length;

  const completionRate = Math.round(
    (completedFields / requiredFields.length) * 100
  );

  return {
    mode: profile.mode,
    currentSavings: profile.currentSavings.value,
    currentSavingsPrecision: profile.currentSavings.precision,
    monthlyIncome,
    fixedExpenses,
    categoryBudgets,
    categoryBudgetItems,
    plannedMonthlyExpenses,
    estimatedMonthlySurplus,
    expenseRatio,
    completionRate,
    spendingHabits,
    usedEstimatedData,
  };
}

// ==================== 储蓄目标分析 ====================

export function analyzeGoal(
  goal: Goal,
  availableMonthlySurplus: number,
  date = new Date()
) {
  const remaining = Math.max(0, goal.target - goal.saved);

  const deadline = new Date(`${goal.deadline}T00:00:00`);
  const today = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const deadlinePassed = deadline < today;

  const monthsRemaining = Math.max(
    1,
    (deadline.getFullYear() - today.getFullYear()) * 12 +
      deadline.getMonth() -
      today.getMonth()
  );

  const requiredMonthlySavings =
    remaining / monthsRemaining;

  const isCompleted = remaining === 0;

  const isFeasible =
    isCompleted ||
    (!deadlinePassed &&
      availableMonthlySurplus >= requiredMonthlySavings &&
      availableMonthlySurplus > 0);

  return {
    remaining,
    monthsRemaining,
    requiredMonthlySavings,
    availableMonthlySurplus,
    isCompleted,
    deadlinePassed,
    isFeasible,
    shortfall: Math.max(
      0,
      requiredMonthlySavings - Math.max(0, availableMonthlySurplus)
    ),
  };
}

// ==================== 档案数据可信度 ====================

export function getPrecisionLabel(
  precision: "exact" | "estimated" | "derived"
) {
  switch (precision) {
    case "exact":
      return "精确录入";
    case "estimated":
      return "估算数据";
    case "derived":
      return "系统推算";
  }
}
