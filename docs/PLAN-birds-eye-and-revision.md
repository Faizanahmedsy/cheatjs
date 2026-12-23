# Plan: Bird's eye view and Revision for every subject in Billu Class

Written for the executor (Sonnet). Read this whole file before touching code.

## 1. What Faizan wants (in his words, made precise)

Every subject gets the same three-step path:

1. **Bird's eye view**: the whole subject at about 20% of the lesson length.
   - It covers every topic, every name and every term the lessons teach.
   - Each topic gets a short paragraph or a short step: what it is, what problem it solves, and when you would use it.
   - It stops before details: no variants, limits, configuration or proofs.
   - It is **not** a one-page cheat sheet and **not** a list of one-line definitions.
   - After reading it, the learner should have the full picture of the subject. The lessons then go deep.
2. **Lessons**: the deep material, which already exists. It is not changed by this work, except for "Bird's eye" and "Revision" links.
3. **Revision**: for after the lessons.
   - Recall tables, the most-asked questions with short answers, pictures of the key flows and a checklist.
   - It also has visuals.

His serverless example is the depth rule:

| Too deep (that is the lesson) | Right for bird's eye |
| --- | --- |
| Lambda memory limits, cold start tuning, the 15-minute timeout, triggers list | "Serverless means you hand the cloud a function. It runs only when a request or event arrives, scales by itself, and you pay only while it runs. You never manage the machine. Good for spiky or event-driven work; not ideal for long-running jobs." |

## 2. Where each one lives

| Subject | Lessons today | Bird's eye goes | Revision goes | Visual engine |
| --- | --- | --- | --- | --- |
| DSA | `content/dsa-course/*.md` (36 lessons, about 72,000 words) | New markdown pages in the same track | Existing `revision-sheet.md`, upgraded | StepScene (`src/components/system-design/StepScene.tsx`), "Billu Toy Town" look |
| Backend and System Design | `content/system-design/*.md` (17 modules, about 37,000 words) | New markdown pages in the same track | New markdown page(s) | StepScene |
| AWS | AWS Visual Lab, 49 lessons in `src/components/aws-lab/lessons/` | **Inside the AWS Visual Lab**, as new lab lessons | Inside the AWS Visual Lab | ArchCanvas (`src/components/aws-lab/ArchCanvas.tsx`), the lab's own look |
| AI and ML | AI Visual Lab, 29 scenarios in `src/components/ai-lab/scenarios/` | **Inside the AI Visual Lab**, as new scenarios | Inside the AI Visual Lab | IsoScene (`src/components/ai-lab/engine/IsoScene.tsx`), the isometric look |

For AWS and AI/ML, Faizan said explicitly: bird's eye and revision must be **visual, inside the labs**, not markdown notes. The SAA notes (`content/aws-v2`) and Gen AI notes (`content/gen-ai`) get only a link to the lab's bird's eye. No new notes pages.

Each visual must use **its own lab's design language**:
- AI lab: isometric objects, the `Tone` palette, the right panel and the trace table.
- AWS lab: ArchCanvas nodes, zones, flowing links and the "break it" chaos button.
- Courses: StepScene, Billu Toy Town.

Do not mix engines, and do not invent a new look.

## 3. Length budget (the 20% rule, as targets, not hard limits)

| Subject | Lesson size | Bird's eye target | Shape |
| --- | --- | --- | --- |
| DSA | about 72,000 words | 12,000 to 15,000 words | 7 chapter pages, one per Part, about 1,800 to 2,200 words each, at least 2 StepScene pictures per chapter |
| System Design | about 37,000 words | 6,500 to 8,000 words | 5 chapter pages (grouping below), at least 2 pictures each |
| AWS Lab | 49 lessons | 9 bird's eye lab lessons (one per category) | 8 to 14 steps each; every service in the category appears in at least one step's scene and text |
| AI Lab | 29 scenarios | 6 bird's eye scenarios | 8 to 14 steps each; every scenario's topic and terms appear |

Per topic inside a bird's eye, aim for 60 to 150 words, or one lab step. Big topics like DP or RAG may take 2 to 3 steps or paragraphs.

## 4. Content shape

### 4a. Bird's eye chapter page (DSA and System Design markdown)

```
<callout> In one line: what this chapter of the subject is about. </callout>

## The big picture
2 to 3 short paragraphs + one StepScene picture showing how the topics in this chapter connect.

## <Topic name>      (repeat for every lesson in the chapter, in lesson order)
- What it is (plain words, 1 to 3 sentences)
- The problem it solves / why it exists (1 to 2 sentences)
- When you reach for it (the tell-tale signs, 1 to 2 sentences)
- Key words you will meet in the lesson: a short list of the lesson's terms, each with a half-line meaning
- Go deeper: link to the lesson

## How these fit together
A table: topic, solves, typical signal.

Next: link to the next bird's eye chapter (last chapter links to the first lesson).
```

