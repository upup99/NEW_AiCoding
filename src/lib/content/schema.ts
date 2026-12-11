import { z } from "zod";

export const ARTICLE_CATEGORIES = [
  "FIRE 路径",
  "财富管理",
  "A股配置",
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export const frontmatterSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  category: z.enum(ARTICLE_CATEGORIES),
  tags: z.array(z.string().min(1)).min(1),
  featured: z.boolean().optional().default(false),
  isDemo: z.boolean().optional().default(false),
  relatedTool: z.enum(["fire", "rebalance"]).optional(),
});

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface ArticleMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: ArticleCategory;
  tags: string[];
  featured: boolean;
  isDemo: boolean;
  relatedTool?: "fire" | "rebalance";
  readingMinutes: number;
  wordCount: number;
}

export interface Article extends ArticleMeta {
  content: string;
  toc: TocItem[];
}

export function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~()[\]{}?!.,:;'"/\\+=<>@#%^&|]/g, "")
    .replace(/\s+/g, "-");
}
