import { describe, expect, it } from "vitest";
import {
  ARTICLE_CATEGORIES,
  estimateChineseReadingStats,
  extractToc,
  getAllArticles,
  getArticleBySlug,
  slugifyHeading,
} from "./articles";

describe("MDX content engine & starter articles validation", () => {
  it("loads all 3 starter articles with valid frontmatter and descending date order", () => {
    const articles = getAllArticles();
    expect(articles.length).toBeGreaterThanOrEqual(3);

    for (let i = 1; i < articles.length; i++) {
      const prev = articles[i - 1];
      const curr = articles[i];
      expect(prev && curr && prev.date >= curr.date).toBe(true);
    }

    const categories = new Set(articles.map((a) => a.category));
    for (const cat of ARTICLE_CATEGORIES) {
      expect(categories.has(cat)).toBe(true);
    }
  });

  it("extracts non-empty TOC headings and reading stats for every starter article", () => {
    const articles = getAllArticles();
    for (const meta of articles) {
      const full = getArticleBySlug(meta.slug);
      expect(full).not.toBeNull();
      expect(full!.toc.length).toBeGreaterThanOrEqual(2);
      expect(full!.readingMinutes).toBeGreaterThanOrEqual(1);
      expect(full!.wordCount).toBeGreaterThan(200);
    }
  });

  it("ignores headings inside fenced code blocks when extracting TOC", () => {
    const sample = [
      "## 第一节 概览",
      "```md",
      "## 这不是目录标题",
      "```",
      "### 细节说明",
    ].join("\n");

    const toc = extractToc(sample);
    expect(toc).toHaveLength(2);
    expect(toc[0]).toEqual({
      id: slugifyHeading("第一节 概览"),
      text: "第一节 概览",
      level: 2,
    });
    expect(toc[1]?.level).toBe(3);
  });

  it("estimates reading stats stably for CJK and Latin text", () => {
    const stats = estimateChineseReadingStats("中国本土化 FIRE 路径规划测试文本。".repeat(30));
    expect(stats.wordCount).toBeGreaterThan(300);
    expect(stats.readingMinutes).toBeGreaterThanOrEqual(1);
  });
});
