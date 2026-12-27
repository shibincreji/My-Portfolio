@AGENTS.md

# Shibin C Reji portfolio (v2)

A minimal, fast portfolio that presents Shibin as a software engineer, with one 3D hero scene.
Static site: Next.js App Router exported to plain files and published by Netlify.
Live site: shibincreji.netlify.app (serves `master` until Shibin merges `v2`).

## Ground rules

- **Git**: work only on branch `v2`. Never commit to `master`. Never force-push. Ask before every push. Shibin merges himself. The old site is preserved at tag `v1-college`.
- **Latest stable versions**: install with `@latest` and read the official docs for current APIs and config before using them (Next.js, Tailwind, Motion, React Three Fiber, Netlify). Do not rely on memory. The docs for the installed Next.js are in `node_modules/next/dist/docs/`.
- **Honest content**: use only the facts Shibin supplied. No invented metrics, clients, dates or claims. Where something is missing, add a visible TODO and list it at the checkpoint.
- **Privacy**: no phone number, no Zafin client or bank names, no analytics or tracking scripts, no contact form.
- **Keep it small**: no CMS, database, backend or UI kit. Stay inside this repo. Ask before installing anything global.
- **Visuals**: never fake screenshots of real products. Use labelled placeholders and list what Shibin needs to supply.
- **WhatsApp MCP case study**: facts come only from that project's `README.md` and `CLAUDE.md`. Never open, copy or quote any chat data. The demo component runs on clearly made-up sample chats.
- **Phases**: A setup, B site without 3D, C 3D hero, D quality and ship. Stop at each checkpoint and wait for Shibin's go-ahead.

## Design rules

- Minimal and typography-led: generous spacing, one accent colour used sparingly, one sans for text and one mono for small labels.
- Dark by default with a light theme toggle. Both themes must pass WCAG AA contrast.
- Avoid: gradients everywhere, glass effects, stock illustrations, emoji icons, skill progress bars, typing animations.
- Motion is subtle and short: scroll reveals that run once, smooth page transitions, project cards that tilt toward the cursor with CSS transforms. All of it off under `prefers-reduced-motion`.
- Mobile-first. Must work at 360px wide.

## 3D hero rules

- Hero text and buttons are plain HTML and never wait for 3D.
- Load the scene lazily on the client after the page is interactive.
- Show a static poster instead on small screens, touch devices and browsers without WebGL. Off under reduced motion.
- Pause rendering when off screen or when the tab is hidden. Cap the pixel ratio.
- Two presets, `calm` (default) and `bold`, switched by one constant and by `?hero=bold`.

## Commands

- `npm run dev`: local dev server at http://localhost:3000
- `npm run build`: static export to `out/`
- `npm run lint`: ESLint

## Where things are

- `src/content/site.ts`: all home page copy (name, headline, about, experience, skills, education, contact).
- `src/content/work/index.ts`: case study metadata. `src/content/work/*.mdx`: case study bodies. `src/content/work/content.ts`: maps slugs to MDX files.
- `src/app/`: routes. `page.tsx` (home), `work/[slug]/page.tsx` (case studies), `not-found.tsx`, `sitemap.ts`, `robots.ts`, `og.png/route.tsx` (share image), `apple-touch-icon.png/route.tsx`.
- `src/components/`: UI. `src/mdx-components.tsx`: styles for MDX output, plus `<Todo>` and `<Placeholder>`.
- `src/app/globals.css`: theme tokens (both palettes), reduced-motion rules, page transition CSS.
- `public/`: `resume.pdf` (placeholder), `icon.svg`.

To add a case study: write `src/content/work/<slug>.mdx` with the sections Problem, Approach, Architecture, Stack, Outcome and what I learned; add it to `content.ts`; add its metadata to `index.ts`.

Missing facts are marked with `<Todo>` in MDX and `TODO(Shibin)` in code. `grep -rn "<Todo\|TODO(Shibin)\|<Placeholder" src` lists them all.

## Decisions

Phase A (2026-12-27):

