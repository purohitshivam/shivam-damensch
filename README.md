# Growth, From the Inside Out — Shivam Purohit

An interactive, editorial personal portfolio built for the **Brand & Growth — Chief of Staff** opportunity at **DaMENSCH**.

> **Disclosure:** This is an independent portfolio concept and **not** an official DaMENSCH website, partnership, or e-commerce store. All garment illustrations are original, unbranded assets. No shopping cart, pricing, or checkout flows are included.

## Highlights

- **Interactive Golden-Hour Terrace (WebGL + 2D Fallback):** A custom lightweight WebGL renderer drives a shared continuous wind field (multi-frequency breeze + eased gust pulses + damped pointer influence) across:
  - Six independently selectable garments on a subdivided 26×26 cloth mesh with pinned top clothespins tracking an animated weighted catenary rope and subtle analytical fold shading.
  - Distinct fabric weights/stiffness (heavier vest and tee vs lighter trunks, boxers, and socks).
  - Grounded potted areca palm with stationary pot/soil/trunk and fluttering frond tips, plus right-edge-anchored cascading bougainvillea.
  - Directionally consistent golden-hour shadows and soft elliptical contact shadows.
  - Graceful automatic fallback to a layered 2D HTML/CSS composition if WebGL is unavailable or loses context.
- **Six Verified Competency Case Studies:** Each garment maps to a business competency backed strictly by verified résumé evidence, clearly separated from proposed DaMENSCH hypotheses:
  1. `01 · The Revenue Trunk` — Revenue & Monetisation (`2× subscriptions`, `₹4,300 → ₹5,400 ARPU`, `₹5 Cr inventory unlocked`)
  2. `02 · The Conversion Boxer Brief` — Conversion & Customer Growth (`7% → 15% CVR`, `+8 pp`)
  3. `03 · The Transformation Vest` — Business Transformation (`50 → 800 subscriptions`, interactive conceptual operating model)
  4. `04 · The Strategy Boxer` — Strategy & Operations (Rapido `7–10% G2N`, Yocket `80% delivery cost reduction` — separated company cards)
  5. `05 · The Brand Tee` — Brand, GTM & Creativity (`₹80L/mo Furlenco Store`, plus this portfolio as the featured creative concept)
  6. `06 · The Insight Socks` — Analytics & Business Intelligence (`90% asset utilisation` across `₹20 Cr`, `17+ cities`, conceptual KPI tree)
- **Growth Lab (Woven Basket):** Six prospective DaMENSCH experiment cards plus a working editable **ICE Prioritizer** (`Impact × Confidence × Ease`, 1–5 inputs, live ranking, reset button; initial scores explicitly labeled illustrative).
- **First 90 Days (Woven Care Label):** Tactile stitched care label unfolding into a proposed 3-phase plan (`Diagnose`, `Experiment`, `Scale`) with deliverables, decision gates, and stepped/expanded views.
- **Fast Recruiter View (About):** Concise bio, role history timeline, compact direct-access index table, LinkedIn link, and recruiter-friendly `@media print` styling.
- **Accessibility & Controls:** Semantic keyboard-navigable button overlays synchronized with the stage, Escape & browser Back/Forward support with focus restore, hash-based shareable routes (`#/case/trunks`, `#/growth-lab`, etc.), `prefers-reduced-motion` support + manual **Motion off** toggle, and opt-in synthesized ambient breeze audio (**default OFF**, never autoplays).

## Project Structure

```text
├── references/                 # Original untouched visual reference sheets (not modified)
├── scripts/
│   └── process-assets.mjs      # Sharp script: extracts, defringes, splits rack, outputs WebP
├── public/assets/              # Optimized production WebP assets with alpha
├── src/
│   ├── data/portfolio.ts       # Typed content module (facts separated from hypotheses)
│   ├── scene/
│   │   ├── config.ts           # Normalized stage coordinates, peg anchors, fabric physics
│   │   ├── wind.ts             # Shared wind simulation & catenary rope math
│   │   ├── webglRenderer.ts    # Custom WebGL 2.5D cloth/foliage/shadow/rope renderer
│   │   └── audio.ts            # Optional Web Audio API ambient breeze (default OFF)
│   ├── components/
│   │   ├── TerraceStage.tsx    # Desktop WebGL stage + 2D fallback + mobile carousel
│   │   ├── CollectionIndex.tsx # Accessible below-the-fold direct-access index
│   │   ├── CaseStudyView.tsx   # Editorial case study view
│   │   ├── CaseCharts.tsx      # Honest SVG charts & interactive conceptual diagrams
│   │   ├── GrowthLabView.tsx   # 6 experiments + live ICE prioritizer
│   │   ├── First90DaysView.tsx # Unfolded care-label 90-day plan
│   │   └── AboutView.tsx       # Fast recruiter summary & printable view
│   ├── styles/global.css       # Palette tokens, typography, responsive & print styles
│   ├── App.tsx                 # Hash router, transitions, header/footer, accessibility
│   └── main.tsx                # Entry point
├── index.html
├── package.json
└── vite.config.ts
```

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Re-extract/optimize WebP assets from references/
npm run assets:process

