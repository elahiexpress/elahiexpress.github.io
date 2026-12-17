# Elahi Express — website (Phase 1: frontend)

Landing page for **Elahi Express Private Limited**, a courier and logistics company.
Phase 1 is frontend only: no backend, no live tracking, no form submission.

## Stack

Next.js (static export) · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger · Motion · Lucide icons.
All visuals (route map, parcel, city and network scenes) are drawn in code (SVG/CSS), no stock photos.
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

## Placeholders still to fill

In `src/i18n/dictionary.ts` (`contact`), and the map in `src/components/sections/Contact.tsx`:
office address, phone, email, working hours and map location. Discount details in `benefits` are worded
as "ask about…" until real offers are confirmed.

## Phase 2 integration points

- **Tracking:** `src/components/sections/Tracking.tsx` — validated input; replace the Phase 2 notice with an API call.
- **Quote form:** `onValidSubmit` in `src/components/sections/QuoteForm.tsx` — send the validated data to the backend.
- **Contact map:** replace the illustrated placeholder in `Contact.tsx` with a real map embed.

## Regenerating the world map

`node scripts/generate-map.mjs` writes `public/visuals/world-dots*.svg` and `src/data/world-map.ts`.
