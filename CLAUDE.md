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
- `src/app/options/` is a temporary page for comparing palette, font and headline options. Delete it in Phase B.

Open, waiting for Shibin:

- Palette and font option (1 graphite and lime, or 2 ink and amber).
- Headline (one of three).
- Keep the Brave Rewards verification file or not.
- Whether to include the optional Profit and Pricing Simulator case study.
- The resume PDF.
