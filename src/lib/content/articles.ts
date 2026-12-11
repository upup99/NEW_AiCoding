import fs from "fs";
import path from "path";
import matter from "gray-matter";
import {
  frontmatterSchema,
  slugifyHeading,
  type Article,
  type ArticleMeta,
  type TocItem,
} from "./schema";

export {
  ARTICLE_CATEGORIES,
  slugifyHeading,
  type Article,
  type ArticleCategory,
  type ArticleMeta,
  type TocItem,
} from "./schema";

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

export function estimateChineseReadingStats(content: string): {
  wordCount: number;
  readingMinutes: number;
} {
  const plainText = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*`_\-\[\]()]/g, " ")
    .trim();

  const cjkChars = (plainText.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latinWords = (
    plainText.replace(/[\u4e00-\u9fff]/g, " ").match(/[a-zA-Z0-9]+/g) ?? []
  ).length;

  const wordCount = cjkChars + latinWords;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 380));
  return { wordCount, readingMinutes };
}

export function extractToc(content: string): TocItem[] {
  const lines = content.split(/\r?\n/);
  const toc: TocItem[] = [];
  let inCodeBlock = false;
  const idCount = new Map<string, number>();

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;

    const hashes = match[1];
    const rawText = match[2];
    if (!hashes || !rawText) continue;

    const level = hashes.length as 2 | 3;
    const text = rawText.replace(/\*\*(.+?)\*\*/g, "$1").trim();
    const baseId = slugifyHeading(text) || `section-${toc.length + 1}`;
    const prevCount = idCount.get(baseId) ?? 0;
    idCount.set(baseId, prevCount + 1);
    const id = prevCount === 0 ? baseId : `${baseId}-${prevCount + 1}`;

    toc.push({ id, text, level });
  }

  return toc;
}

export function parseArticleSource(slug: string, rawSource: string): Article {
  const { data, content } = matter(rawSource);
  const parsed = frontmatterSchema.parse(data);
  const { wordCount, readingMinutes } = estimateChineseReadingStats(content);
  const toc = extractToc(content);

  return {
    slug,
    title: parsed.title,
    description: parsed.description,
    date: parsed.date,
    category: parsed.category,
    tags: parsed.tags,
    featured: parsed.featured,
    isDemo: parsed.isDemo,
    relatedTool: parsed.relatedTool,
    wordCount,
    readingMinutes,
    content,
    toc,
  };
}

export function getAllArticleSlugs(): string[] {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"))
    .map((file) => file.replace(/\.(mdx|md)$/, ""))
    .sort();
}

export function getArticleBySlug(slug: string): Article | null {
  const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!safeSlug || safeSlug !== slug) return null;

  const mdxPath = path.join(ARTICLES_DIR, `${safeSlug}.mdx`);
  const mdPath = path.join(ARTICLES_DIR, `${safeSlug}.md`);
  const targetPath = fs.existsSync(mdxPath)
    ? mdxPath
    : fs.existsSync(mdPath)
      ? mdPath
      : null;

  if (!targetPath) return null;
  const rawSource = fs.readFileSync(targetPath, "utf8");
  return parseArticleSource(safeSlug, rawSource);
}

export function getAllArticles(): ArticleMeta[] {
  const slugs = getAllArticleSlugs();
  const articles: ArticleMeta[] = [];

  for (const slug of slugs) {
    const article = getArticleBySlug(slug);
    if (!article) continue;
    const { content: _content, toc: _toc, ...meta } = article;
    void _content;
    void _toc;
    articles.push(meta);
  }

  return articles.sort((a, b) => b.date.localeCompare(a.date));
}
