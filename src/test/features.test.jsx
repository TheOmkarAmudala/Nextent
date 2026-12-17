import { screen, waitFor, within } from "@testing-library/react";
import { openAt, renderAt } from "./render";
import { setReducedMotion } from "./setup";

const roleCount = () => screen.getByTestId("role-count").textContent;
const articles = (el) => within(el).queryAllByRole("article");

describe("Opportunities", () => {
  it("lists all eight roles to start", async () => {
    await openAt("/opportunities");
    expect(roleCount()).toMatch(/^8 roles/);
  });

  it("filters by category and work mode together", async () => {
    const { user } = await openAt("/opportunities");
    const category = screen.getByRole("group", { name: "Category" });
    const mode = screen.getByRole("group", { name: "Work mode" });
    await user.click(within(category).getByRole("button", { name: "Engineering" }));
    expect(within(category).getByRole("button", { name: "Engineering" })).toHaveAttribute("aria-pressed", "true");
    expect(roleCount()).toMatch(/^3 roles/);
    await user.click(within(mode).getByRole("button", { name: "Remote" }));
    expect(roleCount()).toMatch(/^1 role/);
    await waitFor(() => expect(screen.getByRole("link", { name: "Frontend Developer Intern" })).toBeInTheDocument());
  });

  it("searches by text and shows a message when nothing matches", async () => {
    const { user } = await openAt("/opportunities");
    const search = screen.getByRole("searchbox", { name: "Search roles" });
    await user.type(search, "growth");
    expect(roleCount()).toMatch(/^1 role/);
    await user.clear(search);
    await user.type(search, "astronaut");
    expect(screen.getByText("No roles match. Try another filter.")).toBeInTheDocument();
  });

  it("links each card to its role page and its application", async () => {
    await openAt("/opportunities");
    expect(screen.getByRole("link", { name: "Data Analyst Intern" })).toHaveAttribute("href", "/role/data");
    const applyLinks = screen.getAllByRole("link", { name: /Apply now/ });
    expect(applyLinks.map((a) => a.getAttribute("href"))).toContain("/apply?role=data");
  });
});

