/**
 * brandc — the shared design-language contract for the Max Network UI kits.
 *
 * Two axes: the CONTRACT declares the token NAMES ({@link "./contract"}), a BRAND supplies the
 * VALUES ({@link "./tokens"}). From one brand come three generated delivery formats
 * ({@link "./compile"}): a CSS stylesheet ({@link THEME_CSS}), a Tailwind v4 preset
 * ({@link TAILWIND_CSS}), and a prefab wire `theme` ({@link toPrefabTheme}). Author a brand once,
 * render it on any stack.
 */
export type {
  Brand,
  ContractBrand,
  ColorToken,
  TokenName,
  ColorTokenName,
  ScalarTokenName,
} from "./contract.js";
export {
  CONTRACT,
  CONTRACT_COLORS,
  CONTRACT_SCALARS,
  DEPRECATED_TOKENS,
  TAILWIND_UNMAPPED_SCALARS,
  brandExtras,
} from "./contract.js";
export { maxhealth, dashboard, BRANDS, TYPE_SCALE, SPACE_SCALE } from "./tokens.js";
export { toCss, toTailwindCss, toPrefabTheme } from "./compile.js";
export { BASE_CSS } from "./base.js";
export { contrastRatio, contrastIssues, relativeLuminance } from "./contrast.js";
export type { ContrastIssue, Scheme } from "./contrast.js";

import { maxhealth, dashboard } from "./tokens.js";
import { toCss, toTailwindCss } from "./compile.js";

/** The Max Health brand as a stylesheet string — for SSR string-injection (e.g. hono-ui). */
export const THEME_CSS = toCss(maxhealth);

/** The Max Health brand as a Tailwind v4 `@theme inline` preset string. */
export const TAILWIND_CSS = toTailwindCss(maxhealth);

/** The `dashboard` brand as a stylesheet string (SSR string-injection). */
export const DASHBOARD_THEME_CSS = toCss(dashboard);

/** The `dashboard` brand as a Tailwind v4 `@theme inline` preset string. */
export const DASHBOARD_TAILWIND_CSS = toTailwindCss(dashboard);

/** @deprecated use {@link THEME_CSS}. Kept as an alias for early consumers. */
export const MAXHEALTH_CSS = THEME_CSS;
