# 青木财务花园（Qingmu FIRE Garden）

面向中国职场人的 **FIRE 路径、财富管理与 A股配置**「内容 + 交互工具」双轮驱动 Web 应用。  
本项目从 0 到 1 严格按照 **SDD（规格驱动开发）+ Harness Engineering（驾驭工程）** 范式构建。

---

## 核心特性

1. **温暖数字花园专栏（本地 MDX 驱动）**
   - 按 `FIRE 路径` / `财富管理` / `A股配置` 分类筛选与关键词搜索。
   - 自动生成中文阅读时长与右侧粘性目录（TOC），支持 GFM 表格与内嵌 `<Callout>`、`<ToolPromoCard>` 互动组件。
2. **旗舰工具 #1：中国本土化 FIRE 规划器（`/tools/fire`）**
   - 费雪公式剔除通胀，支持「今日购买力 / 名义金额」双口径推演。
   - 纳入国内社保养老金衔接两阶段现金流、经典 SWR 对比与 4 组敏感性压力测试。
   - 纯本地 `localStorage` 自动保存、JSON 备份恢复、一键生成**默认隐藏绝对金额**的 2x 高清 PNG 分享卡片。
3. **旗舰工具 #2：A股 / 大类资产配置与再平衡面板（`/tools/rebalance`）**
   - 内置 3 套科普教学模板（稳健股债平衡 / 红利现金流防御 / 长期进取哑铃），支持自由增删资产桶。
   - 严格校验权重总和等于 100%，支持 ±3%/5%/8%/10% 偏离度预警。
   - 支持 **「增量资金只买不卖（水桶注水法）」** 与 **「标准买卖校准」** 双模式，严格保证金额守恒。
4. **隐私优先 & 合规克制**
   - 一期零数据库、零登录，用户财务数据绝不上传任何服务器。
   - 全站与工具区内置清晰免责声明，严守个人理财科普与静态推演边界。

---

## 快速开始（本地运行）

> 环境要求：Node.js 20+、`pnpm`

```bash
# 1. 安装依赖
pnpm install

# 2. 启动本地开发服务器（默认 http://localhost:3000）
pnpm dev

# 3. 跑通全套 Harness 验证门禁（类型检查 + ESLint + 单元测试 + 生产构建）
pnpm verify
```

---

## 日常使用指南

### 1. 30 秒修改品牌名、作者简介与站点域名
只需要编辑唯一配置入口 [`src/config/site.ts`](./src/config/site.ts)：
- `name` / `englishName`：网站中文名与英文副标题
- `url`：未来正式上线时替换为你的真实域名（用于 `sitemap.xml` 与 OpenGraph）
- `author`：作者称呼与个人简介
- `disclaimer`：全站免责声明文案

### 2. 如何写一篇新的专栏文章
在 `content/articles/` 下新建一个 `.mdx` 文件（例如 `my-first-fire-note.mdx`），顶部按以下格式填写 Frontmatter 即可自动收录、归类并生成目录：

```mdx
---
title: "你的文章标题"
description: "一段简明摘要（至少 10 个字），会显示在列表卡片与 SEO 描述中。"
date: "2026-12-12"
category: "FIRE 路径" # 可选："FIRE 路径" | "财富管理" | "A股配置"
tags: ["FIRE", "储蓄率"]
featured: true
isDemo: false
---

正文支持标准 Markdown、表格，以及内嵌组件：

<Callout type="tip" title="核心提示">
  这里放你想重点强调的一段结论。
</Callout>

<ToolPromoCard tool="fire" />
```

写完后运行 `pnpm verify`，单元测试会自动校验你的 Frontmatter 格式是否合法。

### 3. 推送到 GitHub 与后续部署
```bash
# 首次推送本地 main 分支到远程仓库
git push -u origin main
```
本项目采用静态优先架构（所有页面与 MDX 文章均支持静态预渲染），未来可无缝部署到 Vercel、Cloudflare Pages、国内云厂商静态托管/CDN 或 Docker 容器。

---

## SDD 与 Harness 工程文档地图

- [`AGENTS.md`](./AGENTS.md) — AI 协作入口地图与硬性工程红线
- [`docs/spec.md`](./docs/spec.md) — 产品定位、功能范围、非目标与 M1–M4 验收标准
- [`docs/domain-math.md`](./docs/domain-math.md) — FIRE 与再平衡精确数学公式及边界测试契约
- [`docs/ui-spec.md`](./docs/ui-spec.md) — 温暖数字花园视觉 Token 与分享卡片规范
- [`docs/lessons.md`](./docs/lessons.md) — 复利工程踩坑沉淀日志
