import { timingSafeEqual } from "node:crypto";
import { Router } from "express";

const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

/* Lets the team read what came in. Switched off unless ADMIN_KEY is set. */
export function adminRoutes(store, adminKey) {
  const router = Router();

  router.use((req, res, next) => {
    if (!adminKey) return res.status(404).json({ error: "not_found" });
    if (!same(req.get("x-admin-key") ?? "", adminKey)) return res.status(401).json({ error: "unauthorized" });
    next();
  });

  router.get("/submissions", async (req, res) => {
    const kind = typeof req.query.kind === "string" ? req.query.kind : "";
    const submissions = await store.listSubmissions({ kind });
    res.json({ submissions, count: submissions.length });
  });

  return router;
}