- Scaffolded with `create-next-app@latest`: Next.js 16.5, React 19.3, TypeScript, Tailwind CSS 4, ESLint, App Router, `src/` directory, import alias `@/*`, npm.
- Static export: `output: "export"` in `next.config.ts`. Build output is `out/`. Features that need a server (redirects, headers, rewrites, route handlers that read the request, the default `next/image` loader, Server Actions, Cache Components) are not available, so redirects live in `netlify.toml`.
- URLs have no trailing slash (Next.js default). The export writes `/work/foo.html` and Netlify serves it at `/work/foo`. Confirm on the deploy preview in Phase D.
- Tailwind runs through the `@tailwindcss/turbopack` loader that the scaffold set up in `next.config.ts`. There is no PostCSS config.
- TypeScript is pinned to 6.x. TypeScript 7 is the latest release, but `typescript-eslint` (pulled in by `eslint-config-next`) only supports versions below 6.1, so linting would break. Revisit when that range widens.
- Netlify: `netlify.toml` sets the build command `npm run build`, publish folder `out`, and Node 26 (same major as local). Netlify's Next.js adapter runs automatically and, for a static export, only publishes the exported files. If it ever causes trouble, `NETLIFY_NEXT_PLUGIN_SKIP=true` turns it off.
- Resume: the old path `/images/Shibin C Reji.pdf` redirects to `/resume.pdf` (301) in `netlify.toml`. Spaces are written as `%20` because Netlify requires URL-encoded special characters. Verify on the deploy preview.
- `.well-known/brave-rewards-verification.txt` was moved to `public/.well-known/` so it keeps being served. Keep or delete: waiting for Shibin's answer.

Phase B (2026-12-27):

- Palette and fonts: Shibin chose option 1, graphite and lime, with Geist and Geist Mono (self-hosted through `next/font`). Tokens are in `globals.css`. Tailwind's default colours are removed, so only the palette exists as utilities (`bg-bg`, `bg-surface`, `text-fg`, `text-muted`, `text-accent`, `border-line`, `border-line-strong`). Every text pair passes AA; `--line-strong` passes 3:1 for control borders.
- Theme: `data-theme` on `<html>`, dark by default regardless of system setting, saved in `localStorage` and applied by an inline script before first paint (pattern from the Next.js guide on preventing flash before hydration).
- Headline 1 is in use as a default. Shibin has not confirmed it yet.
- Page transitions use React's `<ViewTransition>` (stable in React 19.3, works in the App Router with no config) rather than Motion: it costs no JavaScript and never hides content on first load. Each page wraps its content in `PageTransition`; the animation is CSS in `globals.css`.
- Motion (`motion` package) is used for scroll reveals and the terminal demo. It loads through `LazyMotion` with the slim `m` components, and the feature bundle is fetched in a separate chunk after hydration. Always import `* as m from "motion/react-m"`, never `motion` from `motion/react` (strict mode throws).
- Reduced motion: `MotionConfig reducedMotion="user"`, plus CSS in `globals.css` that forces reveals visible, zeroes view-transition durations and disables card tilt. A `<noscript>` rule keeps reveal content visible without JavaScript.
- Card tilt is plain CSS transforms; `TiltCard` only sets two CSS variables from the pointer position. Off for touch, coarse pointers and reduced motion.
- Case studies are MDX through `@next/mdx`, imported statically. Metadata lives in TypeScript (`index.ts`), not in MDX exports, so the home page does not load case study bodies.
- Architecture diagrams are inline SVG generated by `FlowDiagram` from a small data description. Each renders twice (horizontal from `md` up, vertical below) so text stays legible at 360px.
- The share image and iOS icon are route handlers with `dynamic = "force-static"` at `/og.png` and `/apple-touch-icon.png`. The `opengraph-image` and `apple-icon` file conventions export files with no extension, which a static host would serve with the wrong content type.
- TypeScript 6 no longer loads `@types/*` packages automatically, so `tsconfig.json` lists `"types": ["node", "mdx"]`.
- `data-scroll-behavior="smooth"` on `<html>` lets Next.js reset scroll instantly on navigation while anchor links still scroll smoothly.
- The WhatsApp MCP project lives at `/Users/shibincreji/personal/github/whatsapp-mcp` (not `personal/whatsapp-mcp`). Only its `README.md` and `CLAUDE.md` were read. Its CLAUDE.md contains private message and chat counts: never put those on the site.
- The hero graphic (`HeroPoster`) is a static seeded SVG node network. In Phase C it becomes the fallback for the 3D scene.

Open, waiting for Shibin:

- Confirm headline 1, or pick another.
- Keep the Brave Rewards verification file or not.
- Whether to include the optional Profit and Pricing Simulator case study (left out for now).
- The resume PDF (`public/resume.pdf` is a placeholder).
- Final site address for `site.url` (currently `https://shibincreji.netlify.app`).
- All `<Todo>` items in the case studies, and the two visual placeholders.
