# Pierce Seigne — Personal Portfolio

My personal website, with projects, writing, and hosted versions of my apps. Built with React 19, TypeScript, Vite, and Tailwind CSS, and deployed as a static site on GitHub Pages.

**[Visit pierceseigne.com](https://pierceseigne.com/)**

<img src=".github/images/home.jpg" alt="The pierceseigne.com home page" width="800">

## Project Structure

```text
seigne.github.io/
├── website/                 React 19 + TypeScript + Tailwind portfolio application
│   ├── src/                 Components, pages, design tokens, and project data
│   ├── public/              Static media, project write-ups, and legacy archive
│   ├── scripts/             Asset preparation and Playwright verification scripts
│   └── docs/                Generated production output (not committed)
├── tasks.md                 Implementation checklist and progress
└── package.json             Root convenience scripts delegating to website/
```

## Quick Start

### Prerequisites
- Node.js (v20+)
- npm

### Development
Start the local development server:
```bash
npm run dev
```

### Production Build
Compile TypeScript and bundle for production:
```bash
npm run build
```
Build output is saved to `website/docs/`.

## Movable homepage and themes

The homepage is one board that fills the window, with no menu bar. Visitors can drag, resize and
hide tiles. The round button on the introduction opens themes, undo, reset and the hidden tiles.
All projects (`/links`) and the website archive open in a dialog over the board.
Choices are saved in the visitor's browser. On phones the tiles stay in place.

| To change | Edit |
| --- | --- |
| Theme colors, or add a theme | `website/src/theme/cardTheme.ts` (and its button hue in `appPalette.ts`) |
| Where tiles start, their sizes and theme color | `website/src/board/tiles.ts` |
| What a tile shows | `website/src/pages/homeTiles.tsx`, drawings in `components/TileDrawings.tsx` |
| Dragging and how other tiles make room | `website/src/board/useBoardPointer.ts`, `grid.ts` |
| Board, theme panel and themed tile styles | `website/src/board/board.css` |

## Live Deployment

The live site is https://pierceseigne.com/ and the repository is https://github.com/pseigne/website.
Every push to `main` runs `.github/workflows/deploy-pages.yml`: it installs locked dependencies,
lints, builds, and deploys `website/docs/` to GitHub Pages. Deployment can also be started manually
from GitHub Actions. Pages must use **GitHub Actions** as its publishing source; the custom domain
remains `pierceseigne.com` with HTTPS enforced.

The app uses hash routes (for example, `/#/projects/coder-cards`) so project links
and refreshes work on static hosting. The website archive at `/#/archive` links to all four generations:
V1 (2021), V2 (2025), V3 (2025–2026), and the current V4 (2026). V1 and V2 live under
`website/public/archive/`; V3 remains available at `/legacy/`.

### Linting
Run ESLint:
```bash
npm run lint
```

### Verification & Testing
Run the automated Playwright & Axe accessibility suite:
```bash
npm --prefix website run dev &
node website/scripts/verify.mjs
node website/scripts/verify-board.mjs   # dragging, themes, and each visitor's tiles
node website/scripts/verify-library.mjs # every design in the tile library, in every theme
node website/scripts/verify-drag.mjs # drags every tile, and the parts that drag inside them
node website/scripts/verify-sizes.mjs # every tile at ten sizes on three screens
```
Visual audit screenshots are stored in `.portfolio-checks/`.

## Tile library

Open `/#/tiles` to see the final design for every homepage tile. "Earlier ideas" shows the rest. "Use" puts a design on the homepage in that browser only; "Copy my picks" copies the list.

The designs are in `website/src/library/designs`: `third.tsx` is the newest round, `next-*.tsx` the second and the others the first. Their styles are in `third.css`, `next.css` and `library.css` next to it. `CHOSEN` in `website/src/library/index.ts` is what the homepage shows by default. When a tile is bigger than its usual size, `website/src/library/more.tsx` adds a line and a few facts beside or below the design; the words are all in `MORE` there, and `more.css` also holds how each design changes at unusual sizes. The "Tile library" button is in `website/src/pages/Home.tsx`; take it out before this goes live.

How the final tiles respond is in `live.ts` (which tile is live, and scrubbing, following and holding), `Drag.tsx` (lines and pages you drag inside a tile) and `motion.css`. A tile is live while a mouse is over it, the keyboard is in it or, on a touch screen, it is near the middle of the page.

The county map's data and how it was made are in `website/public/images/SOURCES.md`.

## A link for each version

`/` opens with everything. `/design`, `/data` and `/running` open with their own tiles, and the buttons on the introduction switch between them and change the address.

- `website/src/board/address.ts` holds the addresses. A new one also goes in the list in `website/vite.config.ts`, which writes its page.
- `website/src/board/visitors.ts` holds the versions and where each one's tiles sit.
- `website/src/components/StudioTiles.tsx` and `website/src/board/studio.css` hold the study and design tiles.
- The type lives in the `--t-*` variables in `website/src/index.css`: headline and text fonts, headline size, weight and spacing, and the smallest text size.

## Project explorer and hosted apps

The Links page groups projects in a sidebar. Routes such as /#/links/running-utilities/app open shareable previews. Visited app frames stay mounted until leaving Links. Existing homepage project dialogs remain available.

| Project | Live path | Source repository |
| --- | --- | --- |
| Running Utilities | /running-utilities/ | pseigne/running-utilities |
| NCAA TF Qualification Monitor | /ncaa-indoor-qualification/ | pseigne/ncaa-indoor-qualification |
| Time Progress | /time-progress-visualizer/ | pseigne/time-progress-visualizer |
| Syllabus Analyzer | /syllabus-analyzer/ | pseigne/tldr-syllabus (private; frontend/ and backend/) |

The Pages build captures source commit hashes, builds the public apps, and overlays the TFRRS repository's canonical data folder into its app assets. Source push workflows update .deploy/triggers here using a write deployment key scoped to this repository. TFRRS also triggers after successful daily scraper runs, including bot commits. Daily reconciliation compares deployed version.json files with public source commits.

Syllabus builds from the frontend/ directory of its private monorepo and publishes only its compiled bundle here. Its repository variable SYLLABUS_API_URL points to https://tldr-syllabus-backend.onrender.com. The backend runs on the existing Free Render service srv-d5r9vt8gjchc739mbkq0 from the backend/ directory of pseigne/tldr-syllabus, deploying only on backend/ changes after checks pass. Credentials belong only in Render settings. Upstash Free Redis enforces three attempts per IP per UTC day and twenty globally; missing settings or Redis failure block uploads while demos remain available.

Publications and a static export of the Resource Allocation notebook's saved outputs are in website/public/documents. Exporting did not execute notebook code. The earlier Syllabus URL redirects to its new path.

Run the explorer checks with PORTFOLIO_URL=https://pierceseigne.com node website/scripts/verify-explorer.mjs. They verify responsive layouts, accessibility, routes, lazy frames, retained app inputs, and publication URLs. For local production previews, also assemble public apps as the Pages workflow does.
