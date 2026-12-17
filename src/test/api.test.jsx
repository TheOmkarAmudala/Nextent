import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { openAt } from "./render";

const realFetch = globalThis.fetch;
afterEach(() => vi.restoreAllMocks());

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function fillContact(user) {
  const form = screen.getByRole("form", { name: "Contact NextENT" });
  await user.type(within(form).getByLabelText("Full name"), "Meera Shah");
  await user.type(within(form).getByLabelText("Email"), "meera@college.edu");
  await user.selectOptions(within(form).getByLabelText("I am"), "A student");
  await user.type(within(form).getByLabelText("Message"), "When is the next cohort?");
  return form;
}

describe("Talking to the API", () => {
  it("sends the contact form to the messages route and shows the server's reference", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation((...args) => realFetch(...args));
    const { user } = await openAt("/contact");
    const form = await fillContact(user);
    await user.click(within(form).getByRole("button", { name: "Send message" }));
    const done = await screen.findByTestId("form-success");
    expect(within(done).getByText(/^Reference NXT-\d{4}$/)).toBeInTheDocument();
    const [url, init] = spy.mock.calls.find(([u]) => String(u).endsWith("/api/messages"));
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ name: "Meera Shah", email: "meera@college.edu", who: "A student", msg: "When is the next cohort?" });
    expect(url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/api\/messages$/);
  });

  it("keeps the form and explains when the server can't be reached", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    const { user } = await openAt("/contact");
    const form = await fillContact(user);
    await user.click(within(form).getByRole("button", { name: "Send message" }));
    expect(await within(form).findByText(/couldn’t reach the server/)).toBeInTheDocument();
    expect(within(form).getByRole("button", { name: "Send message" })).toBeEnabled();
    expect(within(form).getByLabelText("Full name")).toHaveValue("Meera Shah");
    expect(screen.queryByTestId("form-success")).not.toBeInTheDocument();
  });

  it("shows the problem the server found next to the field", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(json(400, { error: "invalid", fields: { email: "Use your college email" } }));
    const { user } = await openAt("/contact");
    const form = await fillContact(user);
    await user.click(within(form).getByRole("button", { name: "Send message" }));
    expect(await within(form).findByText("Use your college email")).toBeInTheDocument();
    expect(within(form).getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(within(form).getByLabelText("Email")).toHaveFocus();
  });

  it("asks for patience when too many forms are sent", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(json(429, { error: "too_many_requests" }));
    const { user } = await openAt("/contact");
    const form = await fillContact(user);
    await user.click(within(form).getByRole("button", { name: "Send message" }));
    expect(await within(form).findByText(/Wait a few minutes/)).toBeInTheDocument();
  });

  it("says the first send can take a while when the server is waking up", async () => {
    let answer;
    vi.spyOn(globalThis, "fetch").mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    const { user } = await openAt("/contact");
    const form = await fillContact(user);
    await user.click(within(form).getByRole("button", { name: "Send message" }));
    expect(within(form).getByRole("button", { name: "Sending…" })).toBeDisabled();
    expect(await within(form).findByText(/can take up to a minute/, {}, { timeout: 6000 })).toBeInTheDocument();
    answer(json(201, { ok: true, reference: "Reference NXT-1234" }));
    const done = await screen.findByTestId("form-success");
    expect(within(done).getByText("Reference NXT-1234")).toBeInTheDocument();
  }, 10_000);

  it("turns away a resume over 5 MB before sending it", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation((...args) => realFetch(...args));
    const { user } = await openAt("/apply?role=frontend");
    await user.type(screen.getByLabelText("Full name"), "Asha Rao");
    await user.type(screen.getByLabelText("Email"), "asha@college.edu");
    await user.type(screen.getByLabelText("Phone"), "9876543210");
    await user.type(screen.getByLabelText("College"), "JNTU Hyderabad");
    await user.selectOptions(screen.getByLabelText("Year of study"), "3rd year");
    await user.type(screen.getByLabelText("City"), "Hyderabad");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    const big = new File(["x"], "cv.pdf", { type: "application/pdf" });
    Object.defineProperty(big, "size", { value: 6 * 1024 * 1024 });
    await user.upload(await screen.findByLabelText("Upload your resume"), big);
    expect(screen.getByText("Keep the file under 5 MB")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Why do you want this?"), "To build things.");
    await user.selectOptions(screen.getByLabelText("Hours you can give each week"), "Full time");
    await user.selectOptions(screen.getByLabelText("When can you start?"), "In a month");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("button", { name: "Submit application" }));
    expect(await screen.findByText("Keep the file under 5 MB")).toBeInTheDocument();
    expect(spy.mock.calls.some(([u]) => String(u).endsWith("/api/applications"))).toBe(false);
  });

  it("updates the role list from the API", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((url, init) =>
      String(url).endsWith("/api/roles")
        ? Promise.resolve(json(200, { roles: [{ id: "new", title: "Growth Intern", category: "Marketing", location: "Pune", mode: "Remote", initials: "GI" }], count: 1 }))
        : realFetch(url, init),
    );
    await openAt("/opportunities");
    await waitFor(() => expect(screen.getByTestId("role-count")).toHaveTextContent(/^1 role$/));
    expect(screen.getByText("Growth Intern")).toBeInTheDocument();
  });

  it("keeps the bundled roles when the API is down", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    await openAt("/opportunities");
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.getByTestId("role-count")).toHaveTextContent(/^8 roles/);
  });
});
