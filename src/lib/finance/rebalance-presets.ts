import type { RebalanceInput } from "./rebalance";

export interface RebalancePreset {
  id: string;
  label: string;
  subtitle: string;
  disclaimerTag: string;
  input: RebalanceInput;
}

export const REBALANCE_PRESETS: RebalancePreset[] = [
  {
    id: "balanced-60-40",
    label: "稳健股债平衡（60/40 本土版）",
    subtitle: "适合 30~45 岁稳健积累期，股债互补控制回撤",
    disclaimerTag: "科普教学示例，非投资建议",
    input: {
      driftThresholdPercent: 5,
      extraCashToInvest: 30_000,
      assets: [
        {
          id: "a-broad",
          name: "A股核心宽基（如沪深300/中证A500）",
          category: "a-share-broad",
          currentAmount: 185_000,
          targetWeightPercent: 30,
        },
        {
          id: "a-dividend",
          name: "A股红利低波",
          category: "a-share-dividend",
          currentAmount: 95_000,
          targetWeightPercent: 20,
        },
        {
          id: "overseas",
          name: "海外宽基（QDII）",
          category: "overseas",
          currentAmount: 65_000,
          targetWeightPercent: 10,
        },
        {
          id: "bond",
          name: "国内纯债基金",
          category: "bond",
          currentAmount: 115_000,
          targetWeightPercent: 30,
        },
        {
          id: "cash",
          name: "现金 / 货币 / 短债",
          category: "cash",
          currentAmount: 40_000,
          targetWeightPercent: 10,
        },
      ],
    },
  },
  {
    id: "dividend-defense",
    label: "红利现金流防御型",
    subtitle: "适合临近 FIRE 或偏低波动需求，强调稳健现金流",
    disclaimerTag: "科普教学示例，非投资建议",
    input: {
      driftThresholdPercent: 5,
      extraCashToInvest: 20_000,
      assets: [
        {
          id: "a-dividend",
          name: "A股红利低波",
          category: "a-share-dividend",
          currentAmount: 290_000,
          targetWeightPercent: 35,
        },
        {
          id: "bond",
          name: "国内纯债基金",
          category: "bond",
          currentAmount: 250_000,
          targetWeightPercent: 35,
        },
        {
          id: "cash",
          name: "现金 / 短债安全垫",
          category: "cash",
          currentAmount: 135_000,
          targetWeightPercent: 15,
        },
        {
          id: "a-broad",
          name: "A股核心宽基",
          category: "a-share-broad",
          currentAmount: 90_000,
          targetWeightPercent: 10,
        },
        {
          id: "gold",
          name: "黄金 ETF",
          category: "gold",
          currentAmount: 35_000,
          targetWeightPercent: 5,
        },
      ],
    },
  },
  {
    id: "growth-barbell",
    label: "长期进取哑铃型",
    subtitle: "适合年轻高储蓄积累期，承受较高波动换取长期弹性",
    disclaimerTag: "科普教学示例，非投资建议",
    input: {
      driftThresholdPercent: 5,
      extraCashToInvest: 20_000,
      assets: [
        {
          id: "a-broad",
          name: "A股核心宽基",
          category: "a-share-broad",
          currentAmount: 120_000,
          targetWeightPercent: 35,
        },
        {
          id: "overseas",
          name: "海外宽基（QDII）",
          category: "overseas",
          currentAmount: 105_000,
          targetWeightPercent: 25,
        },
        {
          id: "a-dividend",
          name: "A股红利低波",
          category: "a-share-dividend",
          currentAmount: 50_000,
          targetWeightPercent: 20,
        },
        {
          id: "gold",
          name: "黄金对冲",
          category: "gold",
          currentAmount: 30_000,
          targetWeightPercent: 10,
        },
        {
          id: "cash",
          name: "现金 / 短债",
          category: "cash",
          currentAmount: 25_000,
          targetWeightPercent: 10,
        },
      ],
    },
  },
];

export const DEFAULT_REBALANCE_INPUT: RebalanceInput =
  REBALANCE_PRESETS[0]!.input;
