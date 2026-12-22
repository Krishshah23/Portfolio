/*
 * Data for the /kitchen prototype: the portfolio as a restaurant's online menu.
 * Every app is a dish; "ordering" one opens the live app. Content comes from
 * projects.ts so the two versions of the site never disagree.
 */

import { projects, type Project } from "./projects";

export type Course = "main" | "side";

export type Dish = Omit<Project, "tone" | "period" | "badge" | "tagline"> & {
  course: Course;
  /** What the app does for the person using it, in one line. */
  oneLiner: string;
  /** Shown above the name, e.g. "Chef's pick". */
  tag?: string;
  period?: string;
  /** How the dish is presented: see `plating` below. */
  plating: Plating;
};

export type Plating = {
  /** The dish's picture on the menu, 4:3. Unused when there's a `card`. */
  tile: string;
  /** A square picture for the dish's katori on the thali, cut to sit inside a circle. */
  bowl: string;
  /** The chef's pick only: a cut-out component, shown whole on `colour`. */
  card?: { src: string; width: number; height: number; colour: string };
};

/*
 * Each picture shows one whole thing from the app, never a slice of a page:
 * the Sudoku board, Crictalx's boost wheel, a BrainBrew battle lobby. The two
 * brochure sites were captured at 4:3, so the page itself fits the frame.
 */
const plated = (slug: string, card?: Plating["card"]): Plating => ({
  tile: `/projects/${slug}/tile.jpg`,
  bowl: `/projects/${slug}/katori.jpg`,
  card,
});

const plating: Record<string, Plating> = {
  pathpilot: plated("pathpilot", {
    src: "/projects/pathpilot/score-card.webp", width: 1152, height: 1005, colour: "#1C4736",
  }),
  brainbrew: plated("brainbrew"),
  intervyuh: plated("intervyuh"),
  crictalx: plated("crictalx"),
  sudoku: plated("sudoku"),
  spicegarden: plated("spicegarden"),
  wanderlux: plated("wanderlux"),
};

/** A dish without its own pictures falls back to its first screenshot. */
const platingFor = (slug: string, firstShot: string): Plating =>
  plating[slug] ?? { tile: firstShot, bowl: firstShot };

/** Screens left out of this menu: this one was captured mid-scroll, with text cut off under the header. */
const skipShots = new Set(["/projects/pathpilot/resume-builder.png"]);

const oneLiners: Record<string, string> = {
  pathpilot: "One score for how job-ready you are, and a weekly plan to raise it.",
  sudoku: "Solve the same Sudoku board with up to three friends, live.",
  brainbrew: "Live quiz battles that make studying a competition.",
  intervyuh: "Write down how each interview went; it finds your weak spots and builds your prep.",
  crictalx: "Predict cricket matches and stake points on how sure you are.",
  spicegarden: "A restaurant website with a menu, table reservations and customer profiles.",
};

const tags: Record<string, string> = { Featured: "Chef's pick", New: "New" };

const sides = new Set(["spicegarden"]);

/** "Battle Lobby" → "Battle lobby"; acronyms such as "AI" keep their capitals. */
const sentenceCase = (s: string) =>
  s.split(" ").map((w, i) => (i === 0 || /^[A-Z0-9]{2,}$/.test(w) ? w : w.toLowerCase())).join(" ");

const fromProjects: Dish[] = projects.map((p) => ({
  ...p,
  screenshots: p.screenshots.filter((s) => !skipShots.has(s.src)).map((s) => ({ ...s, label: sentenceCase(s.label) })),
  course: sides.has(p.slug) ? "side" : "main",
  oneLiner: oneLiners[p.slug] ?? p.summary,
  tag: p.badge ? tags[p.badge] ?? p.badge : undefined,
  plating: platingFor(p.slug, p.screenshots[0].src),
}));

const wanderlux: Dish = {
  slug: "wanderlux",
  course: "side",
  name: "WanderLux",
  url: "https://wanderlux.kreesh.me",
  oneLiner: "A travel agency website with nine destinations and an itemised trip estimate.",
  summary:
    "A travel agency website for nine destinations. You can compare daily rates, filter by the kind of trip, keep a shortlist, estimate what a trip would cost and book a consultation. Built in plain HTML, CSS and JavaScript, with GSAP for motion.",
  highlights: [
    "Destinations page with search, filters, sorting and an itinerary shortlist",
    "Trip estimate with an itemised breakdown: stay, style, season, flights, insurance and planning fee",
    "Live local time and coordinates for every destination",
  ],
  tech: ["HTML", "CSS", "JavaScript", "GSAP"],
  shotSize: { width: 2000, height: 1250 },
  screenshots: [
    { src: "/projects/wanderlux/homepage.jpg", label: "Homepage" },
    { src: "/projects/wanderlux/destinations.jpg", label: "Destinations", caption: "Filters, sorting and a shortlist" },
    { src: "/projects/wanderlux/trip-estimate.jpg", label: "Trip estimate", caption: "An itemised cost for a week in Santorini" },
    { src: "/projects/wanderlux/sample-week.jpg", label: "Sample week", caption: "A trip laid out day by day" },
  ],
  plating: platingFor("wanderlux", "/projects/wanderlux/homepage.jpg"),
};

export const dishes: Dish[] = [...fromProjects, wanderlux];

export const courses: { id: Course; title: string; note: string }[] = [
  { id: "main", title: "Mains", note: "Full-stack apps, live in production. Each shows how long it took to answer your browser." },
  { id: "side", title: "Sides", note: "Smaller websites, built without a framework." },
];

export const cuisines = ["Full-stack web apps", "Applied ML", "Real-time multiplayer"];

/** Every dish's URL, pinged once per visit to show what's serving. */
export const dishUrls = dishes.map((d) => d.url);

/*
 * Where each katori sits, as percentages of the thali, clockwise from the top.
 * The bowls themselves are part of the rendered plate (public/kitchen/table/scene-*),
 * so these numbers must match it: moving a bowl means rendering the plate again.
 */
export const thaliLayout = [
  { slug: "pathpilot", x: 50, y: 17.5, size: 22 },
  { slug: "brainbrew", x: 75.41, y: 29.74, size: 22 },
  { slug: "intervyuh", x: 81.69, y: 57.23, size: 22 },
  { slug: "crictalx", x: 64.1, y: 79.28, size: 22 },
  { slug: "sudoku", x: 35.9, y: 79.28, size: 22 },
  { slug: "spicegarden", x: 18.8, y: 57.12, size: 19.5 },
  { slug: "wanderlux", x: 25.1, y: 30.14, size: 19.5 },
] as const;

/** The chef's intro, worded for this menu: six of the dishes date from 2026, and freelancing ran alongside them. */
export const kitchenIntro =
  "Third-year Computer Science student in Ahmedabad. In 2026 I took six of the apps on this menu from idea to production, from an ML-powered career platform to a real-time co-op game, alongside 30+ freelance projects for other CS students.";

export const hostOf = (url: string) => url.replace(/^https?:\/\//, "");
