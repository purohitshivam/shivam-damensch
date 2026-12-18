# By Day / After Hours — Shivam Purohit × DaMENSCH (V2)

> **One terrace. Two sides of Shivam.**  
> **By Day:** *Growth, From the Inside Out* — an interactive portfolio tailored for the **Brand & Growth — Chief of Staff** opportunity at **DaMENSCH**.  
> **After Hours:** *Life beyond the numbers* — the companion personal terrace introducing the individual behind the work.

> **Disclosure:** This is an independent personal portfolio concept and **not** an official DaMENSCH or Manchester United website, affiliation, or e-commerce store. All garments and terrace scene props are original, unbranded illustrative artwork. No shopping cart, pricing, login, backend, or tracking is included.

## What Changed in V2

- **Removed Growth Lab completely:** Removed the Growth Lab header/footer links, direct-access card, case-study links, experiment cards, ICE prioritizer, CSS, and data module entries. Old `#/growth-lab` bookmarks gracefully redirect to `#/` (By Day terrace) via `history.replaceState`.
- **Woven basket is now decorative:** Kept visually on the daytime terrace floor with its grounded contact shadow; removed its pill, hover/click handlers, tooltip, focus, and button semantics. It eases away discreetly when transitioning to After Hours.
- **Persistent By Day / After Hours mode switcher:** Two-state segmented pill (Sun + By Day / Moon + After Hours) with a sliding active indicator, visible in the header on both desktop and mobile without opening the menu. The root URL `#/` **always** opens in **By Day** mode (never auto-switched by OS theme or clock).
- **Reversible Day ↔ Night terrace transition (~1.55s):** Driven by a single continuous `nightProgress` scalar inside the existing WebGL `requestAnimationFrame` loop (safely interruptible on rapid toggles; instant in reduced-motion mode). Crossfades registered day/night plates, palm, and bougainvillea; keeps the A-frame rack anchored at the exact same coordinates; lifts away day garments; unfurls the outdoor retractable projector screen downward from its fixed roller; progressively warms up animated sagging festoon string lights; and brings in the woven jute rug and six personal props with grounded contact shadows.
- **Six After Hours personal experiences + My World index:**
  - `Travel` (`#/after-hours/travel`) — *The Suitcase* (editorial journal with warm ivory paper accent)
  - `Manchester United` (`#/after-hours/united`) — *The Red Corner* (`17 years. One club.`, muted United Red `#A42D35` accent)
  - `Food` (`#/after-hours/food`) — *The Table* (personal menu / food diary with automatic category filters once populated)
  - `Photography` (`#/after-hours/photography`) — *Through My Lens* (shutter-curtain reveal, viewfinder frame, full-screen keyboard lightbox)
  - `Music` (`#/after-hours/music`) — *On Repeat* (interactive spinning vinyl disc + real `<audio>` controls only for approved supplied tracks)
  - `Movies` (`#/after-hours/movies`) — *The Screening Room* (dimmed screening canvas; projector stand + retractable screen form one combined keyboard focus target)
- **Mode-aware About, Navigation, Footer & Ambience:** Switching modes transforms the entire site palette (`#101827` midnight, `#25354D` blue hour, `#D9A459` amber, `#EDE3D4` warm ivory, `#A42D35` United Red), navigation, below-the-fold index, footer, page `<title>`, and opt-in synthesized ambient breeze (still **default OFF**, never autoplays, never silently enabled on switch).

## Routes & Deep Links (Static-Host Friendly)

| Hash / Query | Mode | Destination |
| --- | --- | --- |
| `#/` (root) | By Day | Daytime interactive terrace + The Collection |
| `#/collection` | By Day | Scrolls directly to The Collection index |
| `#/case/:id` | By Day | Case study (`trunks`, `briefs`, `vest`, `boxers`, `tee`, `socks`) |
| `#/first-90-days` | By Day | Unfolded First 90 Days care label |
| `#/about` | By Day | Fast recruiter view (printable) |
| `#/growth-lab` | By Day | Retired — redirects cleanly to `#/` |
| `#/after-hours` or `?mode=after-hours` | After Hours | Evening interactive terrace + My World |
| `#/after-hours/my-world` | After Hours | Scrolls directly to My World 3×2 index |
| `#/after-hours/:id` | After Hours | Personal section (`travel`, `united`, `food`, `photography`, `music`, `movies`) |
| `#/after-hours/about` | After Hours | Personal About note |

## Project Structure

