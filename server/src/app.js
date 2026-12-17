import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { EVENTS, ROLES } from "./data/catalog.js";
import { hashPassword, tokenMaker } from "./lib/auth.js";
import { adminRoutes } from "./routes/admin.js";
import { authRoutes, readUser } from "./routes/auth.js";
import { catalogRoutes } from "./routes/catalog.js";
import { formRoutes } from "./routes/forms.js";
import { photoRoutes } from "./routes/photos.js";
import { createMemoryStore } from "./store/memory.js";

export const DEFAULT_ORIGINS = ["https://nextent-iota.vercel.app"];
/* Vercel preview builds of the site, and the local dev server. */
const PREVIEW = /^https:\/\/nextent-[a-z0-9-]+\.vercel\.app$/;
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function createApp({
  store = createMemoryStore({ roles: ROLES, events: EVENTS }),
  origins = DEFAULT_ORIGINS,
  admin = {},
  authSecret = "",
  postLimit = 20,
  loginLimit = 10,
} = {}) {
  const tokens = tokenMaker(authSecret);
  /* The admin account comes from the environment each time the server starts. */
  const ready =
    admin.email && admin.password
      ? store.upsertAdmin({ name: admin.name || "Admin", email: admin.email, passwordHash: hashPassword(admin.password) })
      : Promise.resolve();

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, done) =>
        done(null, !origin || origins.includes(origin) || PREVIEW.test(origin) || LOCAL.test(origin)),
      allowedHeaders: ["Content-Type", "Authorization"],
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
      /* The dashboard and log in have their own rules. */
      skip: (req) => req.method !== "POST" || req.path.startsWith("/admin/") || req.path === "/auth/login",
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "too_many_requests" },
    }),
  );
  api.use(readUser(store, tokens));
  api.use(catalogRoutes(store));
  api.use(photoRoutes(store));
  api.use(formRoutes(store));
  api.use("/auth", authRoutes(store, tokens, { loginLimit, ready }));
  api.use("/admin", adminRoutes(store));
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
