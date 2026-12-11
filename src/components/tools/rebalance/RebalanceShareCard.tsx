"use client";

import { toPng } from "html-to-image";
import { Download, Eye, EyeOff, Share2, Sprout } from "lucide-react";
import { useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { formatCNY, formatSignedPercentPoints } from "@/lib/finance/format";
import {
  ASSET_CATEGORY_META,
  type RebalancePlanSuccess,
} from "@/lib/finance/rebalance";

interface RebalanceShareCardProps {
  plan: RebalancePlanSuccess;
  mode: "cashflowOnly" | "standard";
}

export function RebalanceShareCard({ plan, mode }: RebalanceShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hideAmounts, setHideAmounts] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    setFeedback(null);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "#FAF8F3",
      });
      const link = document.createElement("a");
      link.download = `asset-rebalance-card.png`;
      link.href = dataUrl;
      link.click();
      setFeedback("高清资产配置卡片已保存到本地");
    } catch {
      setFeedback("生成图片失败，请尝试使用桌面浏览器或截图保存");
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border-warm bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-brand" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink">
              生成我的资产配置分享卡片
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            默认仅展示比例与偏离度（隐藏真实金额），方便分享复盘思路
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHideAmounts((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary hover:border-brand/40 hover:text-ink"
          >
            {hideAmounts ? (
              <EyeOff className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5 text-amber-warm" aria-hidden="true" />
            )}
            <span>{hideAmounts ? "金额已脱敏（推荐）" : "显示具体金额"}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{exporting ? "生成中..." : "下载 2x 高清 PNG"}</span>
          </button>
        </div>
      </div>

      {feedback ? (
        <p className="mt-2.5 text-xs font-medium text-brand">{feedback}</p>
      ) : null}

      <div className="mt-5 flex justify-center rounded-2xl bg-subtle/60 p-4 sm:p-6">
        <div
          ref={cardRef}
          className="w-full max-w-[420px] overflow-hidden rounded-3xl border border-[#E6E0D4] bg-[#FAF8F3] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-[#E6E0D4] pb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8F1EC] text-[#2F6B55]">
                <Sprout className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#1F2421]">
                  {siteConfig.name}
                </p>
                <p className="text-[11px] text-[#7E8882]">
                  大类资产配置与再平衡记录
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#E8F1EC] px-2.5 py-1 text-[11px] font-medium text-[#2F6B55]">
              {mode === "cashflowOnly" ? "增量只买不卖" : "标准买卖校准"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs tabular-nums">
            <div className="rounded-2xl border border-[#E6E0D4] bg-white p-3.5">
              <p className="text-[#7E8882]">最大偏离度</p>
              <p
                className="mt-1 text-xl font-semibold"
                style={{
                  color:
                    plan.triggeredCount > 0 ? "#C47B2B" : "#2F6B55",
                }}
              >
                {plan.maxAbsDriftPercent.toFixed(1)}%
              </p>
              <p className="mt-0.5 text-[11px] text-[#7E8882]">
                预警阈值 ±{plan.input.driftThresholdPercent}%（{plan.triggeredCount} 项触发）
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6E0D4] bg-white p-3.5">
              <p className="text-[#7E8882]">
                {hideAmounts ? "配置类别数" : "投入后总盘子"}
              </p>
              <p className="mt-1 text-xl font-semibold text-[#1F2421]">
                {hideAmounts
                  ? `${plan.assets.length} 类资产`
                  : formatCNY(plan.newTotalAmount, true)}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7E8882]">
                {mode === "cashflowOnly" && plan.input.extraCashToInvest > 0
                  ? `注水后最大偏离 ${plan.postCashflowMaxAbsDriftPercent.toFixed(1)}%`
                  : "纪律化资产再平衡"}
              </p>
            </div>
          </div>

          {/* Stacked Target Bar */}
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#F2EFE7]">
            {plan.assets.map((item) => (
              <div
                key={item.id}
                style={{
                  width: `${item.targetWeightPercent}%`,
                  backgroundColor: ASSET_CATEGORY_META[item.category].color,
                }}
              />
            ))}
          </div>

          {/* Per-Asset Summary List */}
          <div className="mt-4 space-y-2 rounded-2xl border border-[#E6E0D4] bg-white p-4 text-xs tabular-nums">
            {plan.assets.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 border-b border-[#F2EFE7] pb-2 last:border-b-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: ASSET_CATEGORY_META[item.category].color,
                    }}
                  />
                  <span className="truncate font-medium text-[#1F2421]">
                    {item.name}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2.5 text-right">
                  <span className="text-[#525C56]">
                    目标 {item.targetWeightPercent.toFixed(0)}%
                  </span>
                  <span className="text-[#7E8882]">
                    当前 {item.currentWeightPercent.toFixed(1)}%
                  </span>
                  <span
                    className="w-12 font-medium"
                    style={{
                      color: item.needsRebalance ? "#B84A39" : "#2F6B55",
                    }}
                  >
                    {formatSignedPercentPoints(item.driftPercent, 1)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl bg-[#F2EFE7] px-3.5 py-2.5 text-[10.5px] leading-relaxed text-[#7E8882]">
            注：个人资产配置比例与纪律推演记录，仅供科普交流，不构成任何证券投资建议。
          </div>
        </div>
      </div>
    </section>
  );
}
