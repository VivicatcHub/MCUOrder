# Contributing to Marvel Order

Thanks for your interest! 🎉 Fixes to the catalog (a wrong date, a missing
title, a misattributed credit) are just as welcome as code.

## Workflow

> [!IMPORTANT]
> Please **open a pull request** — don't push directly to `main`.

1. Fork the repo and create a branch: `git checkout -b feat/my-feature`
2. Make your changes and check that the project still builds, lints and passes the tests:
   ```sh
   npm install
   npm run build   # tsc -b && vite build — this is the type check
   npm run lint    # oxlint
   npm test        # node --test
   ```
   Build, lint and the tests in `test/` are the whole verification.
3. Commit following the convention below.
4. Open a pull request describing **what** you changed and **why**.

## Editing the catalog

The data lives in `src/data/catalog/*.json` (one bare JSON array per kind).
Prefer the scripts over hand edits — they keep the files' formatting stable:

```sh
cp .env.example .env            # then add your TMDB key
npm run catalog:new -- "<TMDB query>" <franchise-id> "#accent"
npm run catalog:sync            # cast, then IMDb ids, then missing photos
```

> [!NOTE]
> `loreStart` / `loreEnd` (the in-universe window) are not a TMDB fact and are
> always left `null` by the scripts. Fill them in by hand — never with a guess.

## Commit convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<optional scope>): <short description>
```

| Type       | Use for                                   |
| ---------- | ----------------------------------------- |
| `feat`     | a new feature or new catalog entries      |
| `fix`      | a bug fix or a data correction            |
| `docs`     | documentation only                        |
| `style`    | formatting, no code change                |
| `refactor` | code change that is neither fix nor feat  |
| `perf`     | performance improvement                   |
| `test`     | adding or fixing tests                    |
| `chore`    | tooling, dependencies, config             |

Examples:

```
feat(catalog): add blade
fix(catalog): drop duplicate cast lines in loki
feat(timeline): add a phase filter
```

## Reporting a bug

Use the feedback button on the site, or open an issue from one of the
templates. For a bug, give steps to reproduce (a link to the page with its `?…`
filters helps), what you expected and what happened.
