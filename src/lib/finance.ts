
// ==================== 收支记录 ====================

export type TransactionType = "income" | "expense";

export type Transaction = {
  id: number;
  name: string;
  category: string;
  date: string;
  amount: number;
  type: TransactionType;
  /** Original payment transaction number, when supplied by an imported statement. */
  transactionNo?: string;
  /** Where this record came from; older LocalStorage records omit this field. */
  source?: "manual" | "wechat_excel" | "wechat_screenshot";
};

// ==================== 储蓄目标 ====================

export type GoalPriority = "high" | "medium" | "low";

export type Goal = {
  id: number;
  name: string;
  saved: number;
  target: number;
  deadline: string;
  priority: GoalPriority;
};

// ==================== 财务档案 ====================

// 档案录入模式
export type FinancialProfileMode = "quick" | "detailed";

// 数据精度
export type DataPrecision = "exact" | "estimated" | "derived";

// 带有精度标记的数值
export type ProfileAmount = {
  value: number;
  precision: DataPrecision;
};

// 详细模式中的收入来源、固定支出和分类预算
export type ProfileListItem = {
  id: number;
  name: string;
  amount: ProfileAmount;
};

// 财务档案
export type FinancialProfile = {
  mode: FinancialProfileMode;

  // 两种模式共用的当前存款
  currentSavings: ProfileAmount;

  // 快速模式
  monthlyAllowance: ProfileAmount;
  averageMonthlySurplus: ProfileAmount;
  spendingHabits: string;

  // 详细模式
  incomeSources: ProfileListItem[];
  fixedExpenses: ProfileListItem[];
  categoryBudgets: ProfileListItem[];
};

// 默认财务档案
export const initialFinancialProfile: FinancialProfile = {
  mode: "quick",

  currentSavings: {
    value: 0,
    precision: "estimated",
  },

  monthlyAllowance: {
    value: 2500,
    precision: "estimated",
  },

  averageMonthlySurplus: {
    value: 500,
    precision: "estimated",
  },

  spendingHabits: "",

  incomeSources: [
    {
      id: 1,
      name: "每月生活费",
      amount: {
        value: 2500,
        precision: "estimated",
      },
    },
  ],

  fixedExpenses: [],

  categoryBudgets: [
    {
      id: 1,
      name: "餐饮",
      amount: {
        value: 800,
        precision: "estimated",
      },
    },
    {
      id: 2,
      name: "交通",
      amount: {
        value: 150,
        precision: "estimated",
      },
    },
    {
      id: 3,
      name: "学习",
      amount: {
        value: 200,
        precision: "estimated",
      },
    },
    {
      id: 4,
      name: "娱乐",
      amount: {
        value: 200,
        precision: "estimated",
      },
    },
  ],
};

// ==================== 默认收支记录 ====================

export const initialTransactions: Transaction[] = [
  {
    id: 1,
    name: "生活费",
    category: "生活费",
    date: "2026-11-05",
    amount: 2500,
    type: "income",
  },
  {
    id: 2,
    name: "食堂午餐",
    category: "餐饮",
    date: "2026-11-05",
    amount: 18,
    type: "expense",
  },
  {
    id: 3,
    name: "咖啡",
    category: "饮品",
    date: "2026-11-04",
    amount: 22,
    type: "expense",
  },
  {
    id: 4,
    name: "课程资料",
    category: "学习",
    date: "2026-11-03",
    amount: 45,
    type: "expense",
  },
  {
    id: 5,
    name: "兼职收入",
    category: "兼职",
    date: "2026-11-02",
    amount: 300,
    type: "income",
  },
];

// ==================== 默认储蓄目标 ====================

export const initialGoals: Goal[] = [
  {
    id: 1,
    name: "购买新电脑",
    saved: 3200,
    target: 6000,
    deadline: "2027-05-31",
    priority: "high",
  },
  {
    id: 2,
    name: "假期旅行",
    saved: 800,
    target: 2000,
    deadline: "2027-03-31",
    priority: "medium",
  },
];
