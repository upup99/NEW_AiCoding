import { z } from "zod";

export const ASSET_CATEGORIES = [
  "a-share-broad",
  "a-share-dividend",
  "bond",
  "cash",
  "overseas",
  "gold",
  "other",
] as const;

export type AssetCategory = (typeof ASSET_CATEGORIES)[number];

export const ASSET_CATEGORY_META: Record<
  AssetCategory,
  { label: string; color: string; shortLabel: string }
> = {
  "a-share-broad": {
    label: "A股宽基（如沪深300/中证A500）",
    shortLabel: "A股宽基",
    color: "#2F6B55",
  },
  "a-share-dividend": {
    label: "A股红利低波 / 高股息",
    shortLabel: "A股红利",
    color: "#5B8C75",
  },
  bond: {
    label: "国内纯债 / 稳健债基",
    shortLabel: "国内债基",
    color: "#4A708B",
  },
  cash: {
    label: "现金 / 货币基金 / 短债",
    shortLabel: "现金短债",
    color: "#8E7C68",
  },
  overseas: {
    label: "海外宽基 / QDII",
    shortLabel: "海外宽基",
    color: "#C47B2B",
  },
  gold: {
    label: "黄金 / 商品对冲",
    shortLabel: "黄金商品",
    color: "#B84A39",
  },
  other: {
    label: "其他大类资产",
    shortLabel: "其他资产",
    color: "#7E8882",
  },
};

export const assetBucketSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, "资产名称不能为空").max(40),
  category: z.enum(ASSET_CATEGORIES),
  currentAmount: z.number().min(0, "持仓金额不能为负").max(1_000_000_000),
  targetWeightPercent: z
    .number()
    .min(0, "目标占比不能小于 0%")
    .max(100, "目标占比不能大于 100%"),
});

export const rebalanceInputSchema = z.object({
  assets: z
    .array(assetBucketSchema)
    .min(1, "至少需要保留 1 项资产")
    .max(15, "单次配置最多支持 15 项资产"),
  driftThresholdPercent: z
    .number()
    .min(0.5, "偏离阈值范围为 0.5%~30%")
    .max(30, "偏离阈值范围为 0.5%~30%"),
  extraCashToInvest: z
    .number()
    .min(0, "新增资金不能为负")
    .max(1_000_000_000),
});

export type AssetBucketInput = z.infer<typeof assetBucketSchema>;
export type RebalanceInput = z.infer<typeof rebalanceInputSchema>;

export interface RebalanceAssetResult {
  id: string;
  name: string;
  category: AssetCategory;
  currentAmount: number;
  targetWeightPercent: number;
  currentWeightPercent: number;
  driftPercent: number;
  needsRebalance: boolean;
  targetAmount: number;
  standardDelta: number;
  cashflowBuyAmount: number;
  postCashflowAmount: number;
  postCashflowWeightPercent: number;
  postCashflowDriftPercent: number;
}

export interface RebalancePlanSuccess {
  ok: true;
  input: RebalanceInput;
  totalTargetWeightPercent: number;
  currentTotalAmount: number;
  newTotalAmount: number;
  maxAbsDriftPercent: number;
  postCashflowMaxAbsDriftPercent: number;
  triggeredCount: number;
  totalBuyStandard: number;
  totalSellStandard: number;
  totalBuyCashflow: number;
  assets: RebalanceAssetResult[];
}

export interface RebalancePlanError {
  ok: false;
  errorType: "schema" | "weight_sum";
  message: string;
  totalTargetWeightPercent?: number;
}

export type RebalancePlanResult = RebalancePlanSuccess | RebalancePlanError;

function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

/**
 * 将金额数组舍入到分（0.01），并把极微小舍入尾差补齐到绝对值最大项以保证严格守恒
 */
function reconcileCents(values: number[], expectedSum: number): number[] {
  const rounded = values.map(round2);
  const actualSum = round2(rounded.reduce((acc, v) => acc + v, 0));
  const diff = round2(expectedSum - actualSum);
  if (Math.abs(diff) < 0.005 || rounded.length === 0) return rounded;

  let targetIdx = 0;
  let maxMag = -1;
  for (let i = 0; i < rounded.length; i++) {
    const mag = Math.abs(rounded[i] ?? 0);
    if (mag > maxMag) {
      maxMag = mag;
      targetIdx = i;
    }
  }
  rounded[targetIdx] = round2((rounded[targetIdx] ?? 0) + diff);
  return rounded;
}

/**
 * 计算大类资产 / A股组合再平衡方案（支持标准买卖与增量资金“只买不卖”水桶注水法）
 */
