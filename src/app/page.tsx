import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import { siteConfig } from "@/config/site";
import { getAllArticles } from "@/lib/content/articles";

export default function HomePage() {
  const articles = getAllArticles();
  const featuredArticles = articles.filter((a) => a.featured).slice(0, 3);
  const displayArticles =
    featuredArticles.length > 0 ? featuredArticles : articles.slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-border-warm bg-surface px-6 py-12 shadow-xs sm:px-12 sm:py-16">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-soft/80 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-amber-warm/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-3xl">
          <PrivacyBadge />
          <h1 className="mt-6 text-3xl font-semibold tracking-tight text-ink sm:text-5xl sm:leading-[1.18]">
            理性积累，温和自由
            <span className="mt-2 block text-xl font-normal text-ink-secondary sm:text-2xl">
              面向中国职场人的 FIRE 路径、财富管理与 A股配置数字花园
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-secondary">
            不追逐短期涨跌噪音，不鼓吹暴富神话。这里沉淀贴合国内现实的财务自由思考、
            A股宽基与红利资产配置框架，以及两款数据仅存于你本地浏览器的实用推演工具。
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/tools/fire"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-hover"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>测算你的本土 FIRE 路径</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/articles"
              className="inline-flex items-center gap-2 rounded-xl border border-border-warm bg-canvas px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-brand/40 hover:bg-brand-soft/50"
            >
              <BookOpen className="h-4 w-4 text-brand" aria-hidden="true" />
              <span>浏览花园专栏</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Flagship Tools Section */}
      <section className="mt-14" aria-labelledby="tools-heading">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              Interactive Tools
            </p>
            <h2
              id="tools-heading"
              className="mt-1 text-2xl font-semibold tracking-tight text-ink"
            >
              两款隐私友好的本地金融小工具
            </h2>
          </div>
          <p className="text-sm text-ink-muted">
            无需登录注册 · 自动保存本地 · 支持分享卡片导出
          </p>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Link
            href="/tools/fire"
            className="group flex flex-col justify-between rounded-2xl border border-border-warm bg-surface p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-subtle px-3 py-1 text-xs font-medium text-ink-secondary">
                  旗舰工具 #1 · M2 即将上线
                </span>
              </div>
              <h3 className="mt-5 text-xl font-semibold text-ink transition-colors group-hover:text-brand">
                中国本土化 FIRE 规划器
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                超越简单 4% 法则，基于费雪实际收益率折算今日购买力，纳入国内社保/养老金衔接与 4 组敏感性情景对比，直观看到你的可持续财务自由年龄。
              </p>
              <ul className="mt-4 flex flex-wrap gap-2 text-xs text-ink-muted">
                <li className="rounded-lg bg-subtle px-2.5 py-1">通胀实际购买力</li>
                <li className="rounded-lg bg-subtle px-2.5 py-1">社保养老金托底</li>
                <li className="rounded-lg bg-subtle px-2.5 py-1">敏感性压力测试</li>
              </ul>
            </div>

            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
              <span>查看工具规划与数学模型</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </Link>

          <Link
            href="/tools/rebalance"
            className="group flex flex-col justify-between rounded-2xl border border-border-warm bg-surface p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-warm/12 text-amber-warm">
                  <Scale className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-subtle px-3 py-1 text-xs font-medium text-ink-secondary">
                  旗舰工具 #2 · M3 即将上线
                </span>
              </div>
              <h3 className="mt-5 text-xl font-semibold text-ink transition-colors group-hover:text-brand">
                A股 / 大类资产配置与再平衡面板
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                内置稳健股债平衡、红利现金流防御与长期进取哑铃 3 套示范模板，自动计算偏离度预警，支持“标准买卖”与定投期“只买不卖”水桶注水算法。
              </p>
              <ul className="mt-4 flex flex-wrap gap-2 text-xs text-ink-muted">
                <li className="rounded-lg bg-subtle px-2.5 py-1">3 套经典模板</li>
                <li className="rounded-lg bg-subtle px-2.5 py-1">±5% 偏离预警</li>
                <li className="rounded-lg bg-subtle px-2.5 py-1">增量只买不卖</li>
              </ul>
            </div>

            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
              <span>查看工具规划与算法契约</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Articles Section */}
      <section className="mt-16" aria-labelledby="articles-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              Garden Notes
            </p>
            <h2
              id="articles-heading"
              className="mt-1 text-2xl font-semibold tracking-tight text-ink"
            >
              花园手记 · 精选专栏
            </h2>
          </div>
          <Link
            href="/articles"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
          >
            <span>查看全部 ({articles.length})</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayArticles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      </section>

      {/* Core Principles Strip */}
      <section
        className="mt-16 rounded-3xl border border-border-warm bg-subtle/60 p-6 sm:p-10"
        aria-labelledby="principles-heading"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            Core Philosophy
          </p>
          <h2
            id="principles-heading"
            className="mt-1 text-xl font-semibold text-ink sm:text-2xl"
          >
            {siteConfig.name}的三条基本原则
          </h2>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-border-warm bg-surface p-5">
            <Sparkles className="h-5 w-5 text-brand" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-ink">
              先抓可控的储蓄率
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              市场回报率不可预测，但储蓄率、消费结构与生活弹性握在自己手里，是普通人走向从容最扎实的杠杆。
            </p>
          </div>

          <div className="rounded-2xl border border-border-warm bg-surface p-5">
            <HeartHandshake className="h-5 w-5 text-brand" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-ink">
              资产配置重于短期择时
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              用宽基、红利、债基与现金的组合纪律替代情绪化追涨杀跌，让投资服务于安稳睡眠，而不是制造焦虑。
            </p>
          </div>

          <div className="rounded-2xl border border-border-warm bg-surface p-5">
            <ShieldCheck className="h-5 w-5 text-brand" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-ink">
              数据隐私与边界克制
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              坚持个人科普分享与纯本地计算，不上传用户真实财务数据，不荐股、不喊单，只做透明可验证的数学推演。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