# 3. Start local dev server
npm run dev

# 4. Lint, typecheck, and build for production
npm run lint
npm run build

# 5. Preview the production build locally
npm run preview
```

## Deployment (Static Hosting)

Because the app uses hash routing (`#/case/...`) and has no backend, database, or environment secrets, it deploys cleanly to any static host.

### Option A — Vercel (Recommended)
1. Push this repository to GitHub/GitLab/Bitbucket (or run `npx vercel` from the project folder).
2. Import the project in Vercel — it auto-detects **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Deploy. No rewrite rules are required for direct hash links.

### Option B — Netlify / Cloudflare Pages / GitHub Pages
- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- *(For GitHub Pages on a subpath like `/repo-name/`, set `base: '/repo-name/'` in `vite.config.ts`.)*

## How to Update Content, Contact & Résumé

All text, metrics, case studies, experiments, and contact settings live in a single typed file: **`src/data/portfolio.ts`**.

- **Add public email / approved résumé:** Edit `CONTACT_CONFIG`:
  ```ts
  export const CONTACT_CONFIG = {
    linkedinUrl: 'https://www.linkedin.com/in/purohitshivam98',
    email: 'your-approved-email@example.com', // replace null to display
    phone: null,                              // keep null unless intentionally public
    approvedResumeUrl: '/resume.pdf',         // place approved PDF in public/resume.pdf
  };
  ```
- **Update metrics or narrative:** Edit `CASE_STUDIES`, `GROWTH_EXPERIMENTS`, `NINETY_DAY_PLAN`, or `ABOUT_DATA` in `src/data/portfolio.ts`. Keep verified résumé evidence separate from `damenschHypothesis`.
- **Add personal creative projects (Case 05):** Once approved visuals exist, place optimized images in `public/assets/` and add them to the `creative-gtm` branch in `src/components/CaseCharts.tsx`.

## Asset Provenance

All production assets in `public/assets/` were derived from the four supplied reference files in `references/` (which remain untouched) via `scripts/process-assets.mjs`:
- `terrace-plate.webp` & `terrace-plate-mobile.webp` ← `02-clean-terrace-plate.png`
- `garment-*.webp` (6 files) ← `03-garment-reference-sheet.png` (cropped per grid cell, alpha-trimmed, gently defringed)
- `prop-palm.webp`, `prop-bougainvillea.webp`, `prop-basket.webp` ← `04-environment-props-sheet.png`
- `prop-rack-left.webp`, `prop-rack-bar.webp`, `prop-rack-right.webp` ← `04-environment-props-sheet.png` (two static horizontal ropes removed programmatically; split into 3 parts so the rack widens cleanly without distorting A-frame leg thickness)
- `01-terrace-hero-reference.png` was used strictly as a framing/lighting visual target and is **not** embedded in the live scene.
- The animated clothesline rope, contact shadows, projected directional shadows, and woven "First 90 Days" care label are rendered procedurally in code.

## Items Pending Candidate Verification Before Sharing Publicly

- Confirm exact public contact email and whether to host an approved public résumé PDF.
- Confirm exact timeline/cadence for the UNLMTD `50 → 800 subscriptions` milestone if you want a period attached.
- Verify exact wording and attribution boundaries for `2× subscriptions`, `₹4,300 → ₹5,400 ARPU`, `₹5 Cr inventory unlock`, Rapido `7–10% G2N`, Yocket `80% delivery cost reduction`, and `₹80L` monthly Furlenco Store revenue against your final submitted résumé and the official DaMENSCH JD.
- Supply verified screenshots/assets if you want personal creative projects (SpaceSync, Floopee, Float, photography, AI music) displayed inside Case 05.
