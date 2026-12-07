import assert from "node:assert/strict";
import test from "node:test";
import { contrastRatio, contrastIssues, relativeLuminance, BRANDS } from "../dist/index.js";

test("contrastRatio matches the WCAG reference values", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#fff", "#ffffff"), 1);
  assert.equal(contrastRatio("#ffffff", "#000"), contrastRatio("#000", "#ffffff"));
  assert.equal(Math.round(contrastRatio("#2ea043", "#ffffff") * 100) / 100, 3.37);
});

test("oklch reads like the hex it renders as", () => {
  assert.equal(Math.round(contrastRatio("oklch(1 0 0)", "oklch(0 0 0)")), 21);
  assert.ok(Math.abs((relativeLuminance("oklch(0.6 0.15 145)") ?? 0) - (relativeLuminance("oklch(60% 0.15 145deg / 0.9)") ?? 1)) < 1e-9);
});

test("values it cannot parse are reported as unknown, not as a ratio", () => {
  assert.equal(relativeLuminance("var(--x)"), null);
  assert.ok(Number.isNaN(contrastRatio("color-mix(in srgb, red, blue)", "#fff")));
});

test("contrastIssues pairs X with X-foreground and foreground with background, per scheme", () => {
  const brand = {
    name: "probe",
    scalars: {},
    colors: {
      background: { light: "#ffffff", dark: "#000000" },
      foreground: { light: "#000000", dark: "#111111" },
      primary: { light: "#1f883d", dark: "#2ea043" },
      "primary-foreground": { light: "#ffffff", dark: "#ffffff" },
      "orphan-foreground": { light: "#ffffff", dark: "#ffffff" },
      "mixed-foreground": { light: "#ffffff", dark: "#ffffff" },
      mixed: { light: "var(--primary)", dark: "#ffffff" },
    },
  };
  assert.deepEqual(contrastIssues(brand), [
    { token: "background", scheme: "dark", ratio: 1.11 },
    { token: "primary", scheme: "dark", ratio: 3.37 },
    { token: "mixed", scheme: "dark", ratio: 1 },
  ]);
  assert.deepEqual(contrastIssues(brand, 1), []);
});

const KNOWN_LOW = new Set([
  "maxhealth muted light", "maxhealth destructive dark", "maxhealth success light", "maxhealth info light",
  "dashboard muted light", "dashboard destructive dark", "dashboard success light", "dashboard info light",
  "dashboard sidebar-primary light", "dashboard sidebar-primary dark",
]);

test("the shipped brands add no low-contrast pair beyond the known list", () => {
  for (const brand of BRANDS) {
    const fresh = contrastIssues(brand).filter((i) => !KNOWN_LOW.has(`${brand.name} ${i.token} ${i.scheme}`));
    assert.deepEqual(fresh, [], brand.name);
  }
});
