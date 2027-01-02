# Campus photographs

`doug-duck.png` is a transparent cutout of the user's original `Desktop/40 Archive/41 Archived Projects/13 P.M./Doug the Duck/Drawings/Doug Outline.jpg`, prepared with image generation to remove the exterior background and corner artifacts. The site's PNG favicons and touch icon are resized derivatives of the cutout.

`doug-wave-0.png` through `doug-wave-3.png` are transparent pose cutouts prepared with image generation from the four frames of the user's `Downloads/Untitled_Artwork.gif`, cropped to matching square canvases. Pose 0 is the static wing-down greeting; the other poses form the five-wave hover sequence. The active `doug-rest-*` favicons, touch icon, and `favicon.ico`/`favicon.svg` fallbacks use pose 0.

- `campus-uva.webp`: “Rotunda - University of Virginia,” Robert Emerson. [Original photograph](https://commons.wikimedia.org/wiki/File:Rotunda_-_University_of_Virginia.jpg). [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). This WebP derivative retains that license.
- `campus-wisconsin.webp`: “Bascom Hall (6933616835),” Richard Hurd. [Original photograph](https://commons.wikimedia.org/wiki/File:Bascom_Hall_(6933616835).jpg). [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).

Both photographs were resized to 960px wide and converted to WebP. These retained assets are currently unused; the education tile now uses original book illustrations.

Product screenshots and the personal photographs/video predate this artwork update. The route, envelope, browser frames, and track lines are original HTML/CSS/SVG artwork.

`tfrrs.webp` (and `../projects/tfrrs-mile-table.webp`, `../projects/tfrrs-field-line.webp`, `../projects/tfrrs-outdoor-100.webp`, `../projects/tfrrs-nationals.webp`, `../projects/tfrrs-shot-put.webp`) are screenshots of the NCAA TF Qualification Monitor (`pierceseigne.com/ncaa-indoor-qualification/`) in its October 2026 version with the field line, deeper outdoor lists and nationals view, captured October 24–25, 2026 in light mode at 1200px wide and converted to WebP. They replace the October 18, 2026 captures of the earlier design.

`syllabus.webp` (and `../projects/syllabus-calendar.webp`, `../projects/syllabus-grading.webp`) are screenshots of the live Syllabus Analyzer's built-in CS571 demo, captured October 7, 2026. `time.webp` is a screenshot of the live Time Progress Visualizer's Year view, captured the same day; it replaces an earlier generated mockup.

`coder-card-octocat.webp` and `coder-card-karpathy.webp` were resized and converted from the user's Desktop BrainForge Coder Card media collection. `neon-site-current.webp` was resized and converted from the user's supplied Neon.ai screenshot dated October 3, 2026.

## US map

The map geometry in `src/data/usMap.ts` comes from [us-atlas states-albers-10m.json](https://cdn.jsdelivr.net/npm/us-atlas@3/states-albers-10m.json), a redistribution of the US Census Bureau's cartographic boundaries in the Albers USA projection. State shapes are converted to SVG paths; the route and location markers are original overlays.

us-atlas license:

Copyright 2013-2019 Michael Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

## Experience icons and GitHub portrait

- React, Python, JavaScript, Java, HTML5 and CSS3 icons: [Devicon v2.17.0](https://github.com/devicons/devicon/tree/v2.17.0/icons), MIT license; brand marks belong to their respective owners.
- GitHub profile photo: Pierce Seigne's public [pseigne profile](https://github.com/pseigne), downloaded October 3, 2026.

`pierce-hover.jpg`: user-provided Wisconsin track photograph, copied from the supplied Photos Library image without alteration. Used as the top-left tile's hover image.

- `x-avatar.jpg`: actual @KingSeigne profile photo from X's `pbs.twimg.com` image CDN, confirmed against the profile on October 3, 2026.
- `linkedin-avatar.jpg`: the user's supplied `Desktop/20 Areas/22 Career/Headshots/cropped.jpg`, selected for the LinkedIn reveal and resized to a 512-pixel square.

## Coder Cards case study (`../projects/coder-cards/`)

- `wireframe-v0.1-sketch.webp`, `wireframe-tile-grid-sketch.webp`: Pierce Seigne's hand-drawn wireframes from July 2026 (`Desktop/10 Projects/BrainForge Coder Card/`), resized to ≤1200px wide and converted to WebP.
- `card01-jul22.webp`, `v0.2-aug13.webp`, `v0.7-aug27.webp`, `loading-state-v0.1-aug28.webp`, `final-sep13.webp`: prototype and iteration captures from July–September 2026 (`Desktop/10 Projects/BrainForge Coder Card/` and `Developer/brainforge-developer-card-web/docs/design/`), resized to ≤1200px wide WebP.
- `card-mac-light.webp`, `card-mac-dark.webp`, `card-phone.webp`, `flow.mp4`, `flow-poster.png`: final product captures and 24-second muted walkthrough video of Coder Cards (`codercards.ai`), captured in September–October 2026.

## Neon.ai design write-up (`../projects/neon-ai/`)

- `june-2026-hero.webp`: screenshot of the Neon.ai homepage captured June 16, 2026 (`Desktop/20 Areas/26 Neon/Website/Original Website/`), resized to 1200px wide WebP.
- `summer-2026-hero.webp`: screenshot of Pierce Seigne's first summer 2026 update to the Neon.ai homepage (`Desktop/40 Archive/41 Archived Projects/Neon.ai Website Redesign/`), resized to 1200px wide WebP.
- `01-living-patent.webp` through `06-dimensional-patent.webp`: six homepage visual direction boards designed by Pierce Seigne (`Desktop/10 Projects/Neon.ai Website v2/`), resized to 1200px wide WebP.
- `v2-home-dec-2026.webp`: screenshot of neon.ai/v2/home captured December 29, 2026, cropped to the headline and numbers.
- `redesign-oct-2026.webp`: live capture of the redesigned Neon.ai homepage captured October 18, 2026, resized to 1200px wide WebP.

## Running photos

- `running-race.webp`, `running-stride.webp`, `running-pack.webp`: stills from `athletics.mp4`.
- `running-hanover.webp`: `../archive/v1/images/track2.JPG` from the first portfolio, resized to 1200px wide.

## County maps (`counties/`)

One shape per group of counties, drawn from [us-atlas](https://github.com/topojson/us-atlas) (ISC). The original county file from "Beyond the Ballot Box" was not available, so these were rebuilt in December 2026 from public records, following the paper's method:

- Donations: [FEC individual contributions, 2023–24](https://www.fec.gov/data/browse-data/?tab=bulk-data), of $200 or less, to committees registered as Democratic or Republican, added up by ZIP code and then county.
- Votes: [2024 presidential results by county](https://github.com/tonmcg/US_County_Level_Election_Results_08-24).
- Population: Census estimates for 2018. ZIP codes to counties: the lookup in the R package choroplethr.
- `vote`, `give`, `both` and `neither` split 3,112 counties at the median votes per person and the median donations per person. The paper used k-means, so a county can differ from the paper's groups.
- `democrats` and `republicans`: the party whose committees received more of the small donations.
- Connecticut reports votes by planning region, so its counties share the statewide turnout. Alaska reports by house district and is left out.

## Neon.ai brand and the 2026 Coder Cards

- `neon-brand/emblem.svg` and `neon-brand/wordmark.svg`: Neon's v2 logo files, unchanged. The `.webp` pages are highlights of the Neon AI brand guidelines (November 7, 2026), which the user made: the logo, the palette, the headline font (part of page 41) and the tagline.
- `coder-card-2026.webp`, `coder-card-2026-rose.webp` and `coder-card-2026-mono.webp`: the user's own 2026 cards, exported December 18, 2026 and resized to 1200px wide.
- `../fonts/unbounded-latin-wght-normal.woff2`: Unbounded, Neon's headline font, from Fontsource under the SIL Open Font License. Only the Neon tiles use it.
- `resume-page.webp`: a small copy of `../resume/page-1.jpg`.

## Project tiles

- `tools/*.svg`: [Simple Icons v16.42.0](https://github.com/simple-icons/simple-icons), CC0; brand marks belong to their respective owners.
- `study-dots.svg`: the runners in `src/data/runners.ts` by average winter temperature near campus and how much they improved. 126 of the 4,720 are past the top and bottom edges.
- `../projects/syllabus/paper-*.webp`: the made-up syllabuses drawn by `src/windows/film/SyllabusFilmPapers.ts`.
- `../projects/history/crowd.webp`: part of `../projects/covers/history.webp`.
