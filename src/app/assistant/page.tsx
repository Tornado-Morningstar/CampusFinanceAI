
"use client";

import { useState } from "react";
import { useFinance } from "@/components/FinanceProvider";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  "我想在六个月内攒够6000元买电脑，应该怎么安排？",
  "我每个月应该存多少钱？",
  "怎样才能减少不必要的日常开支？",
  "帮我分析一下目前的储蓄目标。",
];

const initialMessages: Message[] = [
  {
    id: 1,
    role: "assistant",
    content:
      "你好！我是你的 Campus Finance 财务助手。\n\n我可以结合你的财务档案、实际收支记录和储蓄目标，帮助你分析财务状况、评估目标可行性，并制定储蓄计划。\n\n你可以直接告诉我近期的财务目标，或者从下方的问题开始。",
  },
];

function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="markdown-content text-sm leading-7">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-4 mt-6 text-xl font-bold text-[#172033] first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-3 mt-6 text-lg font-bold text-[#172033] first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-5 text-base font-bold text-[#26334D] first:mt-0">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-3 leading-7 text-[#455168] last:mb-0">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#172033]">
              {children}
            </strong>
          ),
          ul: ({ children }) => (
            <ul className="mb-4 ml-5 list-disc space-y-1.5 text-[#455168]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 ml-5 list-decimal space-y-1.5 text-[#455168]">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="pl-1 leading-7">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-4 border-[#3157D5] bg-blue-50/70 py-2 pl-4 pr-3 text-[#455168]">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-[#E1E5ED]">
              <table className="w-full min-w-[360px] border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#F3F5F9] text-[#26334D]">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-[#E1E5ED] px-4 py-3 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-[#E1E5ED] px-4 py-3 text-[#455168]">
              {children}
            </td>
          ),
          hr: () => (
            <hr className="my-5 border-[#E9ECF2]" />
          ),
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#3157D5] underline underline-offset-2 hover:text-blue-700"
            >
              {children}
            </a>
          ),
          code: ({ children, className }) => {
            const isBlock = Boolean(className);

            return isBlock ? (
              <code className="font-mono text-[13px] leading-6 text-[#E6EDF8]">
                {children}
              </code>
            ) : (
              <code className="rounded bg-[#F0F2F6] px-1.5 py-0.5 font-mono text-[13px] text-[#3157D5]">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="my-4 overflow-x-auto rounded-xl bg-[#172033] p-4 text-[#E6EDF8]">
              {children}
            </pre>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { profile, transactions, goals } = useFinance();

  async function handleSend(content?: string) {
    const question = (content ?? input).trim();

    if (!question || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: question,
    };

    // 保存当前对话历史，并将本次问题加入请求。
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      // 使用浏览器本地日期，避免 UTC 时区造成日期偏差。
      const now = new Date();
      const currentDate = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-");

      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
          financeData: {
            profile,
            transactions,
            goals,
          },
          currentDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : "AI 服务暂时无法响应，请稍后重试。"
        );
      }

      if (typeof data.answer !== "string" || !data.answer.trim()) {
        throw new Error("AI 返回了空回复，请重新尝试。");
      }

      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.answer,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (error) {
      console.error("Assistant API error:", error);

      const errorMessage =
        error instanceof Error
          ? error.message
          : "发生未知错误，请稍后重试。";

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            `抱歉，刚才的请求没有成功。\n\n${errorMessage}\n\n你可以检查网络连接或稍后重新发送。`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#172033]">
      <header className="border-b border-[#E9ECF2] bg-white px-6 py-5">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div>
            <p className="mb-1 text-xs font-medium tracking-wider text-[#778196]">
              AI FINANCIAL ASSISTANT
            </p>

            <h1 className="text-xl font-bold">
              AI 财务助手
            </h1>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-[#3157D5]">
            DeepSeek AI · 已接入
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-8">
        <div className="flex-1 space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user"
                  ? "flex-row-reverse"
                  : "flex-row"
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                  message.role === "assistant"
                    ? "bg-[#3157D5] text-white"
                    : "bg-blue-100 text-[#3157D5]"
                }`}
              >
                {message.role === "assistant" ? "✦" : "U"}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl px-5 py-4 sm:max-w-[75%] ${
                  message.role === "assistant"
                    ? "border border-[#E9ECF2] bg-white shadow-sm"
                    : "bg-[#3157D5] text-white"
                }`}
              >
              {message.role === "assistant" ? (
                <MarkdownContent content={message.content} />
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-7">
                  {message.content}
                </p>
              )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#3157D5] text-sm font-bold text-white">
                ✦
              </div>

              <div className="rounded-2xl border border-[#E9ECF2] bg-white px-5 py-4 shadow-sm">
                <p className="text-sm text-[#778196]">
                  正在分析你的财务数据...
                </p>
              </div>
            </div>
          )}
        </div>

        <section className="mt-10">
          <p className="mb-3 text-xs font-medium text-[#778196]">
            试着问我
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => handleSend(suggestion)}
                disabled={isLoading}
                className="rounded-xl border border-[#E1E5ED] bg-white px-4 py-3 text-left text-sm text-[#596579] transition hover:border-[#3157D5] hover:text-[#3157D5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-[#E1E5ED] bg-white p-3 shadow-sm">
          <div className="flex items-end gap-3">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();
                  handleSend();
                }
              }}
              disabled={isLoading}
              rows={2}
              placeholder="告诉我你的财务问题或储蓄目标..."
              className="max-h-32 min-h-12 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 outline-none placeholder:text-[#A0A8B5] disabled:opacity-50"
            />

            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="rounded-xl bg-[#3157D5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLoading ? "处理中..." : "发送"}
            </button>
          </div>

          <p className="px-2 pt-2 text-xs text-[#A0A8B5]">
            Enter 发送 · Shift + Enter 换行
          </p>
        </section>

        <p className="mt-4 text-center text-xs text-[#A0A8B5]">
          AI 分析基于当前财务档案与账本数据，仅供日常财务规划参考，不构成投资建议。
        </p>
      </main>
    </div>
  );
}