describe("Role page", () => {
  it("saves the role and links to its application", async () => {
    const { user } = await openAt("/role/frontend");
    const save = screen.getByRole("button", { name: "Save role" });
    expect(save).toHaveAttribute("aria-pressed", "false");
    await user.click(save);
    expect(screen.getByRole("button", { name: "Saved ✓" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Saved ✓" }));
    expect(screen.getByRole("button", { name: "Save role" })).toBeInTheDocument();
    const apply = screen.getAllByRole("link", { name: /Apply now/ }).map((a) => a.getAttribute("href"));
    expect(apply).toContain("/apply?role=frontend");
    expect(screen.getByRole("heading", { name: "Similar roles" })).toBeInTheDocument();
  });
});

async function fillStepOne(user, name = "Asha Rao") {
  await user.type(screen.getByLabelText("Full name"), name);
  await user.type(screen.getByLabelText("Email"), "asha@college.edu");
  await user.type(screen.getByLabelText("Phone"), "9876543210");
  await user.type(screen.getByLabelText("College"), "JNTU Hyderabad");
  await user.selectOptions(screen.getByLabelText("Year of study"), "3rd year");
  await user.type(screen.getByLabelText("City"), "Hyderabad");
}

describe("Apply", () => {
  it("blocks step one until every field is filled", async () => {
    const { user } = await openAt("/apply");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getAllByRole("alert")).toHaveLength(6);
    expect(screen.getByLabelText("Full name")).toHaveFocus();
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("About you");
  });

  it("explains a bad email and a short phone number", async () => {
    const { user } = await openAt("/apply");
    await user.type(screen.getByLabelText("Email"), "asha@");
    await user.type(screen.getByLabelText("Phone"), "12345");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Check the email address")).toBeInTheDocument();
    expect(screen.getByText("Add a 10 digit number")).toBeInTheDocument();
  });

  it("walks through all three steps, reviews and sends", async () => {
    const { user } = await openAt("/apply?role=data");
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("Apply for Data Analyst Intern");
    await fillStepOne(user);
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await waitFor(() => expect(screen.getByLabelText("Role")).toHaveValue("Data Analyst Intern"));
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Your work");

    await user.type(screen.getByLabelText(/Portfolio, GitHub or LinkedIn link/), "github.com/asha");
    await user.upload(screen.getByLabelText("Upload your resume"), new File(["cv"], "asha-cv.pdf", { type: "application/pdf" }));
    expect(screen.getByText("asha-cv.pdf")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Why do you want this?"), "I want to work with real data.");
    await user.selectOptions(screen.getByLabelText("Hours you can give each week"), "10 to 20");
    await user.selectOptions(screen.getByLabelText("When can you start?"), "Right away");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Start the link with https://")).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Portfolio, GitHub or LinkedIn link/));
    await user.type(screen.getByLabelText(/Portfolio, GitHub or LinkedIn link/), "https://github.com/asha");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    const review = await screen.findByTestId("review");
    expect(within(review).getAllByRole("term")).toHaveLength(12);
    expect(within(review).getByText("asha@college.edu")).toBeInTheDocument();
    expect(within(review).getByText("asha-cv.pdf")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Back" }));
    await waitFor(() => expect(screen.getByLabelText("Why do you want this?")).toHaveValue("I want to work with real data."));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await user.click(await screen.findByRole("button", { name: "Submit application" }));
    const done = await screen.findByTestId("form-success");
    expect(within(done).getByRole("heading", { name: "Application sent, Asha." })).toBeInTheDocument();
    expect(within(done).getByText(/^Reference NXT-\d{4}$/)).toBeInTheDocument();
  });

  it("shows Not added for an empty optional field", async () => {
    const { user } = await openAt("/apply?role=frontend");
    await fillStepOne(user);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => screen.getByLabelText("Why do you want this?"));
    await user.type(screen.getByLabelText("Why do you want this?"), "To build things.");
    await user.selectOptions(screen.getByLabelText("Hours you can give each week"), "Full time");
    await user.selectOptions(screen.getByLabelText("When can you start?"), "In a month");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    const review = await screen.findByTestId("review");
    expect(within(review).getAllByText("Not added")).toHaveLength(2);
  });

  it("applies to the program cohort from the program page", async () => {
    const { user } = await openAt("/apply?track=program");
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("Apply to the next cohort");
    expect(screen.getByRole("link", { name: /Back to the program/ })).toHaveAttribute("href", "/program");
    await fillStepOne(user);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getByLabelText("Role")).toHaveValue("Program cohort"));
  });
});

describe("Events", () => {
  it("filters events by type", async () => {
    const { user } = await openAt("/events");
    const grid = screen.getByTestId("event-grid");
    expect(articles(grid)).toHaveLength(6);
    await user.click(within(screen.getByRole("group", { name: "Event type" })).getByRole("button", { name: "Hackathon" }));
    await waitFor(() => expect(articles(grid)).toHaveLength(1));
    expect(within(grid).getByRole("link", { name: "Campus Hackathon" })).toHaveAttribute("href", "/event/campus-hackathon");
  });

  it("registers for an event", async () => {
    const { user } = await openAt("/event/pitch-night");
    const form = screen.getByRole("form", { name: "Event registration" });
    await user.click(within(form).getByRole("button", { name: "Register for free" }));
    expect(within(form).getAllByRole("alert")).toHaveLength(4);
    await user.type(within(form).getByLabelText("Full name"), "Ravi Kumar");
    await user.type(within(form).getByLabelText("Email"), "ravi@college.edu");
    await user.type(within(form).getByLabelText("College"), "Osmania University");
    await user.selectOptions(within(form).getByLabelText("Year of study"), "2nd year");
    await user.click(within(form).getByRole("button", { name: "Register for free" }));
    const done = await screen.findByTestId("form-success");
    expect(within(done).getByRole("heading", { name: "You’re in, Ravi." })).toBeInTheDocument();
    expect(within(done).getByText(/^Pass NXT-\d{4}$/)).toBeInTheDocument();
    expect(done).toHaveTextContent("Pitch Night");
  });
});

describe("Other forms", () => {
  it("books a campus call", async () => {
    const { user } = await openAt("/colleges");
    const form = screen.getByRole("form", { name: "Book a campus call" });
    await user.click(within(form).getByRole("button", { name: "Book a campus call" }));
    expect(within(form).getAllByRole("alert")).toHaveLength(7);
    await user.type(within(form).getByLabelText("Your name"), "Dr. Meena Iyer");
    await user.type(within(form).getByLabelText("Designation"), "Placement Officer");
    await user.type(within(form).getByLabelText("College"), "CBIT");
    await user.type(within(form).getByLabelText("Email"), "meena@cbit.ac.in");
    await user.type(within(form).getByLabelText("Phone"), "+91 98765 43210");
    await user.type(within(form).getByLabelText("City"), "Hyderabad");
    await user.selectOptions(within(form).getByLabelText("Students on campus"), "1,000 to 5,000");
    await user.click(within(form).getByRole("button", { name: "Book a campus call" }));
    const done = await screen.findByTestId("form-success");
    expect(within(done).getByRole("heading", { name: "Thanks, we’ll be in touch." })).toBeInTheDocument();
    expect(done).toHaveTextContent("CBIT");
  });

  it("sends a startup partnership request with chips", async () => {
    const { user } = await openAt("/startups");
    const form = screen.getByRole("form", { name: "Partner with NextENT" });
    await user.type(within(form).getByLabelText("Company"), "Kite Labs");
    await user.type(within(form).getByLabelText(/Website/), "kitelabs.in");
    await user.type(within(form).getByLabelText("Your name"), "Arjun");
    await user.type(within(form).getByLabelText("Work email"), "arjun@kitelabs.in");
    const hiring = within(form).getByRole("button", { name: "Hiring interns" });
    await user.click(hiring);
    await user.click(within(form).getByRole("button", { name: "Speaking" }));
    expect(hiring).toHaveAttribute("aria-pressed", "true");
    await user.selectOptions(within(form).getByLabelText("Team size"), "11 to 50");
    await user.type(within(form).getByLabelText("City"), "Bengaluru");
    await user.click(within(form).getByRole("button", { name: "Send" }));
    expect(within(form).getByText("Start the link with https://")).toBeInTheDocument();
    await user.clear(within(form).getByLabelText(/Website/));
    await user.click(within(form).getByRole("button", { name: "Send" }));
    const done = await screen.findByTestId("form-success");
    expect(done).toHaveTextContent("Kite Labs to talk about Hiring interns, Speaking");
  });

  it("joins the community", async () => {
    const { user } = await openAt("/join");
    const form = screen.getByRole("form", { name: "Join NextENT" });
    await user.type(within(form).getByLabelText("Full name"), "Sana Shaik");
    await user.type(within(form).getByLabelText("Email"), "sana@college.edu");
    await user.type(within(form).getByLabelText("College"), "VNR VJIET");
    await user.selectOptions(within(form).getByLabelText("Year of study"), "1st year");
    await user.click(within(form).getByRole("button", { name: "Events" }));
    await user.click(within(form).getByRole("button", { name: "Join NextENT" }));
    const done = await screen.findByTestId("form-success");
    expect(within(done).getByRole("heading", { name: "Welcome to NextENT, Sana." })).toBeInTheDocument();
  });

  it("sends a contact message", async () => {
    const { user } = await openAt("/contact");
    const form = screen.getByRole("form", { name: "Contact NextENT" });
    await user.click(within(form).getByRole("button", { name: "Send message" }));
    expect(within(form).getAllByRole("alert")).toHaveLength(4);
    await user.type(within(form).getByLabelText("Full name"), "Kiran");
    await user.type(within(form).getByLabelText("Email"), "kiran@example.com");
    await user.selectOptions(within(form).getByLabelText("I am"), "A student");
    await user.type(within(form).getByLabelText("Message"), "When is the next cohort?");
    await user.click(within(form).getByRole("button", { name: "Send message" }));
    const done = await screen.findByTestId("form-success");
    expect(within(done).getByRole("heading", { name: "Message received." })).toBeInTheDocument();
    expect(done).toHaveTextContent("Thanks, Kiran.");
  });
});

describe("Reduce motion", () => {
  it("turns calm mode on and remembers it", async () => {
    const { user } = renderAt("/");
    const toggle = screen.getByRole("button", { name: "Reduce motion: off" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Reduce motion: on" })).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem("nx-still")).toBe("1");
    expect(document.documentElement).toHaveClass("still");
  });

  it("follows the system setting", () => {
    setReducedMotion(true);
    renderAt("/");
    expect(screen.getByRole("button", { name: "Reduce motion: on" })).toBeInTheDocument();
    expect(document.documentElement).toHaveClass("still");
  });

  it("drops the pinned program scroll when motion is reduced", () => {
    setReducedMotion(true);
    renderAt("/");
    expect(screen.getAllByRole("listitem", { current: "step" })).toHaveLength(1);
  });
});
