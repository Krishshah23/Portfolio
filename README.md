# kreesh.me

Personal portfolio of Krish Shah. Live at **[www.kreesh.me](https://www.kreesh.me)**.

Built with Next.js 16 (App Router), React 19 and Tailwind CSS 4. No animation libraries.
Deployed on Vercel from the `master` branch.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

## Editing content

Almost all text lives in two data files; the components only lay it out.

| What | File |
| --- | --- |
| Projects (work list, case-study dialog, live-status line, footer) | `src/data/projects.ts` |
| Profile and headline, experience (internship and freelance), timeline, education, stack, notes, contact | `src/data/site.ts` |
| Project screenshots | `public/projects/<slug>/` |
| Résumé (served at `/Krish_Shah_Resume.pdf`) | `public/Krish_Shah_Resume.pdf` |
| SEO metadata, canonical URL | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` |
| Social preview images | `src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx` |

### Adding a project

1. Put screenshots in `public/projects/<slug>/` (1440×900 works well; the first one is the cover).
2. Append an entry to `projects` in `src/data/projects.ts` and pick a `tone` for its colour. Order in the array is order on the page.
3. It automatically appears in the work list, the hero's live-status line and the footer.

When the résumé changes, update `public/Krish_Shah_Resume.pdf` and keep dates, metrics and
descriptions in the data files in sync with it.

## Layout

`src/app/page.tsx` → `Hero` · `Work` (+ `ProjectDialog`) · `About` · `Notes` · `Contact`, wrapped in
`StatusProvider`, which pings every live project once per visit.

## Design

Soft colour theme: a warm paper background with muted pastel blocks. Headings are set in Bricolage Grotesque
and body text in Figtree, both loaded with `next/font/google`. Each project has its own colour (`tone` in
`src/data/projects.ts`: peach, sky, sage, sand, lav or rose). Nothing moves on scroll; hovers only change colour.
All colours are CSS variables in `src/app/globals.css`; dark mode swaps them via `data-theme="dark"` on
`<html>`. Shared pieces (`.tone-*`, `.card`, `.btn`, `.chip`, `.shot`, `.field`) live in the same file.
