import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  FileText,
  ListTree,
} from "lucide-react";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { mdxComponents } from "@/components/MdxComponents";
import {
  getAllArticles,
  getAllArticleSlugs,
  getArticleBySlug,
} from "@/lib/content/articles";
import { cn } from "@/lib/utils";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: "文章未找到" };
  }
  return {
    title: article.title,
    description: article.description,
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const allArticles = getAllArticles();
  const currentIndex = allArticles.findIndex((a) => a.slug === slug);
  const prevArticle =
    currentIndex >= 0 && currentIndex < allArticles.length - 1
      ? allArticles[currentIndex + 1]
      : null;
  const nextArticle = currentIndex > 0 ? allArticles[currentIndex - 1] : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6">
        <Link
          href="/articles"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>返回专栏列表</span>
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,720px)_260px] lg:justify-between">
        <article className="min-w-0 rounded-3xl border border-border-warm bg-surface px-6 py-8 shadow-xs sm:px-10 sm:py-11">
          <header className="border-b border-border-warm pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-brand-soft px-3 py-1 font-medium text-brand">
                {article.category}
              </span>
              {article.isDemo ? (
                <span className="rounded-full bg-subtle px-3 py-1 text-ink-muted">
                  示范文章 · 可在 content/articles/ 随时替换
                </span>
              ) : null}
            </div>

            <h1 className="mt-4 text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-3xl">
              {article.title}
            </h1>

            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              {article.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-ink-muted tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {article.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />约{" "}
                {article.readingMinutes} 分钟阅读
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />约{" "}
                {article.wordCount} 字
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-subtle px-2.5 py-0.5 text-xs text-ink-secondary"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </header>

          <div className="mt-6">
            <MDXRemote
              source={article.content}
              components={mdxComponents}
              options={{
                mdxOptions: {
                  remarkPlugins: [remarkGfm],
                },
              }}
            />
          </div>

          <DisclaimerBanner className="mt-10" />

          <nav
            className="mt-8 grid gap-4 border-t border-border-warm pt-6 sm:grid-cols-2"
            aria-label="上下篇导航"
          >
            {prevArticle ? (
              <Link
                href={`/articles/${prevArticle.slug}`}
                className="group rounded-2xl border border-border-warm bg-canvas/60 p-4 transition-colors hover:border-brand/40"
              >
                <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  上一篇
                </span>
                <p className="mt-1.5 line-clamp-2 text-sm font-medium text-ink group-hover:text-brand">
                  {prevArticle.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextArticle ? (
              <Link
                href={`/articles/${nextArticle.slug}`}
                className="group rounded-2xl border border-border-warm bg-canvas/60 p-4 text-right transition-colors hover:border-brand/40"
              >
                <span className="inline-flex items-center justify-end gap-1 text-xs text-ink-muted">
                  下一篇
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="mt-1.5 line-clamp-2 text-sm font-medium text-ink group-hover:text-brand">
                  {nextArticle.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        </article>

        {/* Right Sticky TOC Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-5">
            {article.toc.length > 0 ? (
              <div className="rounded-2xl border border-border-warm bg-surface p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  <ListTree className="h-4 w-4 text-brand" aria-hidden="true" />
                  <span>文章目录</span>
                </div>
                <ul className="mt-3.5 space-y-2 text-sm">
                  {article.toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={cn(
                          "block leading-snug text-ink-secondary transition-colors hover:text-brand",
                          item.level === 3 && "pl-3 text-xs text-ink-muted",
                        )}
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="rounded-2xl border border-border-warm bg-brand-soft/50 p-5">
              <p className="text-xs font-semibold text-brand">配合工具一起用</p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                把文章里的理念变成自己的数字推演，数据仅存于本地浏览器。
              </p>
              <div className="mt-3.5 flex flex-col gap-2">
                <Link
                  href="/tools/fire"
                  className="rounded-xl bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:text-brand"
                >
                  → 中国本土化 FIRE 规划器
                </Link>
                <Link
                  href="/tools/rebalance"
                  className="rounded-xl bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:text-brand"
                >
                  → A股 / 大类资产再平衡面板
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
