
import type { Goal, GoalPriority } from "@/lib/finance";

const priorityRank: Record<GoalPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export type GoalPlanItem = {
  goal: Goal;
  remaining: number;
  monthsRemaining: number;
  requiredMonthlySavings: number;
  allocatedMonthlySavings: number;
  monthlyShortfall: number;
  isCompleted: boolean;
  deadlinePassed: boolean;
  isFeasible: boolean;
};

export function planSavingsGoals(
  goals: Goal[],
  availableMonthlySurplus: number,
  date = new Date()
) {
  const today = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const availableBudget = Math.max(0, availableMonthlySurplus);

  // 先计算每个目标的基础需求。
  const items = goals.map((goal) => {
    const remaining = Math.max(0, goal.target - goal.saved);
    const deadline = new Date(`${goal.deadline}T00:00:00`);

    const deadlinePassed = deadline < today;
    const isCompleted = remaining === 0;

    const monthsRemaining = deadlinePassed
      ? 0
      : Math.max(
          1,
          (deadline.getFullYear() - today.getFullYear()) * 12 +
            deadline.getMonth() -
            today.getMonth()
        );

    const requiredMonthlySavings =
      isCompleted || deadlinePassed
        ? 0
        : remaining / monthsRemaining;

    return {
      goal,
      remaining,
      monthsRemaining,
      requiredMonthlySavings,
      allocatedMonthlySavings: 0,
      monthlyShortfall: 0,
      isCompleted,
      deadlinePassed,
      isFeasible: false,
    };
  });

  // 已完成或已逾期目标不参与正常资金分配。
  // 其余目标按优先级、截止日期排序。
  const sortedItems = [...items].sort((a, b) => {
    const aInactive = a.isCompleted || a.deadlinePassed;
    const bInactive = b.isCompleted || b.deadlinePassed;

    if (aInactive !== bInactive) {
      return aInactive ? 1 : -1;
    }

    const priorityDifference =
      priorityRank[a.goal.priority] -
      priorityRank[b.goal.priority];

    if (priorityDifference !== 0) {
      return priorityDifference;
    }

    return a.goal.deadline.localeCompare(b.goal.deadline);
  });

  let remainingBudget = availableBudget;

  // 按排序结果逐个分配资金。
  for (const item of sortedItems) {
    if (item.isCompleted || item.deadlinePassed) {
      item.isFeasible = item.isCompleted;
      continue;
    }

    const allocation = Math.min(
      item.requiredMonthlySavings,
      remainingBudget
    );

    item.allocatedMonthlySavings = allocation;
    item.monthlyShortfall = Math.max(
      0,
      item.requiredMonthlySavings - allocation
    );

    item.isFeasible = item.monthlyShortfall < 0.01;

    remainingBudget = Math.max(
      0,
      remainingBudget - allocation
    );
  }

  // 输出按照原始目标顺序排列，避免影响用户已有的页面展示顺序。
  const plans: GoalPlanItem[] = items.map((item) => {
    const allocatedItem = sortedItems.find(
      (sorted) => sorted.goal.id === item.goal.id
    );

    return {
      ...item,
      allocatedMonthlySavings:
        allocatedItem?.allocatedMonthlySavings ?? 0,
      monthlyShortfall:
        allocatedItem?.monthlyShortfall ?? 0,
      isFeasible:
        allocatedItem?.isFeasible ?? false,
    };
  });

  const totalRequiredMonthlySavings = plans.reduce(
    (sum, item) => sum + item.requiredMonthlySavings,
    0
  );

  const totalAllocatedMonthlySavings = plans.reduce(
    (sum, item) => sum + item.allocatedMonthlySavings,
    0
  );

  const totalMonthlyShortfall = plans.reduce(
    (sum, item) => sum + item.monthlyShortfall,
    0
  );

  const hasFundingConflict =
    totalRequiredMonthlySavings > availableBudget + 0.01;

  const overdueGoals = plans.filter(
    (item) => item.deadlinePassed && !item.isCompleted
  );

  const infeasibleGoals = plans.filter(
    (item) =>
      !item.isCompleted &&
      !item.deadlinePassed &&
      !item.isFeasible
  );

  return {
    plans,
    availableMonthlySurplus: availableBudget,
    totalRequiredMonthlySavings,
    totalAllocatedMonthlySavings,
    totalMonthlyShortfall,
    remainingMonthlyBudget: remainingBudget,
    hasFundingConflict,
    overdueGoals,
    infeasibleGoals,
    feasibleGoalCount: plans.filter(
      (item) => item.isFeasible
    ).length,
    totalGoalCount: plans.length,
  };
}
