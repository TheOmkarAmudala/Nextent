import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { EVENTS, ROLES } from "../src/data/catalog.js";

const SITE = "https://nextent-iota.vercel.app";
let app;
beforeEach(() => {
  app = createApp({ adminKey: "test-key", postLimit: 1000 });
});

const application = {
  name: "Asha Rao",
  email: "asha@example.com",
  phone: "98765 43210",
  college: "Osmania University",
  year: "2nd year",
  city: "Hyderabad",
  role: ROLES[0].title,
  link: "",
  why: "I want to build things people use.",
  hours: "10 to 20",
  start: "Right away",
};
const pdf = (bytes = 1000) => ({ name: "cv.pdf", type: "application/pdf", size: bytes, data: Buffer.alloc(bytes, 1).toString("base64") });

describe("health and unknown routes", () => {
  it("answers on the health path", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ ok: true, store: "mock" });
  });

  it("answers 404 as JSON for routes that don't exist", async () => {
    const res = await request(app).get("/api/nope");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "not_found" });
  });
});

describe("roles", () => {
  it("lists every role", async () => {
    const res = await request(app).get("/api/roles");
    expect(res.body.count).toBe(ROLES.length);
    expect(res.body.roles[0]).toHaveProperty("title");
  });

  it("filters by category, mode and search", async () => {
    const design = await request(app).get("/api/roles?category=Design");
    expect(design.body.roles.every((r) => r.category === "Design")).toBe(true);
    const remote = await request(app).get("/api/roles?mode=Remote");
    expect(remote.body.roles.every((r) => r.mode === "Remote")).toBe(true);
    const all = await request(app).get("/api/roles?category=All&mode=Any%20mode");
    expect(all.body.count).toBe(ROLES.length);
    const search = await request(app).get(`/api/roles?q=${encodeURIComponent(ROLES[1].title.slice(0, 6))}`);
    expect(search.body.roles.map((r) => r.id)).toContain(ROLES[1].id);
  });

  it("returns one role, or 404", async () => {
    expect((await request(app).get(`/api/roles/${ROLES[0].id}`)).body.role.id).toBe(ROLES[0].id);
    expect((await request(app).get("/api/roles/missing")).status).toBe(404);
  });
});

describe("events", () => {
  it("lists and filters events", async () => {
    expect((await request(app).get("/api/events")).body.count).toBe(EVENTS.length);
    const type = EVENTS[0].type;
    const res = await request(app).get(`/api/events?type=${encodeURIComponent(type)}`);
    expect(res.body.events.length).toBeGreaterThan(0);
    expect(res.body.events.every((e) => e.type === type)).toBe(true);
  });

  it("returns one event, or 404", async () => {
    expect((await request(app).get(`/api/events/${EVENTS[0].id}`)).body.event.id).toBe(EVENTS[0].id);
    expect((await request(app).get("/api/events/missing")).status).toBe(404);
  });
});

describe("applications", () => {
  it("saves a full application with a resume and gives a reference", async () => {
    const res = await request(app).post("/api/applications").send({ ...application, cv: pdf() });
    expect(res.status).toBe(201);
    expect(res.body.reference).toMatch(/^Reference NXT-\d{4}$/);
  });

  it("accepts the program cohort and no resume", async () => {
    const res = await request(app).post("/api/applications").send({ ...application, role: "Program cohort" });
    expect(res.status).toBe(201);
  });

  it("names each field that is wrong", async () => {
    const res = await request(app)
      .post("/api/applications")
      .send({ ...application, email: "nope", phone: "123", year: "9th year", link: "www.x.com", why: "" });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.fields).sort()).toEqual(["email", "link", "phone", "why", "year"]);
  });

  it("turns away a resume that isn't PDF or Word, or is too big", async () => {
    const exe = await request(app).post("/api/applications").send({ ...application, cv: { ...pdf(), name: "cv.exe" } });
    expect(exe.body.fields.cv).toMatch(/PDF or Word/);
    const big = await request(app).post("/api/applications").send({ ...application, cv: pdf(5 * 1024 * 1024 + 10) });
    expect(big.body.fields.cv).toMatch(/5 MB/);
  });

  it("drops fields the form doesn't have", async () => {
    await request(app).post("/api/applications").send({ ...application, isAdmin: true });
    const res = await request(app).get("/api/admin/submissions?kind=application").set("x-admin-key", "test-key");
    expect(res.body.submissions[0].data).not.toHaveProperty("isAdmin");
  });
});