Rules: no code blocks at all in bird's eye pages, except that one tiny 3-to-5-line illustrative snippet per chapter is allowed for DSA. Everything else in the course rules still holds (section 9).

### 4b. Bird's eye in the labs (AWS and AI)

One lab lesson or scenario per chapter.
- Each step shows a scene of the services or ideas in that chapter.
- The step highlights one or two items and explains them in the step's `simple` and `easy` text (AWS) or the panel text (AI).
- It ends with a recap step showing everything together.
- Every step carries a "go deeper" pointer to the full lab lesson. Use the existing `notes` or link field. If none exists for that purpose, add an optional `deeper?: { label: string; topicId: string }` to the step type and render it as a link in the panel.
- AWS bird's eye may use the chaos button where it teaches the idea fast. For example, "turn off one AZ" in the resilience chapter.
- Quizzes: 3 to 5 easy recognition questions per bird's eye lesson ("Which service would you use to …").

### 4c. Revision

- **DSA**: keep `revision-sheet.md` as the last page. Add 3 StepScene pictures:
  - the pattern decision flow;
  - BFS vs DFS;
  - greedy vs DP.
  Add a "60 questions to answer from memory" section in `<details>` blocks, grouped by Part.
- **System Design**: new `revision.md` with:
  - the request journey picture (reuse a scene);
  - a component cheat table;
  - trade-off tables (SQL vs NoSQL, cache patterns, sync vs async, consistency);
  - the interview framework as a picture;
  - 40 questions in `<details>`;
  - a night-before checklist.
- **AWS Lab**: a "Revision" category with 3 lessons:
  - "Pick the service" (scenario-style steps: need, then answer, then scene);
  - "Architecture patterns in one view" (3-tier, serverless, event-driven, multi-region);
  - "Exam traps". Each has a 10-question quiz.
- **AI Lab**: a "Revision" group with 2 scenarios:
  - "The whole AI/ML map in one scene";
  - "Pick the technique" (prompt vs RAG vs fine-tune vs agent, which metric when). Each has a 10-question quiz.

## 5. Chapter lists (what each bird's eye chapter must cover)

### DSA bird's eye (`content/dsa-course/`, group "Bird's eye", slugs `be-1` to `be-7`)

| Slug | Title | Covers every lesson in |
| --- | --- | --- |
| be-1 | Bird's eye 1: Foundations | big-o, recursion, js-for-dsa |
| be-2 | Bird's eye 2: Arrays and hashing | arrays-strings, hashing, two-pointers, sliding-window, prefix-sum, kadane-and-intervals, sorting, binary-search, matrix |
| be-3 | Bird's eye 3: Linear structures | linked-lists, stacks, queues-deques, heaps |
| be-4 | Bird's eye 4: Trees | binary-trees, bst, tree-construction, tries |
| be-5 | Bird's eye 5: Graphs | graph-basics, topological-sort, union-find, shortest-paths, mst-and-advanced-graphs |
| be-6 | Bird's eye 6: Backtracking and DP | backtracking, dp-intro, dp-1d, dp-2d, dp-knapsack, dp-advanced |
| be-7 | Bird's eye 7: Greedy, bits, advanced and interviews | greedy, bits-and-math, advanced-structures, interview-playbook |

Before writing each chapter, list the `##` and `###` headings and the cheat-card terms of each lesson in it. Those are the "every term" checklist for that chapter (see section 7).

### System Design bird's eye (`content/system-design/`, group "Bird's eye", slugs `be-1` to `be-5`)

First run `python3 -c "import json;[print(p['slug'],p['title']) for p in json.load(open('content/system-design/pages.json'))]"` and group the 17 modules into 5 chapters by their real titles, in this spirit:

1. How the web and a server work.
2. APIs, data and storage.
3. Speed and scale: caching, load balancing, queues.
4. Reliability, security, deploys and monitoring.
5. Designing a system in an interview, plus the case studies.

Keep module order. Each module appears in exactly one chapter.

### AWS Lab bird's eye (category "Bird's eye", ids `be-start`, `be-compute`, and so on)

One lesson per existing category, in the existing order:
- Start: the grow-the-app story.
- Compute, Storage, Database, Network, Integration, Analytics, Security, Management.

Read `LESSONS` and list the ids per category before writing. Every lesson id in that category must appear in at least one step of the bird's eye lesson.

