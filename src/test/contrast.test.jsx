import { readFileSync } from "node:fs";
import { act, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { THEMES, THEME_VARS } from "../lib/theme";
import { contrast, lowContrast } from "./contrast";
import { openAt, renderAt } from "./render";

const PAGES = [
  "/",
  "/opportunities",
  "/role/data",
  "/apply?role=data",
  "/events",
  "/event/pitch-night",
  "/colleges",
  "/startups",
  "/program",
  "/join",
  "/contact",
  "/nowhere",
];

describe("color themes", () => {
  it.each(Object.keys(THEMES))("%s theme has readable text", (name) => {
    const v = (k) => THEMES[name][THEME_VARS.indexOf(k)];
    expect(contrast(v("--fg"), v("--bg"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(v("--mu"), v("--bg"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(v("--fg"), v("--pan"))).toBeGreaterThanOrEqual(7);
    // Orange headings are large text (3:1); small orange labels need 4.5:1.
    expect(contrast(v("--acc"), v("--bg"))).toBeGreaterThanOrEqual(3);
    expect(contrast(v("--accs"), v("--bg"))).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps the theme colors in index.css the same as in theme.js", () => {
    const css = readFileSync("src/index.css", "utf8").toLowerCase();
    for (const [name, values] of Object.entries(THEMES)) {
      const block = css.match(new RegExp(`\\.th-${name} \\{([^}]+)\\}`))[1];
      THEME_VARS.forEach((v, i) => {
        const norm = (x) => x.replace(/\s/g, "").replace(/\b0\./g, ".").replace(/^#fff$/, "#ffffff");
        const found = block.match(new RegExp(`${v}: ([^;]+);`))[1];
        expect(norm(found), `${name} ${v}`).toBe(norm(values[i].toLowerCase()));
      });
    }
  });
});

describe("text contrast on every page", () => {
  it.each(PAGES)("%s has no low-contrast text", async (path) => {
    const { container } = await openAt(path);
    expect(lowContrast(container)).toEqual([]);
  });

  it("the mobile menu has readable text", async () => {
    const { user, container } = renderAt("/");
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(lowContrast(container)).toEqual([]);
  });

  it("pressed filter chips stay readable", async () => {
    const { user, container } = await openAt("/opportunities");
    await user.click(screen.getByRole("button", { name: "Engineering" }));
    expect(lowContrast(container)).toEqual([]);
  });
});

describe("homepage color wipe", () => {
  it("gives every wipe section its own text colors and keeps the wipe behind the content", async () => {
    await openAt("/");
    const wipes = document.querySelectorAll("[data-wipe]");
    expect(wipes.length).toBeGreaterThan(0);
    for (const s of wipes) expect(s.classList.contains(`th-${s.dataset.theme}`)).toBe(true);
    expect(screen.getByTestId("theme-wipe").className).toContain("-z-10");
  });

  it("hides wipe content while it sits on the wrong page color or during a wipe", () => {
    const css = readFileSync("src/index.css", "utf8");
    expect(css).toContain("html[data-wiping] [data-wipe] > *");
    expect(css).toContain('html[data-bg="dark"] [data-wipe]:not([data-theme="dark"]) > *');
    expect(css).toContain('html[data-bg="light"] [data-wipe]:not([data-theme="light"]) > *');
  });

  it("marks the page color on the page so the CSS and header can follow it", async () => {
    await openAt("/");
    expect(document.documentElement.dataset.bg).toBe("light");
  });

  it("colors the header for the page color behind a wipe section", async () => {
    await openAt("/");
    const why = document.querySelector("#why");
    const box = { top: 0, bottom: 800, left: 0, right: 0, width: 0, height: 800, x: 0, y: 0 };
    const spy = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function rect() {
      const b = this === why ? box : { ...box, top: 2000, bottom: 2400 };
      return { ...b, toJSON: () => b };
    });
    const header = screen.getByTestId("site-header");
    act(() => {
      document.documentElement.dataset.bg = "dark";
      window.dispatchEvent(new Event("scroll"));
    });
    // The header follows the page color (dark), not the section's own theme (light).
    await waitFor(() => expect(header.style.getPropertyValue("--fg")).toBe("#FFFFFF"));
    // When the color change finishes after scrolling stops, the header still follows it.
    act(() => {
      document.documentElement.dataset.bg = "light";
    });
    await waitFor(() => expect(header.style.getPropertyValue("--fg")).toBe("#0A0A0A"));
    spy.mockRestore();
  });
});
