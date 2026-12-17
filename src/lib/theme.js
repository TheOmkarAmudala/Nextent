/* Colors for each section theme, in the order of THEME_VARS. Kept in sync with index.css. */
export const THEME_VARS = ["--bg", "--fg", "--mu", "--ln", "--tile", "--cap", "--capfg", "--pan", "--acc", "--accs"];

export const THEMES = {
  dark: ["#0A0A0A", "#FFFFFF", "#A3A3A3", "rgba(255,255,255,.14)", "#232323", "rgba(10,10,10,.72)", "#fff", "#151515", "#FF5B14", "#FF5B14"],
  light: ["#FFFFFF", "#0A0A0A", "#6B6B6B", "#E6E6E3", "#E9E7E3", "rgba(255,255,255,.92)", "#0A0A0A", "#FFFFFF", "#EE4F0D", "#C2410C"],
  surface: ["#F5F5F3", "#0A0A0A", "#6B6B6B", "#DEDEDA", "#E9E7E3", "rgba(255,255,255,.92)", "#0A0A0A", "#FFFFFF", "#EE4F0D", "#C2410C"],
  orange: ["#FF5B14", "#0A0A0A", "rgba(10,10,10,.8)", "rgba(10,10,10,.22)", "#E9E7E3", "rgba(255,255,255,.92)", "#0A0A0A", "#FFF4EE", "#0A0A0A", "#0A0A0A"],
  soft: ["#FFF1EA", "#0A0A0A", "#6B6B6B", "#F2D9CC", "#E9E7E3", "rgba(255,255,255,.92)", "#0A0A0A", "#FFFFFF", "#EE4F0D", "#C2410C"],
};

export function themeStyle(name) {
  return Object.fromEntries(THEME_VARS.map((v, i) => [v, THEMES[name][i]]));
}

export function applyTheme(el, name) {
  THEME_VARS.forEach((v, i) => el.style.setProperty(v, THEMES[name][i]));
}
