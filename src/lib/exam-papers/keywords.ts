/**
 * The clue words of an AWS exam question: the phrases that decide which option is right.
 * Shown only after the answer, so they never give a question away.
 * Patterns, not per question data: the exam reuses the same clue vocabulary, and new questions get marks for free.
 */

/** A run of up to `n` more words inside the same clause. */
const upTo = (n: number) => `(?:\\s+(?!(?:and|but|because|so|which|while|then)\\b)[\\w'%/-]+){0,${n}}`;
const NUM = "(?:\\d[\\d,.]*|one|two|three|four|five|six|seven|eight|nine|ten|a few|several|hundreds of|thousands of|millions of)";
const UNIT = "(?:milliseconds?|microseconds?|seconds?|minutes?|hours?|days?|weeks?|months?|years?|KB|MB|GB|TB|PB|IOPS|requests?|users|Regions?|Availability Zones?|accounts?|VPCs?|instances)";

const PATTERNS: string[] = [
  // the goal and the limits, as exam questions word them
  "(?:wants?|needs?|requires?)(?: to)?(?: (?:a|an|the))? (?!(?:know|use a|the team)\\b)(?:faster|lower|fewer|smaller|higher|highest|the (?:highest|lowest|fastest)|an even|to )?" + upTo(5),
  "without" + upTo(5), "(?:little or )?no (?:code|manual|human|custom|downtime|internet|legal|agent)" + upTo(3), "automatic(?:ally)?" + upTo(3),
  "(?:does not|do not|doesn't|don't) (?:want|have) " + upTo(6).trimStart(), "never (?:change|edit|delet|need|receiv|remov)\\w*" + upTo(3),
  "only (?:allows?|for|when|from|to|read|the)" + upTo(3), "(?:keep|keeps|keeping) (?:the )?(?:same|full|all|using)" + upTo(3), "(?:survive|tolerate)s?" + upTo(6),
  "(?:overloaded|throttled|too slow|too late|react slowly|drops? orders|logged out|lose their \\w+)", "(?:reads? are|requests are reads|writes? stay low|scale (?:reads|writes|horizontally|on its own))", "on (?:its|their) own",
  "\\d[\\d,.]*\\s*(?:TB|PB|GB|IOPS)(?: of [\\w-]+)?", "sticky sessions", "session (?:data|state)", "cannot predict" + upTo(4),
  // what the answer is judged on
  "(?:most|least|lowest|minimum|minimal|fewest|highest|fastest|cheapest)[- ](?:cost[- ]effective(?:ly)?|operational (?:overhead|effort)|management (?:overhead|effort)|development effort|administrative (?:overhead|effort)|possible (?:cost|latency|downtime)|cost|latency|downtime|effort|changes?|code changes?|availability|performance|secure(?:ly)?|resilient|durable|scalable|reliable|efficient(?:ly)?)",
  "(?:MOST|LEAST|BEST)(?:\\s+[\\w-]+){0,2}",
  "cost[- ](?:effective(?:ly)?|efficient(?:ly)?|optimi[sz]ed)", "as (?:cheaply|little|low|quickly|fast) as possible",
  "(?:reduce|lower|cut|minimi[sz]e)s?(?: the| its| their)?(?: storage| compute| data transfer| operational| monthly)? (?:costs?|bill|latency|downtime|overhead|effort)",
  // servers and management
  "server ?less", "(?:no|without)(?: any)? (?:servers?|infrastructure|instances) to (?:manage|maintain|patch|run)", "without (?:managing|provisioning|patching|running)" + upTo(2),
  "(?:does not|do not|doesn't|don't) want to (?:manage|maintain|patch|operate|run)" + upTo(3), "fully managed", "(?:small|no) (?:operations )?team",
  // change limits
  "(?:without|with no|with minimal|with few) (?:any )?(?:code |application )?(?:changes?|rewrit\\w+)" + upTo(3),
  "(?:cannot|can not|can't|must not|may not) (?:be )?(?:chang|modif|rewrit|refactor)\\w*" + upTo(3), "lift[- ]and[- ]shift", "legacy",
  // hard limits and obligations
  "(?:must|should|needs? to|has to|have to) (?:never |not |always |also |still |only )?(?:be )?(?:stay|remain|keep|kept|survive|continue|encrypt\\w*|retain\\w*|delet\\w*|access\\w*|serve\\w*|process\\w*|recover\\w*|block\\w*|control\\w*|manage\\w*|rotat\\w*|audit\\w*|log\\w*|traverse|scale\\w*|share\\w*|support\\w*|run|be)" + upTo(4),
  "(?:cannot|can not|can't|must not|may not|not allowed to|without)(?: ever)? (?:be )?(?:delet|overwrit|modif|chang|travers|cross|leav|los|interrupt)\\w*" + upTo(3),
  "(?:never|not) (?:cross|traverse|use|leave|go over)(?:es|s)? the (?:public )?internet", "(?:public|over the) internet", "private(?:ly)?(?: subnets?| connection| connectivity| access)?",
  "compliance" + upTo(2), "(?:regulation|law|auditors?|legal team)s?" + upTo(3),
  // numbers that decide
  "(?:at most|at least|up to|within|under|less than|more than|no more than|every|for|after|over)\\s+" + NUM + "\\s*" + UNIT + "(?: of (?:loss|data loss|downtime))?",
  "(?:single-digit )?(?:milli|micro)second" + upTo(1), "RPO" + upTo(3), "RTO" + upTo(3),
  "once (?:a|every|per) \\w+", "rarely (?:accessed|read|used)", "(?:accessed|read|used) (?:rarely|frequently|infrequently|often)", "(?:immediately|instantly) (?:available|accessible|retrievable)",
  // traffic shape
  "(?:unpredictable|unknown|spiky|sudden|variable|steady|constant|predictable|seasonal|intermittent)(?: and [\\w-]+)?(?: traffic| load| usage| demand| workload| spikes?)?",
  "(?:traffic|load|demand) (?:varies|spikes)(?: a lot| heavily| suddenly)?", "(?:can|may) be (?:interrupted|restarted|retried)",
  // availability and reach
  "highly available", "high availability", "fault[- ]tolerant", "disaster recovery", "fail(?:s|ed)? ?over" + upTo(1), "(?:if|when) (?:one|an?|the|a whole) (?:entire )?(?:Region|Availability Zone|instance|server) (?:fails?|goes down|is (?:lost|unavailable))",
  "(?:multiple|two|several|all) (?:AWS )?(?:Regions|Availability Zones|accounts)", "(?:users|customers) (?:around|across) the (?:world|globe)", "global(?:ly)? (?:users|audience|customers)?", "low(?:est)? latency",
  // shape of the workload
  "decoupl\\w+", "loosely coupled", "in (?:the )?(?:exact |same |correct |strict )?order", "exactly once", "(?:no|without) (?:duplicate|los)\\w*" + upTo(2), "real[- ]time", "near real[- ]time", "asynchronous(?:ly)?",
  "(?:shared|concurrent(?:ly)?)(?: file)?(?: system| storage| access)?", "POSIX", "SMB", "NFS", "block storage", "object storage", "static (?:website|site|content|files)", "only (?:of )?HTML[^.,;]*",
  "on[- ]premises", "hybrid", "relational", "NoSQL", "key[- ]value", "containers?", "stateless", "stateful", "(?:from|by) other (?:AWS )?accounts", "denied", "temporary credentials", "encrypted at rest", "in transit",
];

