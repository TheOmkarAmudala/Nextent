import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { EVENTS, ROLES } from "./data/catalog.js";
import { adminRoutes } from "./routes/admin.js";
import { catalogRoutes } from "./routes/catalog.js";
import { formRoutes } from "./routes/forms.js";
import { createMemoryStore } from "./store/memory.js";

export const DEFAULT_ORIGINS = ["https://nextent-iota.vercel.app"];
/* Vercel preview builds of the site, and the local dev server. */
const PREVIEW = /^https:\/\/nextent-[a-z0-9-]+\.vercel\.app$/;
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function createApp({
  store = createMemoryStore({ roles: ROLES, events: EVENTS }),
  origins = DEFAULT_ORIGINS,
  adminKey = "",
  postLimit = 20,
} = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, done) =>
        done(null, !origin || origins.includes(origin) || PREVIEW.test(origin) || LOCAL.test(origin)),
      allowedHeaders: ["Content-Type", "x-admin-key"],
      maxAge: 86400,
    }),
  );

  app.get("/", (req, res) => res.json({ name: "NextENT API", health: "/api/health" }));
  app.get("/api/health", (req, res) =>
    res.json({ ok: true, store: store.name, time: new Date().toISOString() }),
  );

  const api = express.Router();
  api.use(
    rateLimit({
      windowMs: 10 * 60 * 1000,
      limit: postLimit,
      skip: (req) => req.method !== "POST",
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "too_many_requests" },
    }),
  );
  api.use(catalogRoutes(store));
  api.use(formRoutes(store));
  api.use("/admin", adminRoutes(store, adminKey));
  app.use("/api", api);

  app.use((req, res) => res.status(404).json({ error: "not_found" }));

  // Express needs all four arguments to treat this as the error handler.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === "entity.too.large") return res.status(413).json({ error: "too_large" });
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "bad_json" });
    console.error(err);
    res.status(500).json({ error: "server_error" });
  });

  return app;
}
