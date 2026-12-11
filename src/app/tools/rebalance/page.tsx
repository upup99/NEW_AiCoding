import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { RebalancePanelClient } from "@/components/tools/rebalance/RebalancePanelClient";

export const metadata: Metadata = {
  title: "A股 / 大类资产配置与再平衡面板",
  description:
    "内置稳健股债、红利现金流与长期哑铃 3 套示范模板，支持偏离度阈值预警及增量资金“只买不卖”水桶注水算法，数据仅存本地。",
};

export default function RebalanceToolPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            Flagship Tool #2
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            A股 / 大类资产配置与再平衡面板
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary sm:text-base">
            用清晰的偏离度纪律替代情绪化追涨杀跌。支持标准买卖校准与上班族定投期最实用的「增量资金只买不卖」水桶注水法。
          </p>
        </div>

        <Link
          href="/articles/rebalancing-discipline"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-border-warm bg-surface px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-brand/40 hover:text-brand"
        >
          <BookOpen className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          <span>阅读方法论：只买不卖再平衡法</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </header>

      <RebalancePanelClient />
    </div>
  );
}
