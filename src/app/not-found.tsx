import Link from "next/link";
import { ArrowLeft, BookOpen, Compass, Scale, Sprout } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        <Sprout className="h-7 w-7" aria-hidden="true" />
      </span>

      <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-brand">
        404 · 页面走失在花园里
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
        没有找到你访问的页面
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
        可能是链接地址拼写有误，或者文章已被重新整理。你可以回到首页，或直接打开下面的工具与专栏。
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-hover"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>回到首页</span>
        </Link>
        <Link
          href="/articles"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:border-brand/40"
        >
          <BookOpen className="h-4 w-4 text-brand" aria-hidden="true" />
          <span>浏览专栏</span>
        </Link>
        <Link
          href="/tools/fire"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:border-brand/40"
        >
          <Compass className="h-4 w-4 text-brand" aria-hidden="true" />
          <span>FIRE 规划器</span>
        </Link>
        <Link
          href="/tools/rebalance"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:border-brand/40"
        >
          <Scale className="h-4 w-4 text-amber-warm" aria-hidden="true" />
          <span>资产再平衡</span>
        </Link>
      </div>
    </div>
  );
}
