
import { NextRequest, NextResponse } from "next/server";

import { runFinanceAgent } from "@/lib/ai-agent";
import type {
  FinancialProfile,
  Goal,
  Transaction,
} from "@/lib/finance";

export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

type FinanceContextPayload = {
  profile: FinancialProfile;
  transactions: Transaction[];
  goals: Goal[];
};


function isValidContext(
  value: unknown
): value is FinanceContextPayload {
  if (!isRecord(value)) return false;

  const { profile, transactions, goals } = value;

  if (!isRecord(profile)) return false;

  if (
    profile.mode !== "quick" &&
    profile.mode !== "detailed"
  ) {
    return false;
  }

  if (
    !Array.isArray(transactions) ||
    !Array.isArray(goals)
  ) {
    return false;
  }

  return true;
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (!isRecord(body)) {
      return NextResponse.json(
        { error: "请求格式不正确。" },
        { status: 400 }
      );
    }

    const { messages, financeData, currentDate } = body;

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      !isValidContext(financeData)
    ) {
      return NextResponse.json(
        { error: "缺少有效的对话记录或财务数据。" },
        { status: 400 }
      );
    }

    const history = messages
      .filter(
        (item): item is {
          role: "user" | "assistant";
          content: string;
        } =>
          isRecord(item) &&
          (item.role === "user" || item.role === "assistant") &&
          typeof item.content === "string"
      )
      .slice(-20)
      .map((item) => ({
        role: item.role,
        content: item.content.slice(0, 5000),
      }));

    if (
      history.length === 0 ||
      history[history.length - 1].role !== "user"
    ) {
      return NextResponse.json(
        { error: "未找到有效的最新用户问题。" },
        { status: 400 }
      );
    }

    const answer = await runFinanceAgent(history, {
      profile: financeData.profile as FinancialProfile,
      transactions: financeData.transactions as Transaction[],
      goals: financeData.goals as Goal[],
      currentDate:
        typeof currentDate === "string" ? currentDate : undefined,
    });

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Assistant API error:", error);

    return NextResponse.json(
      { error: "AI 助手暂时无法处理请求，请检查 API 配置或稍后重试。" },
      { status: 500 }
    );
  }
}
