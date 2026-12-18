/*
 * Every project shown on the site lives here. To add one: append an entry,
 * drop its screenshots in public/projects/<slug>/, and pick a bento `size`.
 * Dates and claims should match public/Krish_Shah_Resume.pdf where it lists the project.
 */

export type Shot = { src: string; label: string; caption?: string };

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  period: string;
  url: string;
  repo?: string;
  /** Bento footprint on large screens. */
  size: "hero" | "tall" | "wide" | "regular";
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
    name: "PathPilot AI",
    tagline: "Career readiness intelligence platform",
    period: "Jun – Aug 2026",
    url: "https://pathpilot.kreesh.me",
    size: "hero",
    badge: "Featured",
    summary:
      "Unifies resume quality, role readiness, interview practice and live job tracking into one student workflow. The hard part was making multi-service AI feel simple and trustworthy in daily use, not just technically impressive.",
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
    name: "Sudoku Together",
    tagline: "Real-time co-op Sudoku",
    period: "Dec 2026",
    url: "https://sudoku.kreesh.me",
    repo: "https://github.com/Krishshah23/Sudoku-together",
    size: "tall",
    badge: "New",
    summary:
      "Classic Sudoku with a co-op mode: up to four friends solve the same board at once over WebSockets, with a shared timer, score and mistake counter.",
    highlights: [
      "Server holds the solution and validates every move",
      "One engine (generator, solver, rules) shared by browser and server",
      "6 difficulties, every puzzle with exactly one solution",
      "Each player's numbers in their own colour, with live cursors and room chat",
      "Undo only reverts your own moves; dropped connections rejoin automatically",
      "Notes, hints, pause, and full keyboard control",
    ],
    tech: ["Node.js", "WebSockets (ws)", "JavaScript", "HTML", "CSS"],
    screenshots: [
      { src: "/projects/sudoku/game.png", label: "Solo game", caption: "Board, number pad with remaining counts, notes and hints" },
      { src: "/projects/sudoku/coop-room.png", label: "Co-op room", caption: "Shareable room code, live players and chat" },
    ],
  },
  {
    slug: "brainbrew",
    name: "BrainBrew",
    tagline: "Multiplayer gamified learning",
    period: "Jan – Mar 2026",
    url: "https://brainbrew.kreesh.me",
    size: "wide",
    summary:
      "A multiplayer quiz platform with real-time battles, XP progression, adaptive learning and topic-wise analytics. Built to make studying competitive.",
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
    name: "Intervyuh",
    tagline: "Interview journal for students",
    period: "Sep 2026",
    url: "https://intervyuh.kreesh.me",
    repo: "https://github.com/Krishshah23/Intervyuh",
    size: "regular",
    summary:
      "Log every interview in a couple of minutes, reflect on what went well and what didn't, and let recurring weaknesses surface on their own over time.",
    highlights: [
      "Dashboard with key stats, recent interviews and a rotating insight",
      "Performance trend chart and average scores",
      "Recurring-weakness detection with plain keyword matching, no external AI",
      "Reminders pulled from your own past reflections, plus a pre-interview checklist",
      "Search, filter, sort and CSV export of your history",
      "JWT auth with bcrypt, light/dark mode, mobile bottom nav",
    ],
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
    name: "Crictalx",
    tagline: "Fantasy cricket prediction platform",
    period: "Feb – Jun 2026",
    url: "https://crictalx.kreesh.me",
    size: "regular",
    summary:
      "Automated poll generation, prediction workflows and secure admin controls, with confidence-based scoring, streaks, leaderboards and rewards driving engagement.",
    highlights: [
      "Automated poll generation and prediction workflows",
      "Confidence-based scoring: users stake points on how sure they are",
      "Streak system, leaderboards and reward mechanics",
      "Secure admin controls for teams, questions and results",
    ],
    lesson:
      "Predictions only felt worth making once scoring updated instantly instead of after the match. A small backend change beat any new feature.",
    tech: ["Flask", "Python", "REST APIs", "SQLite"],
    screenshots: [
      { src: "/projects/crictalx/Dashboard_1.png", label: "Dashboard" },
      { src: "/projects/crictalx/Dashboard_2.png", label: "Prediction System" },
      { src: "/projects/crictalx/Standings_and_pointstable.png", label: "Standings" },
    ],
  },
  {
    slug: "spicegarden",
    name: "SpiceGarden",
    tagline: "Restaurant management website",
    period: "Apr 2026",
    url: "https://spicegarden.kreesh.me",
    size: "regular",
    summary:
      "Responsive restaurant management app with menu browsing, reservation workflows and database integration, built with plain HTML, CSS and JavaScript.",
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

/** Hosts pinged by the hero's live-status card. */
export const liveSystems = projects.map((p) => ({ name: p.name, host: p.url.replace("https://", ""), href: p.url }));
