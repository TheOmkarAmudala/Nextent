import { randomUUID } from "node:crypto";
import { makeReference } from "../lib/reference.js";

const LABELS = { registration: "Pass" };
const lower = (s) => String(s ?? "").toLowerCase();

/* Keeps everything in memory, seeded from the sample catalog. Submissions are lost
   when the server restarts. A MongoDB store only needs the same async methods. */
export function createMemoryStore({ roles = [], events = [] } = {}) {
  const submissions = [];
  const takenRefs = new Set();

  const uniqueRef = (label) => {
    for (let i = 0; i < 50; i += 1) {
      const ref = makeReference(label);
      if (!takenRefs.has(ref)) {
        takenRefs.add(ref);
        return ref;
      }
    }
    throw new Error("Ran out of reference numbers");
  };

  return {
    name: "mock",

    async listRoles({ category, mode, q } = {}) {
      const term = lower(q).trim();
      return roles.filter(
        (r) =>
          (!category || category === "All" || r.category === category) &&
          (!mode || mode === "Any mode" || r.mode === mode) &&
          (!term || [r.title, r.category, r.location, r.mode].some((v) => lower(v).includes(term))),
      );
    },

    async getRole(id) {
      return roles.find((r) => r.id === id) ?? null;
    },

    async listEvents({ type } = {}) {
      return events.filter((e) => !type || type === "All" || e.type === type);
    },

    async getEvent(id) {
      return events.find((e) => e.id === id) ?? null;
    },

    async addSubmission(kind, data) {
      const record = {
        id: randomUUID(),
        kind,
        reference: uniqueRef(LABELS[kind] ?? "Reference"),
        createdAt: new Date().toISOString(),
        data,
      };
      submissions.push(record);
      return record;
    },

    async listSubmissions({ kind } = {}) {
      return submissions.filter((s) => !kind || s.kind === kind).slice().reverse();
    },
  };
}
