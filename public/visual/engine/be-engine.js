/* Shared Visuals engine: scenes, scroll, play, layout. Taken from the Backend series, made generic with window.BE. */
(function () {
const ROOT = document.documentElement;
const qaClick = e => { const b = e.target.closest('.qa button'); if (!b) return; const q = b.parentElement, o = q.classList.toggle('open'); b.setAttribute('aria-expanded', o); if (window.BilluVisual && window.BilluVisual.refit) window.BilluVisual.refit(); };
document.getElementById('deck').addEventListener('click', qaClick);
const libs = window.gsap && window.ScrollTrigger && window.MorphSVGPlugin && window.DrawSVGPlugin && window.MotionPathPlugin;
if (!libs) { ROOT.classList.add('fail'); return; }
if (window.__beText) return;
try { ROOT.classList.add('ok'); init(); }
catch (err) { console.error(err); ROOT.classList.remove('ok'); ROOT.classList.add('fail'); }

function init() {
gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin, DrawSVGPlugin, MotionPathPlugin);

/* ---------- settings ---------- */
const Q = new URLSearchParams(location.search);
const REC = Q.get('mode') === 'record';
const PW = +Q.get('w') || 0, PH = +Q.get('h') || 0;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TALL = Q.get('ratio') !== '16x9';
if (REC) {
  const [rw, rh] = TALL ? [1080, 1920] : [1920, 1080];
  ROOT.classList.add('rec'); ROOT.style.setProperty('--rw', rw + 'px'); ROOT.style.setProperty('--rh', rh + 'px');
} else if (PW && PH) {
  ROOT.classList.add('pv'); ROOT.style.setProperty('--rw', PW + 'px'); ROOT.style.setProperty('--rh', PH + 'px');
}

const C = { paper: '#FFF6E5', card: '#FFFBF2', ink: '#1B2A22', depth: '#C9B48D', focus: '#FFC98F', focusD: '#C77F3F', amber: '#E8A33D', terra: '#B8432A', green: '#1E6B45', red: '#F2B5AB', lgreen: '#DCEBD9', lterra: '#F8D9D1', lamber: '#FDEBD0', dark: '#1F2B25', blue: '#3F6FA8', lblue: '#DCE7F5', purple: '#7A4E9E', lpurple: '#EADCF3' };
if (window.BILLU_NIGHT) Object.assign(C, window.BILLU_NIGHT);
const $ = s => document.querySelector(s);
const OUT = 0.6;

/* ---------- chapters ---------- */
const CH = (window.__CH || []).slice().sort((a, b) => a.n - b.n);
CH.forEach((ch, c) => {
  ch.c = c;
  ch.sec = document.querySelector(`.chap[data-ch="${ch.n}"]`);
  ch.cards = [...ch.sec.querySelectorAll('.card')];
  ch.N = ch.cards.length;
  ch.LAY = ch.cards.map(x => x.dataset.lay); ch.NAMES = ch.cards.map(x => x.dataset.name);
  if (ch.D.length !== ch.N) throw new Error(`chapter ${ch.n}: ${ch.D.length} durations for ${ch.N} cards`);
  ch.ST = []; let s = 0; for (const d of ch.D) { ch.ST.push(s); s += d; } ch.TOT = s;
});
const NC = CH.length;
const CS = []; { let s = 0; CH.forEach(ch => { CS.push(s); s += ch.TOT; }); }
const GT = CS[NC - 1] + CH[NC - 1].TOT;
const GS = []; CH.forEach((ch, c) => ch.cards.forEach((_, i) => GS.push({ c, i })));
const NG = GS.length;
CH.forEach((ch, c) => { ch.g0 = GS.findIndex(x => x.c === c); });
const ONLYn = +Q.get('chapter') || 0, ONLY = CH.findIndex(ch => ch.n === ONLYn);
const LO = ONLY >= 0 ? CS[ONLY] : 0, HI = ONLY >= 0 ? CS[ONLY] + CH[ONLY].TOT : GT;
const endL = (ch, i) => i === ch.N - 1 ? ch.TOT : ch.ST[i] + ch.D[i] - OUT;
const gStart = g => CS[GS[g].c] + CH[GS[g].c].ST[GS[g].i];
const gEnd = g => CS[GS[g].c] + endL(CH[GS[g].c], GS[g].i);
const chAt = T => { let c = 0; while (c < NC - 1 && T >= CS[c + 1] - 1e-6) c++; return c; };
const sceneL = (ch, t) => { let i = 0; while (i < ch.N - 1 && t >= ch.ST[i + 1] - 1e-6) i++; return i; };
const gAt = T => { const c = chAt(T); return CH[c].g0 + sceneL(CH[c], T - CS[c]); };

/* ---------- drawing kit (shared by every chapter) ---------- */
const T = (x, y, txt, cls = '', id = '', op = 1, extra = '') => `<text${id ? ` id="${id}"` : ''} class="tx ${cls}" x="${x}" y="${y}"${op !== 1 ? ` opacity="${op}"` : ''}${extra ? ' ' + extra : ''}>${txt}</text>`;
const box = (id, x, y, w, h, inner = '', fill = C.card, rx = 22, pp = true) => `<g id="${id}"${pp ? ' class="pp"' : ''} opacity="0"><rect x="${x + 6}" y="${y + 8}" width="${w}" height="${h}" rx="${rx}" fill="${C.depth}"/><rect class="bx" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${C.ink}" stroke-width="4"/>${inner}</g>`;
const head = (x1, y1, x2, y2, s = 24) => { const a = Math.atan2(y2 - y1, x2 - x1), b = 0.5; return [[x2, y2], [x2 - s * Math.cos(a - b), y2 - s * Math.sin(a - b)], [x2 - s * Math.cos(a + b), y2 - s * Math.sin(a + b)]].map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '); };
const cut = (x1, y1, x2, y2, s) => { const L = Math.hypot(x2 - x1, y2 - y1) || 1; return [x2 - (x2 - x1) / L * s, y2 - (y2 - y1) / L * s]; };
const arrow = (id, x1, y1, x2, y2, col = C.ink, sw = 6, s = 24) => { const e = cut(x1, y1, x2, y2, s * 0.7); return `<g id="${id}" opacity="0"><line id="${id}L" class="dw" x1="${x1}" y1="${y1}" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/><polygon id="${id}H" points="${head(x1, y1, x2, y2, s)}" fill="${col}" stroke="${col}" stroke-width="3" stroke-linejoin="round" opacity="0"/></g>`; };
const line = (id, x1, y1, x2, y2, col = C.ink, sw = 4, dash = false, op = 0) => `<line id="${id}" class="${dash ? 'dsh' : 'dw'}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"${dash ? ' stroke-dasharray="3 12"' : ''} opacity="${op}"/>`;
const path = (id, d, col = C.ink, sw = 5, op = 0, extra = '') => `<path id="${id}" class="dw" d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${extra ? ' ' + extra : ''}/>`;
const okB = (id, x, y, r = 26) => `<g id="${id}" class="pp" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="${C.green}" stroke="${C.ink}" stroke-width="4"/><path d="M${x - r * .42},${y} L${x - r * .1},${y + r * .34} L${x + r * .46},${y - r * .34}" fill="none" stroke="#fff" stroke-width="${r * .22}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const noB = (id, x, y, r = 26) => `<g id="${id}" class="pp" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="${C.terra}" stroke="${C.ink}" stroke-width="4"/><path d="M${x - r * .34},${y - r * .34} L${x + r * .34},${y + r * .34} M${x + r * .34},${y - r * .34} L${x - r * .34},${y + r * .34}" stroke="#fff" stroke-width="${r * .22}" stroke-linecap="round"/></g>`;
const pw = (s, fs, mono) => String(s).replace(/&[a-z]+;/g, 'x').length * fs * (mono ? 0.6 : 0.52) + fs * 1.3;
const pill = (id, x, y, txt, fill, fs = 30, cls = '', mono = false) => { const w = pw(txt, fs, mono), h = fs * 1.8; return `<g id="${id}" class="pp" opacity="0"><rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h / 2).toFixed(1)}" fill="${fill}" stroke="${C.ink}" stroke-width="3.5"/>${T(x, (y + fs * 0.36).toFixed(1), txt, `ns s${fs} ${mono ? 'm ' : ''}${cls}`)}</g>`; };
const pillRow = (pre, labels, y, fs, fill, cx = 0, gap = 12, mono = false) => { const ws = labels.map(s => pw(s, fs, mono)), tot = ws.reduce((a, b) => a + b, 0) + gap * (labels.length - 1); let x = cx - tot / 2, out = ''; labels.forEach((s, k) => { out += pill(pre + k, x + ws[k] / 2, y, s, Array.isArray(fill) ? fill[k] : fill, fs, '', mono); x += ws[k] + gap; }); return out; };
const lockG = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14,-6 V-16 A14,14 0 0 1 14,-16 V-6" fill="none" stroke="${C.ink}" stroke-width="5"/><rect x="-21" y="-8" width="42" height="34" rx="7" fill="${C.amber}" stroke="${C.ink}" stroke-width="4"/><circle cy="8" r="4.5" fill="${C.ink}"/></g>`;
// shared parts, drawn once in <defs> and reused with <use>
const U = (sym, id, cx, cy, w, h, op = 0, cls = 'pp') => `<g id="${id}"${cls ? ` class="${cls}"` : ''} opacity="${op}"><use href="#sym-${sym}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"/></g>`;
const sym = (n, vb, body) => `<symbol id="sym-${n}" viewBox="${vb}" overflow="visible">${body}</symbol>`;
const DEFS = [
  sym('server', '-100 -140 200 280', `<rect x="-90" y="-130" width="180" height="260" rx="18" fill="${C.card}" stroke="${C.ink}" stroke-width="6"/>${[0, 1, 2].map(k => `<rect x="-68" y="${-108 + k * 78}" width="136" height="58" rx="10" fill="${C.paper}" stroke="${C.ink}" stroke-width="4"/><line x1="-50" y1="${-79 + k * 78}" x2="10" y2="${-79 + k * 78}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="${-79 + k * 78}" r="9" fill="${C.green}" stroke="${C.ink}" stroke-width="3"/>`).join('')}`),
  sym('laptop', '-190 -210 380 240', `<rect x="-150" y="-200" width="300" height="190" rx="16" fill="${C.card}" stroke="${C.ink}" stroke-width="6"/><rect x="-132" y="-184" width="264" height="36" rx="12" fill="${C.paper}" stroke="${C.ink}" stroke-width="3"/><rect x="-118" y="-128" width="150" height="20" rx="8" fill="${C.terra}"/><rect x="-118" y="-94" width="236" height="14" rx="7" fill="${C.depth}"/><rect x="-118" y="-70" width="190" height="14" rx="7" fill="${C.depth}"/><rect x="-118" y="-46" width="104" height="24" rx="10" fill="${C.amber}"/><path d="M-182,-10 H182 L160,20 H-160 Z" fill="${C.depth}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`),
  sym('phone', '-70 -120 140 240', `<rect x="-62" y="-112" width="124" height="224" rx="20" fill="${C.card}" stroke="${C.ink}" stroke-width="6"/><rect x="-48" y="-90" width="96" height="16" rx="7" fill="${C.terra}"/><rect x="-48" y="-62" width="96" height="12" rx="6" fill="${C.depth}"/><rect x="-48" y="-42" width="70" height="12" rx="6" fill="${C.depth}"/><rect x="-48" y="-18" width="96" height="48" rx="10" fill="${C.lamber}" stroke="${C.ink}" stroke-width="3"/><circle cy="92" r="7" fill="${C.depth}"/>`),
  sym('db', '-90 -100 180 200', `<path d="M-80,-70 V70 A80,24 0 0 0 80,70 V-70" fill="${C.card}" stroke="${C.ink}" stroke-width="6"/><ellipse cx="0" cy="-70" rx="80" ry="24" fill="${C.lamber}" stroke="${C.ink}" stroke-width="6"/><path d="M-80,-22 A80,24 0 0 0 80,-22 M-80,24 A80,24 0 0 0 80,24" fill="none" stroke="${C.ink}" stroke-width="4"/>`),
  sym('cache', '-90 -70 180 140', `<rect x="-80" y="-60" width="160" height="120" rx="20" fill="${C.lterra}" stroke="${C.ink}" stroke-width="6"/><path d="M8,-44 L-30,8 H-2 L-12,46 L30,-8 H2 Z" fill="${C.amber}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`),
  sym('queue', '-150 -50 300 100', `<rect x="-140" y="-40" width="280" height="80" rx="40" fill="${C.card}" stroke="${C.ink}" stroke-width="6"/>${[-80, -20, 40].map(x => `<line x1="${x + 30}" y1="-26" x2="${x + 30}" y2="26" stroke="${C.depth}" stroke-width="4"/>`).join('')}<polygon points="118,-14 138,0 118,14" fill="${C.ink}"/>`),
  sym('user', '-50 -60 100 120', `<circle cx="0" cy="-24" r="26" fill="${C.card}" stroke="${C.ink}" stroke-width="6"/><path d="M-42,52 C-42,14 -22,6 0,6 C22,6 42,14 42,52 Z" fill="${C.focus}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`),
  sym('lock', '-30 -40 60 80', `<path d="M-16,-6 V-18 A16,16 0 0 1 16,-18 V-6" fill="none" stroke="${C.ink}" stroke-width="6"/><rect x="-24" y="-8" width="48" height="40" rx="8" fill="${C.amber}" stroke="${C.ink}" stroke-width="5"/><circle cy="10" r="5" fill="${C.ink}"/>`),
  sym('key', '-60 -30 120 60', `<circle cx="-30" cy="0" r="22" fill="${C.focus}" stroke="${C.ink}" stroke-width="6"/><circle cx="-30" cy="0" r="7" fill="${C.paper}" stroke="${C.ink}" stroke-width="4"/><path d="M-8,0 H52 M36,0 V18 M48,0 V14" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`),
  sym('doc', '-50 -62 100 124', `<path d="M-40,-54 H18 L40,-32 V54 H-40 Z" fill="${C.card}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M18,-54 V-32 H40" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M-26,-14 H26 M-26,6 H26 M-26,26 H10" stroke="${C.depth}" stroke-width="6" stroke-linecap="round"/>`),
  sym('lb', '-100 -56 200 112', `<rect x="-92" y="-48" width="184" height="96" rx="24" fill="${C.lblue}" stroke="${C.ink}" stroke-width="6"/><path d="M-56,0 H-12 M-12,0 L40,-26 M-12,0 H40 M-12,0 L40,26" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-12" cy="0" r="8" fill="${C.ink}"/><polygon points="40,-38 60,-26 40,-14" fill="${C.ink}"/><polygon points="40,-12 60,0 40,12" fill="${C.ink}"/><polygon points="40,14 60,26 40,38" fill="${C.ink}"/>`),
  sym('gate', '-110 -110 220 220', `<path d="M-96,100 V-30 A96,80 0 0 1 96,-30 V100 H58 V-18 A58,48 0 0 0 -58,-18 V100 Z" fill="${C.lamber}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><rect x="-104" y="92" width="208" height="16" rx="6" fill="${C.depth}" stroke="${C.ink}" stroke-width="4"/>`),
  sym('pod', '-64 -64 128 128', `<path d="M0,-58 L50,-29 V29 L0,58 L-50,29 V-29 Z" fill="${C.lgreen}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><rect x="-22" y="-20" width="44" height="40" rx="6" fill="${C.amber}" stroke="${C.ink}" stroke-width="4"/><path d="M-22,-4 H22" stroke="${C.ink}" stroke-width="3"/>`),
  sym('crate', '-76 -60 152 120', `<rect x="-68" y="-46" width="136" height="98" rx="8" fill="${C.blue}" stroke="${C.ink}" stroke-width="6"/>${[-40, -12, 16, 44].map(x => `<line x1="${x}" y1="-38" x2="${x}" y2="44" stroke="#ffffff" stroke-opacity=".55" stroke-width="6"/>`).join('')}<rect x="-74" y="-56" width="148" height="18" rx="6" fill="${C.depth}" stroke="${C.ink}" stroke-width="4"/>`),
  sym('film', '-100 -66 200 132', `<rect x="-92" y="-58" width="184" height="116" rx="14" fill="${C.dark}" stroke="${C.ink}" stroke-width="6"/>${[-70, -30, 10, 50].map(x => `<rect x="${x}" y="-50" width="20" height="10" rx="3" fill="${C.paper}"/><rect x="${x}" y="40" width="20" height="10" rx="3" fill="${C.paper}"/>`).join('')}<polygon points="-16,-24 26,0 -16,24" fill="${C.focus}" stroke="${C.paper}" stroke-width="3" stroke-linejoin="round"/>`),
  sym('bell', '-56 -60 112 120', `<path d="M0,-46 C30,-46 40,-20 40,6 V24 L52,40 H-52 L-40,24 V6 C-40,-20 -30,-46 0,-46 Z" fill="${C.focus}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><circle cx="0" cy="50" r="10" fill="${C.ink}"/><circle cx="0" cy="-50" r="6" fill="${C.ink}"/>`),
  sym('edge', '-64 -64 128 128', `<circle r="56" fill="${C.lgreen}" stroke="${C.ink}" stroke-width="6"/><ellipse rx="24" ry="56" fill="none" stroke="${C.ink}" stroke-width="4"/><path d="M-56,0 H56 M-48,-28 H48 M-48,28 H48" stroke="${C.ink}" stroke-width="4" fill="none"/>`),
  sym('bucket', '-80 -90 160 180', `<path d="M-64,-60 L-48,78 Q-46,86 -38,86 H38 Q46,86 48,78 L64,-60" fill="${C.card}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="0" cy="-60" rx="64" ry="16" fill="${C.lamber}" stroke="${C.ink}" stroke-width="6"/>`),
  sym('cloud', '-170 -110 340 200', `<path d="M-120,40 C-170,40 -170,-20 -120,-24 C-118,-80 -48,-96 -14,-58 C12,-104 96,-92 96,-30 C150,-34 158,40 110,40 Z" fill="${C.card}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`)
].join('');
const ENV = 'M-56,-42 H56 Q64,-42 64,-34 V34 Q64,42 56,42 H-56 Q-64,42 -64,34 V-34 Q-64,-42 -56,-42 Z';
const BALL = 'M0,-32 C17.7,-32 32,-17.7 32,0 C32,17.7 17.7,32 0,32 C-17.7,32 -32,17.7 -32,0 C-32,-17.7 -17.7,-32 0,-32 Z';
const env = (id, x, y, s = 1, fill = C.amber, op = 0, cls = 'pp') => `<g id="${id}"${cls ? ` class="${cls}"` : ''} opacity="${op}"><g transform="translate(${x} ${y}) scale(${s})"><path d="${ENV}" fill="${fill}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M-58,-36 L0,6 L58,-36" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
// a table: cols = [[x, width]], rows of cell strings
const tableG = (pre, x0, y0, cols, rows, rh = 52, fs = 26, opt = {}) => {
  const W = cols.reduce((a, c) => a + c, 0); let out = '';
  rows.forEach((r, k) => { const y = y0 + k * rh, hd = opt.head && k === 0; let cx = x0;
    out += `<g id="${pre}${k}" opacity="0"${opt.pp === false ? '' : ' class="pp"'}><rect class="rw" x="${x0}" y="${y}" width="${W}" height="${rh}" fill="${hd ? C.lamber : (opt.fill && opt.fill[k]) || C.card}" stroke="${C.ink}" stroke-width="3"/>`;
    r.forEach((cell, j) => { out += T(cx + 14, y + rh / 2 + fs * 0.36, cell, `st tc s${fs}${opt.mono ? ' m' : ''}${hd ? '' : ''}`); if (j) out += `<line x1="${cx}" y1="${y}" x2="${cx}" y2="${y + rh}" stroke="${C.ink}" stroke-width="2"/>`; cx += cols[j]; });
    out += '</g>'; });
  return out;
};
const dot = (id, x, y, col = C.amber, r = 13, op = 0) => `<circle id="${id}" cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${C.ink}" stroke-width="2.5" opacity="${op}"/>`;
const K = { dot, C, T, box, head, cut, arrow, line, path, okB, noB, pill, pillRow, pw, lockG, U, ENV, BALL, env, tableG };

const svgNS = 'http://www.w3.org/2000/svg';
$('#defs').innerHTML = DEFS;

/* ---------- chapter menu ---------- */
const menu = $('#menu'), menuBtn = $('#menuBtn');
menu.innerHTML = '<div class="mh">Jump to a chapter</div>' + CH.map((ch, c) => `<button type="button" data-c="${c}"><b>${ch.n}</b><span>${ch.title}</span><i>${ch.N} scenes</i></button>`).join('');
const closeMenu = () => { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); };
menuBtn.addEventListener('click', e => { e.stopPropagation(); const o = menu.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); if (o) { const b = menu.querySelector('[aria-current]') || menu.querySelector('button'); b && b.focus(); } });
menu.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b) return; closeMenu(); goChapter(+b.dataset.c); });
addEventListener('click', e => { if (menu.classList.contains('open') && !e.target.closest('#menu')) closeMenu(); });

