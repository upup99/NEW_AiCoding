import Link from "next/link";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import type { ArticleMeta } from "@/lib/content/schema";

interface ArticleCardProps {
  article: ArticleMeta;
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-border-warm bg-surface p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
    >
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-medium text-brand">
            {article.category}
          </span>
          {article.isDemo ? (
            <span className="rounded-full bg-subtle px-2.5 py-0.5 text-ink-muted">
              示范文章
            </span>
          ) : null}
          <span className="ml-auto flex items-center gap-1 text-ink-muted tabular-nums">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {article.date}
          </span>
        </div>

        <h3 className="mt-3.5 text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
          {article.title}
        </h3>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
          {article.description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border-warm/70 pt-4 text-xs text-ink-muted">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />约{" "}
            {article.readingMinutes} 分钟阅读
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">
            {article.tags.slice(0, 2).map((t) => `#${t}`).join(" ")}
          </span>
        </div>

        <span className="inline-flex items-center gap-0.5 font-medium text-brand opacity-80 transition-opacity group-hover:opacity-100">
          阅读
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
