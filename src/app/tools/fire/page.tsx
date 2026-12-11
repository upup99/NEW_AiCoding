import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass } from "lucide-react";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { PrivacyBadge } from "@/components/PrivacyBadge";

export const metadata: Metadata = {
  title: "中国本土化 FIRE 规划器",
  description:
    "纳入通胀实际收益率、社保养老金衔接与敏感性压力测试的中国本土化 FIRE 财务自由规划工具。",
};

const UPCOMING_FEATURES = [
  "基于费雪公式折算“今日购买力”实际收益率，消除长期名义数字幻觉",
  "纳入国内社保/养老金领取年龄与月领估算，清晰区分衔接期与托底期",
  "同时计算“经典 SWR 达标年龄”与“本土化可持续 FIRE 年龄”",
  "自动生成 4 组敏感性对照情景（收益 ±1%、储蓄 +20%、通胀 +1%）",
  "本地 localStorage 自动保存、JSON 导入导出与可隐藏绝对金额的分享卡片图",
];

export default function FireToolPlaceholderPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-border-warm bg-surface p-6 shadow-xs sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3.5 py-1 text-xs font-semibold text-brand">
            <Compass className="h-4 w-4" aria-hidden="true" />
            M2 里程碑 · 即将上线
          </span>
          <PrivacyBadge />
        </div>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          中国本土化 FIRE 规划器
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          本工具的数学模型与边界测试向量已在{" "}
          <code className="rounded bg-subtle px-1.5 py-0.5 text-sm text-brand">
            docs/domain-math.md
          </code>{" "}
          中严格锁定，将在 M2 阶段完整交付纯函数引擎、单元测试与实时可视化交互面板。
        </p>

        <div className="mt-6 rounded-2xl border border-border-warm bg-canvas/70 p-5">
          <h2 className="text-sm font-semibold text-ink">已锁定核心能力清单</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
            {UPCOMING_FEATURES.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <Link
            href="/articles/china-fire-guide"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-hover"
          >
            <span>先读配套指南：为什么 4% 法则在中国需要本土化修正</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <DisclaimerBanner variant="compact" className="mt-8" />
      </div>
    </div>
  );
}
