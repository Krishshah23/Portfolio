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
| Projects (both pages) | `src/data/projects.ts` |
| How the kitchen serves them: one-liners, courses, where each bowl sits | `src/data/kitchen.ts` |
| Profile and headline, experience (internship and freelance), timeline, education, stack, notes, contact | `src/data/site.ts` |
| Project screenshots | `public/projects/<slug>/` |
| Résumé (served at `/Krish_Shah_Resume.pdf`) | `public/Krish_Shah_Resume.pdf` |
| SEO metadata, canonical URL | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` |
| Social preview image | `src/app/opengraph-image.jpg` (the classic page draws its own in `src/app/classic/`) |

### Adding a project

1. Put screenshots in `public/projects/<slug>/` (1440×900 works well; the first one is the cover).
2. Append an entry to `projects` in `src/data/projects.ts` and pick a `tone` for its colour. Order in the array is order on the page.
3. For the kitchen, add its one-liner, pictures (`tile.jpg`, `katori.jpg`) and a bowl in `src/data/kitchen.ts`.
   A new bowl also means rendering the thali again: `scripts/table/scene.py`, then `still.js`.
4. On the classic page it appears by itself in the work list, the live-status line and the footer.

When the résumé changes, update `public/Krish_Shah_Resume.pdf` and keep dates, metrics and
descriptions in the data files in sync with it.

## Pages

- `/` is Krish's Kitchen, the portfolio as a restaurant's table: `src/app/page.tsx` → `src/components/kitchen/`.
  The stone, brass and spices are lit live with plain WebGL2 (`kitchen/table/`). A photograph of the thali
  (`still-*`) shows first, and stays if WebGL isn't available; the rest has CSS stand-ins. All the pictures are in
  `public/kitchen/table/`, made by `scripts/table/`.
- `/classic` is the earlier homepage, linked from the footer and kept out of search:
  `Hero` · `Work` (+ `ProjectDialog`) · `About` · `Notes` · `Contact`.

Both are wrapped in `StatusProvider`, which pings every live project once per visit.
`/api/status` then checks that the project sent a working page and not an error, which a browser can't see for another site.

## Design

The kitchen has one dark theme; its styles and tokens are in `src/components/kitchen/kitchen.css`.

The classic page has a soft colour theme: a warm paper background with muted pastel blocks. Headings are set in Source Serif 4
and body text in Figtree, both loaded with `next/font/google`. Each project has its own colour (`tone` in
`src/data/projects.ts`: peach, sky, sage, sand, lav or rose). Nothing moves on scroll; hovers only change colour.
All colours are CSS variables in `src/app/globals.css`; dark mode swaps them via `data-theme="dark"` on
`<html>`. Shared pieces (`.tone-*`, `.card`, `.btn`, `.chip`, `.shot`, `.field`) live in the same file.
