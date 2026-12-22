# tp9imka.dev

Personal site of Ivan Antsimonau (`tp9imka`). One line runs down the page and
connects what I build: checks for AI agents, a small speech model, tools. At the
top small robots fix my name. They can test it, but only a person can approve it.

Also the domain of the [pub.dev verified publisher](https://pub.dev/publishers/tp9imka.dev/packages).

## Stack

Astro (static output) + TypeScript. Animations are small modules bundled as
external files, so the CSP keeps `script-src 'self'`. The font (Overpass, OFL) is
self-hosted. No analytics, no third-party scripts, no scroll effects.

```
src/
  components/home/  page sections
  content/          systems/*.md (content collection)
  data/             speech.ts (saved model answers), race.json (one recorded planner run)
  lib/              letter grids and drawings, made at build time
  scripts/          name/crew.ts (pure simulation), name/stage.ts (DOM), speech, scenes
  styles/           tokens.css, global.css, home.css, inner.css
public/         _headers (CSP and security headers), cv.pdf, theme-boot.js
scripts/        leak-check.mjs, build-cv.sh
test/           Vitest unit tests for the pure cores, data and config
```

## Commands

```
npm install
npm run dev       # local dev server
npm test          # unit tests
npm run build     # build to dist/ and run the leak check
npm run preview   # serve dist/
```

`scripts/leak-check.mjs` fails the build if a private name appears in `src/`,
`public/`, `dist/` or this file. The names come from a local, gitignored
`.banned-names` file, or from the `BANNED_NAMES` secret on a build server. Without
a list a local build stops; a build server warns and checks banned copy words only.

## Deploy

Cloudflare Workers Builds runs `npx wrangler deploy` on every push to `main`.
Wrangler runs the `build.command` from `wrangler.jsonc` and serves `./dist` as
static assets, with `404.html` for unknown paths and `_headers` applied to every
response. A push to `main` goes live.

## Evidence rule

Every number on the page has a source I can show. The speech answers and the
planner run are saved output, kept in `src/data`. The robots and the inbox picture
are demos and say so.
