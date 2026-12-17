# Forge Strength Club

Built and maintained by [gtkrshnaaa](https://github.com/gtkrshnaaa).

Design stock strength gym site with a weekly bookable timetable, class library with filters, monthly and annual membership pricing, and coach profiles.

The product requirements live in [docs/prd.md](docs/prd.md). The site renders directly from `file://` with no build step and ships with an unprivileged nginx container and Playwright coverage.

## Design Direction

Premium strength-performance system with near-black steel, chalk bone, restrained ember accent, Barlow Condensed display, and Inter body text. A photography-first performance gym identity with dark image plates, hairline rules, soft-radius cards, segmented day tabs, and understated 8px controls. Calm editorial spacing and refined typography replace the hazard-tape and cut-corner treatment.

## Features

- Weekly timetable with six day tabs, class slots, live spots left, booking and cancellation saved in localStorage.
- My week panel that lists booked sessions, removes bookings, and clears the week.
- Class library with category filter chips, intensity meters, and result count.
- Membership billing toggle switching monthly and annual prices across three plans.
- Join form with plan selection, validation, live plan summary, and saved confirmation reference.
- Six Three.js strength equipment renders used across hero, timetable, classes, and membership.

- Bespoke Three.js scene renders captured through headless Chromium and optimized to 720px PNGs.
- Accessibility: skip link, keyboard focus states, live status regions, and automated axe checks.

## Pages

| Route | Purpose |
| --- | --- |
| `index.html` | Home with hero, stats strip, programs, timetable teaser, membership teaser, coaches, and CTA |
| `pages/timetable.html` | Bookable weekly timetable with day tabs and My week panel |
| `pages/classes.html` | Class library with category filters and intensity meters |
| `pages/membership.html` | Monthly and annual membership pricing with join form |
| `pages/coaches.html` | Four coach profiles, floor rules, and contact details |

## Local Preview

Open `index.html` directly in a browser, or serve over HTTP:

```bash
python3 -m http.server 4343 --bind 127.0.0.1
```

## Container Deployment

```bash
./scripts/sh/deploy.sh
```

Published on `http://127.0.0.1:4343` by default. Override with `HOST_PORT=4443 ./scripts/sh/deploy.sh`. Other commands: `./scripts/sh/redeploy.sh` and `./scripts/sh/teardown.sh`.

## Automated Tests

```bash
npm ci --ignore-scripts --no-audit --no-fund
npx playwright install chromium
npx playwright test --config tests/playwright.config.js
```

## Three.js Visual Renders

```bash
npm run render:visuals
```

The renderer is at `scripts/tools/render-visuals.js` with scene builders in `scripts/tools/renderer.js`. Visual metadata lives in `src/data/visuals.data.js`.

## Architecture

```text
w0034-forge-strength-club/
├── index.html
├── pages/
├── assets/images/visuals/
├── src/
│   ├── styles/site.css
│   ├── data/visuals.data.js
│   └── main.js
├── scripts/sh/, scripts/tools/
├── docker/
├── tests/
├── docs/prd.md
├── tasks/
├── package.json, package-lock.json
├── LICENSE
└── README.md
```