/* ---------- building a chapter (lazy) ---------- */
const world = $('#world');
const BL = { eyes: $('#bEyes'), ear: $('#bEarR') };
function titleZone(ch) {
  const lines = ch.titleLines.map((s, k) => T(-80, -150 + k * 74, s, 'st s60', 'tl' + k, 0)).join('');
  const rows = ch.topics.map((r, k) => pillRow('tp' + k + '_', r, 150 + k * 78, 28, k ? C.card : C.lamber, 0, 14)).join('');
  return `${path('tr', 'M-330,-215 A165,165 0 1,1 -330.1,-215', C.terra, 12)}
  ${T(-330, -110, 'Chapter', 's34 cd', 'tc0', 0)}${T(-330, 25, ch.n, 'huge ct', 'tn', 0)}${T(-330, 78, 'of ' + BE.total, 's34 cd', 'tc1', 0)}
  ${lines}${rows}${T(0, 345, ch.example, 'cd s30', 'tex', 0)}`;
}
function heroSvg(ch) {
  return `<g id="hero" opacity="0"><g id="hIn">${ch.heroInner || `<path id="hBody" d="${ENV}" fill="${C.amber}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path id="hFlap" d="M-58,-36 L0,6 L58,-36" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`}<g id="hLock" opacity="0">${lockG(50, -46, 1)}</g><text id="hTag" class="tx s30" x="0" y="80"></text></g></g>`;
}
function build(ch) {
  if (ch.built) return ch;
  const P = 'k' + ch.n + '-';
  const g = document.createElementNS(svgNS, 'g'); g.setAttribute('id', 'ch' + ch.n); g.style.display = 'none'; world.appendChild(g);
  const ZX = i => i * 3000;
  const FR = i => (ch.LAY[i] === 'C' || ch.LAY[i] === 'T') ? [1100, 800] : [1000, 800];
  const S = Object.assign({ la: 0, lb: 0, lk: 1, cx: 0, cy: 0, fw: FR(0)[0], fh: FR(0)[1], hz: 0, ht: 0, bp: 0, va: 1 }, ch.state ? ch.state() : {});
  const H = { x: 0, y: 0, rotation: 0, s: 0.7, o: 0 };
  const pre = s => s.replace(/#([A-Za-z][\w-]*)/g, '#' + P + '$1').replace(/\[id\^="/g, '[id^="' + P);
  const X = s => { if (typeof s !== 'string') return s; const r = g.querySelectorAll(pre(s)); if (!r.length) console.error('missing target in chapter ' + ch.n + ': ' + s); return r; };
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
  const A = (i, t) => ch.ST[i] + t;
  const h = Object.assign({}, K, { ch, tl, S, H, A, ZX, FR, N: ch.N, D: ch.D, X, P,
    Z: (i, inner) => `<g id="z${i}" class="zone" transform="translate(${ZX(i)} 0)">${inner}</g>`,
    E: id => document.getElementById(P + id), endOf: i => endL(ch, i) });
  h.fin = (s, t, d = 0.5, o = 1) => tl.to(X(s), { opacity: o, duration: d, ease: 'power1.out' }, t);
  h.fout = (s, t, d = 0.4) => tl.to(X(s), { opacity: 0, duration: d, ease: 'power1.in' }, t);
  h.pop = (s, t, d = 0.55) => tl.to(X(s), { opacity: 1, scale: 1, duration: d, ease: 'back.out(1.7)' }, t);
  h.pops = (s, t, st = 0.15, d = 0.45) => tl.to(X(s), { opacity: 1, scale: 1, duration: d, stagger: st, ease: 'back.out(1.7)' }, t);
  h.draw = (s, t, d = 1, ease = 'power1.inOut', o = 1) => { tl.set(X(s), { opacity: o }, t); tl.to(X(s), { drawSVG: '100%', duration: d, ease }, t); };
  h.drawArrow = (id, t, d = 0.8) => { tl.set(X('#' + id), { opacity: 1 }, t); tl.set(X('#' + id + 'L'), { opacity: 1 }, t); tl.to(X('#' + id + 'L'), { drawSVG: '100%', duration: d, ease: 'power1.inOut' }, t); tl.to(X('#' + id + 'H'), { opacity: 1, duration: 0.15 }, t + d - 0.12); };
  h.flash = (s, t, col = C.green, rep = 1) => tl.to(X(s), { stroke: col, duration: 0.2, yoyo: true, repeat: rep }, t);
  h.bump = (s, t, sc = 1.1) => tl.to(X(s), { scale: sc, yoyo: true, repeat: 1, duration: 0.22, ease: 'sine.inOut' }, t);
  h.move = (s, t, vars, d = 0.8) => tl.to(X(s), Object.assign({ duration: d, ease: 'power2.inOut' }, vars), t);
  h.cam = (i, t, d = 1.0) => { const [fw, fh] = FR(i); tl.to(S, { cx: ZX(i), cy: 0, fw, fh, duration: d, ease: 'power2.inOut' }, t); };
  h.fly = (id, x0, y0, x1, y1, t, d = 0.6, keep = false) => { tl.fromTo(X('#' + id), { attr: { cx: x0, cy: y0 }, opacity: 1 }, { attr: { cx: x1, cy: y1 }, duration: d, ease: 'power1.inOut', immediateRender: false }, t); if (!keep) tl.to(X('#' + id), { opacity: 0, duration: 0.12 }, t + d); };
  h.mv = (s, t, x, y, d = 0.6) => tl.to(X(s), { x, y, duration: d, ease: 'power1.inOut' }, t);
  h.dim = (s, t, o = 0.3, d = 0.4) => tl.to(X(s), { opacity: o, duration: d }, t);
  h.hero = (i, t, x, y, s, ht = 0) => { tl.set(S, { hz: i, ht }, t); tl.set(H, { x, y, s, rotation: 0 }, t); };
  h.hide = t => tl.to(H, { o: 0, duration: 0.3, ease: 'power1.in' }, t);
  h.show = (t, d = 0.35) => tl.to(H, { o: 1, duration: d, ease: 'power1.out' }, t);
  h.hmove = (t, vars, d = 0.8) => tl.to(H, Object.assign({ duration: d, ease: 'power2.inOut' }, vars), t);
  h.billu = i => {
    tl.to(S, { bp: 1, duration: 0.7, ease: 'back.out(1.6)' }, A(i, 1.8));
    tl.to(BL.eyes, { scaleY: 0.12, duration: 0.09, yoyo: true, repeat: 1, transformOrigin: '50% 50%', ease: 'none' }, A(i, 3.2));
    tl.to(BL.ear, { rotate: -14, duration: 0.18, yoyo: true, repeat: 1, svgOrigin: '150 70' }, A(i, 4.4));
    tl.to(BL.eyes, { scaleY: 0.12, duration: 0.09, yoyo: true, repeat: 1, transformOrigin: '50% 50%', ease: 'none' }, A(i, 5.6));
    if (i < ch.N - 1) tl.to(S, { bp: 0, duration: 0.45, ease: 'power2.in' }, A(i, ch.D[i] - OUT - 0.55));
  };

  g.innerHTML = (h.Z(0, titleZone(ch)) + ch.world(h) + heroSvg(ch)).replace(/ id="/g, ' id="' + P);
  const all = s => g.querySelectorAll(s);
  gsap.set(all('.dw'), { drawSVG: '0%' });
  gsap.set(all('.pp'), { scale: 0.85, transformOrigin: '50% 50%' });
  gsap.set(all('.zone'), { opacity: 0 });

  const cards = ch.cards, N = ch.N, D = ch.D;
  // layout, cards, zones and camera between scenes (fromTo, so a chapter can be re-entered safely)
  for (let i = 1; i < N; i++) {
    tl.set(S, { la: i - 1, lb: i, lk: 0 }, A(i, 0));
    tl.to(H, { o: 0, duration: 0.3, ease: 'power1.in' }, A(i, 0));
    tl.to(S, { lk: 1, duration: 0.9, ease: 'power2.inOut' }, A(i, 0));
  }
  for (let i = 0; i < N; i++) {
    if (i > 0) tl.fromTo(cards[i], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, A(i, 0.85));
    if (i < N - 1) tl.fromTo(cards[i], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -10, duration: 0.4, ease: 'power1.in', immediateRender: false }, A(i, D[i] - OUT + 0.05));
    const z = X('#z' + i);
    if (i > 0) tl.fromTo(z, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power1.out', immediateRender: false }, A(i, 0.15));
    if (i < N - 1) tl.fromTo(z, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: 'power1.in', immediateRender: false }, A(i, D[i] - OUT + 0.1));
    if (i > 0 && ch.LAY[i] !== 'P') h.cam(i, A(i, 0));
  }
  tl.fromTo(cards[0], { autoAlpha: 1, y: 0 }, { autoAlpha: 1, y: 0, duration: 0.01, immediateRender: true }, 0);
  // title scene
  h.draw('#tr', A(0, 0.2), 1.1, 'power2.out');
  h.pop('#tn', A(0, 0.5), 0.6); h.fin('#tc0,#tc1', A(0, 0.7));
  ch.titleLines.forEach((_, k) => tl.fromTo(X('#tl' + k), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, A(0, 0.9 + 0.25 * k)));
  h.pops('[id^="tp"]', A(0, 1.7), 0.1);
  h.fin('#tex', A(0, 2.9));
  tl.to(X('#tn'), { rotation: -8, yoyo: true, repeat: 1, duration: 0.3, svgOrigin: `-330 -40` }, A(0, 3.6));
  h.billu(0);

  ch.anim(h);
  ch.LAY.forEach((L, i) => { if (L === 'P') { tl.to(S, { va: 0, duration: 0.4 }, A(i, 0.1)); h.hide(A(i, 0)); h.billu(i); } else if (i > 0 && ch.LAY[i - 1] === 'P') tl.to(S, { va: 1, duration: 0.4 }, A(i, 0.1)); });
  tl.set({}, {}, ch.TOT);
  // initial state of the first scene
  gsap.set(X('#z0'), { opacity: 1 });
  Object.assign(ch, { built: true, g, S, H, tl, h, P,
    heroEl: g.querySelector('#' + P + 'hero'), hTag: g.querySelector('#' + P + 'hTag'), lastTag: -1 });
  if (ch.setup) ch.setup(h);
  tl.time(0);
  if (ch.c !== cur) gsap.set(ch.cards, { autoAlpha: 0 });
  return ch;
}

/* ---------- ticks ---------- */
const ticksEl = $('#ticks');
function buildTicks(ch) {
  ticksEl.innerHTML = ch.cards.map((cd, i) => `${i > 0 && ch.NAMES[i] !== ch.NAMES[i - 1] ? '<span class="gap"></span>' : ''}<button class="tk" type="button" data-g="${ch.g0 + i}" aria-label="Scene ${i + 1}: ${cd.querySelector('h2').textContent}"><i></i></button>`).join('');
  el.ticks = [...ticksEl.querySelectorAll('.tk')];
}

/* ---------- layout ---------- */
const main = $('#main'), vis = $('#vis'), sv = $('#sv'), bw = $('#billuWrap');
let MW = 0, MH = 0, MODE = 'side', BW = 76, lastVB = '', cur = -1;
function rectFor(L) {
  const g = MODE === 'phone' ? 10 : Math.round(Math.min(24, Math.max(12, MW * 0.016)));
  const bs = Math.round(BW * 0.6) + 2;
  if (L === 'P') { const w = Math.min(MW - 2 * g, 1100); return { c: [(MW - w) / 2, g + bs, w, MH - 2 * g - bs], v: [MW / 2, MH * 0.4, 0, 0] }; }
  if (MODE === 'side') {
    if ((L === 'C' || L === 'T') && MW < 1500) L = 'R'; /* tablet and laptop: visual and text side by side, never visual on top */
    if (L === 'C' || L === 'T') { const vh = Math.round(MH * (MH < 700 ? 0.5 : 0.58)), w = Math.min(MW - 2 * g, 1320); return { v: [g, g, MW - 2 * g, vh], c: [(MW - w) / 2, g + vh + g, w, MH - vh - 3 * g] }; }
    const cw = Math.round(Math.min(560, Math.max(300, MW * 0.38))), vw = MW - cw - 3 * g;
    return L === 'L' ? { c: [g, g + bs, cw, MH - 2 * g - bs], v: [2 * g + cw, g, vw, MH - 2 * g] } : { v: [g, g, vw, MH - 2 * g], c: [MW - g - cw, g + bs, cw, MH - 2 * g - bs] };
  }
  const vh = Math.round(MH * (MODE === 'tab' && (L === 'C' || L === 'T') ? 0.5 : 0.45));
  return { v: [g, g, MW - 2 * g, vh], c: [g, 2 * g + vh + bs, MW - 2 * g, MH - vh - 3 * g - bs] };
}
const FSMAX = () => REC ? (TALL ? 30 : 24) : MODE === 'phone' ? 15 : 18;
const FSMIN = () => REC ? 18 : MODE === 'phone' ? 15 : 13.5;
function fit(c) {
  c.classList.remove('scrolls');
  const over = () => c.scrollHeight > c.clientHeight + 1;
  let lo = FSMIN(), hi = FSMAX();
  c.style.fontSize = hi + 'px';
  if (over()) {
    for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; c.style.fontSize = m + 'px'; if (over()) hi = m; else lo = m; }
    c.style.fontSize = Math.max(FSMIN(), lo - 0.3).toFixed(2) + 'px';
  }
  c.classList.toggle('scrolls', over());
}
let fitKey = 0;
function fitChapter(ch) { if (ch.fitKey === fitKey) return; ch.cards.forEach(c => { const v = c.style.visibility; c.style.visibility = 'hidden'; fit(c); c.style.visibility = v; }); ch.fitKey = fitKey; }
function measure() {
  MW = main.clientWidth; MH = main.clientHeight;
  MODE = MW >= 760 && MW / MH >= 0.95 ? 'side' : MW >= 760 ? 'tab' : 'phone';
  BW = REC ? (TALL ? 120 : 110) : MODE === 'phone' ? 56 : 76;
  bw.style.width = BW + 'px';
  CH.forEach(ch => { ch.RECTS = ch.LAY.map(rectFor);
    ch.cards.forEach((c, i) => { const r = ch.RECTS[i].c; c.style.left = r[0] + 'px'; c.style.top = r[1] + 'px'; c.style.width = r[2] + 'px'; c.style.height = r[3] + 'px';
      c.classList.toggle('wide', (ch.LAY[i] === 'C' || ch.LAY[i] === 'T') && MODE === 'side' && r[2] >= 900); }); });
  fitKey++;
  if (cur >= 0) fitChapter(CH[cur]);
  lastVB = '';
}

