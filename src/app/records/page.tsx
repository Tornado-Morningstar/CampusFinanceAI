
"use client";

import { useRef, useState } from "react";
import { useFinance } from "@/components/FinanceProvider";
import type { Transaction, TransactionType } from "@/lib/finance";
import { parseWeChatExcel } from "@/lib/wechat-excel";

const categories = {
  income: ["未分类", "生活费", "兼职", "奖学金", "其他收入"],
  expense: ["未分类", "餐饮", "饮品", "交通", "学习", "购物", "娱乐", "生活", "其他支出"],
};

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function RecordsPage() {
  const { transactions, setTransactions } = useFinance();

  const [type, setType] = useState<TransactionType>("expense");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("餐饮");
  const [date, setDate] = useState(getToday());
  const [filter, setFilter] = useState<"all" | TransactionType>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [importMessage, setImportMessage] = useState("");
  const [importing, setImporting] = useState(false);
  const [screenshotYear, setScreenshotYear] = useState(new Date().getFullYear());
  const [screenshotResults, setScreenshotResults] = useState<{ fileName: string; error?: string; rejected: number; transactions: { date: string; time: string | null; name: string; amount: number; type: TransactionType; category: string; source: "wechat_screenshot" }[] }[]>([]);
  const [preview, setPreview] = useState<{ date: string; time: string | null; name: string; amount: number; type: TransactionType; category: string; source: "wechat_screenshot" }[]>([]);
  const screenshotInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleImport(file?: File) {
    if (!file) return;
    if (!/\.xlsx$/i.test(file.name)) {
      setImportMessage("请选择 .xlsx 格式的微信支付账单。");
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setImportMessage("文件超过 10 MB，请选择较小的账单文件。");
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    setImporting(true);
    setImportMessage("");
    try {
      const result = await parseWeChatExcel(await file.arrayBuffer());
      setTransactions((previous) => [
        ...result.transactions.map((item, index) => ({ ...item, id: Date.now() + index })),
        ...previous,
      ]);
      setImportMessage(`导入完成：收入 ${result.transactions.filter((item) => item.type === "income").length} 笔，支出 ${result.transactions.filter((item) => item.type === "expense").length} 笔；跳过 ${result.skipped} 条非收支或异常记录。`);
    } catch (error) {
      setImportMessage(error instanceof Error ? error.message : "账单解析失败，请检查文件。");
    } finally {
      setImporting(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function recognizeScreenshots(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files);
    if (selected.length > 8 || selected.some(file => file.size > 8 * 1024 * 1024) || selected.reduce((sum, file) => sum + file.size, 0) > 20 * 1024 * 1024) {
      setImportMessage("截图最多 8 张；单张不超过 8 MB，合计不超过 20 MB。");
      if (screenshotInput.current) screenshotInput.current.value = "";
      return;
    }
    if (selected.some(file => !["image/png", "image/jpeg"].includes(file.type))) {
      setImportMessage("请仅选择 PNG、JPG 或 JPEG 截图。");
      if (screenshotInput.current) screenshotInput.current.value = "";
      return;
    }
    setImporting(true);
    setImportMessage("");
    setScreenshotResults([]);
    setPreview([]);
    try {
      const body = new FormData();
      body.set("year", String(screenshotYear));
      selected.forEach(file => body.append("images", file));
      const response = await fetch("/api/wechat-screenshot", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "截图识别请求失败。");
      setScreenshotResults(data.results);
      setPreview(data.results.flatMap((result: typeof screenshotResults[number]) => result.transactions));
      const failures = data.results.filter((result: typeof screenshotResults[number]) => result.error).length;
      setImportMessage(`识别完成：${data.results.length - failures} 张成功，${failures} 张失败。请检查并编辑识别结果后再确认入账。`);
    } catch (error) {
      setImportMessage(error instanceof Error ? error.message : "截图识别失败。");
    } finally {
      setImporting(false);
      if (screenshotInput.current) screenshotInput.current.value = "";
    }
  }

  function confirmScreenshotImport() {
    if (!preview.length) return;
    if (preview.some(row => !row.name.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(row.date) || !Number.isFinite(row.amount) || row.amount <= 0)) {
      setImportMessage("请修正预览中无效的日期、名称或金额。");
      return;
    }
    setTransactions(previous => [...preview.map((item, index) => ({ ...item, id: Date.now() + index })), ...previous]);
    setImportMessage(`已确认入账 ${preview.length} 条截图交易。`);
    setPreview([]);
    setScreenshotResults([]);
  }

  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const filteredTransactions = transactions.filter(
    (item) => filter === "all" || item.type === filter
  );

  function resetForm() {
    setType("expense");
    setName("");
    setAmount("");
    setCategory("餐饮");
    setDate(getToday());
    setEditingId(null);
  }

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    setCategory(categories[nextType][0]);
  }

  function handleSubmit() {
    const parsedAmount = Number(amount);

    if (!name.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      alert("请填写有效的记录名称和金额。");
      return;
    }

    if (!date) {
      alert("请选择记录日期。");
      return;
    }

    if (editingId !== null) {
      // 更新已有记录
      setTransactions((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: name.trim(),
                amount: parsedAmount,
                category,
                date,
                type,
              }
            : item
        )
      );
    } else {
      // 新增记录
      const newTransaction: Transaction = {
        id: Date.now(),
        name: name.trim(),
        category,
        date,
        amount: parsedAmount,
        type,
      };

      setTransactions((previous) => [newTransaction, ...previous]);
    }

    resetForm();
  }

  function handleEdit(item: Transaction) {
    setEditingId(item.id);
    setType(item.type);
    setName(item.name);
    setAmount(String(item.amount));
    setCategory(item.category);
    setDate(item.date);
  }

  function handleDelete(id: number) {
    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    );

    if (editingId === id) {
      resetForm();
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#172033]">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <p className="mb-2 text-sm text-[#778196]">FINANCIAL RECORDS</p>
          <h1 className="text-2xl font-bold">收支记录</h1>
          <p className="mt-2 text-sm text-[#778196]">
            记录每一笔收入与支出，了解资金流向。
          </p>
        </div>

        {/* 收支概览 */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "累计收入", value: income, color: "text-[#16A36A]" },
            { label: "累计支出", value: expense, color: "text-[#172033]" },
            { label: "当前结余", value: income - expense, color: "text-[#3157D5]" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E9ECF2] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-[#778196]">{item.label}</p>
              <p className={`mt-3 text-2xl font-bold ${item.color}`}>
                ¥{item.value.toLocaleString("zh-CN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
          {/* 新增 / 编辑记录 */}
          <div className="rounded-2xl border border-[#E9ECF2] bg-white p-6 shadow-sm xl:col-span-2">
            <h2 className="font-bold">
              {editingId !== null ? "编辑记录" : "记一笔"}
            </h2>
            <p className="mt-1 text-xs text-[#778196]">
              {editingId !== null
                ? "修改记录信息后保存"
                : "添加一条新的收支记录"}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-[#F3F5F9] p-1">
              <button
                onClick={() => handleTypeChange("expense")}
                className={`rounded-lg py-2.5 text-sm font-medium transition ${
                  type === "expense"
                    ? "bg-white text-[#3157D5] shadow-sm"
                    : "text-[#778196]"
                }`}
              >
                支出
              </button>
              <button
                onClick={() => handleTypeChange("income")}
                className={`rounded-lg py-2.5 text-sm font-medium transition ${
                  type === "income"
                    ? "bg-white text-[#16A36A] shadow-sm"
                    : "text-[#778196]"
                }`}
              >
                收入
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  金额（元）
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="请输入金额"
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-lg outline-none focus:border-[#3157D5] focus:ring-2 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  记录名称
                </label>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="例如：食堂午餐"
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-sm outline-none focus:border-[#3157D5] focus:ring-2 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  分类
                </label>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-xl border border-[#E1E5ED] bg-white px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
                >
                  {categories[type].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  日期
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="w-full rounded-xl border border-[#E1E5ED] px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
                />
              </div>

              <button
                onClick={handleSubmit}
                className={`w-full rounded-xl py-3 text-sm font-semibold text-white transition ${
                  type === "income"
                    ? "bg-[#16A36A] hover:bg-emerald-700"
                    : "bg-[#3157D5] hover:bg-blue-700"
                }`}
              >
                {editingId !== null ? "保存修改" : "保存记录"}
              </button>

              {editingId !== null && (
                <button
                  onClick={resetForm}
                  className="w-full rounded-xl border border-[#E1E5ED] py-3 text-sm font-medium text-[#778196] transition hover:bg-[#F7F8FA]"
                >
                  取消编辑
                </button>
              )}
            </div>
          </div>

        <section className="mb-0 rounded-2xl border border-[#E9ECF2] bg-white p-5 shadow-sm xl:col-span-5">
          <h2 className="mb-5 text-lg font-bold">导入微信支付账单</h2>
          <div className="mb-3 border-b border-[#F0F2F6] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h3 className="font-semibold">文件导入</h3><p className="mt-1 text-sm text-[#778196]">支持微信支付导出的 Excel 文件，导入记录默认归类为未分类。</p></div>
            <input ref={fileInput} type="file" accept=".xlsx" className="hidden" onChange={(event) => void handleImport(event.target.files?.[0])} />
            <button disabled={importing} onClick={() => fileInput.current?.click()} className="rounded-xl bg-[#3157D5] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{importing ? "正在解析…" : "选择 Excel 文件"}</button>
          </div>
          {importMessage && <p role="status" className="mt-3 text-sm text-[#3157D5]">{importMessage}</p>}
          </div>

          <div>
          <h3 className="font-semibold">截图识别</h3>
          <p className="mt-1 text-sm text-[#778196]">可多选 PNG/JPG，图片会发送给 DeepSeek 识别，不会永久保存。建议先遮挡与交易无关的敏感信息。</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="text-sm">账单年份 <select value={screenshotYear} onChange={event => setScreenshotYear(Number(event.target.value))} className="ml-2 rounded-lg border px-3 py-2">{Array.from({length: 12},(_,i)=>new Date().getFullYear()-5+i).map(y=><option key={y}>{y}</option>)}</select></label>
            <input ref={screenshotInput} type="file" multiple accept="image/png,image/jpeg,.jpg,.jpeg" className="hidden" onChange={event => void recognizeScreenshots(event.target.files)} />
            <button disabled={importing} onClick={() => screenshotInput.current?.click()} className="rounded-xl border border-[#3157D5] px-4 py-2 text-sm text-[#3157D5] disabled:opacity-50">{importing ? "识别中…" : "选择截图"}</button>
          </div>
          {importMessage && <p role="status" className="mt-3 text-sm text-[#3157D5]">{importMessage}</p>}
          {screenshotResults.map((result,index)=><p key={`${result.fileName}-${index}`} className={`mt-2 text-xs ${result.error ? "text-red-600" : "text-[#778196]"}`}>{result.fileName}: {result.error || `识别 ${result.transactions.length} 条，无法确认/无效 ${result.rejected} 条`}</p>)}
          {!!preview.length && <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead><tr className="text-[#778196]"><th>日期</th><th>时间</th><th>名称</th><th>金额</th><th>类型</th><th>分类</th><th></th></tr></thead><tbody>{preview.map((row,index)=><tr key={index} className="border-t"><td><input type="date" value={row.date} onChange={e=>setPreview(p=>p.map((x,i)=>i===index?{...x,date:e.target.value}:x))} className="my-2 rounded border p-1"/></td><td>{row.time||"—"}</td><td><input value={row.name} onChange={e=>setPreview(p=>p.map((x,i)=>i===index?{...x,name:e.target.value}:x))} className="rounded border p-1"/></td><td><input type="number" min="0.01" step="0.01" value={row.amount} onChange={e=>setPreview(p=>p.map((x,i)=>i===index?{...x,amount:Number(e.target.value)}:x))} className="w-24 rounded border p-1"/></td><td><select value={row.type} onChange={e=>setPreview(p=>p.map((x,i)=>i===index?{...x,type:e.target.value as TransactionType,category:"未分类"}:x))}><option value="expense">支出</option><option value="income">收入</option></select></td><td><select value={row.category} onChange={e=>setPreview(p=>p.map((x,i)=>i===index?{...x,category:e.target.value}:x))}>{categories[row.type].map(c=><option key={c}>{c}</option>)}</select></td><td><button onClick={()=>setPreview(p=>p.filter((_,i)=>i!==index))} className="text-red-600">删除</button></td></tr>)}</tbody></table><div className="mt-4 flex gap-2"><button onClick={confirmScreenshotImport} className="rounded-lg bg-[#3157D5] px-4 py-2 text-white">确认入账 {preview.length} 条</button><button onClick={()=>{setPreview([]);setScreenshotResults([]);setImportMessage("已取消截图导入，未写入交易记录。")}} className="rounded-lg border px-4 py-2">取消</button></div></div>}
          </div>
        </section>

          {/* 记录列表 */}
          <div className="rounded-2xl border border-[#E9ECF2] bg-white p-6 shadow-sm xl:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">全部记录</h2>
                <p className="mt-1 text-xs text-[#778196]">
                  共 {filteredTransactions.length} 条记录
                </p>
              </div>

              <select
                value={filter}
                onChange={(event) =>
                  setFilter(event.target.value as "all" | TransactionType)
                }
                className="rounded-lg border border-[#E1E5ED] bg-white px-3 py-2 text-sm outline-none"
              >
                <option value="all">全部类型</option>
                <option value="income">仅收入</option>
                <option value="expense">仅支出</option>
              </select>
            </div>

            <div className="mt-5 divide-y divide-[#F0F2F6]">
              {filteredTransactions.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#9AA3B2]">
                  暂无符合条件的记录
                </p>
              ) : (
                filteredTransactions.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${
                          item.type === "income"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.type === "income" ? "入" : "支"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-[#9AA3B2]">
                          {item.category} · {item.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <p
                        className={`text-sm font-semibold ${
                          item.type === "income"
                            ? "text-[#16A36A]"
                            : "text-[#172033]"
                        }`}
                      >
                        {item.type === "income" ? "+" : "-"}¥
                        {item.amount.toLocaleString()}
                      </p>

                      <button
                        onClick={() => handleEdit(item)}
                        title="编辑记录"
                        className="rounded-lg px-2 py-1 text-xs text-[#3157D5] transition hover:bg-blue-50"
                      >
                        编辑
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        title="删除记录"
                        className="rounded-lg px-2 py-1 text-xs text-[#9AA3B2] transition hover:bg-red-50 hover:text-red-500"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>



        <footer className="py-8 text-center text-xs text-[#A0A8B5]">
          Campus Finance · 让每一笔钱都有计划
        </footer>
      </div>
    </div>
  );
}


