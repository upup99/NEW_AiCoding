# AGENTS.md — 项目驾驭指南（Harness Map & Gates）

> 本文件是给 AI Agent 与协作者的精简入口地图（严格控制在 100 行内）。详细规则按需查阅 `docs/`，不要猜测。

## 1. 单一事实来源（SSOT）
- 产品范围、页面架构与里程碑：`docs/spec.md`
- 金融计算数学公式、边界条件与测试向量：`docs/domain-math.md`
- 视觉 Token、排版与分享卡片规范：`docs/ui-spec.md`
- 复盘与踩坑沉淀（Compound Log）：`docs/lessons.md`

## 2. 常用命令与验证门禁（Gates）
每次完成功能修改后，**必须**按以下顺序跑通门禁再汇报完成：
- `pnpm typecheck` — TypeScript 严格类型检查（`tsc --noEmit`）
- `pnpm lint` — ESLint 静态规则检查
- `pnpm test` — Vitest 单元测试（金融计算与核心逻辑必须 100% 通过）
- `pnpm build` — Next.js 生产构建验证（确保所有页面与 MDX 路由静态编译无误）
- `pnpm dev` — 启动本地开发预览服务器

## 3. 核心目录结构
- `src/config/site.ts` — 品牌名、Slogan、作者信息、免责声明文案的唯一配置入口
- `src/lib/finance/` — 所有 FIRE / 资产再平衡数学纯函数（零 React/DOM 依赖）
- `src/lib/content/` — MDX 文章读取、解析、分类筛选与目录提取逻辑
- `content/articles/` — 本地 Markdown/MDX 示范与专栏文章
- `src/components/` — 通用 UI、导航、免责声明、图表、分享卡片与 MDX 内嵌组件
- `src/app/` — Next.js App Router 页面路由

## 4. 硬性工程红线（不可违反）
1. **金融逻辑纯函数化 + 强测试**：禁止把财务公式直接散写在 React 组件里；所有计算必须落在 `src/lib/finance/`，改动任何公式必须同步更新 `docs/domain-math.md` 和对应 `*.test.ts`。
2. **禁止 `any` 与静默容错**：使用严格 TypeScript + `zod` 校验外部输入（包括 `localStorage` 读取与 JSON 导入），禁止输出 `NaN` 或 `Infinity`。
3. **合规与隐私不可削弱**：
   - 不得删除全站或工具区的免责声明组件（`<DisclaimerBanner />`）。
   - 不得引入任何具体个股推荐、买卖点喊单或收益承诺文案。
   - 一期不得向任何外部服务端上报用户财务输入数据。
4. **视觉与品牌解耦**：
   - 颜色必须使用 `globals.css` 定义的语义 Token，数字必须使用 `tabular-nums`。
   - 不得在页面里硬编码站点名称或作者名，统一从 `src/config/site.ts` 读取。
5. **复利原则（Compound）**：每当发现一次本可避免的错误或架构踩坑，优先补充一条单元测试、类型约束或记录到 `docs/lessons.md`，而不是只靠口头记住。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
