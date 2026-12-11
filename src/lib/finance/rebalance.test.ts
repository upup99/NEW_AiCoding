import { describe, expect, it } from "vitest";
import { calculateRebalance, type RebalanceInput } from "./rebalance";
import { REBALANCE_PRESETS } from "./rebalance-presets";

describe("A-Share & Multi-Asset Rebalancing Engine (docs/domain-math.md contract)", () => {
  it("validates all 3 built-in presets and enforces strict money conservation", () => {
    for (const preset of REBALANCE_PRESETS) {
      const result = calculateRebalance(preset.input);
      expect(result.ok).toBe(true);
      if (!result.ok) continue;

      expect(result.totalTargetWeightPercent).toBeCloseTo(100, 2);

      const sumStandard = result.assets.reduce(
        (acc, a) => acc + a.standardDelta,
        0,
      );
      expect(sumStandard).toBeCloseTo(preset.input.extraCashToInvest, 2);

      const sumCashflow = result.assets.reduce(
        (acc, a) => acc + a.cashflowBuyAmount,
        0,
      );
      expect(sumCashflow).toBeCloseTo(preset.input.extraCashToInvest, 2);
      expect(result.totalBuyCashflow).toBeCloseTo(
        preset.input.extraCashToInvest,
        2,
      );
    }
  });

  it("rejects target weight sums that do not equal 100% (95% and 105%)", () => {
    const base = REBALANCE_PRESETS[0]!.input;
    const under: RebalanceInput = {
      ...base,
      assets: base.assets.map((a, idx) =>
        idx === 0 ? { ...a, targetWeightPercent: a.targetWeightPercent - 5 } : a,
      ),
    };
    const over: RebalanceInput = {
      ...base,
      assets: base.assets.map((a, idx) =>
        idx === 0 ? { ...a, targetWeightPercent: a.targetWeightPercent + 5 } : a,
      ),
    };

    const resUnder = calculateRebalance(under);
    expect(resUnder.ok).toBe(false);
    if (!resUnder.ok) {
      expect(resUnder.errorType).toBe("weight_sum");
      expect(resUnder.totalTargetWeightPercent).toBe(95);
    }

    const resOver = calculateRebalance(over);
    expect(resOver.ok).toBe(false);
    if (!resOver.ok) {
      expect(resOver.errorType).toBe("weight_sum");
      expect(resOver.totalTargetWeightPercent).toBe(105);
    }
  });

  it("allocates 100,000 strictly by target weights on an all-zero initial portfolio", () => {
    const input: RebalanceInput = {
      driftThresholdPercent: 5,
      extraCashToInvest: 100_000,
      assets: [
        {
          id: "a",
          name: "A股宽基",
          category: "a-share-broad",
          currentAmount: 0,
          targetWeightPercent: 60,
        },
        {
          id: "b",
          name: "国内纯债",
          category: "bond",
          currentAmount: 0,
          targetWeightPercent: 40,
        },
      ],
    };

    const result = calculateRebalance(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.assets[0]?.standardDelta).toBe(60_000);
    expect(result.assets[1]?.standardDelta).toBe(40_000);
    expect(result.assets[0]?.cashflowBuyAmount).toBe(60_000);
    expect(result.assets[1]?.cashflowBuyAmount).toBe(40_000);
    expect(result.triggeredCount).toBe(0);
  });

  it("returns 0 cashflow buys when extraCashToInvest is 0 without division by zero", () => {
    const input: RebalanceInput = {
      ...REBALANCE_PRESETS[0]!.input,
      extraCashToInvest: 0,
    };

    const result = calculateRebalance(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    for (const item of result.assets) {
      expect(item.cashflowBuyAmount).toBe(0);
      expect(Number.isFinite(item.postCashflowWeightPercent)).toBe(true);
    }
    expect(result.totalBuyStandard).toBeCloseTo(result.totalSellStandard, 2);
  });

  it("allocates 0 to a heavily overweight asset (90% vs 50%) in cashflow-only mode", () => {
    const input: RebalanceInput = {
      driftThresholdPercent: 5,
      extraCashToInvest: 10_000,
      assets: [
        {
          id: "over",
          name: "超配权益",
          category: "a-share-broad",
          currentAmount: 90_000,
          targetWeightPercent: 50,
        },
        {
          id: "under1",
          name: "低配红利",
          category: "a-share-dividend",
          currentAmount: 5_000,
          targetWeightPercent: 25,
        },
        {
          id: "under2",
          name: "低配纯债",
          category: "bond",
          currentAmount: 5_000,
          targetWeightPercent: 25,
        },
      ],
    };

    const result = calculateRebalance(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.assets[0]?.cashflowBuyAmount).toBe(0);
    expect(result.assets[1]?.cashflowBuyAmount).toBe(5_000);
    expect(result.assets[2]?.cashflowBuyAmount).toBe(5_000);
    expect(result.postCashflowMaxAbsDriftPercent).toBeLessThan(
      result.maxAbsDriftPercent,
    );
  });

  it("triggers drift alerts strictly when |drift| >= driftThresholdPercent", () => {
    const input: RebalanceInput = {
      driftThresholdPercent: 5,
      extraCashToInvest: 0,
      assets: [
        {
          id: "a",
          name: "A股宽基",
          category: "a-share-broad",
          currentAmount: 55_000,
          targetWeightPercent: 50,
        },
        {
          id: "b",
          name: "国内纯债",
          category: "bond",
          currentAmount: 45_000,
          targetWeightPercent: 50,
        },
      ],
    };

    const result = calculateRebalance(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.triggeredCount).toBe(2);
    expect(result.assets[0]?.needsRebalance).toBe(true);
    expect(result.assets[1]?.needsRebalance).toBe(true);
  });

  it("rejects negative holdings or extra cash via zod schema", () => {
    const invalid: RebalanceInput = {
      driftThresholdPercent: 5,
      extraCashToInvest: -100,
      assets: [
        {
          id: "a",
          name: "A股宽基",
          category: "a-share-broad",
          currentAmount: 10_000,
          targetWeightPercent: 100,
        },
      ],
    };
    const result = calculateRebalance(invalid);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errorType).toBe("schema");
    }
  });
});
