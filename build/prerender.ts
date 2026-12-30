import { readFileSync } from "node:fs";
import type { Plugin } from "vite";
import type { CatalogDto } from "../src/data/dto/catalog-dto.ts";
import { toCatalog } from "../src/data/mappers/catalog-mapper.ts";
import type { Catalog } from "../src/domain/entities/title.ts";
import { escapeHtml, pagesOf, SITE_URL, type Page } from "./pages.ts";

export function readCatalog(root: string): Catalog {
  const read = (name: string) =>
    JSON.parse(readFileSync(`${root}/src/data/catalog/${name}.json`, "utf8"));
  return toCatalog({
    franchises: read("franchises"),
    characters: read("characters"),
    actors: read("actors"),
    titles: read("titles"),
    billingOverrides: read("billing-overrides"),
    dependencies: read("dependencies"),
    characterPortraits: read("character-images"),
    characterGroups: read("character-groups"),
    ratings: read("ratings"),
    streaming: read("streaming"),
  } satisfies CatalogDto);
}

/** Vercel's `cleanUrls` serves "title/iron_man.html" at "/title/iron_man". */
export function fileNameOf({ path }: Page): string {
  if (path === null) return "404.html";
  return path === "/" ? "index.html" : `${path.slice(1)}.html`;
}

function headOf(page: Page): string {
  const meta = (key: "name" | "property", name: string, content: string) =>
    `<meta ${key}="${name}" content="${escapeHtml(content)}" />`;
  const tags =
    page.path === null
      ? [meta("name", "robots", "noindex")]
      : [
          `<link rel="canonical" href="${SITE_URL}${page.path}" />`,
          meta("property", "og:url", SITE_URL + page.path),
        ];

  tags.push(
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", "Marvel Order"),
    meta("property", "og:title", page.title),
    meta("property", "og:description", page.description),
    meta("property", "og:image", new URL(page.image, SITE_URL).href),
    meta(
      "name",
      "twitter:card",
      page.largeImage ? "summary_large_image" : "summary",
    ),
  );
  if (page.jsonLd) {
    // "<" would let a synopsis close the script.
    const json = JSON.stringify(page.jsonLd).replaceAll("<", "\\u003c");
    tags.push(`<script type="application/ld+json">${json}</script>`);
  }
  return tags.map((tag) => `    ${tag}\n`).join("");
}

/** Fails the build rather than ship pages that lost their head. */
function swap(html: string, pattern: RegExp, by: (found: string) => string) {
  if (!pattern.test(html))
    throw new Error(`index.html no longer matches ${pattern}`);
  return html.replace(pattern, by);
}

export function renderPage(template: string, page: Page): string {
  let html = swap(
    template,
    /<title>.*?<\/title>/s,
    () => `<title>${escapeHtml(page.title)}</title>`,
  );
  html = swap(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    () =>
      `<meta name="description" content="${escapeHtml(page.description)}" />`,
  );
  html = swap(html, /[ \t]*<\/head>/, () => `${headOf(page)}  </head>`);
  // Behind the splash, until React replaces everything in #root.
  return swap(
    html,
    /<div id="root">/,
    (root) => `${root}\n      <main class="boot-page">${page.body}</main>`,
  );
}

export function sitemapOf(pages: readonly Page[]): string {
  const urls = pages.flatMap(({ path }) =>
    path === null ? [] : [`  <url><loc>${SITE_URL}${path}</loc></url>`],
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

/** Writes one HTML file per page, and the sitemap that lists them. */
export function prerender(): Plugin {
  let root = "";
  return {
    name: "seo:prerender",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      root = config.root;
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset") throw new Error("No index.html to fill");
        const template = String(index.source);
        const pages = pagesOf(readCatalog(root));

        for (const page of pages) {
          const source = renderPage(template, page);
          if (page.path === "/") index.source = source;
          else
            this.emitFile({ type: "asset", fileName: fileNameOf(page), source });
        }
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: sitemapOf(pages),
        });
      },
    },
  };
}