/* ---------- render: everything derived from the state ---------- */
const el = { cam: $('#cam'), prog: $('#prog i'), cnt: $('#cnt'), chap: $('#chap'), tf: $('#top .full'), ts: $('#top .short'), ticks: [] };
const lerp = (a, b, k) => a.map((v, j) => v + (b[j] - v) * k);
let lastIdx = -1;
function switchTo(c) {
  if (c === cur) return;
  if (cur >= 0) { const o = CH[cur]; o.g.style.display = 'none'; gsap.set(o.cards, { autoAlpha: 0 }); }
  const ch = build(CH[c]);
  ch.g.style.display = '';
  cur = c; lastIdx = -1; ch.lastTag = -1;
  fitChapter(ch);
  ch.tl.time(ch.tl.time() > ch.TOT / 2 ? 0 : ch.TOT); // force every tween to render again on re-entry
  el.tf.textContent = `${BE.series} · Chapter ${ch.n} of ${BE.total} · ${ch.title}`;
  el.ts.textContent = `Ch ${ch.n} of ${BE.total} · ${ch.short || ch.title}`;
  buildTicks(ch);
  menu.querySelectorAll('button[data-c]').forEach(b => b.toggleAttribute('aria-current', +b.dataset.c === c));
  if (!REC && history.replaceState) history.replaceState(null, '', '#chapter-' + ch.n);
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  [c + 1, c - 1].forEach(k => { if (k >= 0 && k < NC && !CH[k].built) idle(() => { try { build(CH[k]); } catch (e) { console.error(e); } }); });
}
let GTIME = 0;
function apply(Tg) {
  Tg = Math.min(HI, Math.max(LO, Tg)); GTIME = Tg;
  const c = chAt(Tg);
  switchTo(c);
  CH[c].tl.time(Tg - CS[c]);
  render();
}
function render() {
  const ch = CH[cur], S = ch.S, H = ch.H, t = GTIME - CS[cur];
  const v = lerp(ch.RECTS[S.la].v, ch.RECTS[S.lb].v, S.lk);
  vis.style.left = v[0].toFixed(1) + 'px'; vis.style.top = v[1].toFixed(1) + 'px'; vis.style.width = Math.max(0, v[2]).toFixed(1) + 'px'; vis.style.height = Math.max(0, v[3]).toFixed(1) + 'px';
  vis.style.opacity = S.va; vis.style.visibility = S.va < 0.01 ? 'hidden' : 'visible';
  const vw = Math.max(1, v[2] - 6), vh = Math.max(1, v[3] - 6), vb = `0 0 ${vw.toFixed(1)} ${vh.toFixed(1)}`;
  if (vb !== lastVB) { sv.setAttribute('viewBox', vb); lastVB = vb; }
  const sc = Math.min(vw / S.fw, vh / S.fh) * 0.97;
  el.cam.setAttribute('transform', `translate(${(vw / 2).toFixed(2)} ${(vh / 2).toFixed(2)}) scale(${sc.toFixed(5)}) translate(${(-S.cx).toFixed(2)} ${(-S.cy).toFixed(2)})`);
  ch.heroEl.setAttribute('transform', `translate(${(Math.round(S.hz) * 3000 + H.x).toFixed(2)} ${H.y.toFixed(2)}) rotate(${(H.rotation || 0).toFixed(2)}) scale(${H.s.toFixed(3)})`);
  ch.heroEl.style.opacity = H.o;
  const tg = Math.round(S.ht); if (tg !== ch.lastTag) { ch.hTag.textContent = (ch.HT && ch.HT[tg]) || ''; ch.lastTag = tg; }
  if (ch.draw) ch.draw(ch.h, t);
  const idx = sceneL(ch, t);
  { const r = ch.RECTS[idx].c; bw.style.left = (r[0] + r[2] - BW - 22).toFixed(1) + 'px'; bw.style.top = (r[1] - BW * 0.62).toFixed(1) + 'px';
    bw.style.transform = `translateY(${((1 - S.bp) * BW * 0.75).toFixed(1)}px)`; bw.style.opacity = S.bp > 0.02 ? 1 : 0; }
  el.prog.style.width = (100 * t / ch.TOT).toFixed(2) + '%';
  if (idx !== lastIdx) {
    lastIdx = idx;
    el.cnt.textContent = String(idx + 1).padStart(2, '0') + ' / ' + ch.N;
    el.chap.textContent = ch.NAMES[idx];
    el.ticks.forEach((b, i) => { b.classList.toggle('on', i === idx); b.classList.toggle('done', i < idx); b.toggleAttribute('aria-current', i === idx); });
    ch.cards.forEach((c, i) => { if (i !== idx) c.scrollTop = 0; });
  }
}