### AI Lab bird's eye (group "birds-eye", ids `be-ai-1` to `be-ai-6`)

| Id | Title | Covers scenarios |
| --- | --- | --- |
| be-ai-1 | The AI map: what AI, ML and deep learning are | what-is-ai, kinds-of-ai, ai-words |
| be-ai-2 | Data and learning | data-fuel, numbers-everywhere, how-ai-learns, dial-to-formula, how-machines-learn |
| be-ai-3 | Classic ML and measuring models | classic-ml, model-metrics |
| be-ai-4 | Neural networks to transformers | neural-net-idea, neural-networks, training-deep-nets, attention-plain, architectures, transformers |
| be-ai-5 | LLMs and building with them | how-chatgpt-works, llm-building, llm-inference, prompting, conversational-ai, embeddings, rag, advanced-rag, fine-tuning, agents-mcp |
| be-ai-6 | Shipping AI: evals, safety, MLOps and system design | evals-guardrails, mlops, ml-system-design |

be-ai-5 is big. It may be split into 5a (LLMs and prompting) and 5b (RAG, fine-tuning, agents) if it goes past 14 steps.

## 6. Code changes (exact places)

1. **Course groups.**
   - In `src/lib/aws-v2/pages.ts`, add `"Bird's eye"` to the `groups` of `SYSTEM_DESIGN_TRACK` and `DSA_COURSE_TRACK`, right after `"Start here"`.
   - Add a `"Revision"` group at the end for System Design.
   - For DSA, move `revision-sheet` into a new last group `"Revision"` by changing its `group` in `pages.json`.
   - Check that the track nav (`V2Nav.tsx`), the study hub list on the home page, the prev/next links (`neighboursOf`), the sitemap and the validator all follow group order. Fix any that assume fixed group names.
2. **Course home pages** (`content/dsa-course/home.md`, `content/system-design/home.md`).
   - Add a "Start with the bird's eye view" section at the top: Step 1 Bird's eye (links), Step 2 Lessons, Step 3 Revision.
   - Add the bird's eye chapters and revision to the syllabus tables.
3. **AI lab.**
   - In `src/components/ai-lab/engine/types.ts`, widen `group?: "start" | "core"` to `"birds-eye" | "start" | "core" | "revision"`.
   - In `parts/TopicList.tsx`, add labels to `GROUP_LABEL`: `"birds-eye": "Bird's eye · the whole map first"` and `revision: "Revision · after the lessons"`.
   - Make sure the sidebar orders groups birds-eye, start, core, revision. It currently orders by first appearance in `SCENARIOS`, so put the bird's eye entries first in the array and revision last.
   - Keep `DEFAULT_SCENARIO` as `what-is-ai` unless Faizan says otherwise. Instead, add a visible "New here? Start with the bird's eye view" link at the top of the lab.
   - Numbering: `num` is shown as 01, 02 and so on. Give bird's eye and revision their own short labels (for example "B1" to "B6", "R1" to "R2"). If `num` must be a number, add an optional `badge?: string` and render it in place of the number.
   - New scenario files go in `scenarios/`: `be-ai-1.ts` and so on, `rev-ai-map.ts`, `rev-ai-pick.ts`. Each is lazy-loaded like the others.
   - Build them with existing `ObjectKind`s first. A new kind is added to the engine only if no existing kind can show the idea, and it must match the isometric style.
4. **AWS lab.**
   - In `src/components/aws-lab/types.ts`, add `"Bird's eye"` and `"Revision"` to `Category`.
   - In `lessons/index.ts`, set `CATEGORIES` to `["Bird's eye", "Start", …, "Management", "Revision"]` and append the new lessons to `LESSONS`.
   - New files: `lessons/birds-eye.ts`, `lessons/revision.ts`, using the existing `StepDef` diff style (see `grow.ts` and `helpers.ts`).
   - Check `num` ordering and the lesson picker. Check `/aws-lab/[slug]`: it reads `AWS_LESSONS` from `src/lib/deep-dive/aws`, a different list. Find out whether the new lessons need entries there for direct URLs and SEO, and add them if the slug pages are generated from it.
