import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("uses a neutral dark palette across page, card, and footer surfaces", () => {
  const css = readFileSync("app/globals.css", "utf8");
  const darkTheme = css.match(/\.dark\s*\{([\s\S]*?)\n\}/)?.[1];

  assert.ok(darkTheme, "expected a .dark theme block");

  const expectedTokens = [
    "--background: #212121;",
    "--foreground: #f5f5f5;",
    "--primary-foreground: #212121;",
    "--surface-dark: #181818;",
    "--surface-dark-foreground: #f5f5f5;",
    "--muted: #2a2a2a;",
    "--muted-foreground: #a3a3a3;",
    "--border: #383838;",
    "--cinema-950: #111111;",
    "--cinema-900: #171717;",
    "--cinema-850: #1c1c1c;",
    "--cinema-800: #242424;",
    "--cinema-700: #303030;",
    "--cinema-600: #424242;",
    "--shadow-rgb: 0 0 0;",
  ];

  for (const token of expectedTokens) {
    assert.match(darkTheme, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("gives every hero slide a light tint with readable text in the dark theme", () => {
  const css = readFileSync("app/globals.css", "utf8");
  const hero = css.match(/\.dark \.hero-slider\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(hero, "expected a .dark .hero-slider block");

  const token = (name: string) => {
    const value = hero.match(new RegExp(`--hero-${name}: (#[0-9a-f]{6});`))?.[1];
    assert.ok(value, `expected --hero-${name} in the dark hero`);
    return value;
  };

  for (const slide of ["cream", "amber", "sky"]) {
    // 950 is the darkest stop of the gradient, so it is the worst case.
    const background = token(`${slide}-950`);
    assert.ok(luminance(background) > 0.7, `${slide} background should be light`);
    for (const role of ["text", "accent"]) {
      const ratio = contrast(token(`${slide}-${role}`), background);
      assert.ok(ratio >= 4.5, `${slide} ${role} contrast is ${ratio.toFixed(2)}`);
    }
  }
});
