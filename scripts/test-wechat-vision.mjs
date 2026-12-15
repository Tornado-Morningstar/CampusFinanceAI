import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import OpenAI from "openai";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { loadEnvConfig } = nextEnv;
loadEnvConfig(projectRoot);

const imagePath = path.resolve(projectRoot, process.argv[2] ?? "resources/微信图片_20261215210354_52_7.jpg");
const year = Number(process.argv[3] ?? new Date().getFullYear());
const mimeByExtension = new Map([
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
]);

async function main() {
  const mime = mimeByExtension.get(path.extname(imagePath).toLowerCase());
  if (!mime) throw new Error("仅支持 PNG、JPG 或 JPEG 图片。");
  if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new Error("年份无效。");
  if (!process.env.DEEPSEEK_API_KEY) throw new Error("未在服务端环境中配置 DEEPSEEK_API_KEY。");

  const image = await fs.readFile(imagePath);
  if (image.byteLength > 8 * 1024 * 1024) throw new Error("图片超过 8 MB 测试上限。");
  const client = new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: "https://api.deepseek.com",
    timeout: 60_000,
    maxRetries: 0,
  });

  const response = await client.chat.completions.create({
    model: process.env.DEEPSEEK_MODEL || "deepseek-flash",
    temperature: 0,
    messages: [{
      role: "user",
      content: [
        {
          type: "text",
          text: `识别微信支付账单截图中的交易，只返回 JSON：{"transactions":[{"month":数字或null,"day":数字或null,"time":"HH:mm"或null,"name":"交易名称或对方"或null,"amount":正数或null,"type":"income"或"expense"或null}]}。统一年份为 ${year}。金额只取右侧主要实际金额，忽略带删除线的优惠前金额。忽略 Logo、标题和筛选栏。无法确认的字段返回 null，不猜。`,
        },
        {
          type: "image_url",
          image_url: { url: `data:${mime};base64,${image.toString("base64")}`, detail: "original" },
        },
      ],
    }],
  });

  console.log(JSON.stringify({
    image: path.relative(projectRoot, imagePath),
    year,
    model: response.model,
    usage: response.usage,
    result: response.choices[0]?.message?.content ?? null,
  }, null, 2));
}

main().catch((error) => {
  // Avoid dumping request/config objects, which may contain credentials or image data.
  console.error(`识别测试失败：${error instanceof Error ? error.message : "未知错误"}`);
  process.exitCode = 1;
});
