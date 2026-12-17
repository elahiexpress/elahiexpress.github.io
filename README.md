# Elahi Express — website (Phase 1: frontend)

Landing page for **Elahi Express Private Limited**, a courier and logistics company.
Phase 1 is frontend only: no backend, no live tracking, no form submission.

## Stack

Next.js (static export) · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger · Motion · Three.js
(React Three Fiber) · Lucide icons. All visuals are drawn in code, no stock photos: the 3D globe and
parcel in the hero (`src/components/visuals/HeroScene.tsx`), the reach rings, the CSS 3D packaging box and
the dotted route map.
English and Telugu, with a language switcher (`src/i18n/dictionary.ts`).

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npm run lint       # type check
```

`npm run build` reads `NEXT_PUBLIC_BASE_PATH` (for example `/elahi-express` on GitHub Pages).

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`.
Turn it on once in **Settings → Pages → Source: GitHub Actions**.
GitHub Pages needs the repository to be public, or a paid GitHub plan for a private one.

## Business details

Name, tagline, phone/WhatsApp, email and address live in one place: `src/data/business.ts`
(with the `tel:`, `mailto:`, WhatsApp and Google Maps links). Exact opening hours are not confirmed yet,
so the site says "Regular business hours. Please call to confirm timings." Discounts are worded as
"ask us about…" until real offers are confirmed. No reviews, ratings, rates or delivery guarantees are shown.

## Phase 2 integration points

- **Tracking:** `src/components/sections/Tracking.tsx` — validated input; replace the Phase 2 notice with an API call.
- **Quote form:** `onValidSubmit` in `src/components/sections/QuoteForm.tsx` — send the validated data to the backend.
  Until then, a valid form offers to send the details on WhatsApp; the page itself sends nothing.

## Regenerating the world map

`node scripts/generate-map.mjs` writes `public/visuals/world-dots*.svg`, `src/data/world-map.ts`
and the globe points in `src/data/globe-points.ts`.