describe("other forms", () => {
  const cases = [
    ["/api/signups", { name: "A", email: "a@b.co", college: "X", year: "1st year", want: "Internships, Events" }],
    ["/api/enquiries/college", { name: "A", role: "Dean", college: "X", email: "a@b.co", phone: "9876543210", city: "Pune", size: "Under 1,000" }],
    ["/api/enquiries/startup", { company: "Acme", site: "https://acme.in", name: "A", email: "a@b.co", want: "Speaking", team: "1 to 10", city: "Pune" }],
    ["/api/messages", { name: "A", email: "a@b.co", who: "A student", msg: "Hello" }],
  ];

  it.each(cases)("%s saves a valid form", async (path, body) => {
    const res = await request(app).post(path).send(body);
    expect(res.status).toBe(201);
    expect(res.body.reference).toMatch(/^Reference NXT-\d{4}$/);
  });

  it.each(cases)("%s turns away an empty form", async (path) => {
    const res = await request(app).post(path).send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("invalid");
  });

  it("turns away a chip that isn't on the list", async () => {
    const res = await request(app).post("/api/signups").send({ ...cases[0][1], want: "Internships, Free pizza" });
    expect(res.body.fields.want).toBeDefined();
  });

  it("registers for an event and gives a pass", async () => {
    const res = await request(app)
      .post(`/api/events/${EVENTS[0].id}/registrations`)
      .send({ name: "A", email: "a@b.co", college: "X", year: "3rd year" });
    expect(res.status).toBe(201);
    expect(res.body.reference).toMatch(/^Pass NXT-\d{4}$/);
  });

  it("can't register for an event that doesn't exist", async () => {
    const res = await request(app).post("/api/events/missing/registrations").send({});
    expect(res.status).toBe(404);
  });

  it("answers broken JSON with 400 and huge bodies with 413", async () => {
    const bad = await request(app).post("/api/messages").set("content-type", "application/json").send("{oops");
    expect(bad.status).toBe(400);
    const huge = await request(app).post("/api/messages").send({ msg: "x".repeat(100_000) });
    expect(huge.status).toBe(413);
  });
});

describe("admin", () => {
  it("needs the right key", async () => {
    expect((await request(app).get("/api/admin/submissions")).status).toBe(401);
    expect((await request(app).get("/api/admin/submissions").set("x-admin-key", "wrong")).status).toBe(401);
  });

  it("lists what came in, newest first", async () => {
    await request(app).post("/api/messages").send({ name: "One", email: "a@b.co", who: "A student", msg: "1" });
    await request(app).post("/api/messages").send({ name: "Two", email: "a@b.co", who: "A student", msg: "2" });
    const res = await request(app).get("/api/admin/submissions").set("x-admin-key", "test-key");
    expect(res.body.count).toBe(2);
    expect(res.body.submissions[0].data.name).toBe("Two");
  });

  it("is switched off without a key", async () => {
    const open = createApp();
    expect((await request(open).get("/api/admin/submissions")).status).toBe(404);
  });
});

describe("security", () => {
  it("lets the website and its previews call the API", async () => {
    for (const origin of [SITE, "https://nextent-git-main-team.vercel.app", "http://localhost:5173"]) {
      const res = await request(app).get("/api/roles").set("Origin", origin);
      expect(res.headers["access-control-allow-origin"]).toBe(origin);
    }
  });

  it("doesn't let other sites call it", async () => {
    const res = await request(app).get("/api/roles").set("Origin", "https://evil.example");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("answers the browser's preflight", async () => {
    const res = await request(app)
      .options("/api/messages")
      .set("Origin", SITE)
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "content-type");
    expect(res.status).toBe(204);
  });

  it("sends safety headers", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("slows down someone sending too many forms", async () => {
    const limited = createApp({ postLimit: 2 });
    const body = { name: "A", email: "a@b.co", who: "A student", msg: "hi" };
    await request(limited).post("/api/messages").send(body);
    await request(limited).post("/api/messages").send(body);
    const third = await request(limited).post("/api/messages").send(body);
    expect(third.status).toBe(429);
    expect((await request(limited).get("/api/roles")).status).toBe(200);
  });
});