const RE = new RegExp(`(?<![\\w-])(?:${PATTERNS.map((p) => `(?:${p})`).join("|")})(?![\\w-])`, "gi");

/** Start and end of each clue in `text`, in order and never overlapping. Code spans are left alone. */
export function clueRanges(text: string): [number, number][] {
  const code = [...text.matchAll(/`[^`]*`/g)].map((m) => [m.index, m.index + m[0].length]);
  const out: [number, number][] = [];
  for (const m of text.matchAll(RE)) {
    const a = m.index;
    let b = a + m[0].length;
    // "BEST" and "MOST" match in any case above; keep them only when the question shouts them.
    if (/^(most|least|best)\s/i.test(m[0]) && !/^(MOST|LEAST|BEST)/.test(m[0]) && !/cost|operational|overhead|effort|latency|downtime|change|secur|resilien|durab|scalab|reliab|efficien|availab|perform|possible|management|administrative|development/i.test(m[0])) continue;
    b = a + m[0].replace(/\s+(?:the|a|an|to|of|in|on|for|with|its|their|and|or|is|are)$/i, "").length;
    if (code.some(([x, y]) => a < y && b > x)) continue;
    const prev = out[out.length - 1];
    if (prev && a <= prev[1] + 1) prev[1] = Math.max(prev[1], b);
    else out.push([a, b]);
  }
  return out;
}

/** The same, for phrases picked by hand: each one where it first appears, overlaps joined. */
export function phraseRanges(text: string, phrases: readonly string[]): [number, number][] {
  const found = phrases.map((p): [number, number] => [text.indexOf(p), text.indexOf(p) + p.length]).filter(([a]) => a >= 0);
  const out: [number, number][] = [];
  for (const [a, b] of found.sort((x, y) => x[0] - y[0])) {
    const prev = out[out.length - 1];
    if (prev && a <= prev[1]) prev[1] = Math.max(prev[1], b);
    else out.push([a, b]);
  }
  return out;
}
