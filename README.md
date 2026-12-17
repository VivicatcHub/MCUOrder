<div align="center">

<img src="public/logo-128.png" alt="" width="96" />

# Marvel Order

**Every Marvel film and series on one wall, in release or story order.**

[![Live site](https://img.shields.io/badge/live-mcu.fdh.lol-e23636?logo=vercel&logoColor=white)](https://mcu.fdh.lol)
![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06b6d4?logo=tailwindcss&logoColor=white)
[![License](https://img.shields.io/badge/license-attribution-blue)](LICENSE.md)

</div>

Marvel Order lays out the MCU, the Fox and Sony films, the Marvel Television
shows and the animated series as one wall of posters you can pan and zoom. You can switch between
release order and story order, filter the wall down to one character or actor,
and tick off what you have already watched.

<p align="center">
  <img src="docs/screenshots/wall.png" alt="The wall: posters chained in release order" width="68%" />
  <img src="docs/screenshots/reel.png" alt="The phone view: one vertical thread" width="22%" />
</p>

## Features

- 🧱 **Wall**: pan and zoom across the whole catalog. On a phone it becomes a vertical thread you scroll.
- 🔀 **Two orders**: release date, or chronological (in-universe) order.
- 🎯 **Filters**: follow a character or an actor (recasts included), or filter by studio, type, phase, universe, watched status, released or upcoming, or *Road to…* (what to watch before a given film).
- 🔎 **Search** by title, franchise, phase, studio or year.
- ✅ **Watched list**, stored in your browser.
- 🙈 **Spoiler guard**: the newest live-action film and the newest Marvel Studios live-action series ask once whether you have seen them. Until you mark one as watched, its cast stays hidden and it is left out of character and actor filters. When a newer one comes out, the previous one is shown to everyone.
- 🔗 **Shareable links**: every filter lives in the URL.
- 💬 **Feedback**: report a mistake or suggest a missing title from the wall or any title page.

<p align="center">
  <img src="docs/screenshots/title.png" alt="A title page with its franchise order and cast" width="80%" />
</p>

## Getting started

> [!NOTE]
> Requires **Node.js 20.19+ or 22.12+** (Vite 8).

```sh
git clone https://github.com/VivicatcHub/MCUOrder.git
cd MCUOrder
npm install
npm run dev        # http://localhost:5173
```

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Vite dev server                           |
| `npm run build`   | type check (`tsc -b`) + production build  |
| `npm run preview` | serve the production build                |
| `npm run lint`    | oxlint                                    |

The app needs no API key: the whole catalog is bundled as JSON in
`src/data/catalog/`.

## Growing the catalog

The catalog scripts fetch facts (dates, runtime, cast, posters, IMDb ids) from
TMDB, so they need a key:

```sh
cp .env.example .env   # then set TMDB_API_KEY (or TMDB_ACCESS_TOKEN)
```

| Command                                                   | What it does                                      |
| --------------------------------------------------------- | ------------------------------------------------- |
| `npm run catalog:new -- "<query>" <franchise> "#accent"`  | add a title, sync its cast and run the checks     |
| `npm run catalog:add -- --query "…" --franchise <id>`     | add a title only                                  |
| `npm run catalog:cast`                                    | fill the cast of entries that have none           |
| `npm run catalog:sync`                                    | cast, then IMDb ids, then missing actor photos    |
| `npm run catalog:posters`                                 | download posters into `public/posters/`           |

> [!NOTE]
> Animated titles carry `"animated": true` in `titles.json` (`catalog:add` sets
> it from TMDB's Animation genre). The spoiler guard skips them, so check the
> flag by hand when you add a cartoon.

> [!WARNING]
> The in-universe dates (`loreStart` / `loreEnd`) are not a TMDB fact. The
> scripts always leave them `null`, and they have to be filled in by hand.

## Deployment

Deployed on [Vercel](https://vercel.com) with the Vite preset (`vercel.json`
adds the SPA rewrite for `/title/:id` and long-term caching for `/assets/*`).

The feedback button opens a pre-filled GitHub issue (templates in
`.github/ISSUE_TEMPLATE/`). To collect feedback from people without a GitHub
account, run `scripts/feedback-form.gs` in Google Apps Script: it creates a
Google Form and prints a `VITE_FEEDBACK_URL` to set in Vercel's environment
variables before redeploying.

## Credits

<a href="https://www.themoviedb.org/"><img src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" alt="TMDB" width="120" /></a>

Poster artwork, actor photos and title metadata come from
[TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not
endorsed or certified by TMDB. Marvel names and characters belong to their
respective owners.

Made by [@VivicatcHub](https://github.com/VivicatcHub) (Vivicaty).

## Contributing & license

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). The code is
under the [Vivicaty attribution license](LICENSE.md): you can use it for any
purpose, including commercial use, as long as you credit "Vivicaty".
