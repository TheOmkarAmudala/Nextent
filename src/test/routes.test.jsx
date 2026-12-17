import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { openAt, renderAt } from "./render";

const PAGES = [
  ["/", "The Next Entrepreneur. The Next Techie.", "NextENT · The Next Entrepreneur"],
  ["/opportunities", "Open roles at startups.", "Opportunities · NextENT"],
  ["/role/frontend", "Frontend Developer Intern", "Frontend Developer Intern · NextENT"],
  ["/apply", "Apply to a startup role.", "Apply · NextENT"],
  ["/apply?role=growth", "Apply for Growth and Marketing Intern", "Apply · NextENT"],
  ["/apply?track=program", "Apply to the next cohort", "Apply · NextENT"],
  ["/events", "Meet people who build.", "Events · NextENT"],
  ["/event/pitch-night", "Pitch Night", "Pitch Night · NextENT"],
  ["/colleges", "Bring NextENT to your campus.", "For colleges · NextENT"],
  ["/startups", "Meet the next wave of builders.", "For startups · NextENT"],
  ["/program", "Learn it. Build it. Pitch it.", "The program · NextENT"],
  ["/join", "Making GenZ the Next Enterprise.", "Join · NextENT"],
  ["/contact", "Say hello.", "Contact · NextENT"],
];

describe("every page", () => {
  it.each(PAGES)("%s shows its heading and tab title", async (path, heading, title) => {
    renderAt(path);
    expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(title));
  });

  it.each(["/nope", "/role/zzz", "/event/zzz"])("%s shows the not found page", async (path) => {
    renderAt(path);
    expect(await screen.findByRole("heading", { level: 1, name: "This page isn’t built yet." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
  });
});

describe("navigation", () => {
  it("has the main links, a join button and a skip link", () => {
    renderAt("/");
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getAllByRole("link").map((a) => a.textContent)).toEqual([
      "Programs",
      "Opportunities",
      "Events",
      "For colleges",
      "For startups",
    ]);
    expect(screen.getAllByRole("link", { name: "Join NextENT" })[0]).toHaveAttribute("href", "/join");
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main");
  });

  it("goes to a page from the header and marks it as current", async () => {
    const { user } = renderAt("/");
    const nav = screen.getByRole("navigation", { name: "Main" });
    await user.click(within(nav).getByRole("link", { name: "Events" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Meet people who build." })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: "Events" })).toHaveAttribute("aria-current", "page");
  });

  it("marks Opportunities as current on a role page", async () => {
    renderAt("/role/data");
    await screen.findByRole("heading", { level: 1, name: "Data Analyst Intern" });
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Opportunities" })).toHaveAttribute("aria-current", "page");
  });

  it("opens and closes the mobile menu", async () => {
    const { user } = renderAt("/");
    const open = screen.getByRole("button", { name: "Open menu" });
    expect(open).toHaveAttribute("aria-expanded", "false");
    await user.click(open);
    const menu = screen.getByRole("dialog", { name: "Menu" });
    expect(within(menu).getAllByRole("link")).toHaveLength(7);
    expect(within(menu).getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
    expect(within(menu).getByRole("button", { name: "Close menu" })).toHaveFocus();
    await user.click(within(menu).getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Menu" })).not.toBeInTheDocument());
    expect(open).toHaveFocus();
  });

  it("closes the mobile menu with Escape and after picking a page", async () => {
    const { user } = renderAt("/");
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("link", { name: "For startups" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Meet the next wave of builders." })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("has working footer links", async () => {
    const { user } = renderAt("/");
    const footer = screen.getByRole("contentinfo");
    await user.click(within(footer).getByRole("link", { name: "Contact" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Say hello." })).toBeInTheDocument();
  });
});

describe("homepage", () => {
  it("shows the paths, four roles, five events and six benefits", () => {
    renderAt("/");
    expect(screen.getByRole("link", { name: /Learn by shipping real work/ })).toHaveAttribute("href", "/opportunities");
    expect(screen.getByRole("link", { name: /Bring industry onto your campus/ })).toHaveAttribute("href", "/colleges");
    expect(screen.getByRole("link", { name: /Hire driven students, run campus/ })).toHaveAttribute("href", "/startups");
    const roles = document.querySelector("#roles");
    expect(within(roles).getAllByRole("article")).toHaveLength(4);
    const events = document.querySelector("#events");
    expect(within(events).getAllByRole("article")).toHaveLength(5);
    expect(screen.getByText("Campus-to-startup access")).toBeInTheDocument();
  });

  it("highlights the program steps and has a color wipe layer", () => {
    renderAt("/");
    const program = document.querySelector("#program");
    expect(within(program).getAllByRole("listitem")).toHaveLength(4);
    expect(within(program).getAllByRole("listitem")[0]).toHaveAttribute("aria-current", "step");
    expect(screen.getByTestId("theme-wipe")).toBeInTheDocument();
    expect(document.querySelectorAll("[data-wipe]")).toHaveLength(2);
  });

  it("links the campus call button to the colleges form", () => {
    renderAt("/");
    expect(screen.getAllByRole("link", { name: "Book a campus call" })[0]).toHaveAttribute("href", "/colleges#form");
  });
});

describe("header colors", () => {
  it("switches to dark text when a light page is opened directly", async () => {
    // jsdom has no layout, so every section reports that it sits under the header.
    const box = { top: 0, bottom: 800, left: 0, right: 0, width: 0, height: 800, x: 0, y: 0 };
    const spy = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ ...box, toJSON: () => box });
    await openAt("/event/pitch-night");
    const header = screen.getByTestId("site-header");
    await waitFor(() => expect(header.style.getPropertyValue("--fg")).toBe("#0A0A0A"));
    spy.mockRestore();
  });
});
