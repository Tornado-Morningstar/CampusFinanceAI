# Campus Finance AI — 大学生智能财务规划与决策助手

<p align="center">
  <strong>让每一笔生活费，都有更清晰的规划。</strong>
</p>

<p align="center">
  <a href="https://campus-finance-ai.vercel.app/">在线体验</a> ·
  <a href="https://tornado-morningstar.github.io/CampusFinanceAI/experience.html">项目介绍</a> ·
  <a href="https://tornado-morningstar.github.io/CampusFinanceAI/demo.html">演示视频</a>
</p>

## 项目简介

**Campus Finance AI** 是一款面向大学生的 AI 个人财务规划与决策助手。

大学生通常需要在有限的生活费中平衡日常消费、学习支出、娱乐开销和长期储蓄目标。传统记账工具主要解决“钱花在哪里”的问题，而 Campus Finance AI 希望进一步帮助用户回答：

- 我目前的财务状况怎么样？
- 按照现有生活费和消费习惯，我每个月大约能存下多少钱？
- 我设定的储蓄目标是否可行？
- 如果想提前完成目标，应该如何调整支出？
- 面对多个储蓄目标，应该如何安排有限的资金？

项目结合结构化财务数据、确定性财务计算和 AI 自然语言交互，为大学生提供更直观、个性化且可执行的财务规划建议。

## 在线体验

**公网体验地址：** https://campus-finance-ai.vercel.app/

**项目介绍页：** https://tornado-morningstar.github.io/CampusFinanceAI/experience.html

**演示视频：** https://tornado-morningstar.github.io/CampusFinanceAI/demo.html

## 核心功能

### 1. 财务工作台

- 展示收支概况、余额和近期交易记录。
- 汇总本月收入与支出。
- 展示储蓄目标及完成进度。
- 提供财务信息的集中查看入口。

### 2. 收支记录

- 支持收入和支出的手动录入。
- 支持分类、日期、金额和备注管理。
- 支持记录的新增、编辑和删除。
- 支持按收入、支出等条件筛选记录。

### 3. 储蓄目标管理

- 创建个性化储蓄目标。
- 设置目标金额、当前已存金额和截止日期。
- 设置目标优先级。
- 查看目标完成进度和剩余金额。

### 4. 个人财务档案

提供两种财务信息录入模式：

- **快速模式：** 通过月生活费、月均结余、当前存款和消费习惯等信息，快速建立财务档案。
- **详细模式：** 通过收入来源、固定支出和分类预算等信息，建立更细致的财务档案。

用户可以根据实际情况选择或切换模式，并区分精确数据与估算数据。

### 5. AI 财务助手

接入 DeepSeek API，支持通过自然语言与用户交流。

AI 助手可以结合用户的财务档案、收支记录和储蓄目标，调用财务分析与储蓄规划工具，帮助用户：

- 理解当前财务状况。
- 分析收入、支出与结余情况。
- 评估储蓄目标的可行性。
- 分析多个储蓄目标之间的资金分配关系。
- 根据用户提出的条件变化，解释相应的规划结果。

项目采用 **AI 理解与解释 + 程序确定性计算** 的方式：由程序负责财务数据计算和可行性判断，再由 AI 负责理解需求、组织分析和解释结果，降低语言模型直接进行数值计算带来的不确定性。

## 技术架构

| 技术 | 用途 |
|---|---|
| Next.js | 全栈 Web 应用框架 |
| React | 前端界面与交互 |
| TypeScript | 前后端类型安全 |
| Tailwind CSS | 页面样式 |
| DeepSeek API | AI 自然语言交互 |
| OpenAI SDK | 模型 API 调用 |
| React Markdown | AI 回复的 Markdown 渲染 |
| LocalStorage | 当前版本的浏览器端数据持久化 |
| Vercel | Web 应用部署 |
| GitHub Pages | 项目介绍与演示入口 |

### 系统结构

```text
CampusFinanceAI/
├── src/
│   ├── app/
│   │   ├── api/assistant/       # AI 助手后端 API
│   │   ├── assistant/           # AI 助手页面
│   │   ├── goals/               # 储蓄目标管理
│   │   ├── profile/             # 财务档案
│   │   ├── records/             # 收支记录
│   │   ├── page.tsx             # 财务工作台
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── FinanceProvider.tsx  # 全局财务数据管理
│   │   └── Sidebar.tsx          # 侧边导航
│   └── lib/
│       ├── ai-agent.ts          # AI Agent 与工具调用
│       ├── finance.ts           # 财务数据结构
│       ├── finance-analysis.ts  # 财务分析
│       └── savings-planner.ts   # 储蓄规划计算
├── docs/
│   ├── experience.html          # 项目体验介绍页
│   └── demo.html                # 演示视频入口
├── package.json
└── README.md
```

## 本地运行

### 环境要求

- Node.js（建议使用 Node.js 22 LTS）
- npm
- DeepSeek API Key

### 1. 克隆仓库

```bash
git clone https://github.com/Tornado-Morningstar/CampusFinanceAI.git
cd CampusFinanceAI
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

在项目根目录创建 `.env.local` 文件：

```env
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_MODEL=deepseek-flash
```

请将 `your_deepseek_api_key` 替换为自己的 API Key。

**注意：不要将 `.env.local` 或 API Key 提交到 GitHub。**

### 4. 启动开发服务器

```bash
npm run dev
```

打开浏览器访问：

http://localhost:3000

## 部署

项目使用 Vercel 部署，并与 GitHub 仓库关联。

在 Vercel 项目设置中配置以下环境变量：

- `DEEPSEEK_API_KEY`
- `DEEPSEEK_MODEL`

推送代码到 GitHub 后，Vercel 可以自动触发新版本部署。

## 当前版本说明

当前版本定位为比赛展示与功能验证用 MVP。

- 财务数据目前保存在浏览器 LocalStorage 中，不同浏览器或设备之间不会自动同步。
- 当前版本尚未接入用户注册、登录及云端数据库。
- AI 助手通过服务端 API 调用 DeepSeek，API Key 不应暴露在前端。
- 财务分析与储蓄规划基于用户提供的数据和程序计算结果，不构成专业投资或金融建议。

## 项目愿景

Campus Finance AI 希望将大学生的个人财务管理从简单的收支记录，进一步延伸到目标导向的财务分析、储蓄规划与日常决策支持。

**不只是记录钱花在哪里，更帮助你决定接下来怎么安排钱。**
