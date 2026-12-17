/* Sample content. Role names, companies, dates and venues are placeholders. */

export const ROLE_TASKS = {
  Design: [
    "Design screens and flows for a live product",
    "Run quick user tests with real customers",
    "Turn feedback into the next version",
  ],
  Engineering: [
    "Ship features to a product people use",
    "Work in a small team with code reviews",
    "Fix bugs and learn how a real codebase runs",
  ],
  Marketing: [
    "Plan and run campaigns with the founders",
    "Write posts, emails and landing pages",
    "Read the numbers and suggest what to try next",
  ],
  Operations: [
    "Work directly with the founders on weekly goals",
    "Own small projects from start to finish",
    "See how a startup is run day to day",
  ],
};

export const WHO_SHOULD_APPLY = [
  "Students in any year who want to learn by doing",
  "You can show something you have made, even a small project",
  "You can give the hours each week the role asks for",
];

export const ROLES = [
  ["product-design", "Product Design Intern", "Design", "Hyderabad", "On-site", "AB"],
  ["frontend", "Frontend Developer Intern", "Engineering", "Remote", "Remote", "CD"],
  ["growth", "Growth and Marketing Intern", "Marketing", "Hyderabad", "Hybrid", "EF"],
  ["founders-office", "Founder's Office Intern", "Operations", "Bengaluru", "On-site", "GH"],
  ["backend", "Backend Developer Intern", "Engineering", "Hyderabad", "Hybrid", "IJ"],
  ["content", "Content and Community Intern", "Marketing", "Remote", "Remote", "KL"],
  ["data", "Data Analyst Intern", "Engineering", "Bengaluru", "Hybrid", "MN"],
  ["operations", "Operations Intern", "Operations", "Hyderabad", "On-site", "OP"],
].map(([id, title, category, location, mode, initials]) => ({ id, title, category, location, mode, initials }));

export const ROLE_CATEGORIES = ["All", "Design", "Engineering", "Marketing", "Operations"];
export const WORK_MODES = ["Any mode", "On-site", "Hybrid", "Remote"];

export const EVENTS = [
  ["founders-meetup", "Founders Meetup", "Meetup", "Meetup crowd", "stage",
    "An evening with founders from partner startups. Short talks, then open conversation."],
  ["campus-hackathon", "Campus Hackathon", "Hackathon", "Hackathon floor", "hack",
    "Build something real in 24 hours with a small team and mentors on call."],
  ["pm-session", "Product Management Session", "Session", "Session in progress", "class",
    "How product decisions get made, explained by people who make them."],
  ["career-fair", "Startup Career Fair", "Career fair", "Career fair", "campus",
    "Meet startups that are hiring interns and freshers, all in one place."],
  ["pitch-night", "Pitch Night", "Pitch", "Pitch on stage", "pitch",
    "Student teams pitch their ideas to founders and mentors for feedback."],
  ["startup-basics", "Startup Basics Workshop", "Workshop", "Workshop in progress", "workshop",
    "Ideas, validation, pitching and money, explained in plain terms."],
].map(([id, title, type, caption, image, about]) => ({ id, title, type, caption, image, about }));

export const EVENT_TYPES = ["All", "Meetup", "Hackathon", "Session", "Workshop", "Career fair", "Pitch"];

export const PROGRAM_STEPS = [
  { title: "Learn from operators", text: "Sessions with founders and industry people, not slide decks.", caption: "Founder session", image: "workshop" },
  { title: "Build with a team", text: "Work on real problems from partner startups in small squads.", caption: "Team at work", image: "team" },
  { title: "Pitch on demo day", text: "Present your work to founders and mentors.", caption: "Demo day stage", image: "stage" },
  { title: "Launch or get hired", text: "Leave with a venture, an internship or a portfolio that proves it.", caption: "First day at a startup", image: "hack" },
];

export const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Graduated"];

export const NAV = [
  { to: "/program", label: "Programs" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/events", label: "Events" },
  { to: "/colleges", label: "For colleges" },
  { to: "/startups", label: "For startups" },
];

export const findRole = (id) => ROLES.find((r) => r.id === id);
export const findEvent = (id) => EVENTS.find((e) => e.id === id);
