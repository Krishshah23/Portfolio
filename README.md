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

## Where things live

| What | File |
| --- | --- |
| Page order | `src/app/page.tsx` |
| SEO metadata, canonical URL | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` |
| Social preview images | `src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx` |
| Hero + live-system status pings | `src/components/Hero.tsx` |
| PathPilot case study | `src/components/PathPilotShowcase.tsx` |
| BrainBrew, Crictalx, SpiceGarden | `src/components/ProjectsSection.tsx` |
| Freelance experience | `src/components/FreelanceExperience.tsx` |
| Stack, workbench, certifications | `src/components/EngineeringDNA.tsx` |
| "Currently" + contact form | `src/components/Signal.tsx` |
| Résumé (served at `/Krish_Shah_Resume.pdf`) | `public/Krish_Shah_Resume.pdf` |
| Project screenshots | `public/projects/<project>/` |

When the résumé changes, update `public/Krish_Shah_Resume.pdf` and keep dates, metrics and
project descriptions in the components above in sync with it.
