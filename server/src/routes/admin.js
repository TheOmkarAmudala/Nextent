import express, { Router } from "express";
import { checkPhoto, checkPhotoField, EVENT_FIELDS, ROLE_FIELDS } from "../lib/admin-forms.js";
import { validate } from "../lib/validate.js";
import { requireAdmin } from "./auth.js";

const MAX_PHOTOS = 60;
const USER_ROLES = ["member", "admin"];

const invalid = (res, fields) => res.status(400).json({ error: "invalid", fields });
const missing = (res) => res.status(404).json({ error: "not_found" });

/* Checks a role or event form from the dashboard. */
function checked(fields, body) {
  const { values, errors } = validate(fields, body);
  checkPhotoField(values, errors);
  return { values, errors, ok: Object.keys(errors).length === 0 };
}

/* Create, edit and delete for one kind of listing: roles or events. */
function listing(router, path, fields, ops) {
  router.post(`/${path}`, async (req, res) => {
    const { values, errors, ok } = checked(fields, req.body);
    if (!ok) return invalid(res, errors);
    res.status(201).json({ item: await ops.create(values) });
  });

  router.put(`/${path}/:id`, async (req, res) => {
    const { values, errors, ok } = checked(fields, req.body);
    if (!ok) return invalid(res, errors);
    const item = await ops.update(req.params.id, values);
    if (!item) return missing(res);
    res.json({ item });
  });

  router.delete(`/${path}/:id`, async (req, res) => {
    if (!(await ops.remove(req.params.id))) return missing(res);
    res.status(204).end();
  });
}

/* Everything the dashboard does. Only signed-in admins get through. */
export function adminRoutes(store) {
  const router = Router();
  router.use(requireAdmin);
  router.use(express.json({ limit: "5mb" }));

  router.get("/stats", async (req, res) => res.json(await store.counts()));

  listing(router, "roles", ROLE_FIELDS, {
    create: (v) => store.createRole(v),
    update: (id, v) => store.updateRole(id, v),
    remove: (id) => store.deleteRole(id),
  });
  listing(router, "events", EVENT_FIELDS, {
    create: (v) => store.createEvent(v),
    update: (id, v) => store.updateEvent(id, v),
    remove: (id) => store.deleteEvent(id),
  });

  router.get("/photos", async (req, res) => {
    const photos = await store.listPhotos();
    res.json({ photos, count: photos.length });
  });

  router.post("/photos", async (req, res) => {
    const found = checkPhoto(req.body);
    if (!found.ok) return invalid(res, { photo: found.error });
    if ((await store.counts()).photos >= MAX_PHOTOS) {
      return invalid(res, { photo: `Delete a photo first. The library holds up to ${MAX_PHOTOS}.` });
    }
    const photo = await store.addPhoto(found.photo);
    res.status(201).json({ photo: { ...photo, url: `/api/photos/${photo.id}` } });
  });

  router.delete("/photos/:id", async (req, res) => {
    if (!(await store.deletePhoto(req.params.id))) return missing(res);
    res.status(204).end();
  });

  router.get("/submissions", async (req, res) => {
    const kind = typeof req.query.kind === "string" ? req.query.kind : "";
    const submissions = await store.listSubmissions({ kind });
    res.json({ submissions, count: submissions.length });
  });

  router.delete("/submissions/:id", async (req, res) => {
    if (!(await store.deleteSubmission(req.params.id))) return missing(res);
    res.status(204).end();
  });

  router.get("/users", async (req, res) => {
    const users = await store.listUsers();
    res.json({ users, count: users.length });
  });

  router.put("/users/:id/role", async (req, res) => {
    const role = req.body?.role;
    if (!USER_ROLES.includes(role)) return invalid(res, { role: "Pick member or admin" });
    if (req.params.id === req.user.id && role !== "admin") {
      return invalid(res, { role: "You can’t remove your own admin access" });
    }
    const user = await store.setUserRole(req.params.id, role);
    if (!user) return missing(res);
    res.json({ user });
  });

  return router;
}
