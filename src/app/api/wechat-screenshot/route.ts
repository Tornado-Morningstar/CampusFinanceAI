import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import type { TransactionType } from "@/lib/finance";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_REQUEST_BYTES = 20 * 1024 * 1024;
const allowedMime = new Set(["image/png", "image/jpeg"]);
const client = new OpenAI({ apiKey: process.env.DEEPSEEK_API_KEY, baseURL: "https://api.deepseek.com", timeout: 45_000, maxRetries: 0 });

function parseDate(value: unknown, year: number): string | null {
  if (typeof value !== "string") return null;
  const match = value.match(/^(\d{1,2})[-/.月](\d{1,2})日?$/);
  if (!match) return null;
  const month = Number(match[1]), day = Number(match[2]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export async function POST(request: NextRequest) {
  if (!process.env.DEEPSEEK_API_KEY) return NextResponse.json({ error: "服务端未配置 DeepSeek API Key。" }, { status: 500 });
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_REQUEST_BYTES) return NextResponse.json({ error: "本批图片总大小不能超过 20 MB。" }, { status: 413 });
  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "无法读取上传内容。" }, { status: 400 }); }
  const year = Number(form.get("year"));
  const files = form.getAll("images").filter((item): item is File => item instanceof File);
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return NextResponse.json({ error: "请选择有效年份。" }, { status: 400 });
  if (!files.length || files.length > 8) return NextResponse.json({ error: "请一次选择 1 至 8 张截图。" }, { status: 400 });
  if (files.some(file => file.size > MAX_IMAGE_BYTES)) return NextResponse.json({ error: "单张图片不能超过 8 MB。" }, { status: 413 });
  const results = await Promise.all(files.map(async (file) => {
    try {
      if (!allowedMime.has(file.type)) throw new Error("仅支持 PNG、JPG 或 JPEG 图片。");
      const bytes = Buffer.from(await file.arrayBuffer());
      const signatureOk = file.type === "image/png" ? bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : bytes[0] === 0xff && bytes[1] === 0xd8;
      if (!signatureOk) throw new Error("图片内容与文件类型不匹配。");
      const dataUrl = `data:${file.type};base64,${bytes.toString("base64")}`;
      const response = await client.chat.completions.create({
        model: process.env.DEEPSEEK_MODEL || "deepseek-flash",
        temperature: 0,
        messages: [{ role: "user", content: [
          { type: "text", text: `读取这张微信支付账单截图。年份统一按 ${year} 年解释。只返回 JSON：{"transactions":[{"month":数字或null,"day":数字或null,"time":"HH:mm"或null,"name":"交易名称/对方"或null,"amount":正数或null,"type":"income"|"expense"|null}]}。只提取实际交易行，忽略Logo、标题、筛选栏。金额只取右侧主要显示的实际支付金额，绝不取带删除线的优惠前金额。无法确定返回null，不猜。` },
          { type: "image_url", image_url: { url: dataUrl, detail: "original" } },
        ] }],
      });
      const content = response.choices[0]?.message?.content;
      if (typeof content !== "string") throw new Error("AI 未返回文本结果。");
      const json = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
      const parsed: unknown = JSON.parse(json);
      if (!parsed || typeof parsed !== "object" || !Array.isArray((parsed as { transactions?: unknown }).transactions)) throw new Error("AI 返回的数据结构无效。");
      const transactions = (parsed as { transactions: unknown[] }).transactions.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const row = item as Record<string, unknown>;
        const date = row.month == null || row.day == null ? null : parseDate(`${row.month}月${row.day}日`, year);
        const time = row.time == null ? null : typeof row.time === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(row.time) ? row.time : null;
        const name = typeof row.name === "string" && row.name.trim() ? row.name.trim().slice(0, 120) : null;
        const amount = typeof row.amount === "number" && Number.isFinite(row.amount) && row.amount > 0 ? Math.round(row.amount * 100) / 100 : null;
        const type: TransactionType | null = row.type === "income" || row.type === "expense" ? row.type : null;
        if (!date || !name || amount == null || !type) return [];
        return [{ date, time, name, amount, type, category: "未分类", source: "wechat_screenshot" as const }];
      });
      return { fileName: file.name.slice(0, 120), transactions, rejected: (parsed as { transactions: unknown[] }).transactions.length - transactions.length };
    } catch (error) {
      return { fileName: file.name.slice(0, 120), transactions: [], rejected: 0, error: error instanceof Error ? error.message : "截图识别失败。" };
    }
  }));
  return NextResponse.json({ results });
}
