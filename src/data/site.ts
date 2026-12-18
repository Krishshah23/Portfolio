/*
 * Everything on the site that isn't a project. Keep in sync with
 * public/Krish_Shah_Resume.pdf.
 */

export const SITE_URL = "https://www.kreesh.me";
export const RESUME_PATH = "/Krish_Shah_Resume.pdf";

export const profile = {
  name: "Krish Shah",
  role: "Computer Science Student · Full-Stack Developer",
  intro:
    "I'm a third-year CS student, though most of what I know came from building outside of class. In 2026 I shipped a gamified study app, a fantasy cricket platform, an AI career-readiness tool, an interview journal and a real-time co-op game, after delivering 30+ freelance projects for other CS students.",
  focus: "I care most about how people use a product, and how the system underneath holds up once they do.",
  seeking: "software development internship",
  location: "Ahmedabad, India",
  timezone: "GMT+5:30",
  photo: "/profile.webp",
};

export const quickStats = [
  { value: "6", label: "products live" },
  { value: "30+", label: "freelance projects" },
  { value: "260+", label: "users in 48h (BrainBrew)" },
];

export const experience = {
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
};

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

export const notes = [
  {
    title: "Interfaces should be self-explanatory",
    body: "Early Crictalx relied on written guides to explain each feature. Adoption stayed flat until I redesigned the flow to be self-evident, which roughly tripled usage.",
    tag: "user behaviour",
    source: "Crictalx v1.0 · Mar 2026",
  },
  {
    title: "Engagement needs stakes, not just rewards",
    body: "Rewards on their own had little effect on how people played Crictalx. Confidence scoring, where users stake points on how sure they are, measurably increased engagement.",
    tag: "engagement",
    source: "Crictalx · 2026",
  },
  {
    title: "Early feedback beats early polish",
    body: "The first Crictalx was a single Flask route with hardcoded polls. Friends used it daily, and that real usage taught me more than upfront planning would have.",
    tag: "iteration",
    source: "Crictalx v0.1 · Feb 2026",
  },
  {
    title: "Continuity outperforms novelty",
    body: "A streak counter raised Crictalx's daily return rate more than any single feature. People came back to keep a habit going.",
    tag: "retention",
    source: "Crictalx v1.3 · May 2026",
  },
  {
    title: "Schemas should follow real data",
    body: "I tried to finalise the database schema before writing code, then rewrote it three times anyway. Now I start minimal and refactor once real patterns show up.",
    tag: "engineering",
    source: "Crictalx v2.0 · 2026",
  },
  {
    title: "User friction is a roadmap",
    body: "Share cards, reward boosts and the analytics dashboard all came from specific user complaints. Direct feedback beat planning sessions for prioritisation.",
    tag: "product",
    source: "All projects",
  },
];

export const channels = [
  { label: "GitHub", handle: "@Krishshah23", href: "https://github.com/Krishshah23" },
  { label: "LinkedIn", handle: "in/kreesh", href: "https://www.linkedin.com/in/kreesh" },
  { label: "Instagram", handle: "@kreesh.me", href: "https://instagram.com/kreesh.me" },
  { label: "Email", handle: "krish23076@gmail.com", href: "mailto:krish23076@gmail.com" },
] as const;

export const currently = [
  { label: "Seeking", value: "Software development internship" },
  { label: "Studying", value: "B.Tech CS, 3rd year" },
  { label: "Learning", value: "Data structures & algorithms, applied ML" },
  { label: "Reading", value: "Designing Data-Intensive Applications" },
  { label: "Off-screen", value: "Chess" },
];