/* ---------- scroll, play, keyboard ---------- */
const timeFromScroll = p => {
  p = Math.min(1, Math.max(0, p)); const f = p * NG, g = Math.min(NG - 1, Math.floor(f)), u = f - g;
  const { c, i } = GS[g], ch = CH[c], a = CS[c] + ch.ST[i], D = ch.D[i];
  if (RM) return gEnd(g);
  if (i === ch.N - 1) return a + Math.min(1, u / 0.85) * D;
  if (u < 0.85) return a + (u / 0.85) * (D - OUT);
  if (u < 0.95) return a + D - OUT;
  return a + D - OUT + (u - 0.95) / 0.05 * OUT;
};
const scrollFromTime = Tg => {
  const g = gAt(Tg), { c, i } = GS[g], ch = CH[c], loc = Tg - CS[c] - ch.ST[i], D = ch.D[i];
  if (i === ch.N - 1) return (g + 0.85 * Math.min(1, loc / D)) / NG;
  const u = loc <= D - OUT ? 0.85 * loc / (D - OUT) : 0.95 + 0.05 * (loc - D + OUT) / OUT;
  return (g + u) / NG;
};
const SPEEDS = [0.5, 1, 1.5];
const G = { t: 0 };
let speed = 1, playing = false, playT = null, scrubT = null, rmStep = null, ignoreScroll = false;
const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
const syncScroll = () => { if (REC) return; ignoreScroll = true; window.scrollTo(0, Math.round(scrollFromTime(GTIME) * maxScroll())); requestAnimationFrame(() => { ignoreScroll = false; }); };
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5 L14 8 L3 14.5 Z" fill="currentColor"/></svg><span class="pl">Play</span>';
const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="1.5" width="4" height="13" rx="1" fill="currentColor"/><rect x="9.5" y="1.5" width="4" height="13" rx="1" fill="currentColor"/></svg><span class="pl">Pause</span>';
const playBtn = $('#play'), spdBtn = $('#spd');
const updBtn = () => { playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY; playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play'); };
const killScrub = () => { if (scrubT) scrubT.kill(); scrubT = null; };
function pause() { if (playT) playT.kill(); playT = null; if (rmStep) rmStep.kill(); rmStep = null; playing = false; updBtn(); }
function play(target) {
  if (playing) return;
  killScrub();
  let t = GTIME;
  if (t >= HI - 0.02) { apply(LO); t = LO; }
  const end = target === undefined ? HI : Math.min(HI, target);
  if (end <= t) return;
  playing = true; updBtn();
  if (RM) {
    const next = () => { const g = gAt(GTIME); const e = GTIME < gEnd(g) - 0.02 ? gEnd(g) : (g < NG - 1 ? gEnd(g + 1) : GT);
      apply(Math.min(e, end)); syncScroll();
      if (GTIME >= end - 0.02) { playing = false; rmStep = null; updBtn(); } else rmStep = gsap.delayedCall(5 / speed, next); };
    next(); return;
  }
  G.t = t;
  playT = gsap.to(G, { t: end, duration: Math.max(0.05, (end - t) / speed), ease: 'none', onUpdate: () => { apply(G.t); syncScroll(); }, onComplete: () => { playing = false; playT = null; updBtn(); } });
}
function goTo(g) { g = Math.max(0, Math.min(NG - 1, g | 0)); pause(); killScrub(); apply(RM ? gEnd(g) : gStart(g)); syncScroll(); }
function goChapter(c) { goTo(CH[c].g0); play(gEnd(CH[c].g0)); }
function setProgress(p) { pause(); killScrub(); apply(LO + (HI - LO) * Math.min(1, Math.max(0, +p || 0))); }

playBtn.addEventListener('click', () => playing ? pause() : play());
spdBtn.addEventListener('click', () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; spdBtn.textContent = speed + 'x'; if (playing) { pause(); play(); } });
ticksEl.addEventListener('click', e => { const b = e.target.closest('.tk'); if (b) { goTo(+b.dataset.g); play(); } });
addEventListener('keydown', e => {
  if (REC || e.altKey || e.ctrlKey || e.metaKey) return;
  const k = e.key, onBtn = e.target.closest && e.target.closest('button');
  if (k === 'Escape' && menu.classList.contains('open')) { closeMenu(); menuBtn.focus(); return; }
  if (e.target.closest && e.target.closest('#menu')) return;
  if (k === ' ' || k === 'Spacebar') { if (onBtn) return; e.preventDefault(); playing ? pause() : play(); }
  else if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); const g = gAt(GTIME) + 1; goTo(g); play(gEnd(Math.min(NG - 1, g))); }
  else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); const g = gAt(GTIME) - 1; goTo(g); play(gEnd(Math.max(0, g))); }
});
['wheel', 'touchstart'].forEach(ev => addEventListener(ev, e => { if (playing && !(e.target.closest && e.target.closest('#bot,#top'))) pause(); }, { passive: true }));

