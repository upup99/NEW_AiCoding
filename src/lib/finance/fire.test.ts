import { describe, expect, it } from "vitest";
import {
  calculateFirePlan,
  calculateRealReturn,
  DEFAULT_FIRE_INPUT,
  fireInputSchema,
  type FireInput,
} from "./fire";

describe("China Localized FIRE Engine (docs/domain-math.md contract)", () => {
  it("computes Fisher real return accurately", () => {
    const r = calculateRealReturn(0.06, 0.02);
    expect(r).toBeCloseTo(1.06 / 1.02 - 1, 10);
  });

  it("produces realistic baseline results and pension reduces FIRE pressure", () => {
    const result = calculateFirePlan(DEFAULT_FIRE_INPUT);

    expect(result.classicFireTarget).toBeCloseTo(120_000 / 0.035, 1);
    expect(result.sustainableFireAge).not.toBeNull();
    expect(result.classicFireAge).not.toBeNull();
    expect(result.sustainableFireAge!).toBeLessThanOrEqual(
      result.classicFireAge!,
    );
    expect(result.annualPensionIncome).toBe(42_000);
    expect(result.postPensionAnnualGap).toBe(78_000);
    expect(result.timeline.length).toBe(
      DEFAULT_FIRE_INPUT.lifeExpectancy - DEFAULT_FIRE_INPUT.currentAge,
    );
    expect(result.endBalanceAtLifeExpectancy).toBeGreaterThanOrEqual(0);
  });

  it("handles zero real return (expectedReturn === inflationRate) linearly without NaN", () => {
    const input: FireInput = {
      ...DEFAULT_FIRE_INPUT,
      expectedReturn: 0.03,
      inflationRate: 0.03,
    };
    const result = calculateFirePlan(input);

    expect(result.realReturnRate).toBe(0);
    expect(result.sustainableFireAge).not.toBeNull();
    for (const point of result.timeline) {
      expect(Number.isFinite(point.endBalance)).toBe(true);
      expect(Number.isFinite(point.investmentReturn)).toBe(true);
    }
  });

  it("handles negative real return (expectedReturn < inflationRate) safely", () => {
    const input: FireInput = {
      ...DEFAULT_FIRE_INPUT,
      expectedReturn: 0.01,
      inflationRate: 0.04,
    };
    const result = calculateFirePlan(input);

    expect(result.realReturnRate).toBeLessThan(0);
    for (const point of result.timeline) {
      expect(Number.isFinite(point.endBalance)).toBe(true);
      expect(point.endBalance).toBeGreaterThanOrEqual(0);
    }
  });

  it("recognizes already-FIRE users immediately at currentAge", () => {
    const input: FireInput = {
      ...DEFAULT_FIRE_INPUT,
      currentAssets: 5_000_000,
      retirementAnnualExpense: 100_000,
      safeWithdrawalRate: 0.04,
    };
    const result = calculateFirePlan(input);

    expect(result.classicFireAge).toBe(input.currentAge);
    expect(result.sustainableFireAge).toBe(input.currentAge);
    expect(result.yearsToSustainableFire).toBe(0);
  });

  it("returns null FIRE ages cleanly for unreachable scenarios without infinite loops", () => {
    const input: FireInput = {
      ...DEFAULT_FIRE_INPUT,
      currentAssets: 0,
      annualSavings: 0,
      monthlyPensionToday: 0,
      retirementAnnualExpense: 100_000,
    };
    const result = calculateFirePlan(input);

    expect(result.classicFireAge).toBeNull();
    expect(result.sustainableFireAge).toBeNull();
    expect(result.yearsToSustainableFire).toBeNull();
    expect(result.timeline.length).toBe(
      input.lifeExpectancy - input.currentAge,
    );
  });

  it("clamps net withdrawal to 0 when pension fully covers retirement expense", () => {
    const input: FireInput = {
      ...DEFAULT_FIRE_INPUT,
      pensionStartAge: 60,
      monthlyPensionToday: 12_000, // 144,000/yr > 120,000/yr expense
      retirementAnnualExpense: 120_000,
    };
    const result = calculateFirePlan(input);

    expect(result.postPensionAnnualGap).toBe(0);
    const pensionYears = result.timeline.filter(
      (p) => p.age >= 60 && p.phase === "pension",
    );
    expect(pensionYears.length).toBeGreaterThan(0);
    for (const point of pensionYears) {
      expect(point.netWithdrawal).toBe(0);
    }
  });

  it("maintains sensitivity monotonicity across all 4 stress scenarios", () => {
    const result = calculateFirePlan(DEFAULT_FIRE_INPUT);
    const baseAge = result.sustainableFireAge!;

    const byId = new Map(result.sensitivity.map((s) => [s.id, s]));
    const returnDown = byId.get("return-down")!;
    const returnUp = byId.get("return-up")!;
    const savingsUp = byId.get("savings-up")!;
    const inflationUp = byId.get("inflation-up")!;

    expect(returnDown.sustainableFireAge!).toBeGreaterThanOrEqual(baseAge);
    expect(returnUp.sustainableFireAge!).toBeLessThanOrEqual(baseAge);
    expect(savingsUp.sustainableFireAge!).toBeLessThanOrEqual(baseAge);
    expect(inflationUp.sustainableFireAge!).toBeGreaterThanOrEqual(baseAge);
  });

  it("rejects invalid inputs via zod schema", () => {
    expect(
      fireInputSchema.safeParse({
        ...DEFAULT_FIRE_INPUT,
        currentAge: 65,
        lifeExpectancy: 60,
      }).success,
    ).toBe(false);

    expect(
      fireInputSchema.safeParse({
        ...DEFAULT_FIRE_INPUT,
        retirementAnnualExpense: 0,
      }).success,
    ).toBe(false);
  });
});
