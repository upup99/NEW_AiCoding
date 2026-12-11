"use client";

import { toPng } from "html-to-image";
import { Download, Eye, EyeOff, Share2, Sprout } from "lucide-react";
import { useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import type { FirePlanResult } from "@/lib/finance/fire";
import { formatCNY, formatPercent } from "@/lib/finance/format";

interface FireShareCardProps {
  plan: FirePlanResult;
}

export function FireShareCard({ plan }: FireShareCardProps) {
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
      link.download = `fire-plan-${plan.sustainableFireAge ?? "draft"}.png`;
      link.href = dataUrl;
      link.click();
      setFeedback("高清分享图已保存到本地");
    } catch {
      setFeedback("生成图片失败，请尝试使用桌面浏览器或截图保存");
    } finally {
      setExporting(false);
    }
  };

  const progressRatio =
    plan.classicFireTarget > 0
      ? Math.min(1, plan.input.currentAssets / plan.classicFireTarget)
      : 0;

  return (
    <section className="rounded-2xl border border-border-warm bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-brand" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink">
              生成我的 FIRE 分享卡片
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            适配朋友圈 / 小红书 / 雪球，默认开启金额脱敏，仅本地渲染不上传服务器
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
          className="w-full max-w-[420px] overflow-hidden rounded-3xl border border-border-warm bg-[#FAF8F3] p-6 shadow-sm"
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
                  中国本土化 FIRE 推演手记
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#E8F1EC] px-2.5 py-1 text-[11px] font-medium text-[#2F6B55]">
              今日购买力口径
            </span>
          </div>

          <div className="mt-5 rounded-2xl bg-white p-5 text-center border border-[#E6E0D4]">
            <p className="text-xs text-[#525C56]">预计可持续 FIRE 年龄</p>
            <p className="mt-1.5 text-4xl font-semibold tracking-tight text-[#2F6B55] tabular-nums">
              {plan.sustainableFireAge !== null
                ? `${plan.sustainableFireAge} 岁`
                : "尚需调整"}
            </p>
            <p className="mt-1.5 text-xs text-[#7E8882] tabular-nums">
              {plan.yearsToSustainableFire !== null
                ? plan.yearsToSustainableFire === 0
                  ? "当前资产与假设已满足可持续自由条件"
                  : `距今约 ${plan.yearsToSustainableFire} 年（当前 ${plan.input.currentAge} 岁）`
                : `在 ${plan.input.lifeExpectancy} 岁前尚未覆盖全部支出`}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs tabular-nums">
            <div className="rounded-2xl border border-[#E6E0D4] bg-white p-3.5">
              <p className="text-[#7E8882]">实际年化收益</p>
              <p className="mt-1 text-base font-semibold text-[#1F2421]">
                {formatPercent(plan.realReturnRate, 2)}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7E8882]">
                名义 {formatPercent(plan.input.expectedReturn, 1)} / 通胀{" "}
                {formatPercent(plan.input.inflationRate, 1)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6E0D4] bg-white p-3.5">
              <p className="text-[#7E8882]">经典 SWR 基准</p>
              <p className="mt-1 text-base font-semibold text-[#1F2421]">
                {formatPercent(plan.input.safeWithdrawalRate, 1)}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7E8882]">
                {plan.classicFireAge !== null
                  ? `传统达标 ${plan.classicFireAge} 岁`
                  : "传统门槛未达"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6E0D4] bg-white p-3.5">
              <p className="text-[#7E8882]">
                {hideAmounts ? "自由度进度" : "退休时资产"}
              </p>
              <p className="mt-1 text-base font-semibold text-[#1F2421]">
                {hideAmounts
                  ? formatPercent(progressRatio, 1)
                  : plan.assetsAtSustainableFire !== null
                    ? formatCNY(plan.assetsAtSustainableFire, true)
                    : "—"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7E8882]">
                {hideAmounts ? "相对经典 SWR 门槛" : "按今日购买力折算"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6E0D4] bg-white p-3.5">
              <p className="text-[#7E8882]">社保养老金衔接</p>
              <p className="mt-1 text-base font-semibold text-[#1F2421]">
                {plan.input.monthlyPensionToday > 0
                  ? `${plan.input.pensionStartAge} 岁起领`
                  : "未计入"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7E8882]">
                {hideAmounts
                  ? plan.pensionSavedYears !== null && plan.pensionSavedYears > 0
                    ? `较传统模型提前 ${plan.pensionSavedYears} 年`
                    : "托底后程现金流"
                  : `月领约 ${formatCNY(plan.input.monthlyPensionToday)}`}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[#F2EFE7] px-3.5 py-2.5 text-[10.5px] leading-relaxed text-[#7E8882]">
            注：基于个人静态假设的数学推演，仅供科普与自我规划参考，不构成任何投资建议。
          </div>
        </div>
      </div>
    </section>
  );
}
