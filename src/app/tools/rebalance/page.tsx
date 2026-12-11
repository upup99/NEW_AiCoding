import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Scale } from "lucide-react";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { PrivacyBadge } from "@/components/PrivacyBadge";

export const metadata: Metadata = {
  title: "A股 / 大类资产配置与再平衡面板",
  description:
    "支持经典股债与 A股宽基/红利模板、偏离度阈值预警及增量资金“只买不卖”算法的本地再平衡面板。",
};

const UPCOMING_FEATURES = [
  "内置 3 套经典科普配置模板（稳健股债平衡 / 红利现金流防御 / 长期进取哑铃）",
  "自定义资产桶金额与目标占比，严格校验权重总和等于 100%",
  "实时偏离度可视化与 ±5%（可调）阈值预警提示",
  "双再平衡模式：标准买卖校准 + 定投期增量资金“只买不卖”水桶注水法",
  "本地 localStorage 自动保存、JSON 备份与一键生成隐私脱敏分享卡片",
];

export default function RebalanceToolPlaceholderPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-border-warm bg-surface p-6 shadow-xs sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-warm/12 px-3.5 py-1 text-xs font-semibold text-amber-warm">
            <Scale className="h-4 w-4" aria-hidden="true" />
            M3 里程碑 · 即将上线
          </span>
          <PrivacyBadge />
        </div>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          A股 / 大类资产配置与再平衡面板
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          本工具的权重守恒规则与水桶注水算法已在{" "}
          <code className="rounded bg-subtle px-1.5 py-0.5 text-sm text-brand">
            docs/domain-math.md
          </code>{" "}
          中严格定义，将在 M3 阶段交付纯函数引擎、全量边界单测与可视化交互面板。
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

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/articles/a-share-core-satellite"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-hover"
          >
            <span>先读：A股宽基与红利低波配置入门</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/articles/rebalancing-discipline"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-4 py-2.5 text-sm font-medium text-ink hover:border-brand/40"
          >
            <span>了解“只买不卖”再平衡法</span>
          </Link>
        </div>

        <DisclaimerBanner variant="compact" className="mt-8" />
      </div>
    </div>
  );
}
