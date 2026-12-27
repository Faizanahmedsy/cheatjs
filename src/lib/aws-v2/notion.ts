import { promises as fs } from "node:fs";
import path from "node:path";
import { AWS_TRACK, type Track, type V2Page } from "./pages";

const NOTION_VERSION = "2026-03-11";
const API = "https://api.notion.com/v1/pages";
const REVALIDATE_SECONDS = 300;

export type LoadedPage = {
  markdown: string;
  source: "notion" | "snapshot";
  /** ISO time the content was last edited in Notion (snapshot value when offline) */
  editedAt: string;
};

type MarkdownResponse = {
  markdown: string;
  truncated: boolean;
  unknown_block_ids?: string[];
};

function getToken(): string | undefined {
  return process.env.NOTION_API_KEY || process.env.NOTION_TOKEN || undefined;
}

async function fetchMarkdown(id: string, token: string): Promise<MarkdownResponse> {
  const res = await fetch(`${API}/${id}/markdown?markdown_version=v2`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": NOTION_VERSION,
    },
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) {
    throw new Error(`Notion API ${res.status} for ${id}`);
  }
  return (await res.json()) as MarkdownResponse;
}

async function fetchPageEditedAt(id: string, token: string): Promise<string | undefined> {
  try {
    const res = await fetch(`https://api.notion.com/v1/pages/${id}`, {
      headers: { Authorization: `Bearer ${token}`, "Notion-Version": NOTION_VERSION },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return undefined;
    const j = (await res.json()) as { last_edited_time?: string };
    return j.last_edited_time;
  } catch {
    return undefined;
  }
}

/** Large pages come back truncated; each unknown block is a subtree we can fetch separately. */
async function fetchFullMarkdown(id: string, token: string, depth = 0): Promise<string> {
  const first = await fetchMarkdown(id, token);
  let markdown = first.markdown;
  if (!first.truncated || depth >= 3) return markdown;

  const ids = first.unknown_block_ids ?? [];
  for (const unknownId of ids) {
    const plain = unknownId.replace(/-/g, "");
    const re = new RegExp(`<unknown[^>]*${plain.slice(0, 8)}[^>]*\\/>`, "i");
    if (!re.test(markdown)) continue;
    try {
      const sub = await fetchFullMarkdown(unknownId, token, depth + 1);
      markdown = markdown.replace(re, () => sub);
    } catch {
      // inaccessible block: leave the placeholder (it is stripped when rendering)
    }
  }
  return markdown;
}

async function readSnapshot(page: V2Page, track: Track): Promise<string> {
  const file = path.join(process.cwd(), "content", track.dir, `${page.slug}.md`);
  try {
    return await fs.readFile(file, "utf8");
  } catch {
    return [
      "<callout icon=\"🔌\" color=\"yellow_bg\">",
      "<b>Coming soon.</b> These notes are not available right now. Please check back in a few minutes.",
      "</callout>",
    ].join("\n");
  }
}

/**
 * The Notion pages carry a private "AI Writer Instructions" section (the prompt used to fill
 * the notes). It must never reach the public site, the .md copies, search, flashcards or llms.txt.
 * Cut every heading that starts with a hidden title, down to the next heading of the same or higher level.
 */
const HIDDEN_HEADINGS = [/ai writer instructions/i, /progress tracker/i];

/**
 * The same Notion pages are the owner's own study notes. These lines talk about his plan or about who he is,
 * so visitors get a version written for any learner. Keep in step with scripts/check-public-text.mjs.
 */
const FOR_EVERYONE: [RegExp, string][] = [
  [/<b>Single source of truth\.<\/b>[^\n]*/g, "<b>Start here.</b> This page is the full map of these notes. Follow the parts in order, or jump to the one you need."],
  [/^\|\s*Who it is for\s*\|[^\n]*$/gm, "| Who it is for | Anyone who can read a little code and wants to understand or build with Generative AI |"],
  [/and answer product-company interview questions/g, "and answer interview questions"],
  [/against official docs before writing them/g, "in the official docs"],
  [/^\d+\.\s*Tick the progress tracker[^\n]*\n?/gm, ""],
  [/^[^\n]*will be added in Batch \d+[^\n]*\n?/gm, ""],
  // Notes on how far the writing had got: "Batch 1 done: topics 1-20", "Batch 4 will cover topics 61-80".
  [/^⏳[^\n]*Batch \d+[^\n]*\n?/gm, ""],
  [/^#+[^\n]*topics[^\n]*completed\.[^\n]*Batch \d+[^\n]*\n?/gm, ""],
  [/^(#+)\s*✅?\s*Batch \d+\s*(?:done:|[—–:-])\s*topics/gm, "$1 Quick review: topics"],
  [/^(#+)\s*Batch \d+ (?:cheat|review) sheet/gim, "$1 Cheat sheet"],
  [/^Topics to cover, in this order:/gm, "Topics in this section:"],
  [/ Deep notes for each service will be added inside the domain pages\./g, ""],
  [/, written inside the domain pages by AI/g, ""],
  [/- \[x\] /gi, "- [ ] "],
  [/\bFaizan\b/g, "Rohan"],
];

export function stripPrivateSections(markdown: string): string {
  const lines = markdown.split("\n");
  const out: string[] = [];
  let hideLevel = 0;
  let fence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) fence = !fence;
    const m = !fence ? /^(#{1,6})\s+(.*)$/.exec(line) : null;
    if (m) {
      const level = m[1].length;
      if (hideLevel && level <= hideLevel) hideLevel = 0;
      if (!hideLevel && HIDDEN_HEADINGS.some((re) => re.test(m[2]))) {
        hideLevel = level;
        continue;
      }
    }
    if (!hideLevel) out.push(line);
  }
  const text = out
    .join("\n")
    // lines that point readers at the hidden section
    .replace(/\s*Pages marked[^\n]*?AI Writer Instructions[^\n]*?section below\./gi, "")
    .replace(/,?\s*added by AI following the (?:<b>)?AI Writer Instructions(?:<\/b>)?[^.\n]*/gi, "")
    .replace(/[^.\n]*(?:<b>)?AI Writer Instructions(?:<\/b>)?[^.\n]*\.?/gi, "")
    .replace(/\n{3,}/g, "\n\n");
  return dropRepeats(FOR_EVERYONE.reduce((t, [from, to]) => t.replace(from, to), text));
}

/** Some quick reviews are on the page twice, almost word for word. Keep the first one for each topic range. */
function dropRepeats(text: string): string {
  const seen = new Set<string>();
  return text
    .split(/^(?=## )/m)
    .filter((part) => {
      if (!part.startsWith("## Quick review:")) return true;
      const key = part.split("\n", 1)[0].trim();
      return !seen.has(key) && !!seen.add(key);
    })
    .join("");
}

export async function loadPage(page: V2Page, track: Track = AWS_TRACK): Promise<LoadedPage> {
  const loaded = await loadPageRaw(page, track);
  return { ...loaded, markdown: stripPrivateSections(loaded.markdown) };
}

async function loadPageRaw(page: V2Page, track: Track = AWS_TRACK): Promise<LoadedPage> {
  const token = page.notionId ? getToken() : undefined;
  if (token) {
    try {
      const [markdown, editedAt] = await Promise.all([
        fetchFullMarkdown(page.notionId, token),
        fetchPageEditedAt(page.notionId, token),
      ]);
      return { markdown, source: "notion", editedAt: editedAt ?? new Date().toISOString() };
    } catch (err) {
      const message = err instanceof Error ? err.message : "unknown error";
      console.warn(`Live Notion fetch failed for ${page.slug} (${message}); showing the saved snapshot.`);
      const markdown = await readSnapshot(page, track);
      return { markdown, source: "snapshot", editedAt: page.snapshotEditedAt };
    }
  }
  const markdown = await readSnapshot(page, track);
  return { markdown, source: "snapshot", editedAt: page.snapshotEditedAt };
}
