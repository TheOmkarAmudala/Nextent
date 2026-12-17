import { THEMES, THEME_VARS } from "../lib/theme";

/* Works out the text and background color of an element from the site's own color
   classes, the way the CSS in index.css would, so contrast can be checked in jsdom. */

const INK = "#0A0A0A";
const ORANGE = "#FF5B14";
const FIXED_TEXT = {
  "text-ink": INK,
  "text-white": "#FFFFFF",
  "text-o-deep": "#B73D0B",
  "text-gray-ink": "#6B6B6B",
  "text-bad": "#E5484D",
};
const FIXED_BG = { "bg-o": ORANGE, "bg-white": "#FFFFFF", "bg-chip": "#F5F5F3", "bg-ink": INK };

function hexToRgb(c) {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const [r, g, b, a = 1] = m[1].split(",").map((x) => Number.parseFloat(x));
    return { r, g, b, a };
  }
  const h = c.replace("#", "");
  const full = h.length === 3 ? [...h].map((x) => x + x).join("") : h;
  return { r: Number.parseInt(full.slice(0, 2), 16), g: Number.parseInt(full.slice(2, 4), 16), b: Number.parseInt(full.slice(4, 6), 16), a: 1 };
}

/* Puts a see-through color over an opaque one. */
function over(top, under) {
  const t = hexToRgb(top);
  const u = hexToRgb(under);
  const mix = (k) => Math.round(t[k] * t.a + u[k] * (1 - t.a));
  return `rgb(${mix("r")},${mix("g")},${mix("b")})`;
}

function luminance(c) {
  const { r, g, b } = hexToRgb(c);
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(fg, bg) {
  const solid = over(fg, bg);
  const [a, b] = [luminance(solid), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

const plain = (el) => [...el.classList].filter((c) => !c.includes(":"));

/* The theme that sets the color variables for an element. */
function themeOf(el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const th = plain(n).find((c) => c.startsWith("th-"));
    if (th) return th.slice(3);
  }
  return "dark";
}
const themeVar = (el, name) => THEMES[themeOf(el)][THEME_VARS.indexOf(name)];

function textColor(el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const cls = plain(n);
    for (const c of cls) if (FIXED_TEXT[c]) return FIXED_TEXT[c];
    if (cls.includes("text-o")) return themeVar(n, "--acc");
    if (cls.includes("acc-num")) return themeVar(n, "--accs");
    if (cls.includes("text-(--fg)")) return themeVar(n, "--fg");
    if (cls.includes("text-(--bg)")) return themeVar(n, "--bg");
    if (cls.includes("text-(--mu)") || cls.some((c) => ["mu", "lead", "note"].includes(c))) return themeVar(n, "--mu");
    if (n.matches(".timeline p, .bullets li, .field em")) return themeVar(n, "--mu");
    if (n.matches(".tile figcaption")) return "#FFFFFF";
    if (cls.includes("btn-primary")) return INK;
    if (cls.includes("btn-ink")) return "#FFFFFF";
    if (cls.includes("tag-accent")) return "#B73D0B";
    if (n.matches('.chip[aria-pressed="true"], .btn-secondary[aria-pressed="true"]')) return themeVar(n, "--bg");
    if (cls.some((c) => c.startsWith("th-"))) return themeVar(n, "--fg");
  }
  return THEMES.dark[1];
}

/* null means the text sits on a photo, which the check leaves out. */
function backgroundColor(el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const cls = plain(n);
    if (n.matches(".tile, .tile *") || cls.includes("bg-ink/60")) return null;
    if (cls.includes("tag-accent")) return over("rgba(255,91,20,0.12)", backgroundColor(n.parentElement) || "#FFFFFF");
    for (const c of cls) if (FIXED_BG[c]) return FIXED_BG[c];
    if (cls.includes("tag")) return "#F5F5F3";
    if (cls.includes("btn-primary")) return ORANGE;
    if (cls.includes("btn-ink")) return INK;
    if (cls.includes("bg-(--fg)")) return themeVar(n, "--fg");
    if (cls.includes("panel")) return themeVar(n, "--pan");
    if (n.matches('.chip[aria-pressed="true"], .btn-secondary[aria-pressed="true"]')) return themeVar(n, "--fg");
    // A themed section paints its own color. A wipe section shows its content only
    // while the page color behind it matches its theme.
    const th = cls.find((c) => c.startsWith("th-"));
    if (th) return THEMES[th.slice(3)][0];
  }
  return THEMES.dark[0];
}

const isLarge = (el) => Boolean(el.closest("h1, h2, .disp, [class*='text-[clamp']"));

/* Every bit of visible text in a container whose contrast is below WCAG AA. */
export function lowContrast(container) {
  const bad = [];
  for (const el of container.querySelectorAll("*")) {
    if (el.closest(".sr-only, [hidden], script, style, svg, [data-testid='site-header']")) continue;
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own) continue;
    const bg = backgroundColor(el);
    if (!bg) continue;
    const fg = textColor(el);
    const ratio = contrast(fg, bg);
    const need = isLarge(el) ? 3 : 4.5;
    if (ratio < need) bad.push(`"${el.textContent.trim().slice(0, 40)}" ${fg} on ${bg} = ${ratio.toFixed(2)}`);
  }
  return bad;
}
