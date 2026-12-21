# FC Mobile Hub

A fast FC Mobile player card database and rank-up position finder built with React, Vite, and TypeScript.

**Live Demo:** [https://koul-koul.github.io/fc-mobile-website/](https://koul-koul.github.io/fc-mobile-website/)

## Features

- **Player Search** — Diacritic-insensitive and alias-aware search across player names, nicknames, clubs, nations, and events (`mbappe` finds `Mbappé`, `r9` finds `Ronaldo Nazário`, etc.).
- **Multi-Filter Engine** — Filter cards by **Position**, **Event / Program**, and **Release Year**.
- **Rank-Up Alternate Position Matching** — When filtering by position, cards that only unlock that position after ranking up (Green R1 → Gold R5) automatically appear in search results, clearly badged as rank-up matches.
- **Interactive Rank-Up Simulator & Pitch View** — Click any card to inspect live OVR boosts, unlocked vs. locked secondary positions, estimated alternate-position OVR penalty, and a live SVG football pitch.
- **Group by Player & Sorting** — Toggle grouping to view every card for each player together, or sort by OVR, year, or name.
- **Bulk JSON / CSV Importer** — Import custom card datasets (saved locally in your browser) or merge them into the curated starter database.

## Development

```bash
npm install
npm run dev
npm run build
```

## Data Note

EA does not offer an official public API covering every historical FC Mobile card, event, year, and rank-up position. This project ships with a curated starter dataset covering major FC Mobile 24–26 players, events, and alternate positions, plus a built-in JSON/CSV importer so you can load full community exports anytime.

## License

Released under the [MIT License](LICENSE).
