import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { checkPassword, hashPassword, tokenMaker } from "../src/lib/auth.js";

/* Made up for the tests. The real admin account comes from the server's environment. */
const ADMIN = { email: "admin@test.local", password: "correct horse battery" };
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]).toString("base64");

let app;
beforeEach(() => {
  app = createApp({ admin: ADMIN, postLimit: 1000, loginLimit: 1000 });
});

const login = async (who = ADMIN) => (await request(app).post("/api/auth/login").send(who)).body.token;
const bearer = (token) => ({ Authorization: `Bearer ${token}` });
const asAdmin = async () => bearer(await login());

const role = {
  title: "Video Editor Intern",
  category: "Marketing",
  location: "Hyderabad",
  mode: "Hybrid",
  company: "Reel Labs",
  duration: "2 months",
  stipend: "₹8,000 a month",
  applyBy: "20 Jan 2027",
  about: "Cut short videos for our launches.",
};
const event = {
  title: "Design Jam",
  type: "Workshop",
  caption: "A Saturday of quick design sprints",
  about: "Bring a laptop.",
  date: "24 Jan 2027",
  venue: "T-Hub, Hyderabad",
  image: "workshop",
};

describe("passwords and tokens", () => {
  it("hashes passwords and never keeps them as typed", async () => {
    const stored = hashPassword("hunter2hunter2");
    expect(stored).not.toContain("hunter2");
    expect(await checkPassword("hunter2hunter2", stored)).toBe(true);
    expect(await checkPassword("hunter3hunter3", stored)).toBe(false);
  });

  it("rejects tokens that were changed or have run out", () => {
    const tokens = tokenMaker("secret", 60);
    const token = tokens.issue({ id: "u1", role: "admin" });
    expect(tokens.read(token)).toMatchObject({ sub: "u1", role: "admin" });
    expect(tokens.read(`${token}x`)).toBeNull();
    expect(tokenMaker("other").read(token)).toBeNull();
    expect(tokenMaker("secret", -1).read(tokenMaker("secret", -1).issue({ id: "u1" }))).toBeNull();
  });
});

describe("log in", () => {
  it("lets the admin from the environment log in", async () => {
    const res = await request(app).post("/api/auth/login").send(ADMIN);
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: ADMIN.email, role: "admin" });
    expect(res.body.user).not.toHaveProperty("passwordHash");
    const me = await request(app).get("/api/auth/me").set(bearer(res.body.token));
    expect(me.body.user.role).toBe("admin");
  });

  it("takes the email in any case", async () => {
    const res = await request(app).post("/api/auth/login").send({ ...ADMIN, email: "ADMIN@Test.Local" });
    expect(res.status).toBe(200);
  });

  it("says the same thing for a wrong password and an unknown email", async () => {
    const wrong = await request(app).post("/api/auth/login").send({ ...ADMIN, password: "nope nope nope" });
    const unknown = await request(app).post("/api/auth/login").send({ email: "who@x.co", password: "whatever1" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it("has no admin when the environment sets none", async () => {
    const open = createApp();
    expect((await request(open).post("/api/auth/login").send(ADMIN)).status).toBe(401);
  });

  it("slows down repeated wrong passwords", async () => {
    const guarded = createApp({ admin: ADMIN, loginLimit: 3 });
    const bad = { ...ADMIN, password: "wrong password" };
    for (let i = 0; i < 3; i += 1) await request(guarded).post("/api/auth/login").send(bad);
    const res = await request(guarded).post("/api/auth/login").send(ADMIN);
    expect(res.status).toBe(429);
  });

  it("needs a token for me", async () => {
    expect((await request(app).get("/api/auth/me")).status).toBe(401);
    expect((await request(app).get("/api/auth/me").set(bearer("made.up"))).status).toBe(401);
  });
});

describe("create account", () => {
  const person = { name: "Ravi Kumar", email: "ravi@example.com", password: "longenough" };

  it("makes a member account and logs them in", async () => {
    const res = await request(app).post("/api/auth/register").send(person);
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: "Ravi Kumar", role: "member" });
    expect((await request(app).post("/api/auth/login").send(person)).status).toBe(200);
  });

  it("can't make itself an admin", async () => {
    const res = await request(app).post("/api/auth/register").send({ ...person, role: "admin" });
    expect(res.body.user.role).toBe("member");
  });

  it("checks the fields and refuses a taken email", async () => {
    const short = await request(app).post("/api/auth/register").send({ ...person, password: "short" });
    expect(short.body.fields.password).toMatch(/8 characters/);
    await request(app).post("/api/auth/register").send(person);
    const again = await request(app).post("/api/auth/register").send({ ...person, email: "RAVI@example.com" });
    expect(again.status).toBe(409);
  });

  it("keeps members out of the dashboard", async () => {
    const token = (await request(app).post("/api/auth/register").send(person)).body.token;
    expect((await request(app).get("/api/admin/stats").set(bearer(token))).status).toBe(403);
    expect((await request(app).get("/api/admin/stats")).status).toBe(401);
  });
});

