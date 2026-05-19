import { CalendarDays, ShieldCheck, Zap } from "lucide-react";

import { fr } from "@/lib/i18n/fr";

const FEATURE_ICONS = [CalendarDays, Zap, ShieldCheck] as const;

export function HeroSection() {
  return (
    <section className="border-b border-border bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="max-w-2xl">
          <p className="mb-3 inline-flex items-center rounded-full border border-brand/50 bg-brand/25 px-3 py-1 text-xs font-medium text-brand-foreground">
            {fr.hero.badge}
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]">
            {fr.hero.title}
            <span className="text-brand-foreground">{fr.hero.titleAccent}</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {fr.hero.description}
          </p>
        </div>

        <ul className="mt-8 grid gap-3 sm:grid-cols-3">
          {fr.hero.features.map(({ title, desc }, i) => {
            const Icon = FEATURE_ICONS[i]!;
            return (
              <li
                key={title}
                className="flex gap-3 rounded-xl border border-border bg-card p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-foreground text-background">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
