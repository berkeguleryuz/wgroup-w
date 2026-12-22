import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/lib/i18n/navigation";
import { Button } from "@/components/ui/Button";
import LightRays from "@/components/marketing/LightRays";
import GradientDotMesh from "@/components/pixel-perfect/gradient-dot-mesh";

export function PricingTeaser() {
  const t = useTranslations("pricingTeaser");

  return (
    <section className="relative overflow-hidden rounded-11 surface-contrast border-b border-black/40 bg-surface-dark text-surface-dark-foreground">
      <GradientDotMesh patternColor="color-mix(in srgb, var(--surface-dark-foreground) 12%, transparent)" />

      <div
        aria-hidden
        className="surface-contrast-rays pointer-events-none absolute inset-0"
      >
        <LightRays
          raysOrigin="top-center"
          raysColor="var(--primary)"
          raysSpeed={0.9}
          lightSpread={0.8}
          rayLength={1.6}
          followMouse
          mouseInfluence={0.1}
          noiseAmount={0.05}
        />
      </div>

      <div className="relative mx-auto grid max-w-[1800px] gap-14 px-6 py-24 md:grid-cols-[1.05fr_1fr] md:gap-16 md:py-28 md:px-10 xl:px-16">
        <div className="flex flex-col">
          <span className="font-accent text-xl opacity-70">
            {t("sectionTag")}
          </span>
          <h2 className="mt-3 font-display text-4xl leading-[1.05] md:text-6xl">
            {t("headingLine1")}
            <br />
            <span className="text-surface-dark-accent">{t("headingLine2")}</span>
          </h2>
          <p className="mt-6 max-w-md text-sm opacity-75 md:text-base">
            {t("description")}
          </p>

          <ul className="mt-8 space-y-3 text-sm opacity-85">
            <HighlightRow>{t("highlight1")}</HighlightRow>
            <HighlightRow>{t("highlight2")}</HighlightRow>
            <HighlightRow>{t("highlight3")}</HighlightRow>
          </ul>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/pricing">
              <Button size="lg" variant="primary" className="group">
                {t("ctaPlans")}
                <ArrowIcon />
              </Button>
            </Link>
            <Link href="/business">
              <Button
                size="lg"
                variant="ghost"
                className="border border-surface-dark-foreground/15 bg-surface-dark-foreground/5 text-surface-dark-foreground hover:bg-surface-dark-foreground/10"
              >
                {t("ctaSales")}
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 self-center">
          <PlanCard
            name={t("monthly")}
            price={t("monthlyPrice")}
            period={t("monthlyPeriod")}
            bullets={[t("bullet1"), t("bullet2"), t("bullet3")]}
          />
          <PlanCard
            name={t("yearly")}
            price={t("yearlyPrice")}
            period={t("yearlyPeriod")}
            strikePrice={t("yearlyStrikePrice")}
            savings={t("yearlySavings")}
            highlight
            badge={t("yearlyBadge")}
            bullets={[t("bullet1"), t("bullet2"), t("bullet3")]}
          />
        </div>
      </div>
    </section>
  );
}

function HighlightRow({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-11 bg-surface-dark-accent/15 text-surface-dark-accent">
        <CheckIcon />
      </span>
      {children}
    </li>
  );
}

function PlanCard({
  name,
  price,
  period,
  bullets,
  highlight,
  badge,
  strikePrice,
  savings,
}: {
  name: string;
  price: string;
  period: string;
  bullets: string[];
  highlight?: boolean;
  badge?: string;
  strikePrice?: string;
  savings?: string;
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-11 border p-7 transition-colors md:p-8 ${
        highlight
          ? "border-primary bg-primary text-primary-foreground"
          : "border-surface-dark-foreground/10 bg-surface-dark-foreground/[0.04] hover:bg-surface-dark-foreground/[0.07]"
      }`}
    >
      {highlight && badge ? (
        <span className="absolute right-5 top-5 inline-flex items-center rounded-11 border border-primary-foreground/20 bg-primary-foreground/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-primary-foreground">
          {badge}
        </span>
      ) : null}

      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl md:text-3xl">{name}</h3>
      </div>

      <div className="mt-4 flex items-baseline gap-1">
        <span className="font-display text-5xl leading-none md:text-6xl">
          {price}
        </span>
        <span className={`text-sm ${highlight ? "opacity-70" : "opacity-60"}`}>
          {period}
        </span>
      </div>

      {strikePrice && savings ? (
        <div
          className={`mt-3 flex flex-wrap items-center gap-2 text-xs ${
            highlight ? "text-primary-foreground/75" : "text-surface-dark-foreground/60"
          }`}
        >
          <span className="line-through">{strikePrice}</span>
          <span
            className={`rounded-11 border px-2 py-0.5 font-mono uppercase tracking-[0.18em] ${
              highlight
                ? "border-primary-foreground/25 text-primary-foreground"
                : "border-surface-dark-foreground/20 text-surface-dark-foreground/80"
            }`}
          >
            {savings}
          </span>
        </div>
      ) : null}

      <div
        className={`my-6 h-px w-full ${
          highlight ? "bg-primary-foreground/15" : "bg-surface-dark-foreground/10"
        }`}
      />

      <ul className="space-y-2.5 text-sm">
        {bullets.map((b) => (
          <li key={b} className="flex items-center gap-2.5">
            <CheckIcon
              className={highlight ? "text-primary-foreground" : "text-surface-dark-accent"}
            />
            <span className={highlight ? "opacity-90" : "opacity-80"}>{b}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`h-4 w-4 shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 10.5 L8.5 15 L16 6" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <span
      aria-hidden
      className="inline-flex transition-transform duration-200 group-hover:translate-x-0.5"
    >
      <svg
        viewBox="0 0 20 20"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 10 H16" />
        <path d="M12 5 L17 10 L12 15" />
      </svg>
    </span>
  );
}
