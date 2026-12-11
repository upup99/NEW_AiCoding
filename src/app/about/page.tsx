import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock, Sprout } from "lucide-react";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "关于",
  description: `了解 ${siteConfig.name} 的创作初衷、财富管理核心理念以及数据隐私与合规承诺。`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-border-warm bg-surface px-6 py-10 shadow-xs sm:px-10 sm:py-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3.5 py-1 text-xs font-medium text-brand">
          <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
          <span>关于这座数字花园</span>
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink">
          你好，我是 {siteConfig.author.name}
        </h1>
        <p className="mt-4 text-base leading-[1.85] text-ink-secondary">
          {siteConfig.author.bio}
        </p>

        <section className="mt-10 border-t border-border-warm pt-8">
          <h2 className="text-xl font-semibold text-ink">
            为什么搭建 {siteConfig.name}？
          </h2>
          <div className="mt-4 space-y-4 text-[15.5px] leading-[1.85] text-ink-secondary">
            <p>
              在探索 FIRE、家庭财富管理和 A股投资的过程中，我发现市面上的信息往往走向两个极端：
              一边是充满情绪煽动的短期涨跌预测，另一边是照搬海外市场假设、脱离中国通胀与社保现实的理论模型。
            </p>
            <p>
              所以我决定用「个人数字花园 + 透明小工具」的形式，把值得长期反复回看的底层思考写成文章，
              同时把真正高频用得上的 FIRE 推演与资产再平衡纪律做成开箱即用的网页工具，既帮自己保持理性，也希望能帮到同频的朋友。
            </p>
          </div>
        </section>

        <section className="mt-10 border-t border-border-warm pt-8">
          <h2 className="text-xl font-semibold text-ink">本站坚持的三条底线</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
            <li className="rounded-2xl bg-subtle/70 px-5 py-3.5">
              <strong className="text-ink">1. 不荐股、不喊单、不承诺收益：</strong>
              只分享可公开验证的资产配置框架、金融常识与数学模型，尊重每一位读者的独立决策。
            </li>
            <li className="rounded-2xl bg-subtle/70 px-5 py-3.5">
              <strong className="text-ink">2. 隐私优先，财务数据绝不上云：</strong>
              <span className="inline-flex items-center gap-1 text-brand">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                所有工具输入均仅存于你的本地浏览器
              </span>
              ，并支持随时导出 JSON 备份或一键清空。
            </li>
            <li className="rounded-2xl bg-subtle/70 px-5 py-3.5">
              <strong className="text-ink">3. 长期迭代、透明演进：</strong>
              每一项工具公式都有清晰文档与自动化单元测试兜底，确保数字推演经得起推敲。
            </li>
          </ul>
        </section>

        <DisclaimerBanner className="mt-10" />

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-hover"
          >
            <span>开始阅读专栏</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/tools/fire"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-5 py-2.5 text-sm font-medium text-ink hover:border-brand/40"
          >
            <span>查看 FIRE 规划器</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