5. **Subject tabs** (`src/lib/subjects.ts`).
   - DSA: add a tab "Bird's eye" pointing to `/dsa-course/be-1`, before "Course".
   - Add similar tabs for System Design wherever its tabs are defined.
   - AWS and Gen AI: add a "Bird's eye" tab pointing into the lab (`/aws-lab?lesson=be-start` or the lab's real query format; check AwsLab.tsx for how a lesson is chosen from the URL) and `/ai-engineering/visual-lab?topic=be-ai-1`.
6. **Rename Gen AI to "AI and ML"**, **only after Faizan confirms**. Change only the labels: the subject label, the lab title and the nav text. Keep every URL unchanged.
7. **SAA and Gen AI notes homes** (`content/aws-v2/home.md`, `content/gen-ai/home.md`). These may be Notion snapshots: check `notionId`. If the page is Notion-backed, do not edit the snapshot. Add the link through the track's `lab` button or a small banner in the reader instead. Faizan's rule is no lesson content in Notion.

## 7. Coverage check (the "no topic missed" guarantee)

Write `scripts/check-birds-eye.mjs`:

- **Courses.**
  - For each lesson, collect its `##` and `###` headings and the first column of its cheat card table.
  - For its bird's eye chapter, check that each collected term appears (case-insensitive, simple normalisation) somewhere in the chapter.
  - Allow a short ignore list for generic headings ("The problem", "Mistakes people make", "Practice ladder", "Explain it back", "Cheat card", "Complexity", "Dry run…", "How to spot it", "Variations").
  - Print missing terms per chapter, and fail if more than 0 remain after the ignore list.
- **Labs.**
  - Each bird's eye lab lesson or scenario declares `covers: string[]` (ids of the deep lessons).
  - The script checks that the union equals the full list of non-bird's-eye, non-revision ids.
  - It also checks that each covered lesson's `title` or `short` text appears in at least one step's text.
- **Length.** Print each bird's eye word count next to the lesson word count it summarises, and warn if outside 12% to 30%.

Also run `node scripts/check-courses.mjs` (it must report 0 errors) for the markdown pages.

## 8. Order of work (sessions)

Commit after each session. Faizan's latest wording in the earlier run was "only report after everything is done". Ask him once at the start whether that still holds for this job.

1. Engine and nav changes (section 6, items 1 to 5), with placeholder pages. Run typecheck, build and the validator.
2. DSA bird's eye be-1 to be-7, plus their StepScene pictures (new scenes in a new `scenes-e.ts`, registered in `scenes.ts`).
3. DSA revision upgrade.
4. System Design bird's eye be-1 to be-5, plus pictures, plus `revision.md`.
5. AI lab bird's eye scenarios plus the revision scenarios.
6. AWS lab bird's eye lessons plus the revision lessons.
7. Coverage script, fixes, screenshots at 1280 and 390 px of every new picture and lab scene, push, check Vercel is READY, then report.

## 9. Standing rules (carry over from the courses)

- Plain English. Sentences under 25 words, paragraphs of at most 3 sentences, tables of at most 4 columns.
- JavaScript only for code (none in bird's eye except the tiny DSA snippets). No Python.
- No emoji, no invented statistics, no "real engineering" style phrases.
- Every concept gets a picture or a table. In the labs, every step has a scene.
- Text must never overlap in any visual. Check at phone width (390 px). The lab scenes have their own spacing rules in the type comments (AI lab: objects at least 2 columns apart in a row, 3 rows apart vertically).
- Do not redesign the Visual Lab, the AWS Lab or the Deep Dive. Only add content and the small type extensions listed above.
- Lessons are not rewritten. Only links are added.
- Commits are authored by Faizan Ahmed (`119733178+Faizanahmedsy@users.noreply.github.com`), with no AI attribution, pushed to `main`. Stage only files you changed.
- Reply to Faizan in English.

## 10. Known traps from the last run

- `weight` in `pages.json` is a reading-time string ("25 min"), not an order number.
- StepScene scene keys must be quoted (`"name": {`). Otherwise the validator cannot find them.
- ```js blocks must parse with `new Function`. Placeholders must be valid JS.
- After `pnpm build`, a stale `next start` from an earlier build can serve 404s for new pages. Kill the old server (by its own pid), rebuild, start again.
- The helper scripts `/tmp/tools/addpage.py` and `/tmp/tools/shots.py` may be gone in a new session. Recreate them: one upserts a `pages.json` entry; the other takes Playwright screenshots with `/usr/bin/google-chrome`. The "overlap" warnings from `shots.py` are false positives (title and sub-label in one card). Look at the images instead.
- Badges on phone-width StepScene pictures are already clamped. Keep badge text short anyway.

## 11. Questions to settle with Faizan before session 1

1. Rename "Gen AI" to "AI and ML" across the labels (URLs unchanged)? The AI lab already covers classic ML, metrics and MLOps, so the name fits.
2. Should the AI lab and AWS lab open on the bird's eye by default for first-time visitors, or keep the current first lesson and show a "start with the bird's eye" link?
3. Report at the end only, or after each subject?
