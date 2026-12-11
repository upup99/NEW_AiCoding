"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { FirePhase, FirePlanResult, FireYearPoint } from "@/lib/finance/fire";
import { formatCNY } from "@/lib/finance/format";
import { cn } from "@/lib/utils";

interface FireChartProps {
  plan: FirePlanResult;
}

const PHASE_LABELS: Record<FirePhase, string> = {
  accumulation: "积累期（持续储蓄）",
  gap: "退休衔接期（社保前）",
  pension: "养老金托底期",
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: FireYearPoint }>;
  mode: "real" | "nominal";
}

function FireChartTooltip({ active, payload, mode }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const shownBalance =
    mode === "real" ? point.endBalance : point.nominalEndBalance;

  return (
    <div className="rounded-xl border border-border-warm bg-surface/95 p-3.5 text-xs shadow-md backdrop-blur-xs tabular-nums">
      <div className="flex items-center justify-between gap-4 border-b border-border-warm/70 pb-1.5">
        <span className="font-semibold text-ink">{point.age} 岁</span>
        <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand">
          {PHASE_LABELS[point.phase]}
        </span>
      </div>
      <div className="mt-2 space-y-1 text-ink-secondary">
        <div className="flex justify-between gap-6">
          <span>{mode === "real" ? "期末资产（今日购买力）" : "期末名义资产"}</span>
          <span className="font-semibold text-ink">
            {formatCNY(shownBalance, true)}
          </span>
        </div>
        {point.contribution > 0 ? (
          <div className="flex justify-between gap-6">
            <span>当年新增储蓄</span>
            <span className="text-brand">+{formatCNY(point.contribution, true)}</span>
          </div>
        ) : null}
        {point.phase !== "accumulation" ? (
          <>
            <div className="flex justify-between gap-6">
              <span>资产净提取（今日购买力）</span>
              <span className="text-terracotta">
                -{formatCNY(point.netWithdrawal, true)}
              </span>
            </div>
            {point.pensionIncome > 0 ? (
              <div className="flex justify-between gap-6">
                <span>年养老金托底</span>
                <span className="text-brand">
                  +{formatCNY(point.pensionIncome, true)}
                </span>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}

export function FireChart({ plan }: FireChartProps) {
  const [mode, setMode] = useState<"real" | "nominal">("real");

  const dataKey = mode === "real" ? "endBalance" : "nominalEndBalance";

  return (
    <section className="rounded-2xl border border-border-warm bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink">
            全生命周期资产推演曲线
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {mode === "real"
              ? "已按费雪公式剔除通胀，所有数值均对应今天的真实购买力"
              : "含复利通胀的名义账面金额（长期数字会显得偏大，建议优先参考今日购买力）"}
          </p>
        </div>

        <div
          className="inline-flex self-start rounded-xl border border-border-warm bg-canvas p-1 text-xs"
          role="group"
          aria-label="曲线口径切换"
        >
          <button
            type="button"
            onClick={() => setMode("real")}
            className={cn(
              "rounded-lg px-3 py-1.5 font-medium transition-colors",
              mode === "real"
                ? "bg-brand text-white"
                : "text-ink-secondary hover:text-ink",
            )}
          >
            今日购买力
          </button>
          <button
            type="button"
            onClick={() => setMode("nominal")}
            className={cn(
              "rounded-lg px-3 py-1.5 font-medium transition-colors",
              mode === "nominal"
                ? "bg-brand text-white"
                : "text-ink-secondary hover:text-ink",
            )}
          >
            名义金额
          </button>
        </div>
      </div>

      <div className="mt-5 h-72 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart
            data={plan.timeline}
            margin={{ top: 18, right: 16, left: 4, bottom: 4 }}
          >
            <defs>
              <linearGradient id="fireBalanceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2F6B55" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#2F6B55" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#E6E0D4"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="age"
              tick={{ fill: "#7E8882", fontSize: 12 }}
              tickFormatter={(age: number) => `${age}岁`}
              axisLine={{ stroke: "#E6E0D4" }}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              tick={{ fill: "#7E8882", fontSize: 12 }}
              tickFormatter={(val: number) =>
                val >= 100_000_000
                  ? `${(val / 100_000_000).toFixed(1)}亿`
                  : `${Math.round(val / 10_000)}万`
              }
              axisLine={false}
              tickLine={false}
              width={56}
            />

            <Tooltip
              content={<FireChartTooltip mode={mode} />}
              cursor={{ stroke: "#2F6B55", strokeDasharray: "4 4" }}
            />

            {mode === "real" ? (
              <ReferenceLine
                y={plan.classicFireTarget}
                stroke="#8E7C68"
                strokeDasharray="4 4"
                label={{
                  value: `经典SWR目标 ${formatCNY(plan.classicFireTarget, true)}`,
                  position: "insideTopRight",
                  fill: "#7E8882",
                  fontSize: 11,
                }}
              />
            ) : null}

            {plan.sustainableFireAge !== null ? (
              <ReferenceLine
                x={plan.sustainableFireAge}
                stroke="#2F6B55"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                label={{
                  value: `FIRE ${plan.sustainableFireAge}岁`,
                  position: "top",
                  fill: "#2F6B55",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />
            ) : null}

            {plan.input.monthlyPensionToday > 0 &&
            plan.input.pensionStartAge > plan.input.currentAge &&
            plan.input.pensionStartAge < plan.input.lifeExpectancy ? (
              <ReferenceLine
                x={plan.input.pensionStartAge}
                stroke="#C47B2B"
                strokeWidth={1.5}
                strokeDasharray="3 3"
                label={{
                  value: `养老金 ${plan.input.pensionStartAge}岁`,
                  position: "insideTopLeft",
                  fill: "#C47B2B",
                  fontSize: 11,
                }}
              />
            ) : null}

            <Area
              type="monotone"
              dataKey={dataKey}
              stroke="#2F6B55"
              strokeWidth={2.25}
              fill="url(#fireBalanceFill)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
