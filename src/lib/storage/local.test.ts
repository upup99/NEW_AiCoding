import { describe, expect, it } from "vitest";
import { DEFAULT_FIRE_INPUT, fireInputSchema } from "@/lib/finance/fire";
import { rebalanceInputSchema } from "@/lib/finance/rebalance";
import { DEFAULT_REBALANCE_INPUT } from "@/lib/finance/rebalance-presets";
import { parseImportedJson } from "./local";

describe("Local JSON import/export Zod validation", () => {
  it("accepts valid FIRE config JSON", () => {
    const raw = JSON.stringify(DEFAULT_FIRE_INPUT);
    const res = parseImportedJson(raw, fireInputSchema);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.currentAge).toBe(DEFAULT_FIRE_INPUT.currentAge);
    }
  });

  it("accepts valid Rebalance config JSON", () => {
    const raw = JSON.stringify(DEFAULT_REBALANCE_INPUT);
    const res = parseImportedJson(raw, rebalanceInputSchema);
    expect(res.ok).toBe(true);
  });

  it("rejects malformed JSON cleanly", () => {
    const res = parseImportedJson("{bad-json", fireInputSchema);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toContain("JSON 文件格式无效");
    }
  });

  it("rejects schema-violating JSON with clear Chinese error message", () => {
    const bad = JSON.stringify({ ...DEFAULT_FIRE_INPUT, currentAge: 10 });
    const res = parseImportedJson(bad, fireInputSchema);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toContain("参数校验未通过");
    }
  });
});