const scroller = $('#scroller');
scroller.style.height = `calc(${NG} * 120vh + 100vh)`;
if (!REC) {
  ScrollTrigger.create({ trigger: '#scroller', start: 'top top', end: 'bottom bottom', onUpdate: s => {
    if (playing || ignoreScroll || !window.__beLaid) return; // the browser scrolls a reloaded page before the first layout is known
    const target = timeFromScroll(s.progress);
    killScrub();
    if (RM || Math.abs(target - GTIME) > 40) { apply(target); return; }
    G.t = GTIME;
    scrubT = gsap.to(G, { t: target, duration: 0.55, ease: 'power3.out', onUpdate: () => apply(G.t) });
  } });
}
let rsT;
addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { measure(); apply(GTIME); if (!REC) ScrollTrigger.refresh(); }, 120); });
updBtn(); measure(); window.__beLaid = true;
const hashC = (() => { const m = /chapter-(\d+)/.exec(location.hash); return m ? CH.findIndex(ch => ch.n === +m[1]) : -1; })();
apply(RM ? (ONLY >= 0 ? gEnd(CH[ONLY].g0) : gEnd(0)) : LO);

const ready = document.fonts ? document.fonts.ready : Promise.resolve();
const scenes = GS.map(({ c, i }, g) => ({ index: g, chapter: CH[c].n, scene: i + 1, title: CH[c].cards[i].querySelector('h2').textContent, layout: CH[c].LAY[i], start: gStart(g), duration: CH[c].D[i], end: gEnd(g) }));
const chapters = CH.map((ch, c) => ({ chapter: ch.n, title: ch.title, scenes: ch.N, start: CS[c], end: CS[c] + ch.TOT }));
window.BilluVisual = { scenes, chapters, duration: GT, setProgress, goTo, goChapter: n => { const c = CH.findIndex(ch => ch.n === +n); if (c >= 0) goTo(CH[c].g0); }, play, pause, ready, refit: () => { if (cur >= 0) { CH[cur].fitKey = -1; fitChapter(CH[cur]); } }, time: () => GTIME };
ready.then(() => {
  measure(); apply(GTIME);
  if (REC) return;
  ScrollTrigger.refresh();
  if (hashC > 0) { goTo(CH[hashC].g0); if (!RM) play(gEnd(CH[hashC].g0)); }
  else if (scrollY > 5) apply(timeFromScroll(scrollY / maxScroll()));
  else if (!RM) play(gEnd(0));
});
}
})();
