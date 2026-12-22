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
  /** Pixel size shared by all of the project's screenshots, so frames match them and nothing is cropped. */
  shotSize: { width: number; height: number };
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
    shotSize: { width: 1896, height: 968 },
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
    shotSize: { width: 1424, height: 890 },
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
    shotSize: { width: 1892, height: 970 },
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
    tagline: "Interview journal that builds your prep plan",
    period: "Sep 2026",
    url: "https://intervyuh.kreesh.me",
    repo: "https://github.com/Krishshah23/Intervyuh",
    summary:
      "A private journal that turns interview reflections into a personal prep plan. Log each round and what went well or didn't; the app finds your recurring weaknesses, builds a question bank from what you couldn't answer, and gives each upcoming interview its own prep page.",
    highlights: [
      "AI reflection analysis with Claude: a summary, plus strengths and weaknesses tagged by category with supporting quotes",
      "Applications pipeline: each company and role groups its rounds into Upcoming, In progress, Offer or Rejected",
      "A prep page for every upcoming interview, with a saved checklist, your past learnings and likely questions from a pasted job description",
      "Question bank built from the questions you couldn't answer, reviewed with spaced repetition and AI model answers",
      "Insights: performance trend, averages by round type, recurring weaknesses with the sentences they came from, and alerts when ratings drop",
      "Password reset by email, JSON/CSV export of your data, and drafts that save as you type",
    ],
    lesson:
      "Interviews saved as UTC midnight but shown in local time landed a day early for anyone west of UTC. A date without a time is a calendar day, not a moment, so that's how it's stored and shown, and the client tests run in a US timezone to catch it.",
    tech: ["React", "Vite", "Tailwind CSS", "TanStack Query", "Node.js", "Express", "MongoDB", "Zod", "Claude API", "Vitest", "GitHub Actions"],
    shotSize: { width: 1440, height: 900 },
    screenshots: [
      { src: "/projects/intervyuh/dashboard-overview.png", label: "Dashboard", caption: "Upcoming rounds, recent interviews and your current focus (demo data)" },
      { src: "/projects/intervyuh/prep-page.png", label: "Prep page", caption: "Questions to prepare, a checklist and lessons from past rounds (demo data)" },
      { src: "/projects/intervyuh/applications.png", label: "Applications", caption: "Each company and role as a pipeline (demo data)" },
      { src: "/projects/intervyuh/application.png", label: "Application", caption: "Rounds so far and the job description (demo data)" },
      { src: "/projects/intervyuh/question-bank.png", label: "Question bank", caption: "Spaced-repetition review of questions you couldn't answer (demo data)" },
      { src: "/projects/intervyuh/insights-overview.png", label: "Insights", caption: "Performance trend, averages by round type and current focus (demo data)" },
    ],
    caseStudy: {
      architecture: [
        { title: "Browser", detail: "React, TanStack Query" },
        { title: "Express API", detail: "Auth, Zod validation, rate limits" },
        { title: "Claude API", detail: "Reflection analysis, model answers" },
      ],
      architectureNote:
        "MongoDB through Mongoose for storage, Resend for password-reset email, and a keyword analyzer for any reflection the AI hasn't analyzed.",
      decisions: [
        {
          question: "Why log out only on a 401?",
          answer: "A server hiccup shouldn't sign anyone out. Only a 401, meaning the session really is invalid, logs you out; any other error shows an error state and keeps you signed in.",
        },
        {
          question: "How does the AI stay optional?",
          answer: "Claude's replies are checked against a fixed format, run in the background, and are skipped when a reflection hasn't changed. Until a reflection has been analyzed, or when AI is off, a keyword analyzer finds the weaknesses instead.",
        },
        {
          question: "Why one set of validation rules?",
          answer: "The same Zod schemas check forms in the browser and requests on the server, so the two can't drift apart. Validated queries also shut out query-operator injection, and CSV exports neutralise spreadsheet formulas.",
        },
        {
          question: "Why shorter review intervals?",
          answer: "Classic SM-2 spaces reviews over months, but interview prep happens over days or weeks. The intervals start shorter, and a question you forgot comes back ten minutes later.",
        },
      ],
    },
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
    shotSize: { width: 1904, height: 968 },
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
    shotSize: { width: 1920, height: 1121 },
    screenshots: [
      { src: "/projects/spicegarden/Dashboard_heroppage.png", label: "Homepage" },
      { src: "/projects/spicegarden/Menu.png", label: "Menu" },
      { src: "/projects/spicegarden/Reservation.png", label: "Reservation" },
    ],
  },
];

/** Hosts pinged for the hero's live-status line. */
export const liveSystems = projects.map((p) => ({ name: p.name, host: p.url.replace("https://", ""), href: p.url }));
