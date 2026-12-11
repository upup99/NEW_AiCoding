import { z } from "zod";

export const fireInputSchema = z
  .object({
    currentAge: z.number().int().min(18, "当前年龄需在 18~80 岁之间").max(80),
    lifeExpectancy: z.number().int().min(40).max(110, "寿命假设不超过 110 岁"),
    currentAssets: z.number().min(0, "当前可投资资产不能为负").max(1_000_000_000),
    annualSavings: z.number().min(0, "年储蓄金额不能为负").max(100_000_000),
    expectedReturn: z
      .number()
      .min(-0.1, "名义年化收益率下限为 -10%")
      .max(0.25, "名义年化收益率上限为 25%"),
    inflationRate: z
      .number()
      .min(-0.02, "年通胀率下限为 -2%")
      .max(0.15, "年通胀率上限为 15%"),
    retirementAnnualExpense: z
      .number()
      .positive("退休年支出必须大于 0")
      .max(100_000_000),
    safeWithdrawalRate: z
      .number()
      .min(0.01, "安全提取率范围 1%~10%")
      .max(0.1, "安全提取率范围 1%~10%"),
    pensionStartAge: z.number().int().min(50).max(75),
    monthlyPensionToday: z.number().min(0).max(1_000_000),
  })
  .refine((data) => data.lifeExpectancy > data.currentAge, {
    message: "寿命假设必须大于当前年龄",
    path: ["lifeExpectancy"],
  });

export type FireInput = z.infer<typeof fireInputSchema>;

export const DEFAULT_FIRE_INPUT: FireInput = {
  currentAge: 30,
  lifeExpectancy: 90,
  currentAssets: 500_000,
  annualSavings: 120_000,
  expectedReturn: 0.06,
  inflationRate: 0.02,
  retirementAnnualExpense: 120_000,
  safeWithdrawalRate: 0.035,
  pensionStartAge: 63,
  monthlyPensionToday: 3_500,
};

export interface FirePreset {
  id: string;
  label: string;
  subtitle: string;
  input: FireInput;
}

export const FIRE_PRESETS: FirePreset[] = [
  {
    id: "steady-30",
    label: "30岁稳健基准",
    subtitle: "50万底仓 · 年存12万 · 退休年花12万",
    input: DEFAULT_FIRE_INPUT,
  },
  {
    id: "high-savings-35",
    label: "35岁高储蓄冲刺",
    subtitle: "120万底仓 · 年存24万 · 退休年花15万",
    input: {
      currentAge: 35,
      lifeExpectancy: 90,
      currentAssets: 1_200_000,
      annualSavings: 240_000,
      expectedReturn: 0.055,
      inflationRate: 0.02,
      retirementAnnualExpense: 150_000,
      safeWithdrawalRate: 0.035,
      pensionStartAge: 63,
      monthlyPensionToday: 4_500,
    },
  },
  {
    id: "lean-28",
    label: "28岁极简自由",
    subtitle: "25万底仓 · 年存9万 · 退休年花7.2万",
    input: {
      currentAge: 28,
      lifeExpectancy: 90,
      currentAssets: 250_000,
      annualSavings: 90_000,
      expectedReturn: 0.065,
      inflationRate: 0.02,
      retirementAnnualExpense: 72_000,
      safeWithdrawalRate: 0.035,
      pensionStartAge: 63,
      monthlyPensionToday: 2_800,
    },
  },
];

export type FirePhase = "accumulation" | "gap" | "pension";

export interface FireYearPoint {
  age: number;
  yearOffset: number;
  phase: FirePhase;
  startBalance: number;
  contribution: number;
  netWithdrawal: number;
  pensionIncome: number;
  investmentReturn: number;
  endBalance: number;
  nominalEndBalance: number;
}

export interface FireSimulationRun {
  retireAge: number;
  sustainable: boolean;
  depletedAge: number | null;
  assetsAtRetirement: number;
  endBalanceAtLifeExpectancy: number;
  timeline: FireYearPoint[];
}

export interface FireSensitivityScenario {
  id: string;
  label: string;
  assumptionChange: string;
  sustainableFireAge: number | null;
  deltaYears: number | null;
  assetsAtRetirement: number | null;
}

