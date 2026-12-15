import ExcelJS from "exceljs";
import type { Transaction, TransactionType } from "@/lib/finance";

export type WeChatImportResult = {
  transactions: Omit<Transaction, "id">[];
  skipped: number;
};

function cellText(cell: ExcelJS.Cell): string {
  const value = cell.value;
  if (value instanceof Date) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");
    const h = String(value.getHours()).padStart(2, "0");
    const min = String(value.getMinutes()).padStart(2, "0");
    const s = String(value.getSeconds()).padStart(2, "0");
    return `${y}-${m}-${d} ${h}:${min}:${s}`;
  }
  return String(cell.text ?? value ?? "").trim();
}

function parseDate(value: string): string | null {
  const match = value.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (!match) return null;
  const [, year, month, day] = match;
  const y = Number(year), m = Number(month), d = Number(day);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function parseAmount(value: ExcelJS.CellValue): number | null {
  if (typeof value === "number") return Number.isFinite(value) && value > 0 ? Math.abs(value) : null;
  const normalized = String(value ?? "").trim().replace(/[¥￥,\s]/g, "").replace(/^\+/, "");
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

/** Read the verified WeChat statement layout: header row 18, data from row 19. */
export async function parseWeChatExcel(file: ArrayBuffer): Promise<WeChatImportResult> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(file);

  for (const sheet of workbook.worksheets) {
    const transactions: WeChatImportResult["transactions"] = [];
    let skipped = 0;
    for (let rowNumber = 19; rowNumber <= sheet.rowCount; rowNumber++) {
      const row = sheet.getRow(rowNumber);
      const cells = Array.from({ length: 11 }, (_, index) => row.getCell(index + 1));
      if (cells.every((cell) => cell.value == null || cellText(cell) === "")) continue;

      const flow = cellText(cells[4]); // E: 收/支
      const type: TransactionType | null = flow === "收入" ? "income" : flow === "支出" ? "expense" : null;
      if (!type) {
        // Slash rows are the neutral transactions in WeChat exports. Ignore
        // summary/non-transaction rows too, while counting neutral rows.
        if (["/", "中性", "中性交易"].includes(flow)) skipped++;
        continue;
      }

      const date = parseDate(cellText(cells[0])); // A: transaction time
      const name = cellText(cells[2]) || cellText(cells[3]); // C then D
      const amount = parseAmount(cells[5].value); // F: amount
      const transactionNo = cellText(cells[8]); // I: transaction number
      if (!date || !name || amount == null || !transactionNo) {
        skipped++;
        continue;
      }
      transactions.push({
        name,
        date,
        amount,
        type,
        category: "未分类",
        transactionNo,
        source: "wechat_excel",
      });
    }
    if (transactions.length) return { transactions, skipped };
  }
  throw new Error("未找到有效的微信支付账单交易记录，请确认文件格式。");
}
