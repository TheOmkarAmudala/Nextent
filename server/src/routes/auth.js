import express, { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { checkPassword, hashPassword } from "../lib/auth.js";
import { email, text, validate } from "../lib/validate.js";

const SIGNUP = { name: text(), email: email(), password: text(200) };
const LOGIN = { email: email(), password: text(200) };
const MIN_PASSWORD = 8;

/* Reads the bearer token and puts the signed-in user on req.user. */
export function readUser(store, tokens) {
  return async (req, res, next) => {
    const header = req.get("authorization") ?? "";
    const claims = header.startsWith("Bearer ") ? tokens.read(header.slice(7)) : null;
    req.user = claims ? await store.getUser(claims.sub) : null;
    next();
  };
}

export const requireUser = (req, res, next) =>
  req.user ? next() : res.status(401).json({ error: "unauthorized" });

export const requireAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: "unauthorized" });
  if (req.user.role !== "admin") return res.status(403).json({ error: "forbidden" });
  next();
};

export function authRoutes(store, tokens, { loginLimit = 10, ready = Promise.resolve() } = {}) {
  const router = Router();
  const body = express.json({ limit: "16kb" });
  /* Slows down password guessing: a few wrong tries per address per quarter hour. */
  const loginGuard = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: loginLimit,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "too_many_requests" },
  });

  const session = (user) => ({ token: tokens.issue(user), user });

  router.post("/register", body, async (req, res) => {
    const { values, errors } = validate(SIGNUP, req.body);
    if (!errors.password && values.password.length < MIN_PASSWORD) {
      errors.password = `Use at least ${MIN_PASSWORD} characters`;
    }
    if (Object.keys(errors).length) return res.status(400).json({ error: "invalid", fields: errors });
    const user = await store.createUser({
      name: values.name,
      email: values.email,
      passwordHash: hashPassword(values.password),
    });
    if (!user) return res.status(409).json({ error: "taken", fields: { email: "That email already has an account" } });
    res.status(201).json(session(user));
  });

  router.post("/login", loginGuard, body, async (req, res) => {
    await ready;
    const { values, ok } = validate(LOGIN, req.body);
    const found = ok ? await store.findLogin(values.email) : null;
    const good = found ? await checkPassword(values.password, found.passwordHash) : false;
    if (!good) return res.status(401).json({ error: "wrong_login" });
    const user = await store.getUser(found.id);
    res.json(session(user));
  });

  router.get("/me", requireUser, (req, res) => res.json({ user: req.user }));

  return router;
}
