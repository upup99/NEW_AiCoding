# 复利沉淀日志（Compound Lessons Log）

> 每当完成一个里程碑或在开发/验证中踩过一次坑，在此记录「问题现象 → 根因 → 已固化的防护措施（规则/测试/脚本）」，让后续开发越来越稳。

## 2026-12-11 — 项目初始化与 SDD 定调
- **关键决策**：一期坚持「零登录本地持久化 + 本地 MDX + 静态优先架构」，避开过早引入数据库和第三方实时行情接口导致的复杂度爆炸。
- **已固化护栏**：
  - 所有金融计算公式提前写入 `docs/domain-math.md`，强制落在 `src/lib/finance/` 纯函数并通过 `vitest` 覆盖边界测试。
  - 全站视觉与品牌名收口至 `src/app/globals.css` 与 `src/config/site.ts`，避免硬编码散落。

## 2026-12-11 — M1 专栏系统与 Turbopack 边界复盘
- **问题 1**：Client Component（`ArticleListClient.tsx`）直接从含 `fs` 的 `articles.ts` 导入常量导致浏览器打包报错。
  - **已固化措施**：严格拆分为浏览器安全的 `src/lib/content/schema.ts`（常量/类型/纯函数）与服务端专用的 `src/lib/content/articles.ts`（`fs` 读取）。
- **问题 2**：Windows + pnpm 环境下 Turbopack 为外部包 `next-mdx-remote` 创建 NTFS Junction 触发权限错误。
  - **已固化措施**：在 `next.config.ts` 中声明 `transpilePackages: ["next-mdx-remote"]`，避免符号链接依赖并保证本地/沙箱构建一致通过。

## 2026-12-11 — M2 React 19 本地持久化与门禁复盘
- **问题**：在 `useEffect` 内同步 `setState` 读取 `localStorage` 触发 React 19 ESLint 规则 `react-hooks/set-state-in-effect`。
  - **已固化措施**：抽象出基于 `useSyncExternalStore` + Zod 校验的通用持久化 Hook `src/lib/storage/usePersistedState.ts`，彻底避免 SSR 水合不一致与级联渲染，同时供 M2（FIRE）与 M3（再平衡）复用。

## 2026-12-11 — M3 & M4 复利成效与配置细节收尾
- **复利验证**：M3 直接复用了 M2 抽象的 `usePersistedState` Hook 与 Zod 导入/导出工具，配合 `docs/domain-math.md` 先行编写纯函数与单测，实现了首次 `pnpm verify` 零报错全绿通过。
- **消除工具链噪音**：将 `vitest.config.ts` 升级为显式 ESM 格式 `vitest.config.mts`，消除了 Vite 未来版本原生加载器的 CJS/ESM 警告，让门禁日志保持极致干净。
