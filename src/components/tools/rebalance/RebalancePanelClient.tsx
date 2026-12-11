"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  Plus,
  RotateCcw,
  Scale,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import { formatCNY, formatSignedPercentPoints } from "@/lib/finance/format";
import {
  ASSET_CATEGORIES,
  ASSET_CATEGORY_META,
  calculateRebalance,
  rebalanceInputSchema,
  type AssetBucketInput,
  type AssetCategory,
  type RebalanceInput,
} from "@/lib/finance/rebalance";
import {
  DEFAULT_REBALANCE_INPUT,
  REBALANCE_PRESETS,
} from "@/lib/finance/rebalance-presets";
import { downloadJsonFile, parseImportedJson } from "@/lib/storage/local";
import { usePersistedState } from "@/lib/storage/usePersistedState";
import { cn } from "@/lib/utils";
import { RebalanceChart } from "./RebalanceChart";
import { RebalanceShareCard } from "./RebalanceShareCard";

const STORAGE_KEY = "fire-garden:rebalance-input:v1";

export function RebalancePanelClient() {
  const [input, setInput, resetInput] = usePersistedState(
    STORAGE_KEY,
    rebalanceInputSchema,
    DEFAULT_REBALANCE_INPUT,
  );
  const [mode, setMode] = useState<"cashflowOnly" | "standard">("cashflowOnly");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const plan = useMemo(() => calculateRebalance(input), [input]);

  const totalTargetWeight = useMemo(
    () =>
      Math.round(
        input.assets.reduce((sum, a) => sum + a.targetWeightPercent, 0) * 100,
      ) / 100,
    [input.assets],
  );

  const updateAsset = <K extends keyof AssetBucketInput>(
    id: string,
    key: K,
    value: AssetBucketInput[K],
  ) => {
    setNotice(null);
    setInput((prev) => ({
      ...prev,
      assets: prev.assets.map((a) => (a.id === id ? { ...a, [key]: value } : a)),
    }));
  };

  const addAsset = () => {
    if (input.assets.length >= 15) {
      setNotice({ type: "error", text: "最多支持添加 15 项资产" });
      return;
    }
    const newId = `asset-${Date.now()}`;
    const remainingWeight = Math.max(0, Math.round((100 - totalTargetWeight) * 10) / 10);
    setInput((prev) => ({
      ...prev,
      assets: [
        ...prev.assets,
        {
          id: newId,
          name: "新增资产桶",
          category: "other",
          currentAmount: 0,
          targetWeightPercent: remainingWeight,
        },
      ],
    }));
  };

  const removeAsset = (id: string) => {
    if (input.assets.length <= 1) return;
    setInput((prev) => ({
      ...prev,
      assets: prev.assets.filter((a) => a.id !== id),
    }));
  };

  const normalizeWeightsTo100 = () => {
    if (totalTargetWeight <= 0) return;
    setInput((prev) => {
      const scaled = prev.assets.map((a) => ({
        ...a,
        targetWeightPercent:
          Math.round((a.targetWeightPercent / totalTargetWeight) * 1000) / 10,
      }));
      const sum =
        Math.round(
          scaled.reduce((acc, a) => acc + a.targetWeightPercent, 0) * 10,
        ) / 10;
      const diff = Math.round((100 - sum) * 10) / 10;
      if (scaled.length > 0 && Math.abs(diff) > 0) {
        const last = scaled[scaled.length - 1]!;
        last.targetWeightPercent = Math.max(
          0,
          Math.round((last.targetWeightPercent + diff) * 10) / 10,
        );
      }
      return { ...prev, assets: scaled };
    });
    setNotice({ type: "success", text: "已按原比例将目标权重归一化至 100%" });
  };

  const handleReset = () => {
    resetInput();
    setNotice({
      type: "success",
      text: "已恢复「稳健股债平衡（60/40 本土版）」默认模板",
    });
  };

  const handleExport = () => {
    downloadJsonFile("asset-rebalance-config.json", input);
    setNotice({ type: "success", text: "已导出当前组合配置为 JSON 文件" });
  };

  const handleImportFile = async (file: File) => {
    const text = await file.text();
    const res = parseImportedJson(text, rebalanceInputSchema);
    if (!res.ok) {
      setNotice({ type: "error", text: res.error });
      return;
    }
    setInput(res.data);
    setNotice({ type: "success", text: "已成功导入本地组合配置" });
  };

  const updateTopField = <
    K extends keyof Omit<RebalanceInput, "assets">,
  >(
    key: K,
    value: RebalanceInput[K],
  ) => {
    setNotice(null);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="rounded-2xl border border-border-warm bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <PrivacyBadge />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-brand/40 hover:text-ink"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>导出 JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-brand/40 hover:text-ink"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>导入 JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImportFile(file);
                e.target.value = "";
              }}
            />

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-terracotta/40 hover:text-terracotta"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>重置默认</span>
            </button>
          </div>
        </div>

        {/* 3 Educational Presets */}
        <div className="mt-4 border-t border-border-warm/70 pt-4">
          <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            <span className="font-medium">快速套用科普示范模板</span>
            <span className="rounded-full bg-subtle px-2 py-0.5 text-[11px]">
              教学示例，非投资建议
            </span>
          </div>
          <div className="grid gap-2.5 md:grid-cols-3">
            {REBALANCE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setInput(preset.input);
                  setNotice({
                    type: "success",
                    text: `已载入模板「${preset.label}」`,
                  });
                }}
                className="rounded-xl border border-border-warm bg-canvas/80 p-3 text-left transition-colors hover:border-brand/40 hover:bg-brand-soft/50"
              >
                <p className="text-xs font-semibold text-ink">{preset.label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                  {preset.subtitle}
                </p>
              </button>
            ))}
          </div>
        </div>

        {notice ? (
          <p
            className={cn(
              "mt-3 text-xs font-medium",
              notice.type === "error" ? "text-terracotta" : "text-brand",
            )}
          >
            {notice.text}
          </p>
        ) : null}
      </div>

      {/* Step 1: Editable Portfolio Table */}
      <section className="rounded-2xl border border-border-warm bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink">
              1. 录入你的当前持仓与目标配置比例
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              可自由增删资产桶，所有目标占比之和需严格等于 100%
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tabular-nums",
                Math.abs(totalTargetWeight - 100) <= 0.01
                  ? "bg-brand-soft text-brand"
                  : "bg-amber-warm/15 text-amber-warm",
              )}
            >
              {Math.abs(totalTargetWeight - 100) <= 0.01 ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              目标合计：{totalTargetWeight.toFixed(1)}%
            </span>

            {Math.abs(totalTargetWeight - 100) > 0.01 &&
            totalTargetWeight > 0 ? (
              <button
                type="button"
                onClick={normalizeWeightsTo100}
                className="rounded-xl bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-hover"
              >
                按比例归 100%
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {input.assets.map((asset) => (
            <div
              key={asset.id}
              className="grid gap-3 rounded-2xl border border-border-warm bg-canvas/60 p-3.5 sm:grid-cols-12 sm:items-end"
            >
              <label className="block sm:col-span-4">
                <span className="text-[11px] text-ink-muted">资产名称</span>
                <input
                  type="text"
                  value={asset.name}
                  onChange={(e) => updateAsset(asset.id, "name", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-warm bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-3">
                <span className="text-[11px] text-ink-muted">大类标签</span>
                <select
                  value={asset.category}
                  onChange={(e) =>
                    updateAsset(
                      asset.id,
                      "category",
                      e.target.value as AssetCategory,
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-border-warm bg-surface px-2.5 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                >
                  {ASSET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {ASSET_CATEGORY_META[cat].shortLabel}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block sm:col-span-2">
                <div className="flex items-center justify-between text-[11px] text-ink-muted">
                  <span>当前持仓（元）</span>
                </div>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={asset.currentAmount}
                  onChange={(e) =>
                    updateAsset(
                      asset.id,
                      "currentAmount",
                      Math.max(0, Number(e.target.value) || 0),
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-border-warm bg-surface px-3 py-2 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[11px] text-ink-muted">目标占比（%）</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={asset.targetWeightPercent}
                  onChange={(e) =>
                    updateAsset(
                      asset.id,
                      "targetWeightPercent",
                      Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-border-warm bg-surface px-3 py-2 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                />
              </label>

              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => removeAsset(asset.id)}
                  disabled={input.assets.length <= 1}
                  aria-label={`删除 ${asset.name}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-warm bg-surface text-ink-muted transition-colors hover:border-terracotta/40 hover:text-terracotta disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={addAsset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-brand/50 bg-brand-soft/40 px-4 py-2 text-xs font-medium text-brand hover:bg-brand-soft"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>新增大类资产桶</span>
          </button>

          <p className="text-xs text-ink-muted tabular-nums">
            当前总持仓：
            <strong className="text-ink">
              {formatCNY(
                input.assets.reduce((sum, a) => sum + a.currentAmount, 0),
                true,
              )}
            </strong>
          </p>
        </div>
      </section>

      {/* Step 2: Rebalance Strategy Controls */}
      <section className="rounded-2xl border border-border-warm bg-surface p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">
          2. 选择再平衡模式与本次新增定投资金
        </h2>

        <div className="mt-4 grid gap-5 lg:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-ink-secondary">再平衡方式</p>
            <div className="mt-2 grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setMode("cashflowOnly")}
                className={cn(
                  "rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors",
                  mode === "cashflowOnly"
                    ? "border-brand bg-brand-soft/70 text-brand"
                    : "border-border-warm bg-canvas text-ink-secondary hover:text-ink",
                )}
              >
                <span className="font-semibold">
                  增量资金“只买不卖”（定投推荐）
                </span>
                <span className="mt-0.5 block text-[11px] opacity-80">
                  水桶注水法：把新钱全部买向低配资产，零卖出摩擦
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMode("standard")}
                className={cn(
                  "rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors",
                  mode === "standard"
                    ? "border-brand bg-brand-soft/70 text-brand"
                    : "border-border-warm bg-canvas text-ink-secondary hover:text-ink",
                )}
              >
                <span className="font-semibold">
                  标准买卖再平衡（一步精准校准）
                </span>
                <span className="mt-0.5 block text-[11px] opacity-80">
                  卖出超配、买入低配，立即恢复精确目标权重
                </span>
              </button>
            </div>
          </div>

          <div>
            <label className="block">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink-secondary">
                  本次新增待投入资金（元）
                </span>
                <span className="text-ink-muted tabular-nums">
                  {formatCNY(input.extraCashToInvest, true)}
                </span>
              </div>
              <input
                type="number"
                min={0}
                step={5000}
                value={input.extraCashToInvest}
                onChange={(e) =>
                  updateTopField(
                    "extraCashToInvest",
                    Math.max(0, Number(e.target.value) || 0),
                  )
                }
                className="mt-2 w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[0, 10_000, 30_000, 50_000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => updateTopField("extraCashToInvest", amt)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-[11px] font-medium tabular-nums transition-colors",
                    input.extraCashToInvest === amt
                      ? "border-brand bg-brand-soft text-brand"
                      : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
                  )}
                >
                  {amt === 0 ? "¥0" : `¥${amt / 10_000}万`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink-secondary">
                偏离度预警阈值
              </span>
              <span className="font-semibold text-brand tabular-nums">
                ±{input.driftThresholdPercent}%
              </span>
            </div>
            <p className="mt-1 text-[11px] text-ink-muted">
              当任一资产当前占比偏离目标达到该百分点时高亮提醒
            </p>
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {[3, 5, 8, 10].map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => updateTopField("driftThresholdPercent", th)}
                  className={cn(
                    "rounded-xl border py-2 text-xs font-medium tabular-nums transition-colors",
                    input.driftThresholdPercent === th
                      ? "border-brand bg-brand-soft text-brand"
                      : "border-border-warm bg-canvas text-ink-secondary hover:text-ink",
                  )}
                >
                  ±{th}%
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Step 3: Live Rebalance Results */}
      {!plan.ok ? (
        <div className="rounded-2xl border border-amber-warm/40 bg-amber-warm/8 p-6 text-sm text-ink">
          <div className="flex items-center gap-2 font-semibold text-amber-warm">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
            <span>暂无法生成调仓测算</span>
          </div>
          <p className="mt-2 text-ink-secondary">{plan.message}</p>
          {plan.errorType === "weight_sum" && totalTargetWeight > 0 ? (
            <button
              type="button"
              onClick={normalizeWeightsTo100}
              className="mt-4 rounded-xl bg-brand px-4 py-2 text-xs font-medium text-white hover:bg-brand-hover"
            >
              一键按当前比例归一化至 100%
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {/* KPI Summary Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border-warm bg-surface p-5 tabular-nums">
              <p className="text-xs text-ink-muted">投入后总资产</p>
              <p className="mt-1.5 text-2xl font-semibold text-ink">
                {formatCNY(plan.newTotalAmount, true)}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                原持仓 {formatCNY(plan.currentTotalAmount, true)} + 新增{" "}
                {formatCNY(plan.input.extraCashToInvest, true)}
              </p>
            </div>

            <div className="rounded-2xl border border-border-warm bg-surface p-5 tabular-nums">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>当前最大偏离度</span>
                <Scale className="h-4 w-4 text-amber-warm" aria-hidden="true" />
              </div>
              <p
                className={cn(
                  "mt-1.5 text-2xl font-semibold",
                  plan.triggeredCount > 0 ? "text-amber-warm" : "text-brand",
                )}
              >
                {plan.maxAbsDriftPercent.toFixed(1)}%
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                {plan.triggeredCount > 0
                  ? `${plan.triggeredCount} 项超过 ±${plan.input.driftThresholdPercent}% 预警线`
                  : `全部资产均在 ±${plan.input.driftThresholdPercent}% 健康区间内`}
              </p>
            </div>

            <div className="rounded-2xl border border-brand/30 bg-brand-soft/55 p-5 tabular-nums">
              <p className="text-xs font-medium text-brand">
                {mode === "cashflowOnly"
                  ? "本次增量注水总买入"
                  : "标准模式买/卖总额"}
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-ink">
                {mode === "cashflowOnly"
                  ? formatCNY(plan.totalBuyCashflow, true)
                  : formatCNY(plan.totalBuyStandard, true)}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                {mode === "cashflowOnly"
                  ? plan.input.extraCashToInvest > 0
                    ? "零卖出，全部投向低配缺口"
                    : "请输入新增定投资金以测算注水分配"
                  : `需买入 ${formatCNY(plan.totalBuyStandard, true)} · 需卖出 ${formatCNY(plan.totalSellStandard, true)}`}
              </p>
            </div>

            <div className="rounded-2xl border border-border-warm bg-surface p-5 tabular-nums">
              <p className="text-xs text-ink-muted">执行后最大偏离度</p>
              <p className="mt-1.5 text-2xl font-semibold text-brand">
                {mode === "cashflowOnly"
                  ? `${plan.postCashflowMaxAbsDriftPercent.toFixed(1)}%`
                  : "0.0%"}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                {mode === "cashflowOnly"
                  ? plan.postCashflowMaxAbsDriftPercent <
                    plan.maxAbsDriftPercent
                    ? `较操作前收敛 ${(plan.maxAbsDriftPercent - plan.postCashflowMaxAbsDriftPercent).toFixed(1)} 个百分点`
                    : "需新增资金或切换标准模式进一步收敛"
                  : "标准买卖模式可一步精确回正"}
              </p>
            </div>
          </div>

          {/* Action Table */}
          <section className="overflow-hidden rounded-2xl border border-border-warm bg-surface">
            <div className="border-b border-border-warm px-5 py-4 sm:px-6">
              <h2 className="text-base font-semibold text-ink">
                再平衡测算明细（
                {mode === "cashflowOnly"
                  ? "增量资金只买不卖"
                  : "标准买卖校准"}
                ）
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                严格遵循金额守恒；仅供自我纪律推演参考，执行前请结合实际交易费率与个人资金安排
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-border-warm bg-subtle/70 text-xs text-ink-muted">
                    <th className="px-5 py-3 font-semibold">资产桶</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      当前持仓
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      当前 / 目标占比
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      当前偏离
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      建议调整金额
                    </th>
                    <th className="px-5 py-3 text-right font-semibold">
                      操作后占比
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {plan.assets.map((item) => {
                    const actionAmount =
                      mode === "cashflowOnly"
                        ? item.cashflowBuyAmount
                        : item.standardDelta;
                    const afterWeight =
                      mode === "cashflowOnly"
                        ? item.postCashflowWeightPercent
                        : item.targetWeightPercent;

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-border-warm/60 last:border-b-0 hover:bg-canvas/50"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{
                                backgroundColor:
                                  ASSET_CATEGORY_META[item.category].color,
                              }}
                            />
                            <div>
                              <p className="font-medium text-ink">{item.name}</p>
                              <p className="text-[11px] text-ink-muted">
                                {ASSET_CATEGORY_META[item.category].shortLabel}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right text-ink-secondary">
                          {formatCNY(item.currentAmount)}
                        </td>
                        <td className="px-4 py-3.5 text-right text-ink-secondary">
                          <span className="font-medium text-ink">
                            {item.currentWeightPercent.toFixed(1)}%
                          </span>{" "}
                          / {item.targetWeightPercent.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                              item.needsRebalance
                                ? "bg-amber-warm/15 text-amber-warm"
                                : "bg-subtle text-ink-muted",
                            )}
                          >
                            {formatSignedPercentPoints(item.driftPercent, 1)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold">
                          {actionAmount > 0.005 ? (
                            <span className="text-brand">
                              买入 +{formatCNY(actionAmount)}
                            </span>
                          ) : actionAmount < -0.005 ? (
                            <span className="text-terracotta">
                              卖出 {formatCNY(actionAmount)}
                            </span>
                          ) : (
                            <span className="font-normal text-ink-muted">
                              保持不变
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right font-medium text-ink">
                          {afterWeight.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <RebalanceChart plan={plan} mode={mode} />

          <RebalanceShareCard plan={plan} mode={mode} />
        </>
      )}

      <DisclaimerBanner />
    </div>
  );
}