describe("dashboard: roles and events", () => {
  it("adds a role that the site lists and people can apply to", async () => {
    const headers = await asAdmin();
    const made = await request(app).post("/api/admin/roles").set(headers).send(role);
    expect(made.status).toBe(201);
    expect(made.body.item).toMatchObject({ id: "video-editor-intern", initials: "VE", company: "Reel Labs" });

    const list = await request(app).get("/api/roles?category=Marketing");
    expect(list.body.roles[0].title).toBe("Video Editor Intern");

    const apply = await request(app).post("/api/applications").send({
      name: "Asha Rao",
      email: "asha@example.com",
      phone: "9876543210",
      college: "Osmania University",
      year: "2nd year",
      city: "Hyderabad",
      role: role.title,
      why: "I edit videos.",
      hours: "10 to 20",
      start: "Right away",
    });
    expect(apply.status).toBe(201);
  });

  it("edits and deletes a role", async () => {
    const headers = await asAdmin();
    const { id } = (await request(app).post("/api/admin/roles").set(headers).send(role)).body.item;
    const edited = await request(app).put(`/api/admin/roles/${id}`).set(headers).send({ ...role, stipend: "₹10,000" });
    expect(edited.body.item.stipend).toBe("₹10,000");
    expect((await request(app).delete(`/api/admin/roles/${id}`).set(headers)).status).toBe(204);
    expect((await request(app).get(`/api/roles/${id}`)).status).toBe(404);
    expect((await request(app).delete(`/api/admin/roles/${id}`).set(headers)).status).toBe(404);
  });

  it("keeps ids unique and checks the fields", async () => {
    const headers = await asAdmin();
    await request(app).post("/api/admin/roles").set(headers).send(role);
    const second = await request(app).post("/api/admin/roles").set(headers).send(role);
    expect(second.body.item.id).toBe("video-editor-intern-2");
    const bad = await request(app)
      .post("/api/admin/roles")
      .set(headers)
      .send({ ...role, category: "Spying", photo: "https://elsewhere.example/x.jpg" });
    expect(Object.keys(bad.body.fields).sort()).toEqual(["category", "photo"]);
  });

  it("stops applications to a role once it is removed", async () => {
    const headers = await asAdmin();
    const roles = (await request(app).get("/api/roles")).body.roles;
    await request(app).delete(`/api/admin/roles/${roles[0].id}`).set(headers);
    const res = await request(app).post("/api/applications").send({ role: roles[0].title });
    expect(res.body.fields.role).toBeTruthy();
  });

  it("adds, edits and deletes an event that people can register for", async () => {
    const headers = await asAdmin();
    const made = await request(app).post("/api/admin/events").set(headers).send(event);
    const { id } = made.body.item;
    expect(made.body.item).toMatchObject({ id: "design-jam", venue: "T-Hub, Hyderabad" });
    const pass = await request(app)
      .post(`/api/events/${id}/registrations`)
      .send({ name: "Asha", email: "a@b.co", college: "OU", year: "1st year" });
    expect(pass.status).toBe(201);
    const edited = await request(app).put(`/api/admin/events/${id}`).set(headers).send({ ...event, image: "" });
    expect(edited.body.item.image).toBe("stage");
    expect((await request(app).delete(`/api/admin/events/${id}`).set(headers)).status).toBe(204);
  });
});

