import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import path from "node:path";

import { pagesOf } from "../build/pages.ts";
import { readCatalog, renderPage, sitemapOf } from "../build/prerender.ts";
import { FORMER_TITLES } from "../src/domain/services/former-titles.ts";
import { guardedTitles } from "../src/domain/services/spoiler-guard.ts";
import { parsePartialDate } from "../src/domain/entities/partial-date.ts";

const root = path.resolve(import.meta.dirname, "..");
const template = readFileSync(`${root}/index.html`, "utf8");
const catalog = readCatalog(root);
const today = parsePartialDate("2026-12-30");
const pages = pagesOf(catalog, today);
const pageOf = (id: string) => pages.find((page) => page.path === `/title/${id}`)!;

describe("Pages for search engines", () => {
  it("has one page per title, each with its own address, title and text", () => {
    for (const { id } of catalog.titles) {
      assert.match(id, /^[a-z0-9_-]+$/);
      assert.ok(pageOf(id), id);
    }
    const unique = (values: unknown[]) =>
      assert.equal(new Set(values).size, values.length);
    unique(pages.map((page) => page.path));
    unique(pages.map((page) => page.title));
    for (const page of pages) {
      assert.ok(page.description.length > 0, page.title);
      assert.ok(page.description.length <= 160, page.title);
    }
  });

  it("fills the head and the body of index.html", () => {
    const html = renderPage(template, pageOf("iron_man"));
    assert.match(html, /<title>Iron Man \(2008\)/);
    assert.equal(html.match(/<title>/g)?.length, 1);
    assert.equal(html.match(/name="description"/g)?.length, 1);
    assert.match(
      html,
      /rel="canonical" href="https:\/\/mcu\.fdh\.lol\/title\/iron_man"/,
    );
    assert.match(html, /Robert Downey Jr\. as Tony Stark/);
    assert.doesNotMatch(html, /noindex/);
  });

  it("keeps the cast the spoiler guard hides out of the page", () => {
    for (const { title } of guardedTitles(catalog.titles, today)) {
      const page = pageOf(title.id);
      assert.doesNotMatch(page.body, /<h2>Cast/, title.id);
      assert.ok(!("actor" in page.jsonLd!), title.id);
    }
  });

  it("keeps the 404 page out of the index and of the sitemap", () => {
    const missing = pages.find((page) => page.path === null)!;
    assert.match(renderPage(template, missing), /content="noindex"/);
    const sitemap = sitemapOf(pages);
    assert.equal(sitemap.match(/<loc>/g)?.length, pages.length - 1);
    assert.doesNotMatch(sitemap, /404/);
  });

  it("redirects the former entries", () => {
    const { redirects } = JSON.parse(
      readFileSync(`${root}/vercel.json`, "utf8"),
    );
    assert.deepEqual(
      redirects,
      [...FORMER_TITLES].map(([former, [first]]) => ({
        source: `/title/${former}`,
        destination: `/title/${first}`,
        permanent: true,
      })),
    );
  });
});
