import Link from "next/link";
import { Sprout } from "lucide-react";
import { siteConfig } from "@/config/site";
import { DisclaimerBanner } from "./DisclaimerBanner";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border-warm bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2 text-ink">
              <Sprout className="h-5 w-5 text-brand" aria-hidden="true" />
              <span className="font-semibold tracking-tight">
                {siteConfig.name}
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-secondary">
              {siteConfig.tagline}
            </p>
            <p className="mt-3 text-xs text-ink-muted">
              {siteConfig.privacyNote}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 md:col-span-7 md:justify-items-end">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                花园地图
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                {siteConfig.nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-brand"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                精选工具
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                <li>
                  <Link
                    href="/tools/fire"
                    className="transition-colors hover:text-brand"
                  >
                    中国本土化 FIRE 规划器
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tools/rebalance"
                    className="transition-colors hover:text-brand"
                  >
                    A股 / 大类资产再平衡面板
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <DisclaimerBanner variant="compact" className="mt-8" />

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-border-warm/70 pt-6 text-xs text-ink-muted sm:flex-row">
          <span>
            © {new Date().getFullYear()} {siteConfig.name} · 理性积累，温和自由
          </span>
          <span>个人理财科普与静态数学推演工具</span>
        </div>
      </div>
    </footer>
  );
}