describe("dashboard: photos", () => {
  it("uploads a picture the site can show, then deletes it", async () => {
    const headers = await asAdmin();
    const up = await request(app).post("/api/admin/photos").set(headers).send({ name: "jam.png", type: "image/png", data: PNG });
    expect(up.status).toBe(201);
    const { url } = up.body.photo;

    const img = await request(app).get(url).set("Origin", "https://nextent-iota.vercel.app");
    expect(img.status).toBe(200);
    expect(img.headers["content-type"]).toBe("image/png");
    expect(img.headers["cross-origin-resource-policy"]).toBe("cross-origin");

    const withPhoto = await request(app).post("/api/admin/events").set(headers).send({ ...event, photo: url });
    expect(withPhoto.body.item.photo).toBe(url);

    expect((await request(app).get("/api/admin/photos").set(headers)).body.count).toBe(1);
    expect((await request(app).delete(`/api/admin/photos/${up.body.photo.id}`).set(headers)).status).toBe(204);
    expect((await request(app).get(url)).status).toBe(404);
  });

  it("turns away files that aren't pictures", async () => {
    const headers = await asAdmin();
    const fake = Buffer.from("<svg onload=alert(1)>").toString("base64");
    const svg = await request(app).post("/api/admin/photos").set(headers).send({ name: "x.svg", type: "image/svg+xml", data: fake });
    expect(svg.body.fields.photo).toMatch(/JPG, PNG or WebP/);
    const lie = await request(app).post("/api/admin/photos").set(headers).send({ name: "x.png", type: "image/png", data: fake });
    expect(lie.body.fields.photo).toMatch(/isn’t a picture/);
  });
});

describe("dashboard: submissions, users and stats", () => {
  it("lists and deletes what came in, newest first", async () => {
    const headers = await asAdmin();
    await request(app).post("/api/messages").send({ name: "One", email: "a@b.co", who: "A student", msg: "1" });
    await request(app).post("/api/messages").send({ name: "Two", email: "a@b.co", who: "A student", msg: "2" });
    const res = await request(app).get("/api/admin/submissions").set(headers);
    expect(res.body.count).toBe(2);
    expect(res.body.submissions[0].data.name).toBe("Two");
    await request(app).delete(`/api/admin/submissions/${res.body.submissions[0].id}`).set(headers);
    expect((await request(app).get("/api/admin/submissions").set(headers)).body.count).toBe(1);
  });

  it("counts everything", async () => {
    const headers = await asAdmin();
    await request(app).post("/api/signups").send({ name: "A", email: "a@b.co", college: "OU", year: "1st year" });
    const stats = (await request(app).get("/api/admin/stats").set(headers)).body;
    expect(stats).toMatchObject({ users: 1, submissions: 1, byKind: { signup: 1 } });
    expect(stats.roles).toBeGreaterThan(0);
  });

  it("makes a member an admin, but won't let an admin remove themselves", async () => {
    const headers = await asAdmin();
    const member = (await request(app).post("/api/auth/register").send({ name: "M", email: "m@x.co", password: "longenough" })).body.user;
    const users = (await request(app).get("/api/admin/users").set(headers)).body.users;
    expect(users.every((u) => !("passwordHash" in u))).toBe(true);
    const promoted = await request(app).put(`/api/admin/users/${member.id}/role`).set(headers).send({ role: "admin" });
    expect(promoted.body.user.role).toBe("admin");
    const me = users.find((u) => u.role === "admin" && u.email === ADMIN.email);
    const self = await request(app).put(`/api/admin/users/${me.id}/role`).set(headers).send({ role: "member" });
    expect(self.status).toBe(400);
  });
});

describe("browser access", () => {
  it("lets the site send the token", async () => {
    const res = await request(app)
      .options("/api/auth/me")
      .set("Origin", "https://nextent-iota.vercel.app")
      .set("Access-Control-Request-Method", "GET")
      .set("Access-Control-Request-Headers", "authorization");
    expect(res.headers["access-control-allow-headers"]).toMatch(/Authorization/);
  });
});
