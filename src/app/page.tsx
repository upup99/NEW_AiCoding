import { siteConfig } from "@/config/site";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="rounded-2xl border border-border-warm bg-surface p-8 shadow-xs">
        <p className="text-sm font-medium text-brand">
          Harness Ready · M0 脚手架已就绪
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
          {siteConfig.name}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          {siteConfig.tagline}
        </p>
        <p className="mt-6 rounded-xl bg-subtle px-4 py-3 text-xs leading-relaxed text-ink-muted">
          {siteConfig.disclaimer}
        </p>
      </div>
    </main>
  );
}
