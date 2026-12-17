import { Router } from "express";

/* Read-only lists the site shows: roles and events. */
export function catalogRoutes(store) {
  const router = Router();
  const param = (v) => (typeof v === "string" ? v : "");

  router.get("/roles", async (req, res) => {
    const roles = await store.listRoles({
      category: param(req.query.category),
      mode: param(req.query.mode),
      q: param(req.query.q),
    });
    res.json({ roles, count: roles.length });
  });

  router.get("/roles/:id", async (req, res) => {
    const role = await store.getRole(req.params.id);
    if (!role) return res.status(404).json({ error: "not_found" });
    res.json({ role });
  });

  router.get("/events", async (req, res) => {
    const events = await store.listEvents({ type: param(req.query.type) });
    res.json({ events, count: events.length });
  });

  router.get("/events/:id", async (req, res) => {
    const event = await store.getEvent(req.params.id);
    if (!event) return res.status(404).json({ error: "not_found" });
    res.json({ event });
  });

  return router;
}
