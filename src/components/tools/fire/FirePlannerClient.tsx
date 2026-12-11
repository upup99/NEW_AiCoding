"use client";

import {
  AlertCircle,
  Compass,
  Download,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Upload,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import {
  calculateFirePlan,
  DEFAULT_FIRE_INPUT,
  FIRE_PRESETS,
  fireInputSchema,
  type FireInput,
} from "@/lib/finance/fire";
import { formatCNY, formatPercent } from "@/lib/finance/format";
import { downloadJsonFile, parseImportedJson } from "@/lib/storage/local";
import { usePersistedState } from "@/lib/storage/usePersistedState";
import { cn } from "@/lib/utils";
import { FireChart } from "./FireChart";
import { FireShareCard } from "./FireShareCard";

const STORAGE_KEY = "fire-garden:fire-input:v1";

function toWan(yuan: number): number {
  return Math.round((yuan / 10_000) * 100) / 100;
}

function fromWan(wan: number): number {
  if (!Number.isFinite(wan)) return 0;
  return Math.max(0, Math.round(wan * 10_000));
}

export function FirePlannerClient() {
  const [input, setInput, resetInput] = usePersistedState(
    STORAGE_KEY,
    fireInputSchema,
    DEFAULT_FIRE_INPUT,
  );
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validation = useMemo(() => fireInputSchema.safeParse(input), [input]);

  const plan = useMemo(() => {
    if (!validation.success) return null;
    return calculateFirePlan(validation.data);
  }, [validation]);

  const updateField = <K extends keyof FireInput>(
    key: K,
    value: FireInput[K],
  ) => {
    setNotice(null);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    resetInput();
    setNotice({ type: "success", text: "已恢复 30 岁稳健基准参数并清理本地缓存" });
  };

  const handleExport = () => {
    downloadJsonFile("fire-planner-config.json", input);
    setNotice({ type: "success", text: "已导出当前配置为 JSON 文件" });
  };

  const handleImportFile = async (file: File) => {
    const text = await file.text();
    const res = parseImportedJson(text, fireInputSchema);
    if (!res.ok) {
      setNotice({ type: "error", text: res.error });
      return;
    }
    setInput(res.data);
    setNotice({ type: "success", text: "已成功导入本地 FIRE 配置" });
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Privacy + Presets + JSON Backup */}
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

        {/* Presets Row */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-warm/70 pt-4">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            快速套用示范场景：
          </span>
          {FIRE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setInput(preset.input);
                setNotice({ type: "success", text: `已载入「${preset.label}」` });
              }}
              className="rounded-xl border border-border-warm bg-canvas/80 px-3 py-1.5 text-left text-xs transition-colors hover:border-brand/40 hover:bg-brand-soft/60"
            >
              <span className="font-medium text-ink">{preset.label}</span>
              <span className="ml-1.5 hidden text-ink-muted sm:inline">
                ({preset.subtitle})
              </span>
            </button>
          ))}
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

      {/* Main 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
        {/* Left Controls */}
        <aside className="space-y-5 rounded-2xl border border-border-warm bg-surface p-5 sm:p-6">
          {/* Group 1: Basic & Savings */}
          <div>
            <h2 className="text-sm font-semibold text-ink">
              1. 现状与储蓄节奏
            </h2>
            <div className="mt-3.5 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-ink-secondary">当前年龄（岁）</span>
                <input
                  type="number"
                  min={18}
                  max={80}
                  value={input.currentAge}
                  onChange={(e) =>
                    updateField("currentAge", Number(e.target.value) || 18)
                  }
                  className="mt-1 w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs text-ink-secondary">规划寿命（岁）</span>
                <input
                  type="number"
                  min={40}
                  max={110}
                  value={input.lifeExpectancy}
                  onChange={(e) =>
                    updateField("lifeExpectancy", Number(e.target.value) || 90)
                  }
                  className="mt-1 w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-3.5 space-y-3">
              <label className="block">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">
                    当前可投资资产（万元）
                  </span>
                  <span className="text-ink-muted tabular-nums">
                    {formatCNY(input.currentAssets)}
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  step={5}
                  value={toWan(input.currentAssets)}
                  onChange={(e) =>
                    updateField(
                      "currentAssets",
                      fromWan(Number(e.target.value)),
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                />
              </label>

              <label className="block">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">
                    每年新增储蓄（万元/年）
                  </span>
                  <span className="text-ink-muted tabular-nums">
                    约 {formatCNY(input.annualSavings / 12)}/月
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={toWan(input.annualSavings)}
                  onChange={(e) =>
                    updateField(
                      "annualSavings",
                      fromWan(Number(e.target.value)),
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Group 2: Return & Inflation */}
          <div className="border-t border-border-warm/80 pt-5">
            <h2 className="text-sm font-semibold text-ink">
              2. 收益率与通胀假设
            </h2>

            <div className="mt-3.5 space-y-4">
              <label className="block">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">预期名义年化收益</span>
                  <span className="font-semibold text-brand tabular-nums">
                    {formatPercent(input.expectedReturn, 1)}
                  </span>
                </div>
                <input
                  type="range"
                  min={-2}
                  max={15}
                  step={0.5}
                  value={Number((input.expectedReturn * 100).toFixed(1))}
                  onChange={(e) =>
                    updateField(
                      "expectedReturn",
                      Number(e.target.value) / 100,
                    )
                  }
                  className="mt-2 w-full accent-brand"
                />
                <div className="mt-1 flex justify-between text-[11px] text-ink-muted tabular-nums">
                  <span>-2%</span>
                  <span>保守 4%</span>
                  <span>稳健 6%</span>
                  <span>进取 9%</span>
                  <span>15%</span>
                </div>
              </label>

              <label className="block">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">长期年均通胀率</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatPercent(input.inflationRate, 1)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={8}
                  step={0.5}
                  value={Number((input.inflationRate * 100).toFixed(1))}
                  onChange={(e) =>
                    updateField(
                      "inflationRate",
                      Number(e.target.value) / 100,
                    )
                  }
                  className="mt-2 w-full accent-brand"
                />
              </label>
            </div>
          </div>

          {/* Group 3: Retirement Expense & Pension */}
          <div className="border-t border-border-warm/80 pt-5">
            <h2 className="text-sm font-semibold text-ink">
              3. 退休开销与社保养老金衔接
            </h2>

            <div className="mt-3.5 space-y-3.5">
              <label className="block">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">
                    退休年支出（万元/年，今日购买力）
                  </span>
                  <span className="text-ink-muted tabular-nums">
                    约 {formatCNY(input.retirementAnnualExpense / 12)}/月
                  </span>
                </div>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={toWan(input.retirementAnnualExpense)}
                  onChange={(e) =>
                    updateField(
                      "retirementAnnualExpense",
                      Math.max(10_000, fromWan(Number(e.target.value))),
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                />
              </label>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">
                    经典参考安全提取率（SWR）
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatPercent(input.safeWithdrawalRate, 1)}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[0.03, 0.035, 0.04].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => updateField("safeWithdrawalRate", rate)}
                      className={cn(
                        "rounded-xl border px-2 py-1.5 text-xs font-medium tabular-nums transition-colors",
                        Math.abs(input.safeWithdrawalRate - rate) < 0.0005
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-border-warm bg-canvas text-ink-secondary hover:text-ink",
                      )}
                    >
                      {formatPercent(rate, 1)}
                      {rate === 0.035 ? " 推荐" : ""}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="block">
                  <span className="text-xs text-ink-secondary">
                    养老金起领年龄
                  </span>
                  <input
                    type="number"
                    min={50}
                    max={75}
                    value={input.pensionStartAge}
                    onChange={(e) =>
                      updateField(
                        "pensionStartAge",
                        Number(e.target.value) || 63,
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs text-ink-secondary">
                    预估月养老金（元）
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={input.monthlyPensionToday}
                    onChange={(e) =>
                      updateField(
                        "monthlyPensionToday",
                        Math.max(0, Number(e.target.value) || 0),
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink tabular-nums focus:border-brand focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Live Output Area */}
        <div className="min-w-0 space-y-6">
          {!validation.success || !plan ? (
            <div className="rounded-2xl border border-terracotta/30 bg-terracotta/5 p-6 text-sm text-terracotta">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <span>请检查左侧输入参数</span>
              </div>
              <ul className="mt-2 list-disc pl-5 text-xs">
                {!validation.success
                  ? validation.error.issues.map((issue) => (
                      <li key={issue.path.join(".")}>{issue.message}</li>
                    ))
                  : null}
              </ul>
            </div>
          ) : (
            <>
              {/* KPI Summary Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-brand/30 bg-gradient-to-br from-brand-soft/80 to-surface p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-brand">
                    <span>本土化可持续 FIRE 年龄</span>
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-ink tabular-nums">
                    {plan.sustainableFireAge !== null
                      ? `${plan.sustainableFireAge} 岁`
                      : "暂未达标"}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary tabular-nums">
                    {plan.yearsToSustainableFire !== null
                      ? plan.yearsToSustainableFire === 0
                        ? "当前资产规模即可支撑至寿命终点（按今日购买力）"
                        : `距今约 ${plan.yearsToSustainableFire} 年 · 退休时需积累约 ${formatCNY(plan.assetsAtSustainableFire ?? 0, true)}`
                      : `当前参数在 ${plan.input.lifeExpectancy} 岁前尚无法覆盖全部支出，可尝试提高储蓄或下调退休支出`}
                  </p>
                </div>

                <div className="rounded-2xl border border-border-warm bg-surface p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                    <span>
                      经典 SWR 门槛（{formatPercent(plan.input.safeWithdrawalRate, 1)}）
                    </span>
                    <TrendingUp className="h-4 w-4 text-amber-warm" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-ink tabular-nums">
                    {formatCNY(plan.classicFireTarget, true)}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary tabular-nums">
                    {plan.classicFireAge !== null
                      ? `不计社保约 ${plan.classicFireAge} 岁达标`
                      : `寿命内未达到传统无社保门槛`}
                    {plan.pensionSavedYears !== null && plan.pensionSavedYears > 0
                      ? ` · 社保与有限寿命模型助你提前 ${plan.pensionSavedYears} 年`
                      : ""}
                  </p>
                </div>

                <div className="rounded-2xl border border-border-warm bg-surface p-5">
                  <p className="text-xs font-medium text-ink-muted">
                    费雪实际收益率（剔除通胀）
                  </p>
                  <p
                    className={cn(
                      "mt-2 text-2xl font-semibold tabular-nums",
                      plan.realReturnRate >= 0 ? "text-brand" : "text-terracotta",
                    )}
                  >
                    {formatPercent(plan.realReturnRate, 2)}
                  </p>
                  <p className="mt-1.5 text-xs text-ink-secondary tabular-nums">
                    名义 {formatPercent(plan.input.expectedReturn, 1)} 扣除通胀{" "}
                    {formatPercent(plan.input.inflationRate, 1)} 后的真实复利增速
                  </p>
                </div>

                <div className="rounded-2xl border border-border-warm bg-surface p-5">
                  <p className="text-xs font-medium text-ink-muted">
                    退休后两阶段年度现金流
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-ink tabular-nums">
                    {formatCNY(plan.postPensionAnnualGap, true)}
                    <span className="ml-1 text-xs font-normal text-ink-muted">
                      / 年（领养老金后净提取）
                    </span>
                  </p>
                  <p className="mt-1.5 text-xs text-ink-secondary tabular-nums">
                    {plan.input.pensionStartAge} 岁前需年提取{" "}
                    {formatCNY(plan.input.retirementAnnualExpense, true)} ·{" "}
                    养老金年托底 {formatCNY(plan.annualPensionIncome, true)}
                  </p>
                </div>
              </div>

              {/* Trajectory Chart */}
              <FireChart plan={plan} />

              {/* Sensitivity Stress Matrix */}
              <section className="rounded-2xl border border-border-warm bg-surface p-5 sm:p-6">
                <h2 className="text-base font-semibold text-ink">
                  敏感性压力测试（4 组对照情景）
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  对比单一变量波动时，可持续 FIRE 年龄相对当前基准的变化幅度
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {plan.sensitivity.map((item) => {
                    const isBetter =
                      item.deltaYears !== null && item.deltaYears < 0;
                    const isWorse =
                      item.deltaYears !== null && item.deltaYears > 0;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-border-warm bg-canvas/70 px-4 py-3.5 tabular-nums"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {item.assumptionChange}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-base font-semibold text-ink">
                            {item.sustainableFireAge !== null
                              ? `${item.sustainableFireAge} 岁`
                              : "未达标"}
                          </p>
                          <p
                            className={cn(
                              "mt-0.5 text-xs font-medium",
                              isBetter
                                ? "text-brand"
                                : isWorse
                                  ? "text-terracotta"
                                  : "text-ink-muted",
                            )}
                          >
                            {item.deltaYears === null
                              ? "—"
                              : item.deltaYears === 0
                                ? "与基准一致"
                                : item.deltaYears < 0
                                  ? `提前 ${Math.abs(item.deltaYears)} 年`
                                  : `延后 ${item.deltaYears} 年`}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Share Card */}
              <FireShareCard plan={plan} />

              <DisclaimerBanner />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
