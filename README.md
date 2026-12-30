<div align="center">

<img src="public/logo-128.png" alt="" width="96" />

# Marvel Order

**Every Marvel film and series, year by year, in release or story order.**

[![Live site](https://img.shields.io/badge/live-mcu.fdh.lol-e23636?logo=vercel&logoColor=white)](https://mcu.fdh.lol)
![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06b6d4?logo=tailwindcss&logoColor=white)
[![License](https://img.shields.io/badge/license-attribution-blue)](LICENSE.md)

</div>

Marvel Order lays out the MCU, the Fox and Sony films, the Marvel Television
shows and the animated series as annals: one run per year, numbered in the
order you pick. You can switch between release order and story order, follow
one character or actor, and tick off what you have already watched.

<p align="center">
  <img src="docs/screenshots/list.png" alt="The list, year by year, with the faces to follow and the selected title on the right" width="68%" />
  <img src="docs/screenshots/phone.png" alt="The phone view in the light theme" width="22%" />
</p>

## Features

- 📜 **Year by year**: every title numbered in the chosen order, grouped under its year. On wide screens, the title you point at opens on the right with its cast.
- 🔀 **Two orders**: release date, or chronological (in-universe) order, each one ascending or descending. The list opens on what is already out, latest release first; *Release: All* in the filters brings in the titles to come.
- ⭐ **Scores**: every title shows its critics' score (the Rotten Tomatoes Tomatometer) and its audience score (TMDB), and the list can be ranked by either, best or worst first. Titles that are not out yet, or that too few people rated, show none.
- 🧑 **Follow someone**: the faces most often in a lead part sit above the list, for characters or for actors (recasts included). The last tile searches everyone else. Characters from *Avengers: Doomsday* show their comics art, from the Marvel Database; the others show the actor who played them most.
- 🔗 **Follow a pair**: one character as played by one actor, such as Johnny Storm by Chris Evans rather than by Joseph Quinn. A pair shows the actor; viewed full screen, it shows the actor beside the character's comics art. The link carries both, as in `?c=johnny_storm&a=chris_evans`.
- 🔍 **Look closer**: right-click a face or a poster (long press on a phone) and pick *View full screen*. Each cast has its own Characters / Actors switch, and whoever you follow comes first in it. In the preview beside the list, following a character shows the actors, and following an actor shows the characters.
- 🎯 **Filters**, in a side panel that the *Filters* button shows and hides: order and its direction, type, out or not (and where a title that is not out stands), watched status, streaming platform, *Road to…* (what to watch before a given film), phase, studio and universe. On wide screens the panel takes the place of the title preview; on a phone it slides in from the right.
- 📺 **Where to watch**: every title that is out links to its page on Disney+, Netflix, Prime Video, HBO Max and Apple TV, for the country you pick (guessed from your browser at first). The *Platform* filter keeps what is on the platforms you have; its link carries the country too, as in `?on=disney-netflix&in=FR`. Subscriptions and free offers only: rentals are one link away, on TMDB.
- 🚧 **Status** of the titles that are not out, with its source on the title page: *planned* (official, with a date or a year), *announced* (official, no date), *abandoned* (cancelled, shelved, or no longer made) or *unknown* (never confirmed by the studio). Abandoned titles are left out of the watched count and of *Watch next*.
- 👥 **Cast by group**: on a title page, *By group* gathers the whole cast by team (Avengers, X-Men, Hydra…), the lead's team first and the extras folded away at the end. The groups are in `character-groups.json`, shared with Victor's Xmas List; whoever is not in that file is an extra.
- 🔎 **Search** by title, franchise, phase, studio or year.
- ✅ **Watched list**, stored in your browser. The header counts what you have watched among the titles on screen, filters included, and a thin bar under it fills as you go.
- 🙈 **Spoiler guard**: the newest live-action film and the newest Marvel Studios live-action series ask once whether you have seen them. Until you mark one as watched, its cast stays hidden and it is left out of character and actor filters. When a newer one comes out, the previous one is shown to everyone.
- 🔗 **Shareable links**: every filter lives in the URL.
- 🎁 **Doomsday extras**, behind the gift button. Both keep their spoilers hidden until you have seen *Avengers: Doomsday* or ask for them.
  - **Victor's Xmas List** (`/xmas-list`): the names Robert Downey Jr. posted as Doctor Doom's Christmas list, each with a face, filtered by group.
  - **After Doomsday** (`/after-doomsday`): the place and the bio Marvel's official Instagram accounts now give each character.
- 💬 **Feedback**: report a mistake or suggest a missing title from the list or any title page.
- 🌗 **Two themes**: **light** follows God Emperor Doom (white marble and gold), **dark** follows Doctor Doom (black and green). The theme follows your device until you pick one from the theme button; a link can carry `?theme=light` or `?theme=dark`.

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
| `npm run catalog:changes`                                 | list what may have changed on TMDB, write nothing |
| `npm run catalog:new -- "<query>" <franchise> "#accent"`  | add a title, sync its cast and run the checks     |
| `npm run catalog:add -- --query "…" --franchise <id>`     | add a title only                                  |
| `npm run catalog:cast`                                    | fill the cast of entries that have none           |
| `npm run catalog:sync`                                    | cast, then IMDb ids, then missing actor photos    |
| `npm run catalog:posters`                                 | download posters into `public/posters/`           |
| `npm run catalog:prune`                                   | remove the actors without a photo (`--dry-run`)   |
| `npm run catalog:ratings`                                 | refresh the critics' and audience scores          |
| `npm run catalog:streaming`                               | refresh where each title streams, by country      |

> [!NOTE]
> `catalog:changes` is where an update starts: titles the catalog lacks, then
> dates, runtimes and casts that differ for what is not out or came out within a
> year. TMDB is a lead there, not a proof: check before you edit. What is left
> out on purpose is in `scripts/left-out.json`, with the reason.

> [!NOTE]
> Animated titles carry `"animated": true` in `titles.json` (`catalog:add` sets
> it from TMDB's Animation genre). The spoiler guard skips them, and
> `catalog:cast` leaves their cast empty, so voice actors stay out of the faces
> and the filters. Check the flag by hand when you add a cartoon.

> [!NOTE]
> `catalog:prune` also removes the characters nobody plays any more. The few
> actors worth keeping without a photo are listed, with the reason, in
> `scripts/prune-keep.json`.

> [!NOTE]
> Streaming catalogs change every month: run `catalog:streaming` now and then.
> The links come from Wikidata; the ones it lacks are in
> `scripts/streaming-links.json`, to fill in by hand. Without one, the button
> opens a search on the platform, or the title's page on TMDB.

> [!WARNING]
> The in-universe dates (`loreStart` / `loreEnd`) are not a TMDB fact. The
> scripts always leave them `null`, and they have to be filled in by hand.

## Deployment

Deployed on [Vercel](https://vercel.com) with the Vite preset (`vercel.json`
serves the pages without their `.html`, redirects the entries that were split
into seasons and caches `/assets/*` for long).

The build writes one HTML file per title (`build/`), with its own title,
description, canonical link and text for search engines, plus `sitemap.xml` and
a `404.html` that answers every unknown address with a real 404.

The feedback button opens a pre-filled GitHub issue (templates in
`.github/ISSUE_TEMPLATE/`). To collect feedback from people without a GitHub
account, run `scripts/feedback-form.gs` in Google Apps Script: it creates a
Google Form and prints a `VITE_FEEDBACK_URL` to set in Vercel's environment
variables before redeploying.

## Credits

<a href="https://www.themoviedb.org/"><img src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" alt="TMDB" width="120" /></a>

Poster artwork, actor photos and title metadata come from
[TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not
endorsed or certified by TMDB. Audience scores are TMDB's;
critics' scores are the Rotten Tomatoes Tomatometer as recorded by
[Wikidata](https://www.wikidata.org/) and [Wikipedia](https://en.wikipedia.org/).
Streaming availability comes from [JustWatch](https://www.justwatch.com/), through
TMDB. Marvel names and characters belong to their
respective owners.

Made by [@VivicatcHub](https://github.com/VivicatcHub) (Vivicaty).

## Contributing & license

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). The code is
under the [Vivicaty attribution license](LICENSE.md): you can use it for any
purpose, including commercial use, as long as you credit "Vivicaty".
