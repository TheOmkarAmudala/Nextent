import { createApp, DEFAULT_ORIGINS } from "./app.js";

const list = (v) => String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const origins = list(process.env.CORS_ORIGINS);
const port = Number(process.env.PORT) || 4000;

const app = createApp({
  origins: origins.length ? origins : DEFAULT_ORIGINS,
  admin: { email: process.env.ADMIN_EMAIL ?? "", password: process.env.ADMIN_PASSWORD ?? "" },
  authSecret: process.env.AUTH_SECRET ?? "",
});

app.listen(port, () => process.stdout.write(`NextENT API listening on ${port}\n`));
