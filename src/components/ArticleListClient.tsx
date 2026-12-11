"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  ARTICLE_CATEGORIES,
  type ArticleCategory,
  type ArticleMeta,
} from "@/lib/content/schema";
import { cn } from "@/lib/utils";
import { ArticleCard } from "./ArticleCard";

interface ArticleListClientProps {
  articles: ArticleMeta[];
}

export function ArticleListClient({ articles }: ArticleListClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "全部" | ArticleCategory
  >("全部");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchCat =
        selectedCategory === "全部" || article.category === selectedCategory;
      if (!matchCat) return false;
      if (!normalized) return true;
      return (
        article.title.toLowerCase().includes(normalized) ||
        article.description.toLowerCase().includes(normalized) ||
        article.tags.some((t) => t.toLowerCase().includes(normalized))
      );
    });
  }, [articles, selectedCategory, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="文章分类筛选"
        >
          {(["全部", ...ARTICLE_CATEGORIES] as const).map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand text-white"
                    : "border border-border-warm bg-surface text-ink-secondary hover:bg-subtle hover:text-ink",
                )}
              >
                {category}
              </button>
            );
          })}
        </div>

        <label className="relative block w-full sm:w-64">
          <span className="sr-only">搜索文章标题或标签</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索标题、主题或标签..."
            className="w-full rounded-xl border border-border-warm bg-surface py-2 pr-3.5 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
          />
        </label>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-border-warm bg-surface px-6 py-12 text-center">
          <p className="text-base font-medium text-ink">没有找到匹配的文章</p>
          <p className="mt-2 text-sm text-ink-secondary">
            可以尝试切换其他分类或清空搜索关键词。
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("全部");
              setQuery("");
            }}
            className="mt-4 rounded-xl bg-brand-soft px-4 py-2 text-sm font-medium text-brand hover:bg-brand hover:text-white"
          >
            重置筛选
          </button>
        </div>
      )}
    </div>
  );
}
