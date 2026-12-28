# Shibin C Reji: portfolio

My personal site: who I am, where I have worked, and a few projects written up as case studies. It is a static site with one 3D scene in the hero.

Live at https://shibincreji.netlify.app.

## What it is built with

- [Next.js](https://nextjs.org) (App Router, TypeScript), exported to plain static files
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Motion](https://motion.dev) for scroll reveals, and React's `<ViewTransition>` for page transitions
- MDX for the case studies
- [React Three Fiber](https://r3f.docs.pmnd.rs) and three.js for the hero scene only
- Geist and Geist Mono, self-hosted through `next/font`

There is no backend, database, CMS, analytics or tracking. The fonts are served from the site itself.

## Run it

Needs Node.js 20.9 or newer. It is developed and deployed with Node 26.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the static site into `out/` |
| `npm run lint` | Runs ESLint |

To look at the built site, serve the `out/` folder with any static file server, for example:

```bash
npx serve out
```

## Deploy

The site is hosted on Netlify, which builds it from this repository.

- `netlify.toml` holds the settings: build command `npm run build`, publish folder `out`, Node 26. Nothing needs to be set in the Netlify dashboard.
- Pushing to the production branch deploys the live site. Pull requests get a deploy preview while Deploy Previews are on, which is Netlify's default.
- `netlify.toml` also redirects the old resume address (`/images/Shibin C Reji.pdf`) to `/resume.pdf`.
- Unknown addresses get `404.html`, which Netlify serves automatically.

If the site moves to a custom domain, update `site.url` in `src/content/site.ts`. The sitemap, canonical links and share image address are built from it.

## Where things are

```
src/
  app/                  Routes: home, /work/[slug], 404, sitemap, robots, share image
  components/           UI components
    hero/               Hero graphic: poster, 3D scene and the code that picks between them
  content/
    site.ts             All home page text: about, experience, skills, education, contact
    work/               Case studies: one MDX file each, plus index.ts for their metadata
  mdx-components.tsx    How MDX content is styled
public/                 resume.pdf, icon.svg
resume/                 Source of the resume PDF, and the script that prints it
netlify.toml            Netlify build settings and redirects
CLAUDE.md               Project rules and the decisions made so far
```

## Change the content

- **Home page text**: edit `src/content/site.ts`. The addresses for email, LinkedIn, GitHub and the blog are in `site` at the top of that file; the Contact section, the footer and the data for search engines all read them from there.
- **Resume**: edit `resume/resume.html`, then run `node resume/build.mjs`. It prints the page to `public/resume.pdf` using Chrome, Brave or Edge, whichever is installed.
- **A case study**: edit its file in `src/content/work/`.
- **A new case study**: add `src/content/work/<slug>.mdx` with the sections Problem, Approach, Architecture, Stack, and Outcome and what I learned. Then add it to `content.ts` and add its title, summary and stack to `index.ts`, both in the same folder. If the code is public, add its `repo` address there too and the page links to it. If there is a blog post about the project, add its address as `post` and the page shows "Read the story behind it" beside the code link.

Anything still missing is marked with a TODO box. These boxes show only when you run the site locally with `npm run dev`; the published site leaves them out. To list them all:

```bash
grep -rn "<Todo\|TODO(Shibin)\|<Placeholder" src
```

## The 3D hero

The hero shows a slow network of connected nodes that reacts to the cursor. It has two presets:

- `calm` (the default): few nodes, slow drift.
- `bold`: more nodes, more depth, a stronger cursor reaction, and a camera that moves as the page scrolls.

To switch, change `HERO_PRESET` in `src/components/hero/network.ts`, or add `?hero=bold` to the address to try it for one visit.

The 3D code loads only after the page is ready, and only where it will run well: screens at least 768px wide, with a mouse or trackpad, hardware WebGL 2, and no reduced-motion or data-saver setting. Everywhere else the hero shows a static picture of the same network and the 3D code is never downloaded. Rendering pauses when the hero is off screen or the tab is hidden.

## Design rules

- Dark by default, with a light theme. Both pass WCAG AA contrast.
- One accent colour, one sans typeface, one mono typeface for small labels.
- Motion is short and subtle, and all of it turns off under `prefers-reduced-motion`.
- Works from 360px wide.

## History

This is the second version of the site. The first, a plain HTML and jQuery site from college, is kept at the `v1-college` tag.
