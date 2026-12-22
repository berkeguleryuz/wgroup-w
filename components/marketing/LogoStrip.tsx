import Image from "next/image";
import { useTranslations } from "next-intl";

// Copies per half of the track. The second half repeats the first so the -50%
// scroll loops without a visible seam.
const LOGOS_PER_HALF = 14;

// The brand ships one file per background; CSS picks the one for the theme.
function ClodronLogo({ alt }: { alt: string }) {
  const size = { width: 232, height: 64 };
  const base = "h-14 w-auto max-w-none md:h-16";
  return (
    <>
      <Image
        src="/brands/clodron-on-light.webp"
        alt={alt}
        {...size}
        className={`${base} dark:hidden`}
      />
      <Image
        src="/brands/clodron-on-dark.webp"
        alt={alt}
        {...size}
        className={`${base} hidden dark:block`}
      />
    </>
  );
}

export function LogoStrip() {
  const t = useTranslations("logoStrip");

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="px-6 pt-10">
        <p className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {t("heading")}
        </p>
      </div>

      <div className="logo-strip-marquee relative mt-8 overflow-hidden pb-10">
        <div className="logo-strip-track flex shrink-0 items-center whitespace-nowrap">
          {Array.from({ length: LOGOS_PER_HALF * 2 }, (_, i) => (
            <span key={i} aria-hidden={i > 0} className="logo-strip-item">
              <ClodronLogo alt={i === 0 ? "Clodron" : ""} />
            </span>
          ))}
        </div>
      </div>

      <style>{`
        .logo-strip-marquee {
          mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 8%,
            black 92%,
            transparent 100%
          );
          -webkit-mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 8%,
            black 92%,
            transparent 100%
          );
        }
        .logo-strip-track {
          width: max-content;
          animation: logo-strip-scroll 58s linear infinite;
        }
        .logo-strip-item {
          padding-right: 4rem;
        }
        @media (min-width: 768px) {
          .logo-strip-item {
            padding-right: 6rem;
          }
        }
        @keyframes logo-strip-scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .logo-strip-track { animation: none; }
        }
      `}</style>
    </section>
  );
}
