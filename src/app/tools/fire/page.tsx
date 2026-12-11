import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { FirePlannerClient } from "@/components/tools/fire/FirePlannerClient";

export const metadata: Metadata = {
  title: "中国本土化 FIRE 规划器",
  description:
    "纳入通胀实际收益率、社保养老金衔接与 4 组敏感性压力测试的中国本土化 FIRE 财务自由规划工具，数据纯本地保存。",
};

export default function FireToolPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            Flagship Tool #1
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            中国本土化 FIRE 规划器
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary sm:text-base">
            按费雪公式折算今日购买力，纳入国内社保养老金衔接，在本地浏览器透明推演你的财务自由时间线与抗风险边界。
          </p>
        </div>

        <Link
          href="/articles/china-fire-guide"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-border-warm bg-surface px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-brand/40 hover:text-brand"
        >
          <BookOpen className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          <span>阅读方法论：4% 法则本土修正</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </header>

      <FirePlannerClient />
    </div>
  );
}
