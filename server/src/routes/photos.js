import { Router } from "express";

/* Serves pictures uploaded from the dashboard, so the site can show them. */
export function photoRoutes(store) {
  const router = Router();
  router.get("/photos/:id", async (req, res) => {
    const photo = await store.getPhoto(req.params.id);
    if (!photo) return res.status(404).json({ error: "not_found" });
    res.set({
      "Content-Type": photo.type,
      "Content-Length": String(photo.size),
      "Cache-Control": "public, max-age=86400, immutable",
      "Cross-Origin-Resource-Policy": "cross-origin",
    });
    res.end(photo.bytes);
  });
  return router;
}
