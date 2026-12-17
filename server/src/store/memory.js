import { randomUUID } from "node:crypto";
import { makeReference } from "../lib/reference.js";

const LABELS = { registration: "Pass" };
const lower = (s) => String(s ?? "").toLowerCase();
const clone = (list) => list.map((item) => ({ ...item }));
const now = () => new Date().toISOString();

const slug = (title) =>
  lower(title)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "item";

const initialsOf = (title) =>
  String(title)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/* Users go out without their password hash. */
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt });
const photoInfo = (p) => ({ id: p.id, name: p.name, type: p.type, size: p.size, createdAt: p.createdAt });

const removeFrom = (list, match) => {
  const index = list.findIndex(match);
  if (index === -1) return false;
  list.splice(index, 1);
  return true;
};

/* Add, edit, find and delete for a list of roles or events. Ids come from the title. */
function editable(list, shape) {
  const uniqueId = (title) => {
    const base = slug(title);
    let id = base;
    for (let n = 2; list.some((item) => item.id === id); n += 1) id = `${base}-${n}`;
    return id;
  };
  return {
    get: (id) => {
      const item = list.find((x) => x.id === id);
      return item ? { ...item } : null;
    },
    create: (values) => {
      const item = { id: uniqueId(values.title), ...shape(values), createdAt: now() };
      list.unshift(item);
      return { ...item };
    },
    update: (id, values) => {
      const item = list.find((x) => x.id === id);
      if (!item) return null;
      Object.assign(item, shape(values), { updatedAt: now() });
      return { ...item };
    },
    remove: (id) => removeFrom(list, (x) => x.id === id),
  };
}

function catalog(roles, events) {
  const r = editable(roles, (v) => ({ ...v, initials: initialsOf(v.title) }));
  const e = editable(events, (v) => ({ ...v, image: v.image || "stage" }));
  return {
    async listRoles({ category, mode, q } = {}) {
      const term = lower(q).trim();
      const match = (x) =>
        (!category || category === "All" || x.category === category) &&
        (!mode || mode === "Any mode" || x.mode === mode) &&
        (!term || [x.title, x.category, x.location, x.mode, x.company].some((v) => lower(v).includes(term)));
      return clone(roles.filter(match));
    },
    getRole: async (id) => r.get(id),
    createRole: async (values) => r.create(values),
    updateRole: async (id, values) => r.update(id, values),
    deleteRole: async (id) => r.remove(id),

    listEvents: async ({ type } = {}) => clone(events.filter((x) => !type || type === "All" || x.type === type)),
    getEvent: async (id) => e.get(id),
    createEvent: async (values) => e.create(values),
    updateEvent: async (id, values) => e.update(id, values),
    deleteEvent: async (id) => e.remove(id),
  };
}

function inbox(submissions) {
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
    async addSubmission(kind, data) {
      const record = { id: randomUUID(), kind, reference: uniqueRef(LABELS[kind] ?? "Reference"), createdAt: now(), data };
      submissions.push(record);
      return record;
    },
    listSubmissions: async ({ kind } = {}) => submissions.filter((s) => !kind || s.kind === kind).slice().reverse(),
    deleteSubmission: async (id) => removeFrom(submissions, (s) => s.id === id),
  };
}

function accounts(users) {
  const createUser = async ({ name, email, passwordHash, role = "member" }) => {
    const key = lower(email).trim();
    if (users.some((u) => u.email === key)) return null;
    const user = { id: randomUUID(), name, email: key, passwordHash, role, createdAt: now() };
    users.push(user);
    return publicUser(user);
  };
  return {
    createUser,
    /* Creates the admin account, or resets its password and role if it is already there. */
    async upsertAdmin({ name, email, passwordHash }) {
      const found = users.find((u) => u.email === lower(email).trim());
      if (!found) return createUser({ name, email, passwordHash, role: "admin" });
      Object.assign(found, { passwordHash, role: "admin" });
      return publicUser(found);
    },
    /* The one lookup that returns the hash, for checking a password at log in. */
    async findLogin(email) {
      const user = users.find((u) => u.email === lower(email).trim());
      return user ? { ...user } : null;
    },
    async getUser(id) {
      const user = users.find((u) => u.id === id);
      return user ? publicUser(user) : null;
    },
    listUsers: async () => users.map(publicUser).reverse(),
    async setUserRole(id, role) {
      const user = users.find((u) => u.id === id);
      if (!user) return null;
      user.role = role;
      return publicUser(user);
    },
  };
}

function library(photos) {
  return {
    async addPhoto({ name, type, size, bytes }) {
      const photo = { id: randomUUID(), name, type, size, bytes, createdAt: now() };
      photos.unshift(photo);
      return photoInfo(photo);
    },
    getPhoto: async (id) => photos.find((p) => p.id === id) ?? null,
    listPhotos: async () => photos.map(photoInfo),
    deletePhoto: async (id) => removeFrom(photos, (p) => p.id === id),
  };
}

/* Keeps everything in memory, seeded from the sample catalog. All of it is lost
   when the server restarts. A MongoDB store only needs the same async methods. */
export function createMemoryStore({ roles: seedRoles = [], events: seedEvents = [] } = {}) {
  const roles = clone(seedRoles);
  const events = clone(seedEvents);
  const submissions = [];
  const users = [];
  const photos = [];

  return {
    name: "mock",
    ...catalog(roles, events),
    ...inbox(submissions),
    ...accounts(users),
    ...library(photos),
    async counts() {
      const byKind = {};
      for (const s of submissions) byKind[s.kind] = (byKind[s.kind] ?? 0) + 1;
      return { roles: roles.length, events: events.length, photos: photos.length, users: users.length, submissions: submissions.length, byKind };
    },
  };
}
