import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import {
  ArrowRight,
  Compass,
  Info,
  Lightbulb,
  Scale,
  AlertTriangle,
} from "lucide-react";
import { slugifyHeading } from "@/lib/content/schema";
import { cn } from "@/lib/utils";

interface CalloutProps {
  type?: "info" | "tip" | "warning";
  title?: string;
  children: ReactNode;
}

const CALLOUT_STYLES = {
  info: {
    container: "border-brand/25 bg-brand-soft/60",
    icon: Info,
    iconColor: "text-brand",
    defaultTitle: "延伸说明",
  },
  tip: {
    container: "border-brand/30 bg-surface",
    icon: Lightbulb,
    iconColor: "text-brand",
    defaultTitle: "实践建议",
  },
  warning: {
    container: "border-amber-warm/35 bg-amber-warm/8",
    icon: AlertTriangle,
    iconColor: "text-amber-warm",
    defaultTitle: "风险与边界提示",
  },
} as const;

export function Callout({ type = "info", title, children }: CalloutProps) {
  const style = CALLOUT_STYLES[type];
  const Icon = style.icon;

  return (
    <div
      className={cn(
        "my-6 rounded-2xl border px-5 py-4 text-sm leading-relaxed text-ink-secondary",
        style.container,
      )}
    >
      <div className="mb-1.5 flex items-center gap-2 font-semibold text-ink">
        <Icon className={cn("h-4 w-4 shrink-0", style.iconColor)} />
        <span>{title ?? style.defaultTitle}</span>
      </div>
      <div className="[&>p]:my-1.5 [&>p:last-child]:mb-0">{children}</div>
    </div>
  );
}

interface ToolPromoCardProps {
  tool: "fire" | "rebalance";
  title?: string;
  description?: string;
}

export function ToolPromoCard({ tool, title, description }: ToolPromoCardProps) {
  const isFire = tool === "fire";
  const href = isFire ? "/tools/fire" : "/tools/rebalance";
  const Icon = isFire ? Compass : Scale;
  const heading =
    title ??
    (isFire
      ? "亲手测算你的中国本土化 FIRE 路径"
      : "用再平衡面板演练你的大类资产配置");
  const body =
    description ??
    (isFire
      ? "纳入通胀、储蓄率与社保养老金衔接，在本地浏览器安全推演你的财务自由年龄。"
      : "内置稳健股债与红利+宽基模板，测算偏离度与“只买不卖”定投再平衡方案。");

  return (
    <div className="my-8 rounded-2xl border border-brand/25 bg-gradient-to-br from-brand-soft/75 to-surface p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-brand">花园互动工具联动</p>
            <h4 className="mt-0.5 text-base font-semibold text-ink">
              {heading}
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
              {body}
            </p>
          </div>
        </div>
        <Link
          href={href}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
        >
          <span>打开工具</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function getTextFromChildren(children: ReactNode): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) {
    return children.map(getTextFromChildren).join("");
  }
  return "";
}

export const mdxComponents = {
  Callout,
  ToolPromoCard,
  h2: ({ children, ...props }: ComponentPropsWithoutRef<"h2">) => {
    const id = slugifyHeading(getTextFromChildren(children));
    return (
      <h2
        id={id}
        className="mt-10 mb-4 scroll-mt-24 border-b border-border-warm/80 pb-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl"
        {...props}
      >
        {children}
      </h2>
    );
  },
  h3: ({ children, ...props }: ComponentPropsWithoutRef<"h3">) => {
    const id = slugifyHeading(getTextFromChildren(children));
    return (
      <h3
        id={id}
        className="mt-7 mb-3 scroll-mt-24 text-lg font-semibold text-ink"
        {...props}
      >
        {children}
      </h3>
    );
  },
  p: ({ children, ...props }: ComponentPropsWithoutRef<"p">) => (
    <p
      className="my-4 text-[15.5px] leading-[1.9] text-ink-secondary sm:text-base"
      {...props}
    >
      {children}
    </p>
  ),
  ul: ({ children, ...props }: ComponentPropsWithoutRef<"ul">) => (
    <ul
      className="my-4 list-disc space-y-2 pl-6 text-[15.5px] leading-[1.85] text-ink-secondary sm:text-base"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className="my-4 list-decimal space-y-2 pl-6 text-[15.5px] leading-[1.85] text-ink-secondary sm:text-base"
      {...props}
    >
      {children}
    </ol>
  ),
  li: ({ children, ...props }: ComponentPropsWithoutRef<"li">) => (
    <li className="pl-1" {...props}>
      {children}
    </li>
  ),
  strong: ({ children, ...props }: ComponentPropsWithoutRef<"strong">) => (
    <strong className="font-semibold text-ink" {...props}>
      {children}
    </strong>
  ),
  blockquote: ({
    children,
    ...props
  }: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className="my-6 rounded-r-xl border-l-4 border-brand bg-subtle/70 px-5 py-3 text-sm italic text-ink-secondary"
      {...props}
    >
      {children}
    </blockquote>
  ),
  table: ({ children, ...props }: ComponentPropsWithoutRef<"table">) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-border-warm bg-surface">
      <table
        className="w-full border-collapse text-left text-sm tabular-nums"
        {...props}
      >
        {children}
      </table>
    </div>
  ),
  th: ({ children, ...props }: ComponentPropsWithoutRef<"th">) => (
    <th
      className="border-b border-border-warm bg-subtle/80 px-4 py-2.5 font-semibold text-ink"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ children, ...props }: ComponentPropsWithoutRef<"td">) => (
    <td
      className="border-b border-border-warm/60 px-4 py-2.5 text-ink-secondary"
      {...props}
    >
      {children}
    </td>
  ),
  hr: (props: ComponentPropsWithoutRef<"hr">) => (
    <hr className="my-8 border-border-warm" {...props} />
  ),
  code: ({ children, ...props }: ComponentPropsWithoutRef<"code">) => (
    <code
      className="rounded-md bg-subtle px-1.5 py-0.5 text-[0.9em] text-brand"
      {...props}
    >
      {children}
    </code>
  ),
};