export function calculateRebalance(
  rawInput: RebalanceInput,
): RebalancePlanResult {
  const parsed = rebalanceInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      errorType: "schema",
      message: firstIssue?.message ?? "输入参数不合法",
    };
  }

  const input = parsed.data;
  const totalTargetWeightPercent = round2(
    input.assets.reduce((sum, item) => sum + item.targetWeightPercent, 0),
  );

  if (Math.abs(totalTargetWeightPercent - 100) > 0.01) {
    const diff = round2(100 - totalTargetWeightPercent);
    return {
      ok: false,
      errorType: "weight_sum",
      totalTargetWeightPercent,
      message:
        diff > 0
          ? `当前目标占比总和为 ${totalTargetWeightPercent.toFixed(1)}%，还差 ${diff.toFixed(1)}% 达到 100%`
          : `当前目标占比总和为 ${totalTargetWeightPercent.toFixed(1)}%，超出了 ${Math.abs(diff).toFixed(1)}%`,
    };
  }

  const currentTotalAmount = round2(
    input.assets.reduce((sum, item) => sum + item.currentAmount, 0),
  );
  const extraCash = round2(input.extraCashToInvest);
  const newTotalAmount = round2(currentTotalAmount + extraCash);

  const rawTargets = input.assets.map(
    (item) => (newTotalAmount * item.targetWeightPercent) / 100,
  );
  const reconciledTargets = reconcileCents(rawTargets, newTotalAmount);

  const rawStandardDeltas = input.assets.map(
    (item, idx) => (reconciledTargets[idx] ?? 0) - item.currentAmount,
  );
  const standardDeltas = reconcileCents(rawStandardDeltas, extraCash);

  // 模式 2：水桶注水算法（只买不卖，仅分配 extraCash 给相对目标有缺口的资产）
  let rawCashflowBuys: number[];
  if (extraCash <= 0) {
    rawCashflowBuys = input.assets.map(() => 0);
  } else {
    const shortfalls = input.assets.map((item, idx) =>
      Math.max(0, (reconciledTargets[idx] ?? 0) - item.currentAmount),
    );
    const totalShortfall = shortfalls.reduce((sum, s) => sum + s, 0);

    if (totalShortfall > 0) {
      rawCashflowBuys = shortfalls.map((s) => (extraCash * s) / totalShortfall);
    } else {
      rawCashflowBuys = input.assets.map(
        (item) => (extraCash * item.targetWeightPercent) / 100,
      );
    }
  }
  const cashflowBuys =
    extraCash > 0 ? reconcileCents(rawCashflowBuys, extraCash) : rawCashflowBuys;

  const assets: RebalanceAssetResult[] = input.assets.map((item, idx) => {
    const currentWeightPercent =
      currentTotalAmount > 0
        ? round2((item.currentAmount / currentTotalAmount) * 100)
        : 0;
    const driftPercent = round2(currentWeightPercent - item.targetWeightPercent);
    const needsRebalance =
      currentTotalAmount > 0 &&
      Math.abs(driftPercent) >= input.driftThresholdPercent;

    const targetAmount = reconciledTargets[idx] ?? 0;
    const standardDelta = standardDeltas[idx] ?? 0;
    const cashflowBuyAmount = Math.max(0, cashflowBuys[idx] ?? 0);
    const postCashflowAmount = round2(item.currentAmount + cashflowBuyAmount);
    const postCashflowWeightPercent =
      newTotalAmount > 0
        ? round2((postCashflowAmount / newTotalAmount) * 100)
        : 0;
    const postCashflowDriftPercent = round2(
      postCashflowWeightPercent - item.targetWeightPercent,
    );

    return {
      id: item.id,
      name: item.name,
      category: item.category,
      currentAmount: round2(item.currentAmount),
      targetWeightPercent: round2(item.targetWeightPercent),
      currentWeightPercent,
      driftPercent,
      needsRebalance,
      targetAmount,
      standardDelta,
      cashflowBuyAmount,
      postCashflowAmount,
      postCashflowWeightPercent,
      postCashflowDriftPercent,
    };
  });

  const maxAbsDriftPercent = round2(
    assets.reduce((max, item) => Math.max(max, Math.abs(item.driftPercent)), 0),
  );
  const postCashflowMaxAbsDriftPercent = round2(
    assets.reduce(
      (max, item) => Math.max(max, Math.abs(item.postCashflowDriftPercent)),
      0,
    ),
  );
  const triggeredCount = assets.filter((item) => item.needsRebalance).length;

  const totalBuyStandard = round2(
    assets.reduce(
      (sum, item) => sum + (item.standardDelta > 0 ? item.standardDelta : 0),
      0,
    ),
  );
  const totalSellStandard = round2(
    assets.reduce(
      (sum, item) =>
        sum + (item.standardDelta < 0 ? Math.abs(item.standardDelta) : 0),
      0,
    ),
  );
  const totalBuyCashflow = round2(
    assets.reduce((sum, item) => sum + item.cashflowBuyAmount, 0),
  );

  return {
    ok: true,
    input,
    totalTargetWeightPercent,
    currentTotalAmount,
    newTotalAmount,
    maxAbsDriftPercent,
    postCashflowMaxAbsDriftPercent,
    triggeredCount,
    totalBuyStandard,
    totalSellStandard,
    totalBuyCashflow,
    assets,
  };
}
