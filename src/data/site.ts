/*
 * Everything on the site that isn't a project. Keep in sync with
 * public/Krish_Shah_Resume.pdf.
 */

export const SITE_URL = "https://www.kreesh.me";
export const RESUME_PATH = "/Krish_Shah_Resume.pdf";

export const profile = {
  name: "Krish Shah",
  role: "CS student · Full-stack developer",
  /** Hero headline; the part in highlight gets the accent colour. */
  headline: { before: "I build products and ship them to", highlight: "real users", after: "." },
  intro:
    "Third-year Computer Science student in Ahmedabad. In 2026 I took six apps from idea to production, from an ML-powered career platform to a real-time co-op game, after delivering 30+ freelance projects for other CS students.",
  focus: "I care about two things: how people actually use a product, and whether the system underneath holds up once they do.",
  location: "Ahmedabad, India",
  timezone: "IST",
  photo: "/profile.webp",
};

/** The 2025–26 story, oldest first. Shown as a timeline in the About section. */
export const journey = [
  { date: "May 2025", title: "Freelancing", detail: "Started building software for CS students abroad" },
  { date: "Jan 2026", title: "BrainBrew", detail: "260+ users in the first 48 hours" },
  { date: "Feb 2026", title: "Crictalx", detail: "First version: one Flask route, hardcoded polls" },
  { date: "Apr 2026", title: "SpiceGarden", detail: "Five pages, no framework" },
  { date: "Jun 2026", title: "PathPilot AI", detail: "Three services, seven ML models" },
  { date: "Sep 2026", title: "Intervyuh", detail: "Interview journal that surfaces recurring weaknesses" },
  { date: "Oct 2026", title: "Scaffolded Edtech", detail: "Joined as a product engineering intern" },
  { date: "Dec 2026", title: "Sudoku Together", detail: "Real-time co-op over WebSockets" },
];

export type Role = {
  title: string;
  org: string;
  period: string;
  /** The role I am in right now; shown in the hero and tagged "Now". */
  current?: boolean;
  points: string[];
  stats?: { value: string; label: string }[];
};

/** Work history, newest first. */
export const experience: Role[] = [
  {
    title: "Product Engineering Intern",
    org: "Scaffolded Edtech",
    period: "Oct 2026 – Present",
    current: true,
    points: [
      "Build features for Scaffolded's edtech product, from understanding the user problem to shipping the change.",
      "Work closely with the product side on what to build next, based on how learners actually use the platform.",
    ],
  },
  {
    title: "Freelance Software Developer",
    org: "Self-employed · Remote",
    period: "May 2025 – Jul 2026",
    points: [
      "Delivered 30+ software projects for international Computer Science students across Java, Python, databases and web technologies.",
      "Built, debugged and deployed full-stack applications while managing end-to-end client communication and deadlines.",
    ],
    stats: [
      { value: "30+", label: "projects" },
      { value: "1.2 yrs", label: "duration" },
    ],
  },
];

export const education = {
  school: "LJ Institute of Engineering and Technology",
  degree: "B.Tech in Computer Science",
  period: "2024 – 2028",
  place: "Ahmedabad, India",
};

export const certifications = [
  { issuer: "IBM · Coursera", name: "Exploratory Data Analysis for Machine Learning" },
  { issuer: "University of Pennsylvania", name: "Inheritance and Data Structures in Java" },
  { issuer: "IBM · Coursera", name: "Introduction to HTML, CSS & JavaScript" },
];

export const stack: Record<string, string[]> = {
  Languages: ["Java", "Python", "JavaScript", "SQL"],
  Frontend: ["React.js", "HTML5", "CSS3", "Tailwind CSS", "Bootstrap"],
  Backend: ["Node.js", "Express.js", "Flask", "Django", "REST APIs", "WebSockets"],
  Databases: ["MongoDB", "SQLite", "SQL"],
  "Machine Learning": ["Scikit-learn", "XGBoost", "CatBoost", "LightGBM", "Random Forest", "SHAP"],
  Other: ["JWT", "Multer", "Firebase Auth", "Google Gemini API"],
  Tools: ["Git", "GitHub", "Postman", "VS Code", "Vercel"],
};

export const principles = [
  { title: "Real-time when it matters", body: "BrainBrew's battles and Sudoku Together's shared board needed live state, not request-response." },
  { title: "Start small, let usage shape it", body: "Crictalx began as one Flask route with hardcoded polls before anything else was built." },
  { title: "Split services by strength", body: "PathPilot keeps Node for orchestration and Django for ML instead of forcing one stack to do both." },
  { title: "Scoring is infrastructure", body: "Ranking and scoring logic is the backbone of Crictalx and BrainBrew, not a feature bolted on later." },
];

/*
 * Product lessons. Most come from Crictalx because it is the project where I could
 * watch the same users week after week; engineering lessons live on each project.
 */
export const notes = [
  {
    title: "If it needs a guide, it isn't finished",
    body: "Early Crictalx explained each feature with written guides. Adoption stayed flat until I redesigned the flow to be self-evident, and usage roughly tripled.",
    tag: "user behaviour",
    source: "Crictalx v1.0 · Mar 2026",
  },
  {
    title: "Stakes beat rewards",
    body: "Rewards on their own barely changed how people played. Letting them stake points on how sure they were of each prediction measurably increased engagement.",
    tag: "engagement",
    source: "Crictalx · 2026",
  },
  {
    title: "Habits beat features",
    body: "A streak counter raised the daily return rate more than any new feature. People came back to keep something going.",
    tag: "retention",
    source: "Crictalx v1.3 · May 2026",
  },
  {
    title: "Fast feedback beats new features",
    body: "Predictions only felt worth making once scores updated during the match instead of after it. A small backend change did more for engagement than anything I added.",
    tag: "feedback loops",
    source: "Crictalx · 2026",
  },
  {
    title: "Ship it rough, then watch",
    body: "The first Crictalx was one Flask route with hardcoded polls. Friends used it daily, and that taught me more than any upfront planning would have.",
    tag: "iteration",
    source: "Crictalx v0.1 · Feb 2026",
  },
  {
    title: "Complaints are a roadmap",
    body: "Share cards, reward boosts and the analytics dashboard all started as specific user complaints. Direct feedback prioritised better than planning sessions did.",
    tag: "product",
    source: "Across projects",
  },
];

export const channels = [
  { label: "GitHub", handle: "@Krishshah23", href: "https://github.com/Krishshah23" },
  { label: "LinkedIn", handle: "in/kreesh", href: "https://www.linkedin.com/in/kreesh" },
  { label: "Instagram", handle: "@kreesh.me", href: "https://instagram.com/kreesh.me" },
  { label: "Email", handle: "krish23076@gmail.com", href: "mailto:krish23076@gmail.com" },
] as const;

export const currently = [
  { label: "Working", value: "Product engineering intern, Scaffolded Edtech" },
  { label: "Studying", value: "B.Tech CS, 3rd year" },
  { label: "Learning", value: "Data structures & algorithms, applied ML" },
  { label: "Reading", value: "Designing Data-Intensive Applications" },
  { label: "Off-screen", value: "Chess" },
];
