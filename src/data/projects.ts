/*
 * Every project shown on the site lives here. To add one: append an entry,
 * and drop its screenshots in public/projects/<slug>/ (the first one is the cover).
 * Dates and claims should match public/Krish_Shah_Resume.pdf where it lists the project.
 */

export type Shot = { src: string; label: string; caption?: string };

/** Colour block used for the project card and its case-study header. */
export type Tone = "peach" | "sky" | "sage" | "sand" | "lav" | "rose";

export type Project = {
  slug: string;
  tone: Tone;
  name: string;
  tagline: string;
  period: string;
  url: string;
  repo?: string;
  badge?: string;
  summary: string;
  stats?: { label: string; value: string }[];
  highlights: string[];
  lesson?: string;
  tech: string[];
  screenshots: Shot[];
  caseStudy?: {
    architecture?: { title: string; detail: string }[];
    architectureNote?: string;
    timeline?: { version: string; date: string; title: string; desc: string }[];
    decisions?: { question: string; answer: string }[];
  };
};

export const projects: Project[] = [
  {
    slug: "pathpilot",
    tone: "sky",
    name: "PathPilot AI",
    tagline: "Career readiness intelligence platform",
    period: "Jun – Aug 2026",
    url: "https://pathpilot.kreesh.me",
    badge: "Featured",
    summary:
      "One score for how job-ready a student is, and a plan to raise it. Seven ML models grade resumes and predict ATS fit, salary and roles; Gemini turns those numbers into coaching. The hard part was making a three-service AI system feel simple enough to use every day.",
    stats: [
      { label: "Users", value: "100+" },
      { label: "Resumes analyzed", value: "100+" },
      { label: "Commits", value: "120+" },
      { label: "ML models", value: "7" },
    ],
    highlights: [
      "Path Score: a single 0–100 readiness score across 5 weighted factors",
      "Resume analyzer: ATS prediction, salary estimate and role recommendations, each explained with SHAP",
      "Skill-gap analysis and a weekly growth roadmap generated from weak areas",
      "Live job listings from external APIs, cached to keep the app fast",
      "AI interview coach and resume builder with PDF and DOCX export",
      "51-test Jest suite, Helmet and rate limiting on AI-backed endpoints",
    ],
    lesson:
      "Ephemeral disk storage works fine until a redeploy wipes it. Moving files to MongoDB GridFS taught me that persistent storage should be the default, not the upgrade.",
    tech: ["React", "Vite", "Node.js", "Express", "Django", "MongoDB", "Gemini", "SHAP"],
    screenshots: [
      { src: "/projects/pathpilot/dashboard.png", label: "Dashboard", caption: "Path Score, behaviour signals and next actions" },
      { src: "/projects/pathpilot/resume-analyzer.png", label: "Resume Analyzer", caption: "ATS and structure-level feedback" },
      { src: "/projects/pathpilot/skill-roadmap.png", label: "Skill Roadmap", caption: "Weak areas turned into weekly tasks" },
      { src: "/projects/pathpilot/live-jobs.png", label: "Live Jobs", caption: "Preparation connected to real openings" },
      { src: "/projects/pathpilot/ai-interview-coach.png", label: "AI Interview Coach", caption: "Practice loops with contextual feedback" },
      { src: "/projects/pathpilot/resume-builder.png", label: "Resume Builder", caption: "Application-ready resumes in-product" },
      { src: "/projects/pathpilot/landing-page.png", label: "Landing", caption: "Value proposition and onboarding" },
    ],
    caseStudy: {
      architecture: [
        { title: "Browser", detail: "React SPA" },
        { title: "Node API", detail: "OAuth, files, orchestration" },
        { title: "Django ML", detail: "7-model inference + SHAP" },
      ],
      architectureNote: "MongoDB for persistence, Gemini for coaching, an internal key gate between Node and Django.",
      timeline: [
        { version: "v0.1", date: "Jun 2026", title: "Problem framing", desc: "Defined student career-readiness gaps and outlined a single-score product experience." },
        { version: "v0.4", date: "Jun 2026", title: "Core web platform", desc: "React + Node app with OAuth login, onboarding, input validation, resume upload and a dashboard skeleton." },
        { version: "v0.7", date: "Jul 2026", title: "AI + ML integration", desc: "Django microservice, readiness prediction pipeline and SHAP explanations." },
        { version: "v1.0", date: "Jul 31, 2026", title: "Capstone release", desc: "Complete multi-service build: Path Score, roadmap, jobs, interview coach and resume builder." },
        { version: "v2.0", date: "Aug 2026", title: "UI renovation + storage migration", desc: "Redesigned core UI and moved file storage from ephemeral disk to MongoDB GridFS." },
        { version: "v2.1", date: "Aug 17, 2026", title: "Security hardening", desc: "Helmet and rate limiting on the API, plus a 51-test Jest suite over core service logic." },
      ],
      decisions: [
        {
          question: "Why split into React + Node + Django?",
          answer: "Node handles auth, CRUD, files and orchestration while Django hosts ML inference where Python libraries are strongest. Boundaries stay clear and deployments stay independent.",
        },
        {
          question: "Why both ML models and Gemini?",
          answer: "ML models produce structured numeric predictions for reliability; Gemini explains those outputs and turns them into guidance. Deterministic scoring first, narrative second.",
        },
      ],
    },
  },
  {
    slug: "sudoku",
    tone: "sage",
    name: "Sudoku Together",
    tagline: "Real-time co-op Sudoku",
    period: "Dec 2026",
    url: "https://sudoku.kreesh.me",
    repo: "https://github.com/Krishshah23/Sudoku-together",
    badge: "New",
    summary:
      "Solve the same Sudoku board with up to three friends in real time. The server owns the solution and validates every move over WebSockets, so the shared timer, score and mistakes always agree.",
    highlights: [
      "Server holds the solution and validates every move",
      "One engine (generator, solver, rules) shared by browser and server",
      "6 difficulties, every puzzle with exactly one solution",
      "Each player's numbers in their own colour, with live cursors and room chat",
      "Undo only reverts your own moves; dropped connections rejoin automatically",
      "Notes, hints, pause, and full keyboard control",
    ],
    lesson:
      "Real-time co-op is mostly about the unhappy paths. The server pauses the clock when a room empties, keeps empty rooms for two hours so players can come back, and heartbeats every connection so dead ones behind proxies get dropped.",
    tech: ["Node.js", "WebSockets (ws)", "JavaScript", "HTML", "CSS"],
    screenshots: [
      { src: "/projects/sudoku/game.png", label: "Solo game", caption: "Board, number pad with remaining counts, notes and hints" },
      { src: "/projects/sudoku/coop-room.png", label: "Co-op room", caption: "Shareable room code, live players and chat" },
    ],
  },
  {
    slug: "brainbrew",
    tone: "lav",
    name: "BrainBrew",
    tagline: "Multiplayer gamified learning",
    period: "Jan – Mar 2026",
    url: "https://brainbrew.kreesh.me",
    summary:
      "Quiz battles that made studying competitive: 260+ users and 1,000+ quiz attempts in the first 48 hours. Real-time battles, XP progression, adaptive difficulty and topic-wise analytics.",
    stats: [
      { label: "Users in 48h", value: "260+" },
      { label: "Quiz attempts", value: "1,000+" },
    ],
    highlights: [
      "Real-time quiz battles with live scoring",
      "XP progression tied to quiz performance",
      "Adaptive learning: difficulty scales with accuracy",
      "Analytics dashboards with topic-wise insights",
    ],
    lesson:
      "My first real-time multiplayer state. The matchmaking logic was rewritten three times before it held up under real users.",
    tech: ["Flask", "Python", "SQLite", "JavaScript"],
    screenshots: [
      { src: "/projects/brainbrew/dashboard.png", label: "Dashboard" },
      { src: "/projects/brainbrew/battle_lobby.png", label: "Battle Lobby" },
      { src: "/projects/brainbrew/Battle_quiz.png", label: "Quiz Battle" },
      { src: "/projects/brainbrew/global_leaderboard.png", label: "Leaderboard" },
    ],
  },
  {
    slug: "intervyuh",
    tone: "sand",
    name: "Intervyuh",
    tagline: "Interview journal for students",
    period: "Sep 2026",
    url: "https://intervyuh.kreesh.me",
    repo: "https://github.com/Krishshah23/Intervyuh",
    summary:
      "A journal that turns interview reflections into patterns. Log an interview in a couple of minutes, note what went well and what didn't, and recurring weaknesses surface on their own.",
    highlights: [
      "Dashboard with key stats, recent interviews and a rotating insight",
      "Performance trend chart and average scores",
      "Recurring-weakness detection with plain keyword matching, no external AI",
      "Reminders pulled from your own past reflections, plus a pre-interview checklist",
      "Search, filter, sort and CSV export of your history",
      "JWT auth with bcrypt, light/dark mode, mobile bottom nav",
    ],
    lesson:
      "Most of the final fixes were deployment, not features: a Node DNS SRV lookup failure when connecting to MongoDB from Windows, and client-side routes that 404'd on Vercel until I added an SPA rewrite.",
    tech: ["React", "Vite", "Tailwind CSS", "Recharts", "Node.js", "Express", "MongoDB", "JWT"],
    screenshots: [
      { src: "/projects/intervyuh/dashboard.png", label: "Dashboard", caption: "Stats, recent interviews and checklist (demo data)" },
      { src: "/projects/intervyuh/insights.png", label: "Insights", caption: "Trend chart and recurring weaknesses (demo data)" },
      { src: "/projects/intervyuh/interviews.png", label: "Interview history", caption: "Search, filter, sort and CSV export (demo data)" },
      { src: "/projects/intervyuh/add-interview.png", label: "Log an interview", caption: "Details plus a focused reflection section" },
    ],
  },
  {
    slug: "crictalx",
    tone: "rose",
    name: "Crictalx",
    tagline: "Fantasy cricket prediction platform",
    period: "Feb – Jun 2026",
    url: "https://crictalx.kreesh.me",
    summary:
      "Fantasy cricket predictions where you stake points on how sure you are. Automated polls, live scoring, streaks and leaderboards kept people coming back match after match.",
    highlights: [
      "Automated poll generation and prediction workflows",
      "Confidence-based scoring: users stake points on how sure they are",
      "Streak system, leaderboards and reward mechanics",
      "Secure admin controls for teams, questions and results",
    ],
    lesson:
      "I tried to finalise the database schema before writing any code, then rewrote it three times anyway. Now I start minimal and refactor once real data patterns show up.",
    tech: ["Flask", "Python", "REST APIs", "SQLite"],
    screenshots: [
      { src: "/projects/crictalx/Dashboard_1.png", label: "Dashboard" },
      { src: "/projects/crictalx/Dashboard_2.png", label: "Prediction System" },
      { src: "/projects/crictalx/Standings_and_pointstable.png", label: "Standings" },
    ],
  },
  {
    slug: "spicegarden",
    tone: "peach",
    name: "SpiceGarden",
    tagline: "Restaurant management website",
    period: "Apr 2026",
    url: "https://spicegarden.kreesh.me",
    summary:
      "A multi-page restaurant site with menu browsing, reservations, customer profiles and database integration, built without a framework in plain HTML, CSS and JavaScript.",
    highlights: [
      "Multi-page site: menu, reservations, gallery, about and contact",
      "Reservation workflow and customer profiles",
      "Responsive layout without a framework",
    ],
    lesson:
      "Keeping five pages consistent by hand, with no component system, taught me why component-based styling exists.",
    tech: ["HTML", "CSS", "JavaScript"],
    screenshots: [
      { src: "/projects/spicegarden/Dashboard_heroppage.png", label: "Homepage" },
      { src: "/projects/spicegarden/Menu.png", label: "Menu" },
      { src: "/projects/spicegarden/Reservation.png", label: "Reservation" },
    ],
  },
];

/** Hosts pinged for the hero's live-status line. */
export const liveSystems = projects.map((p) => ({ name: p.name, host: p.url.replace("https://", ""), href: p.url }));
