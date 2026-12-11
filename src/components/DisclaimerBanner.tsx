import { ShieldAlert } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface DisclaimerBannerProps {
  variant?: "full" | "compact";
  className?: string;
}

export function DisclaimerBanner({
  variant = "full",
  className,
}: DisclaimerBannerProps) {
  return (
    <aside
      aria-label="合规与风险提示"
      className={cn(
        "rounded-2xl border border-border-warm bg-subtle/80 text-ink-muted",
        variant === "compact" ? "px-4 py-3 text-xs" : "px-5 py-4 text-xs sm:text-sm",
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-warm"
          aria-hidden="true"
        />
        <p className="leading-relaxed">{siteConfig.disclaimer}</p>
      </div>
    </aside>
  );
}
