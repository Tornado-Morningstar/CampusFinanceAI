
import "server-only";

import OpenAI from "openai";
import type {
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from "openai/resources/chat/completions";

import {
  analyzeLedger,
  analyzeProfile,
} from "@/lib/finance-analysis";
import { planSavingsGoals } from "@/lib/savings-planner";
import type {
  FinancialProfile,
  Goal,
  Transaction,
} from "@/lib/finance";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

const model = process.env.DEEPSEEK_MODEL || "deepseek-flash";

type AgentContext = {
  profile: FinancialProfile;
  transactions: Transaction[];
  goals: Goal[];
  currentDate?: string;
};

const tools: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "analyze_financial_profile",
      description:
        "分析用户当前财务档案。必须使用此工具获取当前模式下的收入、支出、月均结余、存款和数据精度信息。",
      parameters: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "analyze_transaction_ledger",
      description:
        "分析用户真实收支记录，包括本月收入、支出、结余、分类统计和累计账本余额。用户询问实际消费、收支情况时使用。",
      parameters: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "plan_savings_goals",
      description:
        "根据用户当前财务档案中的月均结余，对所有储蓄目标进行统一资金分配，计算理论需求、实际分配、资金缺口和目标可行性。用户询问储蓄目标、目标规划或资金冲突时使用。",
      parameters: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false,
      },
    },
  },
];

function getAnalysisDate(dateString?: string) {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return new Date();
  }

  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function executeTool(
  name: string,
  context: AgentContext
): string {
  const date = getAnalysisDate(context.currentDate);

  switch (name) {
    case "analyze_financial_profile": {
      const result = analyzeProfile(context.profile);
      return JSON.stringify(result);
    }

    case "analyze_transaction_ledger": {
      const result = analyzeLedger(context.transactions, date);
      return JSON.stringify(result);
    }

    case "plan_savings_goals": {
      const profileAnalysis = analyzeProfile(context.profile);

      const result = planSavingsGoals(
        context.goals,
        profileAnalysis.estimatedMonthlySurplus,
        date
      );

      return JSON.stringify(result);
    }

    default:
      return JSON.stringify({
        error: `Unknown tool: ${name}`,
      });
  }
}

const systemPrompt = `
你是 Campus Finance AI，一名面向大学生的个人财务规划助手。

你的职责：
1. 理解用户关于个人财务、消费、储蓄和目标规划的问题。
2. 必要时调用提供的财务工具获取真实计算结果。
3. 根据工具返回的数据进行解释和建议。
4. 使用清晰、自然的中文回答。

重要规则：
- 涉及用户实际财务数据时，必须先调用相关工具，不得编造数据。
- 涉及储蓄目标规划时，必须调用 plan_savings_goals，不得自行估算资金分配。
- 必须区分财务档案中的估算数据和账本中的实际记录。
- 必须遵守财务档案的当前模式，不得推断或混用另一模式的数据。
- 不得把账本累计余额当作用户实际存款。
- 如果数据不足，应明确说明，不得自行补造。
- 工具返回的数字是计算依据，不要擅自修改。
- 你提供的是日常财务规划辅助，不提供投资、证券或金融产品建议。
- 回答应简洁、有条理，必要时使用列表。
`;

export async function runFinanceAgent(
  history: { role: "user" | "assistant"; content: string }[],
  context: AgentContext
): Promise<string> {
  if (!process.env.DEEPSEEK_API_KEY) {
    throw new Error("服务端尚未配置 DEEPSEEK_API_KEY。");
  }

  const messages: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: systemPrompt,
    },
    ...history.map((message) => ({
      role: message.role,
      content: message.content,
    })),
  ];

  // 最多允许五轮模型请求，避免工具调用无限循环。
  for (let round = 0; round < 5; round += 1) {
    const requestBody = {
    model,
    messages,
    tools,
    tool_choice: "auto",
    max_tokens: 3000,
    extra_body: {
        thinking: {
        type: "disabled",
        },
    },
    } as OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming & {
    extra_body: {
        thinking: {
        type: "disabled";
        };
    };
    };

    const completion = await client.chat.completions.create(requestBody);

    const assistantMessage = completion.choices[0]?.message;

    if (!assistantMessage) {
      throw new Error("DeepSeek 未返回有效响应。");
    }

    messages.push(assistantMessage);

    const toolCalls = assistantMessage.tool_calls;

    if (!toolCalls || toolCalls.length === 0) {
      return assistantMessage.content?.trim() || "暂时无法生成回答，请再试一次。";
    }

    for (const toolCall of toolCalls) {
      if (toolCall.type !== "function") continue;

      let result: string;

      try {
        JSON.parse(toolCall.function.arguments || "{}");
        result = executeTool(toolCall.function.name, context);
      } catch {
        result = JSON.stringify({
          error: "工具参数解析失败或工具执行失败。",
        });
      }

      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: result,
      });
    }
  }

  return "本次分析涉及较多步骤，暂时未能完成。你可以尝试缩小问题范围后再次提问。";
}
