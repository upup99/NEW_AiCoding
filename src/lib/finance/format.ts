export function formatCNY(amount: number, compact = false): string {
  if (!Number.isFinite(amount)) return "—";
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);

  if (compact) {
    if (abs >= 100_000_000) {
      return `${sign}¥${(abs / 100_000_000).toFixed(2)} 亿`;
    }
    if (abs >= 10_000) {
      return `${sign}¥${(abs / 10_000).toFixed(1)} 万`;
    }
  }

  return `${sign}¥${Math.round(abs).toLocaleString("zh-CN")}`;
}

export function formatWan(amount: number, digits = 1): string {
  if (!Number.isFinite(amount)) return "—";
  return `${(amount / 10_000).toFixed(digits)} 万`;
}

export function formatPercent(ratio: number, digits = 1): string {
  if (!Number.isFinite(ratio)) return "—";
  return `${(ratio * 100).toFixed(digits)}%`;
}

export function formatSignedPercentPoints(points: number, digits = 1): string {
  if (!Number.isFinite(points)) return "—";
  const prefix = points > 0 ? "+" : "";
  return `${prefix}${points.toFixed(digits)}%`;
}
