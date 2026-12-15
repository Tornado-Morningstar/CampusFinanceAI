
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import {
  initialFinancialProfile,
  initialGoals,
  initialTransactions,
  type FinancialProfile,
  type Goal,
  type Transaction,
} from "@/lib/finance";

type FinanceContextType = {
  transactions: Transaction[];
  setTransactions: Dispatch<SetStateAction<Transaction[]>>;

  goals: Goal[];
  setGoals: Dispatch<SetStateAction<Goal[]>>;

  profile: FinancialProfile;
  setProfile: Dispatch<SetStateAction<FinancialProfile>>;
};

const FinanceContext = createContext<FinanceContextType | null>(null);

const STORAGE_KEY = "campus-finance-data";

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] =
    useState<Transaction[]>(initialTransactions);

  const [goals, setGoals] = useState<Goal[]>(initialGoals);

  const [profile, setProfile] = useState<FinancialProfile>(
    initialFinancialProfile
  );

  const [loaded, setLoaded] = useState(false);

  // 页面初始化时读取本地数据
  useEffect(() => {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);

      if (storedData) {
        const parsed = JSON.parse(storedData);

        if (Array.isArray(parsed.transactions)) {
          setTransactions(parsed.transactions.map((item: Partial<Transaction> & Pick<Transaction, "id" | "name" | "date" | "amount" | "type">) => ({
            ...item,
            category: item.category || "未分类",
          })));
        }

        if (Array.isArray(parsed.goals)) {
          setGoals(parsed.goals);
        }

        // 兼容旧版本：如果没有财务档案，则使用默认档案
        if (
          parsed.profile &&
          typeof parsed.profile === "object"
        ) {
          setProfile({
            ...initialFinancialProfile,
            ...parsed.profile,
          });
        }
      }
    } catch (error) {
      console.error("读取本地财务数据失败：", error);
    } finally {
      setLoaded(true);
    }
  }, []);

  // 数据变化后自动保存
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          transactions,
          goals,
          profile,
        })
      );
    } catch (error) {
      console.error("保存本地财务数据失败：", error);
    }
  }, [transactions, goals, profile, loaded]);

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        setTransactions,
        goals,
        setGoals,
        profile,
        setProfile,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);

  if (!context) {
    throw new Error("useFinance 必须在 FinanceProvider 内部使用");
  }

  return context;
}
