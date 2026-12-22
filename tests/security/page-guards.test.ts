import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const ROOT = "app/[locale]/app";

// First match wins, so the narrower areas come first.
const GUARDS: [prefix: string, guard: RegExp][] = [
  ["admin/", /requireRole\(\["admin"\]\)/],
  ["editor/", /requireRole\(\["platform_editor", "admin"\]\)/],
  ["organization/content/", /requireOrgContentStudio\(\)/],
  ["organization/", /requireOrgOwner\(\)/],
  ["talent-lab/", /requireSubscriber\(\)/],
  ["", /requireSession\(\)/],
];

const DATA =
  /\bprisma\b|\bstripe\.|\b(?:loadStats|getStorageInventory|getOrgStorageUsage)\(/;

// A layout cannot protect the pages below it: Next.js renders and streams the
// page even when the layout redirects, so every page has to check for itself.
test("every /app page checks access before it reads data", () => {
  const pages = readdirSync(ROOT, { recursive: true, encoding: "utf8" }).filter(
    (path) => /(^|\/)page\.tsx$/.test(path),
  );
  assert.ok(pages.length > 20, "expected to find the /app pages");

  for (const path of pages) {
    const source = readFileSync(`${ROOT}/${path}`, "utf8");
    const body = source.slice(source.indexOf("export default"));
    const guard = GUARDS.find(([prefix]) => path.startsWith(prefix))![1];
    const guardAt = body.search(guard);
    const dataAt = body.search(DATA);

    assert.notEqual(guardAt, -1, `${path} must call ${guard}`);
    assert.ok(
      dataAt === -1 || guardAt < dataAt,
      `${path} reads data before its access check`,
    );
  }
});
