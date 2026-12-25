import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path: string) => readFileSync(path, "utf8");

test("the mobile menu opens inside the page frame, below the header", () => {
  // Outside the frame the panel would cover the header and its close button.
  const menu = read("components/marketing/MobileMenu.tsx");
  assert.match(menu, /closest\("\[data-page-frame\]"\)/);
  assert.doesNotMatch(menu, /createPortal\([^)]*document\.body/);

  for (const group of ["(marketing)", "(auth)"]) {
    const layout = read(`app/[locale]/${group}/layout.tsx`);
    assert.match(layout, /<MarketingHeader \/>/);
    assert.match(layout, /data-page-frame/, `${group} has no page frame`);
  }
});

test("the app top bar follows the element that really scrolls", () => {
  const topbar = read("components/app/AppTopbar.tsx");
  assert.match(topbar, /closest\("\[data-app-scroller\]"\)/);
  assert.doesNotMatch(topbar, /window\.scrollY/);
  assert.match(
    read("app/[locale]/app/layout.tsx"),
    /data-app-scroller\s+className="[^"]*overflow-y-auto/,
  );
});

test("unknown addresses reach our own 404 page", () => {
  assert.match(read("app/[locale]/[...rest]/page.tsx"), /notFound\(\)/);
  assert.match(read("app/[locale]/not-found.tsx"), /<Wordmark /);
  // A share address in the root layout makes every page claim to be the home
  // page, and it stops the catch-all route above from building.
  assert.doesNotMatch(
    read("app/[locale]/layout.tsx"),
    /openGraph: \{[^}]*\burl:/,
  );
});

test("both footers show the delivered logo file on a dark surface", () => {
  assert.match(
    read("components/FooterLogo.tsx"),
    /src="\/BusyFlix\.com-Seffaf\.svg"/,
  );
  // The lettering in the file is white.
  for (const path of [
    "components/app/AppFooter.tsx",
    "components/marketing/MarketingFooter.tsx",
  ]) {
    const footer = read(path);
    assert.match(footer, /<FooterLogo /, path);
    assert.match(footer, /<footer className="[^"]*bg-surface-dark /, path);
  }
});
