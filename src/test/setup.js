import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

/* jsdom has no layout engine, so the browser APIs the animations use are stubbed. */
class FakeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
globalThis.IntersectionObserver = FakeObserver;
globalThis.ResizeObserver = FakeObserver;
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();

export function setReducedMotion(on) {
  window.matchMedia = (query) => ({
    matches: on && query.includes("reduce"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    onchange: null,
    dispatchEvent: () => false,
  });
}

beforeEach(() => {
  setReducedMotion(false);
  localStorage.clear();
  document.documentElement.className = "";
});

afterEach(() => cleanup());
