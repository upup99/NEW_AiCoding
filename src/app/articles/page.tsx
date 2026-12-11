import type { Metadata } from "next";
import { ArticleListClient } from "@/components/ArticleListClient";
import { getAllArticles } from "@/lib/content/articles";

export const metadata: Metadata = {
  title: "专栏文章",
  description:
    "浏览关于中国本土 FIRE 路径、家庭财富管理框架与 A股宽基/红利配置的原创与示范专栏文章。",
};

export default function ArticlesPage() {
  const articles = getAllArticles();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          Garden Notes
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          专栏文章
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          围绕 FIRE 路径、财富管理纪律与 A股指数配置，把零散经验沉淀成可复用、可推演的长期框架。
        </p>
      </header>

      <div className="mt-8">
        <ArticleListClient articles={articles} />
      </div>
    </div>
  );
}
