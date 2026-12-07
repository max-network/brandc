/** WCAG 2.x contrast for brand colour pairs; reads #rgb, #rrggbb and oklch(), skips anything else. */
import type { Brand } from "./contract.js";

export type Scheme = "light" | "dark";

export interface ContrastIssue {
  token: string;
  scheme: Scheme;
  ratio: number;
}

const SCHEMES: readonly Scheme[] = ["light", "dark"];
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const OKLCH = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*[\d.]+%?\s*)?\)$/i;

function linear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function hexToLinear(hex: string): number[] {
  const digits = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join("") : hex.slice(1);
  return [0, 2, 4].map((i) => linear(parseInt(digits.slice(i, i + 2), 16) / 255));
}

function oklchToLinear(l: number, c: number, hueDeg: number): number[] {
  const hue = (hueDeg * Math.PI) / 180;
  const a = c * Math.cos(hue);
  const b = c * Math.sin(hue);
  const lc = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mc = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const sc = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc,
  ].map((v) => Math.min(1, Math.max(0, v)));
}

function linearRgb(value: string): number[] | null {
  const v = value.trim();
  if (HEX.test(v)) return hexToLinear(v);
  const m = OKLCH.exec(v);
  if (!m) return null;
  return oklchToLinear(Number(m[1]) / (m[2] ? 100 : 1), Number(m[3]), Number(m[4]));
}

/** WCAG relative luminance, or null for a value this module does not parse. */
export function relativeLuminance(value: string): number | null {
  const rgb = linearRgb(value);
  if (!rgb) return null;
  const [r = 0, g = 0, b = 0] = rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio (1–21) of two colours; NaN when either value is not a parseable colour. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  if (la === null || lb === null) return Number.NaN;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Every `X` / `X-foreground` pair of the brand, per scheme, whose contrast is below `min`. */
export function contrastIssues(brand: Brand, min = 4.5): ContrastIssue[] {
  const issues: ContrastIssue[] = [];
  for (const [name, fg] of Object.entries(brand.colors)) {
    if (name !== "foreground" && !name.endsWith("-foreground")) continue;
    const token = name === "foreground" ? "background" : name.slice(0, -"-foreground".length);
    const bg = brand.colors[token];
    if (!bg) continue;
    for (const scheme of SCHEMES) {
      const ratio = contrastRatio(bg[scheme], fg[scheme]);
      if (!Number.isNaN(ratio) && ratio < min) issues.push({ token, scheme, ratio: Math.round(ratio * 100) / 100 });
    }
  }
  return issues;
}