export interface FirePlanResult {
  input: FireInput;
  realReturnRate: number;
  classicFireTarget: number;
  classicFireAge: number | null;
  sustainableFireAge: number | null;
  yearsToSustainableFire: number | null;
  yearsToClassicFire: number | null;
  pensionSavedYears: number | null;
  annualPensionIncome: number;
  postPensionAnnualGap: number;
  assetsAtSustainableFire: number | null;
  endBalanceAtLifeExpectancy: number;
  timeline: FireYearPoint[];
  sensitivity: FireSensitivityScenario[];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

/**
 * 费雪公式计算剔除通胀后的实际收益率（今日购买力口径）
 */
export function calculateRealReturn(
  expectedReturn: number,
  inflationRate: number,
): number {
  return (1 + expectedReturn) / (1 + inflationRate) - 1;
}

/**
 * 给定候选退休年龄 R，进行逐年确定性推演（所有现金流与余额默认按今日购买力计）
 */
export function simulateForRetirementAge(
  input: FireInput,
  retireAge: number,
): FireSimulationRun {
  const realReturn = calculateRealReturn(
    input.expectedReturn,
    input.inflationRate,
  );
  const timeline: FireYearPoint[] = [];

  let balance = input.currentAssets;
  let sustainable = true;
  let depletedAge: number | null = null;
  let assetsAtRetirement = balance;

  for (let age = input.currentAge; age < input.lifeExpectancy; age++) {
    const yearOffset = age - input.currentAge + 1;
    const isRetired = age >= retireAge;

    if (age === retireAge) {
      assetsAtRetirement = balance;
    }

    const startBalance = balance;
    let contribution = 0;
    let pensionIncome = 0;
    let netWithdrawal = 0;
    let investmentReturn = 0;
    let endBalance = 0;
    let phase: FirePhase = "accumulation";

    if (!isRetired) {
      phase = "accumulation";
      contribution = input.annualSavings;
      investmentReturn = startBalance * realReturn;
      endBalance = startBalance + investmentReturn + contribution;
    } else {
      pensionIncome =
        age >= input.pensionStartAge ? 12 * input.monthlyPensionToday : 0;
      phase = age >= input.pensionStartAge ? "pension" : "gap";
      netWithdrawal = Math.max(0, input.retirementAnnualExpense - pensionIncome);

      const remainingAfterWithdrawal = startBalance - netWithdrawal;
      if (remainingAfterWithdrawal < -1e-6) {
        sustainable = false;
        if (depletedAge === null) {
          depletedAge = age;
        }
        investmentReturn = 0;
        endBalance = 0;
      } else {
        const safePrincipal = Math.max(0, remainingAfterWithdrawal);
        investmentReturn = safePrincipal * realReturn;
        endBalance = safePrincipal + investmentReturn;
        if (endBalance < -1e-6) {
          sustainable = false;
          if (depletedAge === null) {
            depletedAge = age;
          }
          endBalance = 0;
        }
      }
    }

    const inflationFactor = Math.pow(1 + input.inflationRate, yearOffset);
    const nominalEndBalance = endBalance * inflationFactor;

    timeline.push({
      age,
      yearOffset,
      phase,
      startBalance: roundMoney(startBalance),
      contribution: roundMoney(contribution),
      netWithdrawal: roundMoney(netWithdrawal),
      pensionIncome: roundMoney(pensionIncome),
      investmentReturn: roundMoney(investmentReturn),
      endBalance: roundMoney(Math.max(0, endBalance)),
      nominalEndBalance: roundMoney(Math.max(0, nominalEndBalance)),
    });

    balance = Math.max(0, endBalance);
  }

  if (retireAge >= input.lifeExpectancy) {
    assetsAtRetirement = balance;
  }

  return {
    retireAge,
    sustainable,
    depletedAge,
    assetsAtRetirement: roundMoney(assetsAtRetirement),
    endBalanceAtLifeExpectancy: roundMoney(balance),
    timeline,
  };
}

function findClassicFireAge(
  input: FireInput,
  classicFireTarget: number,
  realReturn: number,
): number | null {
  let balance = input.currentAssets;
  if (balance >= classicFireTarget) return input.currentAge;

  for (let age = input.currentAge; age < input.lifeExpectancy; age++) {
    balance = balance * (1 + realReturn) + input.annualSavings;
    if (balance >= classicFireTarget) {
      return age + 1;
    }
  }
  return null;
}

function findSustainableFireRun(input: FireInput): FireSimulationRun | null {
  for (
    let candidateAge = input.currentAge;
    candidateAge < input.lifeExpectancy;
    candidateAge++
  ) {
    const run = simulateForRetirementAge(input, candidateAge);
    if (run.sustainable) {
      return run;
    }
  }
  return null;
}

/**
 * 计算完整中国本土化 FIRE 规划结果（含 4 组敏感性对照情景）
 */
export function calculateFirePlan(rawInput: FireInput): FirePlanResult {
  const input = fireInputSchema.parse(rawInput);
  const realReturnRate = calculateRealReturn(
    input.expectedReturn,
    input.inflationRate,
  );
  const classicFireTarget = roundMoney(
    input.retirementAnnualExpense / input.safeWithdrawalRate,
  );
  const classicFireAge = findClassicFireAge(
    input,
    classicFireTarget,
    realReturnRate,
  );

  const sustainableRun = findSustainableFireRun(input);
  const sustainableFireAge = sustainableRun ? sustainableRun.retireAge : null;

  // 若在寿命内无法实现可持续 FIRE，展示持续积累至寿命终点的曲线便于用户观察缺口
  const primaryRun =
    sustainableRun ?? simulateForRetirementAge(input, input.lifeExpectancy);

  const annualPensionIncome = roundMoney(12 * input.monthlyPensionToday);
  const postPensionAnnualGap = roundMoney(
    Math.max(0, input.retirementAnnualExpense - annualPensionIncome),
  );

  const yearsToSustainableFire =
    sustainableFireAge !== null ? sustainableFireAge - input.currentAge : null;
  const yearsToClassicFire =
    classicFireAge !== null ? classicFireAge - input.currentAge : null;
  const pensionSavedYears =
    classicFireAge !== null && sustainableFireAge !== null
      ? classicFireAge - sustainableFireAge
      : null;

  const sensitivityConfigs: Array<{
    id: string;
    label: string;
    assumptionChange: string;
    modifiedInput: FireInput;
  }> = [
    {
      id: "return-down",
      label: "收益偏悲观",
      assumptionChange: "名义年化 -1.0%",
      modifiedInput: {
        ...input,
        expectedReturn: clamp(input.expectedReturn - 0.01, -0.1, 0.25),
      },
    },
    {
      id: "return-up",
      label: "收益偏乐观",
      assumptionChange: "名义年化 +1.0%",
      modifiedInput: {
        ...input,
        expectedReturn: clamp(input.expectedReturn + 0.01, -0.1, 0.25),
      },
    },
    {
      id: "savings-up",
      label: "储蓄提升 20%",
      assumptionChange: "年储蓄 × 1.2",
      modifiedInput: {
        ...input,
        annualSavings: Math.min(100_000_000, Math.round(input.annualSavings * 1.2)),
      },
    },
    {
      id: "inflation-up",
      label: "通胀抬升 1%",
      assumptionChange: "年通胀率 +1.0%",
      modifiedInput: {
        ...input,
        inflationRate: clamp(input.inflationRate + 0.01, -0.02, 0.15),
      },
    },
  ];

  const sensitivity: FireSensitivityScenario[] = sensitivityConfigs.map(
    (item) => {
      const run = findSustainableFireRun(item.modifiedInput);
      const age = run ? run.retireAge : null;
      const deltaYears =
        age !== null && sustainableFireAge !== null
          ? age - sustainableFireAge
          : null;

      return {
        id: item.id,
        label: item.label,
        assumptionChange: item.assumptionChange,
        sustainableFireAge: age,
        deltaYears,
        assetsAtRetirement: run ? run.assetsAtRetirement : null,
      };
    },
  );

  return {
    input,
    realReturnRate,
    classicFireTarget,
    classicFireAge,
    sustainableFireAge,
    yearsToSustainableFire,
    yearsToClassicFire,
    pensionSavedYears,
    annualPensionIncome,
    postPensionAnnualGap,
    assetsAtSustainableFire: sustainableRun
      ? sustainableRun.assetsAtRetirement
      : null,
    endBalanceAtLifeExpectancy: primaryRun.endBalanceAtLifeExpectancy,
    timeline: primaryRun.timeline,
    sensitivity,
  };
}
