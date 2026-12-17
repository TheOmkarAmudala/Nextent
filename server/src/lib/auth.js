import { createHmac, randomBytes, scrypt, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LEN = 64;
const WEEK = 7 * 24 * 60 * 60;

const scryptAsync = (password, salt) =>
  new Promise((resolve, reject) =>
    scrypt(password, salt, KEY_LEN, (err, key) => (err ? reject(err) : resolve(key))),
  );

/* Passwords are kept only as a salted scrypt hash: "scrypt$<salt>$<hash>". */
export function hashPassword(password) {
  const salt = randomBytes(16).toString("base64url");
  const key = scryptSync(String(password), salt, KEY_LEN).toString("base64url");
  return `scrypt$${salt}$${key}`;
}

export async function checkPassword(password, stored) {
  const [scheme, salt, key] = String(stored ?? "").split("$");
  if (scheme !== "scrypt" || !salt || !key) return false;
  const want = Buffer.from(key, "base64url");
  const got = await scryptAsync(String(password), salt);
  return want.length === got.length && timingSafeEqual(want, got);
}

/* Signed session tokens: base64url(JSON payload) + "." + HMAC-SHA256 of it. */
export function tokenMaker(secret, ttlSeconds = WEEK) {
  const key = secret || randomBytes(32).toString("hex");
  const sign = (body) => createHmac("sha256", key).update(body).digest("base64url");

  return {
    issue(user) {
      const payload = { sub: user.id, role: user.role, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
      const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
      return `${body}.${sign(body)}`;
    },
    read(token) {
      const [body, mac] = String(token ?? "").split(".");
      if (!body || !mac) return null;
      const want = Buffer.from(sign(body));
      const got = Buffer.from(mac);
      if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
      try {
        const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
        return payload.exp > Date.now() / 1000 ? payload : null;
      } catch {
        return null;
      }
    },
  };
}