```text
├── personal-content-template.json   # Reference schema for personal content
├── references/                      # Original untouched visual reference sheets
│   ├── 01..04-*.png                 # V1 By Day references
│   └── after-hours/                 # V2 After Hours references
├── scripts/
│   ├── process-assets.mjs           # Extracts/optimizes By Day WebP assets
│   └── process-night-assets.mjs     # Extracts/optimizes After Hours WebP assets
├── public/assets/
│   ├── *.webp                       # Optimized By Day assets
│   └── night/*.webp                 # Optimized After Hours assets (lazy-preloaded after day)
├── src/
│   ├── data/
│   │   ├── portfolio.ts             # Verified résumé evidence, 6 cases, 90-day plan, contact config
│   │   └── personal.ts              # After Hours metadata & editable content arrays
│   ├── scene/
│   │   ├── config.ts                # Normalized stage coords (day + night registered to 1672×941)
│   │   ├── wind.ts                  # Shared continuous wind field & catenary math
│   │   ├── webglRenderer.ts         # Unified WebGL renderer (day + night + transition)
│   │   └── audio.ts                 # Optional opt-in Web Audio ambient breeze (default OFF)
│   ├── components/
│   │   ├── TerraceStage.tsx         # Unified desktop WebGL stage + 2D fallback + mobile carousels
│   │   ├── CollectionIndex.tsx      # By Day 6-case index + First 90 Days / About
│   │   ├── MyWorldIndex.tsx         # After Hours 3×2 personal index
│   │   ├── CaseStudyView.tsx        # Professional case study view
│   │   ├── CaseCharts.tsx           # Honest verified SVG charts & conceptual diagrams
│   │   ├── InterestDetailView.tsx   # 6 bespoke After Hours personal panels + lightbox + audio
│   │   ├── First90DaysView.tsx      # Unfolded care-label 90-day plan
│   │   └── AboutView.tsx            # Mode-aware About (recruiter view in Day, personal note in Night)
│   ├── styles/
│   │   ├── global.css               # Base tokens, typography, By Day layout & print CSS
│   │   └── after-hours.css          # Mode switcher, night palette tokens, After Hours panels
│   ├── App.tsx                      # Mode state, hash router, transitions, header/footer
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## How to Add Your Personal Content & Media

All After Hours entries live in **`src/data/personal.ts`** inside `PERSONAL_CONTENT` (matching `personal-content-template.json`). Empty arrays are intentionally hidden — add only genuine, approved entries and media.

Suggested folder for approved personal media (strip unnecessary EXIF/GPS metadata before publishing):
- `public/media/personal/travel/`
- `public/media/personal/united/`
- `public/media/personal/food/`
- `public/media/personal/photography/`
- `public/media/personal/music/` (approved original/AI `.mp3` or `.m4a` only)
- `public/media/personal/movies/` (approved artwork only)

Example — adding a photograph in `src/data/personal.ts`:
```ts
photography: {
  photos: [
    {
      imagePath: '/media/personal/photography/monsoon-lane.webp',
      title: 'After the rain',
      alt: 'Wet cobblestone street reflecting evening streetlights',
      optionalYear: '2025',
      caption: 'Caught on the walk back after a heavy shower.',
    },
  ],
},
```

To add a public email or approved résumé PDF, update `CONTACT_CONFIG` in **`src/data/portfolio.ts`** (both default to `null` until confirmed).

## Local Development

```bash
npm install
npm run dev                  # Local dev server
npm run assets:process       # (Optional) Re-extract By Day WebP assets
npm run assets:process:night # (Optional) Re-extract After Hours WebP assets
npm run lint                 # ESLint check
npm run build                # TypeScript check + production Vite build
npm run preview              # Preview dist/ locally
```

## Deployment (Vercel)

Preserves the existing Vite static Vercel configuration:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- No server rewrite rules or environment variables are required.

## Asset Inventory & Provenance

- **By Day (`public/assets/`):** `terrace-plate.webp`, `terrace-plate-mobile.webp`, 6 `garment-*.webp`, `prop-palm.webp`, `prop-bougainvillea.webp`, `prop-basket.webp`, `prop-rack-left.webp`, `prop-rack-bar.webp`, `prop-rack-right.webp` (derived from `references/02..04-*.png` via `scripts/process-assets.mjs`).
- **After Hours (`public/assets/night/`):** `terrace-plate.webp`, `terrace-plate-mobile.webp`, `prop-suitcase.webp`, `prop-united.webp`, `prop-food.webp`, `prop-camera.webp`, `prop-music.webp`, `prop-projector.webp`, `prop-screen-roller.webp`, `prop-screen-cloth.webp`, `prop-screen-full.webp`, `prop-palm.webp`, `prop-bougainvillea.webp` (derived from `references/after-hours/02..04-*.png` via `scripts/process-night-assets.mjs`).
- Procedural elements (rendered in code/WebGL): catenary rope, festoon light cable & warm flickering amber bulbs, projector light beam, perspective woven jute rug, contact & directional shadows, and the woven First 90 Days care label.
