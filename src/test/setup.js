import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { once } from "node:events";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { createApp } from "../../server/src/app.js";

/* Made up for the tests. The real admin account is set only on the server host. */
export const TEST_ADMIN = { email: "admin@test.local", password: "correct horse battery" };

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

/* The forms talk to the real API, started here on a free port for each test file. */
let api;
beforeAll(async () => {
  api = createApp({ admin: TEST_ADMIN, postLimit: 100_000, loginLimit: 100_000 }).listen(0, "127.0.0.1");
  await once(api, "listening");
  vi.stubEnv("VITE_API_URL", `http://127.0.0.1:${api.address().port}`);
});
afterAll(() => new Promise((done) => api.close(done)));
