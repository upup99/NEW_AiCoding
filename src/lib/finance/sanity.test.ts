import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";

describe("Harness sanity & compliance checks", () => {
  it("contains non-empty site disclaimer and privacy notice", () => {
    expect(siteConfig.disclaimer).toContain("不构成任何证券投资咨询");
    expect(siteConfig.privacyNote).toContain("本地存储");
  });
});
