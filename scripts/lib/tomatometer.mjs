/**
 * Reads Rotten Tomatoes' Tomatometer out of Wikipedia articles.
 * Only an explicit "NN% … Rotten Tomatoes … NN reviews" counts: anything less
 * clear is left out, as a wrong score is worse than none.
 */

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
const CARDINALS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

const withoutComments = (text) => text.replace(/<!--.*?-->/gs, "");

/** Wiki markup down to plain sentences. Citations go too, they are read apart. */
function plain(text) {
  let out = text
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/<ref[^>]*>.*?<\/ref>/gs, "")
    .replace(/<section[^>]*>/g, "");
  let before;
  do {
    before = out;
    out = out.replace(/\{\{[^{}]*\}\}/g, "");
  } while (out !== before);
  return out
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/'{2,}/g, "")
    .replace(/={2,}[^=\n]+={2,}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** "the second season", "season two" or "season 2" → 2. */
function seasonNamed(sentence) {
  const before = /\b(\w+) season\b/i.exec(sentence)?.[1].toLowerCase() ?? "";
  const ordinal = ORDINALS.indexOf(before);
  if (ordinal !== -1) return ordinal + 1;
  const after = /\bseason (\w+)\b/i.exec(sentence)?.[1].toLowerCase() ?? "";
  if (/^\d+$/.test(after)) return Number(after);
  const cardinal = CARDINALS.indexOf(after);
  return cardinal === -1 ? null : cardinal + 1;
}

/** The season its citation points at: {{Cite Rotten Tomatoes |season=1}} or a /s01 URL. */
function seasonCited(text) {
  const ref = /<ref[^>/]*>(.*?)<\/ref>/s.exec(text)?.[1] ?? "";
  if (!/rotten ?tomatoes/i.test(ref)) return null;
  const match =
    /\|\s*season\s*=\s*(\d+)/.exec(ref) ??
    /rottentomatoes\.com\/tv\/[^/\s|]+\/s0*(\d+)/.exec(ref);
  return match ? Number(match[1]) : null;
}

/** The per-season scores of {{Television critical response}}, by season number. */
export function seasonTable(wikitext) {
  const seasons = new Map();
  const text = withoutComments(wikitext);
  const rows =
    /\|\s*rotten_tomatoes(\d+)\s*=\s*(\d{1,3})%\s*\(\s*([\d,]+)\s+reviews?\s*\)/g;
  for (const [, season, score, count] of text.matchAll(rows)) {
    seasons.set(Number(season), {
      score: Number(score),
      count: Number(count.replace(/,/g, "")),
    });
  }
  return seasons;
}

/** Every score stated in the prose, with the season it is about when it says so. */
export function proseScores(wikitext) {
  const text = withoutComments(wikitext);
  const found = [];

  // {{RT prose|92|7.5|117|consensus}}
  const templates =
    /\{\{\s*(?:RT|Rotten Tomatoes) prose\s*\|\s*(\d{1,3})\s*\|[^|]*\|\s*([\d,]+)\s*[|}]/gi;
  for (const [, score, count] of text.matchAll(templates))
    found.push({
      score: Number(score),
      count: Number(count.replace(/,/g, "")),
      season: null,
    });

  for (const paragraph of text.split(/\n+/)) {
    for (const mention of paragraph.matchAll(/Rotten Tomatoes/g)) {
      // A mention inside a citation or a template is not a statement.
      const before = paragraph.slice(0, mention.index);
      if (/<ref(?:(?!<\/ref>|\/>).)*$/s.test(before)) continue;
      if (/\{\{[^{}]*$/.test(before)) continue;

      const lead = plain(before).split(/(?<=[a-z"”)])\.\s+|["”]\s+/).at(-1);
      // Past the quoted consensus or Metacritic, the figures are someone else's.
      const rest = plain(paragraph.slice(mention.index)).split(
        /(?<=[a-z\d])\.\s+(?=[A-Z])|["“]|\bconsensus\b|\bMetacritic\b/,
      )[0];
      const sentence = `${lead} ${rest}`;

      const score = /\b(\d{1,3})%/.exec(sentence);
      const count =
        /based on (?:reviews from )?([\d,]+)(?: \w+)? (?:reviews|critics)/.exec(sentence) ??
        /% of (?:the )?([\d,]+) critics/.exec(sentence);
      if (!score || !count) continue;
      found.push({
        score: Number(score[1]),
        count: Number(count[1].replace(/,/g, "")),
        season:
          seasonNamed(sentence) ?? seasonCited(paragraph.slice(mention.index)),
      });
    }
  }
  return found;
}
