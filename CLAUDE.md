@AGENTS.md

# Shibin C Reji portfolio (v2)

A minimal, fast portfolio that presents Shibin as a software engineer, with one 3D hero scene.
Static site: Next.js App Router exported to plain files and published by Netlify.
Live site: shibincreji.netlify.app. It serves `master`: Shibin merged `v2` on 2026-12-27 (pull request 3), and Netlify publishes every new commit on `master` automatically.

## Ground rules

- **Git**: work only on branch `v2`. Never commit to `master`. Never force-push. Ask before every push. Shibin does the merge. The old site is preserved at tag `v1-college`.
- **Latest stable versions**: install with `@latest` and read the official docs for current APIs and config before using them (Next.js, Tailwind, Motion, React Three Fiber, Netlify). Do not rely on memory. The docs for the installed Next.js are in `node_modules/next/dist/docs/`.
- **Honest content**: use only the facts Shibin supplied. No invented metrics, clients, dates or claims. Where something is missing, add a `<Todo>` and list it at the checkpoint. TODO boxes show only when the site runs locally, never on the published site.
- **Privacy**: no phone number on the site's pages, no Zafin client or bank names, no analytics or tracking scripts, no contact form. The resume PDF is the one place the phone number appears: Shibin chose to keep it there on 2026-12-27.
- **Zafin work stays generic**: do not name internal Zafin products, modules or projects anywhere in this repo (site copy, code comments, commit messages, this file). Describe the work in general terms, such as "a product area" or "a module of a cloud SaaS pricing platform". Shibin asked for this on 2026-12-27.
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

- `src/content/site.ts`: all home page copy (name, headline, about, experience, skills, education, contact). `site` at the top holds the email, LinkedIn, GitHub and blog addresses.
- `src/content/work/index.ts`: case study metadata. `src/content/work/*.mdx`: case study bodies. `src/content/work/content.ts`: maps slugs to MDX files.
- `src/app/`: routes. `page.tsx` (home), `work/[slug]/page.tsx` (case studies), `not-found.tsx`, `sitemap.ts`, `robots.ts`, `og.png/route.tsx` (share image), `apple-touch-icon.png/route.tsx`.
- `src/components/`: UI. `src/mdx-components.tsx`: styles for MDX output, plus `<Todo>` and `<Placeholder>`.
- `src/components/hero/`: the hero graphic. `network.ts` (presets, the `HERO_PRESET` constant, seeded layout, shared maths), `hero-poster.tsx` (static SVG), `hero-visual.tsx` (decides poster or 3D, loads the 3D code), `hero-scene.tsx` (React Three Fiber scene), `simulation.ts` (per-frame maths, no three.js).
- `src/app/globals.css`: theme tokens (both palettes), reduced-motion rules, page transition CSS.
- `public/`: `resume.pdf` (built from `resume/`), `icon.svg`.
- `resume/`: `resume.html` is the source of the resume PDF; `build.mjs` prints it to `public/resume.pdf` with an installed Chromium-based browser.

To add a case study: write `src/content/work/<slug>.mdx` with the sections Problem, Approach, Architecture, Stack, Outcome and what I learned; add it to `content.ts`; add its metadata to `index.ts`.

Missing facts are marked with `<Todo>` in MDX and `TODO(Shibin)` in code. `<Todo>`, `<Placeholder>` and `<DraftOnly>` (a wrapper for a whole unfinished section) are drawn only in `npm run dev`; the switch is `src/lib/drafts.ts`. `grep -rn "<Todo\|TODO(Shibin)\|<Placeholder" src` lists them all.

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
- Theme: `data-theme` on `<html>`, dark by default regardless of system setting, saved in `localStorage` and applied by an inline script before first paint (pattern from the Next.js guide on preventing flash before hydration). The script sits at the top of `<body>`, not in `<head>` as the guide shows: see "Nothing hand-written in `<head>`" under "Live".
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
- The hero graphic (`HeroPoster`) is a static seeded SVG node network. Since Phase C it is the fallback for the 3D scene.

Phase C (2026-12-27):

