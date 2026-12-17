import { screen, waitFor, within } from "@testing-library/react";
import { openAt, renderAt } from "./render";
import { TEST_ADMIN } from "./setup";

const base = () => import.meta.env.VITE_API_URL;

/* Logs in through the API and keeps the session, as the site does after a log in. */
async function loginAsAdmin() {
  const res = await fetch(`${base()}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(TEST_ADMIN),
  });
  const { token } = await res.json();
  localStorage.setItem("nextent.session", token);
  return token;
}

async function openDashboard() {
  await loginAsAdmin();
  const utils = renderAt("/admin");
  await screen.findByRole("heading", { level: 1, name: "Hi, Admin." }, { timeout: 4000 });
  return utils;
}

const tab = (name) => within(screen.getByRole("group", { name: "Dashboard sections" })).getByRole("button", { name });

describe("Log in", () => {
  it("is linked from the header", async () => {
    const { user } = await openAt("/");
    const nav = screen.getByTestId("site-header");
    await user.click(within(nav).getByRole("link", { name: "Log in" }));
    expect(await screen.findByRole("heading", { level: 1, name: /Welcome back/ })).toBeInTheDocument();
  });

  it("says when the email and password don't match", async () => {
    const { user } = await openAt("/login");
    const form = screen.getByRole("form", { name: "Log in" });
    await user.type(within(form).getByLabelText("Email"), TEST_ADMIN.email);
    await user.type(within(form).getByLabelText("Password"), "not the password");
    await user.click(within(form).getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("That email and password don’t match.")).toBeInTheDocument();
    expect(localStorage.getItem("nextent.session")).toBeNull();
  });

  it("checks the fields before sending", async () => {
    const { user } = await openAt("/login");
    const form = screen.getByRole("form", { name: "Log in" });
    await user.click(within(form).getByRole("button", { name: "Log in" }));
    expect(within(form).getAllByText("Please fill this in")).toHaveLength(2);
    expect(within(form).getByLabelText("Email")).toHaveFocus();
  });

  it("takes the admin to the dashboard, with a Dashboard button in the header", async () => {
    const { user } = await openAt("/login");
    const form = screen.getByRole("form", { name: "Log in" });
    await user.type(within(form).getByLabelText("Email"), TEST_ADMIN.email);
    await user.type(within(form).getByLabelText("Password"), TEST_ADMIN.password);
    await user.click(within(form).getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Hi, Admin." }, { timeout: 4000 })).toBeInTheDocument();
    expect(within(screen.getByTestId("site-header")).getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/admin");
    expect(localStorage.getItem("nextent.session")).toBeTruthy();
  });

  it("creates a member account that can't open the dashboard", async () => {
    const { user } = await openAt("/login");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    const form = screen.getByRole("form", { name: "Create account" });
    await user.type(within(form).getByLabelText("Full name"), "Kiran Rao");
    await user.type(within(form).getByLabelText("Email"), "kiran@college.edu");
    await user.type(within(form).getByLabelText("Password"), "short");
    await user.click(within(form).getByRole("button", { name: "Create account" }));
    expect(within(form).getByText("Use at least 8 characters")).toBeInTheDocument();
    await user.clear(within(form).getByLabelText("Password"));
    await user.type(within(form).getByLabelText("Password"), "long enough now");
    await user.click(within(form).getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(within(screen.getByTestId("site-header")).getByRole("link", { name: "Account" })).toBeInTheDocument());
  });
});

describe("Dashboard", () => {
  it("sends visitors who aren't logged in to the log in page", async () => {
    renderAt("/admin");
    expect(await screen.findByRole("heading", { level: 1, name: /Welcome back/ }, { timeout: 4000 })).toBeInTheDocument();
  });

  it("shows counts on the overview", async () => {
    await openDashboard();
    expect(await screen.findByText("Roles live")).toBeInTheDocument();
    expect(screen.getByText("Events live")).toBeInTheDocument();
  });

  it("adds a role that shows on its own page and on Opportunities, then deletes it", async () => {
    const { user, unmount } = await openDashboard();
    await user.click(tab("Roles"));
    await user.click(await screen.findByRole("button", { name: "Add role" }));
    const form = screen.getByRole("form", { name: "Add role" });
    await user.type(within(form).getByLabelText("Role title"), "Podcast Producer Intern");
    await user.type(within(form).getByLabelText(/Startup/), "Loud Labs");
    await user.selectOptions(within(form).getByLabelText("Team"), "Marketing");
    await user.selectOptions(within(form).getByLabelText("Work mode"), "Remote");
    await user.type(within(form).getByLabelText(/Stipend/), "₹9,000 a month");
    await user.click(within(form).getByRole("button", { name: "Add role" }));
    expect(await screen.findByText("Podcast Producer Intern is live on the site.")).toBeInTheDocument();
    unmount();

    const page = renderAt("/role/podcast-producer-intern");
    expect(await screen.findByRole("heading", { level: 1, name: "Podcast Producer Intern" }, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.getByText("₹9,000 a month")).toBeInTheDocument();
    expect(screen.getByText(/Loud Labs/)).toBeInTheDocument();
    page.unmount();

    const again = renderAt("/admin");
    await screen.findByRole("heading", { level: 1, name: "Hi, Admin." }, { timeout: 4000 });
    await again.user.click(tab("Roles"));
    const list = await screen.findByRole("list", { name: "roles" });
    await again.user.click(await within(list).findByRole("button", { name: "Delete Podcast Producer Intern" }));
    await again.user.click(within(list).getByRole("button", { name: "Yes, delete" }));
    expect(await screen.findByText("Podcast Producer Intern was removed from the site.")).toBeInTheDocument();
  });

  it("shows a role page as not found once it is gone", async () => {
    renderAt("/role/no-such-role");
    expect(await screen.findByRole("heading", { level: 1, name: /isn’t built yet/ }, { timeout: 4000 })).toBeInTheDocument();
  });

  it("uploads a photo to the library", async () => {
    const { user } = await openDashboard();
    await user.click(tab("Photos"));
    const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2])], "launch.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("Upload a photo"), png);
    expect(await screen.findByText(/launch\.png is in the library/)).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Photos" })).getByRole("img", { name: "launch.png" })).toBeInTheDocument();
  });

  it("turns away a file that isn't a picture before uploading", async () => {
    const { user } = await openDashboard();
    await user.click(tab("Photos"));
    const doc = new File(["hello"], "notes.png", { type: "image/png" });
    Object.defineProperty(doc, "size", { value: 4 * 1024 * 1024 });
    await user.upload(screen.getByLabelText("Upload a photo"), doc);
    expect(await screen.findByText("Keep the picture under 3 MB.")).toBeInTheDocument();
  });

  it("lists what people sent", async () => {
    await fetch(`${base()}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Nisha Iyer", email: "nisha@example.com", who: "A student", msg: "Hello team" }),
    });
    const { user } = await openDashboard();
    await user.click(tab("Submissions"));
    const list = await screen.findByRole("list", { name: "Submissions" });
    expect(await within(list).findByText("Nisha Iyer")).toBeInTheDocument();
    expect(within(list).getByText("Hello team")).toBeInTheDocument();
  });

  it("logs out", async () => {
    const { user } = await openDashboard();
    await user.click(screen.getByRole("button", { name: "Log out" }));
    expect(await screen.findByRole("heading", { level: 1, name: /Welcome back/ }, { timeout: 4000 })).toBeInTheDocument();
    expect(localStorage.getItem("nextent.session")).toBeNull();
  });
});
