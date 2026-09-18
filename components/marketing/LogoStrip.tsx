import Image from "next/image";
import { useTranslations } from "next-intl";

const companies = [
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
  "Clodron",
];

export function LogoStrip() {
  const t = useTranslations("logoStrip");

  const loop = [...companies, ...companies];

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="px-6 pt-10">
        <p className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {t("heading")}
        </p>
      </div>

      <div className="logo-strip-marquee relative mt-8 overflow-hidden pb-10">
        <div className="logo-strip-track flex shrink-0 items-center whitespace-nowrap">
          {loop.map((name, i) => (
            <a
              key={i}
              href="https://clodron.com"
              aria-label={name}
              aria-hidden={i >= companies.length}
              tabIndex={i >= companies.length ? -1 : undefined}
              className="logo-strip-item block shrink-0 rounded-11 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              <Image
                src="/brand/clodron-lockup-dark.webp"
                alt=""
                width={2249}
                height={620}
                sizes="(min-width: 768px) 160px, 128px"
                className="block h-auto w-32 dark:hidden md:w-40"
              />
              <Image
                src="/brand/clodron-lockup-light.png"
                alt=""
                width={2249}
                height={620}
                sizes="(min-width: 768px) 160px, 128px"
                className="hidden h-auto w-32 dark:block md:w-40"
              />
            </a>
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
          animation: logo-strip-scroll 38s linear infinite;
        }
        .logo-strip-item {
          margin-right: 4rem;
        }
        .logo-strip-marquee:hover .logo-strip-track,
        .logo-strip-marquee:focus-within .logo-strip-track {
          animation-play-state: paused;
        }
        @media (min-width: 768px) {
          .logo-strip-item {
            margin-right: 6rem;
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