- Versions: `three` 0.188, `@react-three/fiber` 9.8. `transpilePackages: ["three"]` is in `next.config.ts` because the R3F install guide asks for it.
- Switching presets: change `HERO_PRESET` in `src/components/hero/network.ts` (`"calm"` or `"bold"`), or add `?hero=bold` / `?hero=calm` to the address for one visit. All tuning numbers for both presets are in the `presets` object in the same file.
- `calm`: 38 nodes, almost flat, slow drift, light cursor push and parallax. `bold`: 110 nodes, deep, depth fading, stronger push, nodes near the cursor light up and link to it, camera moves in as the page scrolls. Neither uses post-processing: it would add a library for little gain.
- The poster is frame 0 of the calm scene. `hero-poster.tsx` and the scene build the same seeded network from `network.ts` and use the same camera, and drift starts at zero, so the 3D scene fades in over the poster without a jump. Keep that property when changing either.
- The 3D code is one lazy chunk (about 185 kB gzip) that `hero-visual.tsx` imports after the `load` event and an idle callback. It is never referenced by the HTML. First-load JavaScript grew by about 2 kB (the gate).
- The gate runs 3D only when all hold: at least 768px wide, main pointer is a mouse or trackpad, no reduced motion, no data saver, and WebGL 2 on real graphics hardware (`failIfMajorPerformanceCaveat`). Otherwise the poster stays and the 3D chunk is not downloaded. The gate re-checks when the window is resized or the settings change.
- If WebGL fails, the context is lost or the scene throws, the poster comes back for the rest of the visit.
- R3F is used through `createRoot` with `extend()` for only the classes the scene needs, not `<Canvas>`. `<Canvas>` registers the whole three.js namespace, which defeats tree-shaking. The cost is that `hero-scene.tsx` does its own resize handling.
- Rendering stops (`frameloop` set to `never`) when the hero is off screen or the tab is hidden. Pixel ratio is capped per preset (`maxDpr`: 1.5 calm, 2 bold). The renderer asks for the low-power GPU.
- The camera only slides, it never turns. `simulation.ts` relies on that to work out where the cursor is in the scene.
- Colours come from the CSS tokens (`--muted`, `--accent`, `--line-strong`) and follow the theme toggle. The shaders write those sRGB values straight out, so the scene matches the SVG poster.
- The canvas is 15% larger than its slot on every side (`BLEED`) and sits behind the text; the hero section clips it horizontally.
- Known console warning: "THREE.Clock: This module has been deprecated". It comes from R3F 9.8 calling a three.js API that 0.188 deprecated. Harmless; goes away when R3F updates.
- Testing note: in the Claude desktop Browser pane, a hidden pane runs as a background page. Page transitions then stall for 4 seconds whenever a WebGL canvas is animating. It does not happen when the pane is visible. Do not "fix" this in the site.

Phase D (2026-12-27):

