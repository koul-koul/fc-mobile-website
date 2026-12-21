# FC Mobile Player Search

A clean, fast way to search EA FC Mobile player cards — including the positions a
player only unlocks **after rank-up**, which most databases bury.

**The core idea:** filter by ST with *Incl. rank-up* on, and you also see the LW/RW/CAM
cards that become strikers once ranked up, badged “ST after rank-up”. Switch to
*Base only* to see just natural strikers. (In the bundled data that's 22 vs 13 cards.)

## Features

- Live player search with suggestions — press `/` to focus, `Esc` to close details
- **Base only / Incl. rank-up** position toggle (on by default), Rank 0–6 selector
- Filters: position pitch-map, event, nation, club, OVR range, skill moves,
  weak foot, and minimum pace / shooting / passing / dribbling / defending / physical
- Events strip with original emblems; selecting an event shows a banner with its
  card count and top card (even for events with no verified cards yet, e.g. Arrivals)
- Card grid and list views, sorting, player detail with positions-by-rank,
  attribute bars (including detailed attributes where verified), other versions,
  and a link to each card's verification source
- Add/import cards as JSON (validated in-browser, stored in `localStorage`)
- Accessible focus rings and pitch buttons, GSAP motion that respects
  `prefers-reduced-motion`

## Data — coverage, honestly

`src/data/cards.json` contains **53 hand-verified cards** with per-card provenance
(`sourceName`, `sourceUrl`, `verifiedAt`). That is **not** the full FC Mobile
catalogue (31,000+ cards). Unknown fields are left empty, never guessed.

There is no public EA FC Mobile database/API, and community databases
(RenderZ, FC Mobile Squad, Zenith FCM) don't license bulk copying — so this project
does not scrape them. It links out to sources instead, and grows by verified
additions (the import tool, or PRs adding cards with provenance) or a future licence.

Card frames and event emblems are original artwork. No official EA art or logos
are used. This is a fan-made tool, not affiliated with EA.

The hosted version this repo mirrors also has a server database and a daily
new-card refresh agent; a standalone static repo can't replicate those, so imports
here are local to your browser. To grow the shared dataset, add verified cards to
`src/data/cards.json` in a pull request.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build
```

Stack: Vite + React + TypeScript, GSAP for motion, lucide-react for icons.
Design picks: [Impeccable](https://github.com/pbakaus/impeccable) /
[unslop](https://github.com/heydamir/unslop) (taste),
[shadcn/ui](https://github.com/shadcn-ui/ui) (component principles),
[GSAP](https://github.com/greensock/GSAP) (motion).

## Deploy

- **Vercel** — `vercel.json` is included; import the repo and deploy.
- **Netlify** — `netlify.toml` is included; connect the repo and deploy.
- **GitHub Pages** — `.github/workflows/deploy-pages.yml` builds and deploys on
  every push to `main` (enable Pages → “GitHub Actions” in repo settings).

## Licence

MIT — see [LICENSE](LICENSE). The licence covers this code; FC Mobile, player
names and event names belong to their respective owners.
