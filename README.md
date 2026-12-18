# kreesh.me

Personal portfolio of Krish Shah. Live at **[www.kreesh.me](https://www.kreesh.me)**.

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4, Framer Motion and Lenis.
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
| Projects (cards, details dialog, live-status list, footer) | `src/data/projects.ts` |
| Profile and headline, stats, experience, timeline, education, stack, notes, contact | `src/data/site.ts` |
| Project screenshots | `public/projects/<slug>/` |
| Résumé (served at `/Krish_Shah_Resume.pdf`) | `public/Krish_Shah_Resume.pdf` |
| SEO metadata, canonical URL | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` |
| Social preview images | `src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx` |

### Adding a project

1. Put screenshots in `public/projects/<slug>/` (1440×900 works well; the first one is the card cover).
2. Append an entry to `projects` in `src/data/projects.ts`. `size` picks the bento footprint:
   `hero` (8×2), `tall` (4×2), `wide`/`regular` (6×1) on a 12-column grid.
3. It automatically appears in the work grid, the hero's live-status card and the footer.

When the résumé changes, update `public/Krish_Shah_Resume.pdf` and keep dates, metrics and
descriptions in the data files in sync with it.

## Layout

`src/app/page.tsx` → `Hero` · `Work` (+ `ProjectDialog`) · `About` · `Notes` · `Contact`, wrapped in
`StatusProvider`, which pings every live project once per visit.
