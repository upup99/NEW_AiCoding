"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ASSET_CATEGORY_META,
  type RebalancePlanSuccess,
} from "@/lib/finance/rebalance";
import { formatSignedPercentPoints } from "@/lib/finance/format";

interface RebalanceChartProps {
  plan: RebalancePlanSuccess;
  mode: "cashflowOnly" | "standard";
}

interface ChartDatum {
  shortName: string;
  fullName: string;
  currentWeight: number;
  targetWeight: number;
  postCashflowWeight: number;
  drift: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
  showPostCashflow: boolean;
}

function RebalanceTooltip({
  active,
  payload,
  showPostCashflow,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl border border-border-warm bg-surface/95 p-3.5 text-xs shadow-md backdrop-blur-xs tabular-nums">
      <p className="border-b border-border-warm/70 pb-1.5 font-semibold text-ink">
        {item.fullName}
      </p>
      <div className="mt-2 space-y-1 text-ink-secondary">
        <div className="flex justify-between gap-6">
          <span>当前占比</span>
          <span className="font-medium text-ink">
            {item.currentWeight.toFixed(1)}%
          </span>
        </div>
        <div className="flex justify-between gap-6">
          <span>目标占比</span>
          <span className="font-semibold text-brand">
            {item.targetWeight.toFixed(1)}%
          </span>
        </div>
        {showPostCashflow ? (
          <div className="flex justify-between gap-6">
            <span>注水后占比</span>
            <span className="font-semibold text-amber-warm">
              {item.postCashflowWeight.toFixed(1)}%
            </span>
          </div>
        ) : null}
        <div className="flex justify-between gap-6">
          <span>当前偏离</span>
          <span
            className={
              Math.abs(item.drift) >= 5
                ? "font-semibold text-terracotta"
                : "text-ink-muted"
            }
          >
            {formatSignedPercentPoints(item.drift, 1)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function RebalanceChart({ plan, mode }: RebalanceChartProps) {
  const showPostCashflow =
    mode === "cashflowOnly" && plan.input.extraCashToInvest > 0;

  const data: ChartDatum[] = plan.assets.map((item) => ({
    shortName:
      item.name.length > 8 ? `${item.name.slice(0, 8)}…` : item.name,
    fullName: item.name,
    currentWeight: item.currentWeightPercent,
    targetWeight: item.targetWeightPercent,
    postCashflowWeight: item.postCashflowWeightPercent,
    drift: item.driftPercent,
  }));

  return (
    <section className="rounded-2xl border border-border-warm bg-surface p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-ink">
          资产配置结构与偏离度对比图
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          直观对比各类资产的当前持仓占比与目标占比
          {showPostCashflow ? "，以及增量资金注水后的新占比" : ""}
        </p>
      </div>

      {/* Horizontal Stacked Target Allocation Strip */}
      <div className="mt-4">
        <p className="mb-1.5 text-xs font-medium text-ink-secondary">
          目标组合结构条
        </p>
        <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-subtle">
          {plan.assets.map((item) => (
            <div
              key={item.id}
              style={{
                width: `${item.targetWeightPercent}%`,
                backgroundColor: ASSET_CATEGORY_META[item.category].color,
              }}
              title={`${item.name}: ${item.targetWeightPercent}%`}
            />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-muted tabular-nums">
          {plan.assets.map((item) => (
            <span key={item.id} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: ASSET_CATEGORY_META[item.category].color,
                }}
              />
              <span>
                {item.name} {item.targetWeightPercent.toFixed(0)}%
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Grouped Bar Chart */}
      <div className="mt-6 h-72 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={data}
            margin={{ top: 10, right: 12, left: 0, bottom: 8 }}
            barGap={4}
          >
            <CartesianGrid
              stroke="#E6E0D4"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="shortName"
              tick={{ fill: "#525C56", fontSize: 12 }}
              axisLine={{ stroke: "#E6E0D4" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#7E8882", fontSize: 12 }}
              tickFormatter={(v: number) => `${v}%`}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <Tooltip
              content={<RebalanceTooltip showPostCashflow={showPostCashflow} />}
              cursor={{ fill: "#F2EFE7", opacity: 0.6 }}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
            />
            <Bar
              dataKey="currentWeight"
              name="当前占比 (%)"
              fill="#8E7C68"
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            />
            <Bar
              dataKey="targetWeight"
              name="目标占比 (%)"
              fill="#2F6B55"
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            />
            {showPostCashflow ? (
              <Bar
                dataKey="postCashflowWeight"
                name="注水后占比 (%)"
                fill="#C47B2B"
                radius={[6, 6, 0, 0]}
                isAnimationActive={false}
              />
            ) : null}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