- Lighthouse 13.9 (mobile, simulated throttling, production build served locally with gzip): Performance, Accessibility, Best Practices and SEO all 100 on the home page and all three case studies. A desktop run of the home page, with the 3D chunk loaded, also scored 100 in all four. Re-check on the Netlify preview: real hosting can score a little differently.
- Lighthouse was run with `npx lighthouse` against Brave (`CHROME_PATH`), the only Chromium browser installed on this Mac. Nothing was added to the project for it.
- Keyboard: every link and button is reachable in order with a visible focus ring; the skip link moves focus to `<main>`; the theme toggle and the demo buttons work with Enter and Space.
- The site has no `<img>` elements and no raster images in the source. Every SVG is either decorative (`aria-hidden`) or has `role="img"` with a text description. The share image is generated at build time (about 39 kB).
- All internal links, anchors and asset references in the export resolve. LinkedIn answers automated checks with status 999, so that link has to be checked by hand.
- Removed the `start` script: `next start` cannot serve a static export. Use any static file server on `out/`.
- About positioning (Shibin's request): the second half of About leans toward AI engineering, agentic systems and forward-deployed engineering, and names no specific project. Shibin asked for the first draft to be softened, so "forward-deployed" appears once, as the direction Shibin wants to go in. Do not use it to label past work or as a job title. `about` in `site.ts` is now one string per paragraph.
- AI dashboard case study: the tool lives on Shibin's work laptop, so no screenshot or further detail can be supplied. The page has no `<Todo>` or `<Placeholder>` and ends with "What I can share" in place of "Outcome and what I learned". Do not add them back, and do not fill the gaps with guesses about what the AI part does or what came of it.
- Repository links: a case study with public code sets `repo` in `index.ts`, and the page shows "View the code on GitHub" under the title. Set for WhatsApp MCP and Smart Bandage (both confirmed public on 2026-12-27). The AI dashboard has none: it is internal.
- Resume: `public/resume.pdf` is a public copy rebuilt from the PDF Shibin supplied on 2026-12-27. Only two bullets differ from the original: they described work with a bank client's name and internal product and module names, and now use the same generic wording as the site. The phone number stays, at Shibin's request. No Word or LibreOffice is installed here, so the copy is HTML printed to PDF: Letter size, two pages, Helvetica Neue in place of the original's Carlito, all eight links kept. The site link in its header shows `shibincreji.netlify.app` (the original showed `shibincreji.me` over the same link; Shibin chose the netlify address). If the site moves to another domain, change it there as well as `site.url`. Edit `resume/resume.html` and run `node resume/build.mjs` to change it. Never copy text from Shibin's private resume into the repo without the same check. The dashboard line "uses AI to surface release readiness and engineering insights" comes from the resume.

Live (2026-12-27):

- The site went live before the pull request was merged: in Netlify, the Deploy Preview build of pull request 3 was published as the production deploy. Shibin chose to keep it live, and merged the pull request later the same day, so the live site is now built from `master`. A change reaches the live site only once it is merged into `master`; a push to `v2` with an open pull request builds a preview.
- Because the site is public, `<Todo>` and `<Placeholder>` boxes are now local-only (see "Where things are"). A section with nothing to show yet goes inside `<DraftOnly>` so the public page has no empty heading.
- Smart Bandage: the sensors (MAX30102, LM35, a force sensor), the MFRC522 RFID reader, the ESP8266 Wi-Fi module and ThingSpeak come from the code in the public `Smart-Bandage` repository, which has no README. The diagram stops at the cloud because the code does not show how the mobile app gets its data.
- Checked on the live address after the merge: every page, the resume, the share image, sitemap and robots answer 200; unknown addresses answer 404; the old resume address redirects to `/resume.pdf`; no TODO boxes, no preview toolbar, no analytics, no noindex header. Lighthouse mobile on the live home page: 100, 100, 96, 100. The 96 (Best Practices) was the problem in the next point.
- Nothing hand-written in `<head>`: on production deploys only (never on Deploy Previews), Netlify adds an HTML comment about itself, with a line break before it, right after the charset tag in the `<head>` of every page. When a page starts, React checks tags that were placed in `<head>` by hand against the HTML by position, and the line break made that check fail on every page: React error 418 in the console and the whole page rendered a second time. The theme script and the no-JavaScript `<noscript>` rule therefore sit at the top of `<body>`, and `layout.tsx` has no `<head>` element. Tags Next.js adds itself (metadata, fonts, styles, async scripts) are matched by content and are not affected. To test a change here, copy `out/`, add a comment and a line break after `<meta charSet="utf-8"/>` in each page, serve the copy and read the browser console; a Deploy Preview will not show the problem. With the fix and the comment in place: no console errors, Lighthouse 100 in all four, reveals still visible with JavaScript off.
- Netlify, as read from the dashboard (nothing was changed there): repository linked, production branch `master`, Deploy Previews for pull requests against it, auto publishing on, no injected snippets. The dashboard's Node.js setting is 16.x, which `netlify.toml` overrides with 26 for builds. The Netlify Drawer is on for Deploy Previews; it never appears on the live site.
- Domain: `shibincreji.me` is set as the primary domain in Netlify but does not resolve, and its certificate expired on 2024-12-07. The site is reachable at `shibincreji.netlify.app`, which is what `site.url` and the resume use.

Blog and resume update (2026-12-29), all from Shibin's brief:

- Blog: `site.blog` is the address of Shibin's blog, "My Thoughts, Obviously", on Notion. It is linked from the Contact section (a "Blog" row after GitHub), the footer (after GitHub) and `sameAs` in the home page's structured data. Like every other outside link on the site, it opens in the same tab.
- Blog post link on a case study: `post` in `index.ts` is optional. When set, the page shows "Read the story behind it" beside "View the code on GitHub", in the same style; on a phone the second link drops below the first, which Shibin accepted. Set for WhatsApp MCP only. It is a link and nothing more: never copy numbers or details from a blog post into the site. Case study facts still come only from the sources named in the ground rules.
- Resume: the WhatsApp MCP server is now the first entry under Projects, with its title linked to the public repository. The three bullets are Shibin's wording; each was checked against that project's README and notes (13 tools, works from a temporary copy and refuses to open the original, excluded chats appear in no tool). Technical Skills gained C, Kafka and MySQL. Node.js and Express are deliberately not in the resume's Technical Skills although the site's skills list has them: leave both as they are. The PDF is still two pages with the same page break, needed no spacing changes, and has nine links.

Open, waiting for Shibin:

- Which hero preset to ship: `calm` (current default) or `bold`.
- Confirm headline 1, or pick another.
- Keep the Brave Rewards verification file or not.
- Whether to include the optional Profit and Pricing Simulator case study (left out for now).
- Final site address for `site.url` (currently `https://shibincreji.netlify.app`).
- The `<Todo>` items in the WhatsApp MCP (confirm the takeaways) and Smart Bandage case studies (problem, team and contributions, mobile app, outcome, learnings), and the Smart Bandage photo placeholder. The AI dashboard case study has none by design.
- The custom domain `shibincreji.me`: renew it and point it at Netlify, or remove it from the Netlify project.
