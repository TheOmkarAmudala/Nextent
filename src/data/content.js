/* Sample content. The lists the API also serves live in server/src/data/catalog.js,
   so the site and the API never disagree. */
import { EVENTS, ROLES } from "../../server/src/data/catalog.js";

export * from "../../server/src/data/catalog.js";

export const PROGRAM_STEPS = [
  { title: "Learn from operators", text: "Sessions with founders and industry people, not slide decks.", caption: "Founder session", image: "workshop" },
  { title: "Build with a team", text: "Work on real problems from partner startups in small squads.", caption: "Team at work", image: "team" },
  { title: "Pitch on demo day", text: "Present your work to founders and mentors.", caption: "Demo day stage", image: "stage" },
  { title: "Launch or get hired", text: "Leave with a venture, an internship or a portfolio that proves it.", caption: "First day at a startup", image: "hack" },
];

export const NAV = [
  { to: "/program", label: "Programs" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/events", label: "Events" },
  { to: "/colleges", label: "For colleges" },
  { to: "/startups", label: "For startups" },
];

export const findRole = (id) => ROLES.find((r) => r.id === id);
export const findEvent = (id) => EVENTS.find((e) => e.id === id);
