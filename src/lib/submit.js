/* The one place where form data leaves the browser. No backend is connected yet,
   so this resolves after a short pause. Replace the body with a fetch() to your
   API, email service or database when one is ready. */
export async function submitForm(kind, data) {
  await new Promise((resolve) => setTimeout(resolve, 250));
  return { ok: true, kind, received: Object.keys(data).length };
}
