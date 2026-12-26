/**
 * Billu Class artwork. Every picture is drawn here by hand on a 48 x 48 grid, lit from the top left,
 * with Billu's own things in it: red cap, gold glasses, cat ears, paw.
 * Shades live once per page in <ArtDefs/>, so each picture stays a few hundred bytes.
 */

/** Two or three stops per shade: light, (middle), deep. */
const SHADES: Record<string, string[]> = {
  or: ["#ffc08a", "#f47a45", "#c94a24"],
  rd: ["#ff8a72", "#d8392f", "#96161c"],
  gd: ["#fff0b0", "#f7c048", "#d0841a"],
  cr: ["#ffffff", "#f7efe2", "#d9c9ae"],
  bl: ["#b5dcff", "#5a9cf0", "#2559b4"],
  gn: ["#b6f3cf", "#46c184", "#177a4d"],
  vi: ["#dccbff", "#9a78ee", "#5b37b3"],
  te: ["#b4f5ec", "#3fc4ba", "#13807c"],
  pk: ["#ffd9df", "#ff9bab", "#dd5a75"],
  ik: ["#93a4b1", "#566773", "#303d47"],
  pg: ["#ffffff", "#eef2f8", "#c6cfdd"],
  sk: ["#e9f6ff", "#a9d4fb", "#6ba6e2"],
};

export const ART_DEFS =
  Object.entries(SHADES)
    .map(([k, c]) => `<linearGradient id="ba-${k}" x1=".15" y1="0" x2=".85" y2="1">${c.map((x, i) => `<stop offset="${(i / (c.length - 1)).toFixed(2)}" stop-color="${x}"/>`).join("")}</linearGradient>`)
    .join("") +
  `<radialGradient id="ba-sh"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;

const f = (k: string) => `fill="url(#ba-${k})"`;
const s = (k: string, w: number) => `fill="none" stroke="url(#ba-${k})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const line = (c: string, w: number) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const INK = "#1f2a30";
/** Soft shadow on the ground. */
const sh = (rx = 15, cx = 24, cy = 44.6) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="2.6" fill="url(#ba-sh)"/>`;
/** The light that falls on a rounded top edge. */
const gl = (d: string, o = 0.6, w = 1.6) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round"/>`;
/** Billu's cap. x, y is the middle of its lower edge. */
const cap = (x: number, y: number, k = 1, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M-6 0-4.6-8.2Q0-10 4.6-8.2L6 0Q0 2.2-6 0Z" ${f("rd")}/><ellipse cy="-8.3" rx="4.6" ry="1.3" fill="#ff9d87"/><path d="M0-8.4Q5.4-8.6 6.6-4.4" ${line("#f7c048", 1.1)}/><path d="M6.6-4.6 5.4-.6h2.6Z" ${f("gd")}/></g>`;
const paw = (x: number, y: number, k = 1, c = "#fff") =>
  `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><path d="M0-.6c2.6 0 4.6 2.2 4.6 4.1S3.2 6 1.6 5.7C.6 5.5-.6 5.5-1.6 5.7-3.2 6-4.6 5.4-4.6 3.5S-2.6-.6 0-.6Z"/><ellipse cx="-5" cy="-.8" rx="1.5" ry="2" transform="rotate(-24 -5 -.8)"/><ellipse cx="-1.9" cy="-3.4" rx="1.5" ry="2.1"/><ellipse cx="1.9" cy="-3.4" rx="1.5" ry="2.1"/><ellipse cx="5" cy="-.8" rx="1.5" ry="2" transform="rotate(24 5 -.8)"/></g>`;
const star = (x: number, y: number, k = 1, fill = f("gd")) =>
  `<path transform="translate(${x} ${y}) scale(${k})" d="M0-5 1.5-1.7 5-1.3 2.4 1.1 3.1 4.6 0 2.9-3.1 4.6-2.4 1.1-5-1.3-1.5-1.7Z" ${fill} stroke-linejoin="round"/>`;

export const ART = {
  home:
    sh(17) +
    `<path d="M9.5 21.5h29V40a3.5 3.5 0 0 1-3.5 3.5H13A3.5 3.5 0 0 1 9.5 40Z" ${f("cr")}/>` +
    `<path d="M4.6 24.3c-1.5-1.3-1.4-3 .2-4.3L9 16.5 9.8 6.4c.1-1.3 1.3-1.7 2.2-.8l6.3 6.2L21.6 9a3.8 3.8 0 0 1 4.8 0l3.3 2.8L36 5.6c.9-.9 2.1-.5 2.2.8L39 16.5l4.2 3.5c1.6 1.3 1.7 3 .2 4.3-1.3 1.1-2.8 1-4.2-.1L24 12.9 8.8 24.2c-1.4 1.1-2.9 1.2-4.2.1Z" ${f("or")}/>` +
    `<path d="M11.7 10.2l.3 4 3-2.5ZM36.3 10.2l-.3 4-3-2.5Z" fill="#ffd0c0"/>` +
    `<path d="M19 43.5V32a5 5 0 0 1 10 0v11.5Z" ${f("ik")}/><circle cx="26.7" cy="36.5" r="1.1" fill="#f7c048"/>` +
    `<circle cx="24" cy="21" r="3" ${f("sk")} stroke="#d0841a" stroke-width="1.5"/>` +
    gl("M7.3 20.5 11 17.4"),
  visuals:
    sh(18) +
    `<circle cx="13.8" cy="27" r="10.3" ${f("sk")}/><circle cx="34.2" cy="27" r="10.3" ${f("sk")}/>` +
    `<circle cx="13.8" cy="27.5" r="5.6" fill="#fff"/><circle cx="14.6" cy="27.8" r="3.7" fill="${INK}"/><circle cx="13.3" cy="26.3" r="1.3" fill="#fff"/>` +
    `<path d="M31.2 21.9v10.8c0 .9.9 1.4 1.7.9l8-5.2c.7-.5.7-1.5 0-1.9l-8-5.4c-.8-.6-1.7-.1-1.7.8Z" ${f("or")}/>` +
    `<circle cx="13.8" cy="27" r="10.3" ${s("gd", 3.2)}/><circle cx="34.2" cy="27" r="10.3" ${s("gd", 3.2)}/><path d="M22 24.5q2-2 4 0" ${s("gd", 3.2)}/>` +
    gl("M6.5 22.7A9 9 0 0 1 11 18.7", 0.85, 1.4) + gl("M26.9 22.7a9 9 0 0 1 4.5-4", 0.85, 1.4) +
    cap(24, 16.5, 1.05),
  quiz:
    sh(14) +
    `<path d="M9.6 5.2c.1-1.4 1.4-1.8 2.4-.9L18 9.6h12l6-5.3c1-.9 2.3-.5 2.4.9l.6 7.4a9 9 0 0 1 3.5 7.1v9.3a9 9 0 0 1-9 9h-7.3l-6.9 5.6c-1.1.9-2.5.2-2.5-1.2V38h-2.3a9 9 0 0 1-9-9v-9.3A9 9 0 0 1 9 12.6Z" ${f("or")}/>` +
    `<path d="M12 9l-.3 3.5 3.3-.9ZM36 9l.3 3.5-3.3-.9Z" fill="#ffd9cc"/>` +
    `<path d="M18.8 20.3c.2-3 2.3-4.9 5.3-4.9 3.1 0 5.3 1.8 5.3 4.5 0 3.5-4.6 3.8-4.9 7" ${line("#fff", 3.6)}/><circle cx="24.4" cy="32.2" r="2.2" fill="#fff"/>` +
    gl("M9.2 20.5c0-2.6 1.2-4.5 3.2-5.5", 0.65),
  dsa:
    sh(17) +
    `<path d="M24 17 12.5 34M24 17l11.5 17" ${s("ik", 3.4)}/>` +
    `<circle cx="24" cy="20" r="8.3" ${f("gd")}/><circle cx="12" cy="36" r="7.3" ${f("gn")}/><circle cx="36" cy="36" r="7.3" ${f("bl")}/>` +
    `<ellipse cx="21" cy="17.2" rx="2.5" ry="1.7" fill="#fff" opacity=".75" transform="rotate(-32 21 17.2)"/><ellipse cx="9.5" cy="33.3" rx="2.2" ry="1.5" fill="#fff" opacity=".7" transform="rotate(-32 9.5 33.3)"/><ellipse cx="33.5" cy="33.3" rx="2.2" ry="1.5" fill="#fff" opacity=".7" transform="rotate(-32 33.5 33.3)"/>` +
    cap(25.5, 12.8, 0.95, 9),
  "ai-ml":
    sh(15) +
    `<path d="M24 10.5V4.5" ${line("#7d8e9b", 2.4)}/><circle cx="24" cy="4.6" r="2.9" ${f("gd")}/>` +
    `<path d="M7.7 10.3c0-1.5 1.5-2.1 2.6-1.1l5 4.5h17.4l5-4.5c1.1-1 2.6-.4 2.6 1.1v9l.2 12.4a10 10 0 0 1-10 10.3h-13a10 10 0 0 1-10-10.3Z" ${f("vi")}/>` +
    `<path d="M10.5 14.6v4.2l3.3-1.6ZM37.5 14.6v4.2l-3.3-1.6Z" fill="#ffd1da"/>` +
    `<rect x="11.2" y="20.3" width="25.6" height="13.4" rx="6.7" ${f("ik")}/>` +
    `<circle cx="18.3" cy="27" r="3.7" fill="#7ff3e6"/><circle cx="29.7" cy="27" r="3.7" fill="#7ff3e6"/><circle cx="17.2" cy="25.9" r="1.2" fill="#fff"/><circle cx="28.6" cy="25.9" r="1.2" fill="#fff"/>` +
    `<path d="M20.8 37.5q1.6 1.4 3.2 0 1.6 1.4 3.2 0" ${line("#fff", 1.6)}/>` +
    gl("M10.6 21.5c.2-2 1.5-3.7 3.4-4.5", 0.5),
  aws:
    sh(18) +
    `<rect x="12" y="4.5" width="24" height="10.5" rx="3.6" ${f("ik")}/><rect x="12" y="15.5" width="24" height="10.5" rx="3.6" ${f("ik")}/>` +
    `<circle cx="17" cy="9.8" r="1.7" fill="#7be8a8"/><circle cx="22" cy="9.8" r="1.7" fill="#f7c048"/><path d="M27 9.8h5" ${line("#8b9aa5", 1.8)}/><circle cx="17" cy="20.3" r="1.7" fill="#7be8a8"/>` +
    `<path d="M13 43.3a8.7 8.7 0 0 1-1.2-17.3 11.3 11.3 0 0 1 21.3-2.5A9.9 9.9 0 0 1 35 43.3Z" ${f("or")}/>` +
    gl("M8.3 32.3c.6-2.2 2.2-3.6 4.6-4", 0.7) + gl("M17.5 23.3c1.5-1.7 3.3-2.6 5.5-2.7", 0.7) +
    paw(24.5, 33.3, 1.05),
  "system-design":
    sh(18) +
    `<path d="M17 15.5h10.5a4 4 0 0 1 4 4V25" ${s("gd", 3.6)}/>` +
    `<rect x="4.5" y="7" width="17" height="17" rx="5" ${f("te")}/><rect x="4.5" y="28" width="17" height="15.5" rx="5" ${f("vi")}/><path d="M13 23.5V29" ${line("#eeb03a", 3.6)}/>` +
    `<path d="M24.5 27.2v12.6c0 2.3 4.2 4.1 9.4 4.1s9.4-1.8 9.4-4.1V27.2Z" ${f("bl")}/><ellipse cx="33.9" cy="27.2" rx="9.4" ry="4" fill="#cfe7ff"/><path d="M24.5 33.5c0 2.3 4.2 4.1 9.4 4.1s9.4-1.8 9.4-4.1" ${line("#fff", 1.4)} opacity=".55"/>` +
    `<circle cx="9.8" cy="12.5" r="1.7" fill="#fff"/><path d="M14 12.5h3M9 18h8" ${line("#fff", 1.9)}/>` +
    `<path d="M9 35.7l2.7 2.7L17 33.2" ${line("#fff", 2.2)}/>` +
    gl("M6.7 13c0-2 .9-3.3 2.6-3.7", 0.55, 1.3),
  "cs-core":
    sh(15) +
    `<path d="M16 3.8v6M24 3.8v6M32 3.8v6M16 37.5v6M24 37.5v6M32 37.5v6M3.8 16h6M3.8 24h6M3.8 32h6M38.2 16h6M38.2 24h6M38.2 32h6" ${line("#e9a72f", 2.9)}/>` +
    `<rect x="7.8" y="7.8" width="32.4" height="32.4" rx="8" ${f("ik")}/><rect x="13" y="13" width="22" height="22" rx="6" ${f("te")}/>` +
    paw(24, 23.2, 1.25) + gl("M10.7 16.5c0-3.3 1.9-5.5 5-5.8", 0.45),
  javascript:
    sh(15) +
    `<rect x="5.5" y="7" width="37" height="36" rx="10" ${f("gd")}/>` +
    `<path d="M19 15.5c-3 0-3.7 1.3-3.7 3.6 0 3.2-.3 4.7-3 5.9 2.7 1.2 3 2.7 3 5.9 0 2.3.7 3.6 3.7 3.6M29 15.5c3 0 3.7 1.3 3.7 3.6 0 3.2.3 4.7 3 5.9-2.7 1.2-3 2.7-3 5.9 0 2.3-.7 3.6-3.7 3.6" ${line(INK, 3.3)}/>` +
    `<circle cx="21" cy="25" r="1.7" fill="${INK}"/><circle cx="27" cy="25" r="1.7" fill="${INK}"/>` +
    gl("M9 17.5c0-4 2-6.7 6-7", 0.85),

  /* the four steps */
  see:
    sh(14) +
    `<path d="M17 38h14l1.5 5h-17Z" ${f("ik")}/><rect x="4" y="6.5" width="40" height="31" rx="7.5" ${f("ik")}/><rect x="7.5" y="10" width="33" height="24" rx="4.8" ${f("bl")}/>` +
    `<path d="M20 16.3v11.4c0 1 1.1 1.6 2 1l8.7-5.7c.8-.5.8-1.5 0-2L22 15.3c-.9-.6-2 0-2 1Z" fill="#fff"/>` + gl("M10.2 17.5c0-3 1.3-4.6 4.3-4.8", 0.65),
  learn:
    sh(18) +
    `<path d="M3.5 13.5a3 3 0 0 1 3-3H24v31.5H6.5a3 3 0 0 1-3-3ZM44.5 13.5a3 3 0 0 0-3-3H24v31.5h17.5a3 3 0 0 0 3-3Z" ${f("gn")}/>` +
    `<path d="M7 10.5C13.5 7.3 19.5 8.3 24 12v26.5c-4.5-3.5-10.5-4-17-1.5ZM41 10.5C34.5 7.3 28.5 8.3 24 12v26.5c4.5-3.5 10.5-4 17-1.5Z" ${f("cr")}/>` +
    `<path d="M24 12v26.5" ${line("#c9b594", 1.3)}/><path d="M11 17c3.2-.8 6-.5 8.7.8M11 23c3.2-.8 6-.5 8.7.8M11 29c3.2-.8 6-.5 8.7.8M28.3 23.8c2.7-1.3 5.5-1.6 8.7-.8M28.3 29.8c2.7-1.3 5.5-1.6 8.7-.8" ${line("#b9a27b", 1.7)}/>` +
    `<path d="M31.5 6.9h6v13l-3-2.5-3 2.5Z" ${f("rd")}/>`,
  practice:
    sh(16) +
    `<rect x="6" y="6" width="28" height="36.5" rx="5.5" ${f("pg")}/><path d="M12 14.5h16M12 21h16M12 27.5h9" ${line("#a9b5c6", 2.2)}/>` +
    `<path d="M37.2 10.7a3.5 3.5 0 0 1 5 0l1.5 1.5a3.5 3.5 0 0 1 0 5L25.5 35.4l-7.3 2.2c-1 .3-1.7-.4-1.4-1.4L19 28.9Z" ${f("or")}/><path d="M35 12.9l6.5 6.5 2.2-2.2a3.5 3.5 0 0 0 0-5l-1.5-1.5a3.5 3.5 0 0 0-5 0Z" ${f("pk")}/><path d="M19 28.9l6.5 6.5-7.3 2.2c-1 .3-1.7-.4-1.4-1.4Z" fill="#ffe3bd"/><path d="M17.5 33.7l3.2 3.2-2.5.7c-1 .3-1.7-.4-1.4-1.4Z" fill="${INK}"/>` +
    gl("M22.5 28.3 35.5 15.3", 0.55, 1.5),
  revise:
    sh(16) +
    `<rect x="14" y="5" width="25" height="31" rx="5.5" transform="rotate(11 26 20)" ${f("pk")}/><rect x="8" y="9" width="27" height="33.5" rx="6" ${f("vi")}/>` +
    `<path d="M28.5 22.5a8 8 0 1 0 .8 5.7" ${line("#fff", 3.2)}/><path d="M30.7 16.8v7h-7Z" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>` + gl("M11 18c0-3.6 1.2-5.6 4.4-6", 0.6),

  /* pages inside a subject */
  course:
    sh(17) +
    `<rect x="6" y="33.5" width="36" height="10" rx="3.5" ${f("bl")}/><path d="M12 36h30v5H12a2.5 2.5 0 0 1 0-5Z" ${f("cr")}/><rect x="9" y="24" width="31" height="9.5" rx="3.3" ${f("gn")}/><path d="M14.5 26.4H40v4.7H14.5a2.35 2.35 0 0 1 0-4.7Z" ${f("cr")}/><rect x="6.5" y="15" width="31" height="9" rx="3.2" ${f("or")}/><path d="M12 17.3h25.5v4.4H12a2.2 2.2 0 0 1 0-4.4Z" ${f("cr")}/>` + cap(23, 14.7, 1.25, -6),
  "deep-dive":
    sh(15) +
    `<path d="M10 33h28l3 8a2.5 2.5 0 0 1-2.4 3H9.4A2.5 2.5 0 0 1 7 41Z" ${f("or")}/><circle cx="24" cy="21.5" r="17" ${f("gd")}/><circle cx="24" cy="21.5" r="11.5" ${f("ik")}/><circle cx="24" cy="21.5" r="9.3" ${f("bl")}/>` +
    `<ellipse cx="20.3" cy="22" rx="2.3" ry="2.9" fill="${INK}"/><ellipse cx="27.7" cy="22" rx="2.3" ry="2.9" fill="${INK}"/><circle cx="19.6" cy="20.9" r=".9" fill="#fff"/><circle cx="27" cy="20.9" r=".9" fill="#fff"/>` +
    `<circle cx="9.5" cy="21.5" r="1.5" fill="#a9650f"/><circle cx="38.5" cy="21.5" r="1.5" fill="#a9650f"/><circle cx="24" cy="7" r="1.5" fill="#a9650f"/>` + gl("M11 14.5C13 11 15.5 9 18.5 8", 0.85) + `<circle cx="41" cy="9" r="2.6" ${f("sk")}/><circle cx="44" cy="4" r="1.6" ${f("sk")}/>`,
  lab:
    sh(16) +
    `<path d="M18 5h12v12l10.5 19.5c2 3.6-.3 7-4.2 7H11.7c-3.9 0-6.2-3.4-4.2-7L18 17Z" ${f("sk")}/><path d="M13.5 27.5q5-2.8 10.5 0t10.5 0l5 9.2c1.7 3.1-.1 5.3-3.3 5.3H11.8c-3.2 0-5-2.2-3.3-5.3Z" ${f("te")}/>` +
    `<rect x="15" y="3.3" width="18" height="5" rx="2.5" ${f("cr")}/><circle cx="19" cy="35" r="2.3" fill="#fff" opacity=".8"/><circle cx="27.5" cy="37.5" r="1.6" fill="#fff" opacity=".7"/><circle cx="26" cy="31.5" r="1.3" fill="#fff" opacity=".8"/>` + gl("M20.8 11.5v7l-5 9", 0.8),
  notes:
    sh(15) +
    `<rect x="9" y="4.5" width="31" height="39" rx="6" ${f("rd")}/><path d="M16 4.5h18a6 6 0 0 1 6 6v27a6 6 0 0 1-6 6H16Z" ${f("cr")}/><path d="M22 14h12M22 20.5h12M22 27h7" ${line("#bba67f", 2.2)}/>` +
    `<path d="M6.5 13h6M6.5 21h6M6.5 29h6M6.5 37h6" ${s("gd", 2.9)}/>` + paw(32, 34, 0.75, "#e5603a"),
  papers:
    sh(15) +
    `<rect x="12" y="4" width="28" height="36" rx="5" transform="rotate(7 26 22)" fill="#b9c5d6"/><rect x="7" y="5" width="29" height="38" rx="5.5" ${f("pg")}/>` +
    `<path d="M12 13.8l2 2 3.6-3.8M12 22.3l2 2 3.6-3.8" ${line("#23a065", 2.5)}/><path d="M22 14h9M22 22.5h9M12 31h8" ${line("#a9b5c6", 2.3)}/>` +
    `<path d="M28.5 36l-2 8.5 6.5-3 6.5 3-2-8.5Z" ${f("rd")}/><circle cx="33" cy="33" r="8" ${f("gd")}/>` + star(33, 33.2, 0.95, 'fill="#fff"'),
  problems:
    sh(15) +
    `<path d="M9 14a4 4 0 0 1 4-4h6.2c.9 0 1.3-.9.9-1.7a4.7 4.7 0 1 1 8.3 0c-.4.8 0 1.7.9 1.7H36a4 4 0 0 1 4 4v6.2c0 .9-.9 1.3-1.7.9a4.7 4.7 0 1 0 0 8.3c.8-.4 1.7 0 1.7.9V39a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4Z" ${f("gn")}/>` +
    `<path d="M20.5 21.5l-5 5 5 5M27 21.5l5 5-5 5" ${line("#fff", 2.9)}/>` + gl("M11.5 18c0-3.2 1-4.7 4-5", 0.7),
  flashcards:
    sh(16) +
    `<rect x="17" y="6" width="23" height="31" rx="5" transform="rotate(14 28 21)" ${f("te")}/><rect x="13" y="6" width="23" height="31" rx="5" transform="rotate(3 24 21)" ${f("gd")}/><rect x="7" y="9.5" width="24.5" height="33" rx="5.5" transform="rotate(-7 19 26)" ${f("vi")}/>` + star(19, 26, 1.55, 'fill="#fff"') + gl("M9.3 18.5c-.2-2.8.9-4.5 3.6-5", 0.6),
  sheets:
    sh(15) +
    `<rect x="7.5" y="7" width="33" height="36.5" rx="6.5" ${f("or")}/><rect x="11.5" y="12" width="25" height="27.5" rx="3.2" ${f("cr")}/><path d="M17.5 6.5A3.5 3.5 0 0 1 21 4h6a3.5 3.5 0 0 1 3.5 2.5l1.5 5.5H16Z" ${f("ik")}/><path d="M22 20.5h9.5M22 27h9.5M22 33.5h6" ${line("#bba67f", 2.1)}/><path d="M15.2 20.5l1.4 1.4 2.5-2.7M15.2 27l1.4 1.4 2.5-2.7" ${line("#23a065", 2)}/><circle cx="16.7" cy="33.5" r="1.4" fill="#bba67f"/>`,
  cheatsheets:
    sh(15) +
    `<path d="M8 10a5.5 5.5 0 0 1 5.5-5.5H31L41 14.5V38a5.5 5.5 0 0 1-5.5 5.5h-22A5.5 5.5 0 0 1 8 38Z" ${f("gd")}/><path d="M31 4.5 41 14.5h-6.5A3.5 3.5 0 0 1 31 11Z" fill="#fff3c9"/>` +
    `<path d="M19 20c-2 0-2.5.9-2.5 2.5 0 2.2-.3 3.2-2.2 4 1.9.8 2.2 1.8 2.2 4 0 1.6.5 2.5 2.5 2.5M30 20c2 0 2.5.9 2.5 2.5 0 2.2.3 3.2 2.2 4-1.9.8-2.2 1.8-2.2 4 0 1.6-.5 2.5-2.5 2.5M22 26.5h5" ${line(INK, 2.7)}/>` + gl("M11 14.5c0-4 1-6.5 4.5-6.8", 0.85),

  /* tools on the right */
  topics:
    sh(16) +
    `<rect x="5" y="6.5" width="38" height="36.5" rx="8.5" ${f("cr")}/><circle cx="13.5" cy="15.5" r="3.3" ${f("or")}/><circle cx="13.5" cy="25" r="3.3" ${f("gn")}/><circle cx="13.5" cy="34.5" r="3.3" ${f("bl")}/><path d="M21.5 15.5h14M21.5 25h14M21.5 34.5h9" ${line("#a58f68", 3.2)}/>`,
  listen:
    sh(16) +
    `<path d="M9.7 9.5c0-1.6 1.5-2.2 2.6-1.1l4.5 4.3M38.3 9.5c0-1.6-1.5-2.2-2.6-1.1l-4.5 4.3" ${s("vi", 4)}/><path d="M8 30v-5a16 16 0 0 1 32 0v5" ${s("vi", 4.6)}/>` +
    `<rect x="3.5" y="25" width="11.5" height="17.5" rx="5.5" ${f("or")}/><rect x="33" y="25" width="11.5" height="17.5" rx="5.5" ${f("or")}/>` + gl("M6.4 34v-3.5c0-1.4.5-2.4 1.5-2.9", 0.75) + gl("M35.9 34v-3.5c0-1.4.5-2.4 1.5-2.9", 0.75),
  text:
    sh(16) +
    `<rect x="4" y="7" width="40" height="36" rx="9.5" ${f("bl")}/><path d="M10.5 33.5l6.3-17 6.3 17M12.7 28h8.2" ${line("#fff", 3.5)}/><circle cx="31.5" cy="28.7" r="4.7" ${line("#fff", 3.3)}/><path d="M36.3 23.5v10" ${line("#fff", 3.3)}/>` + gl("M7.3 17.5c0-4.3 1.8-6.8 6-7", 0.6),
  focus:
    sh(16) +
    `<path d="M20.5 23 9 43h30L32 21Z" fill="#ffe48c" opacity=".55"/><rect x="26" y="39.5" width="17" height="4.5" rx="2.25" ${f("ik")}/><path d="M35 41V27l5-9-10-9" ${s("ik", 3.4)}/>` +
    `<path d="M29 4.5c4 2.5 6 7 5 11.5L19.5 25.5c-4-3-5-9-2-13.5S25 4 29 4.5Z" ${f("rd")}/><ellipse cx="21.5" cy="21.5" rx="3.2" ry="6" transform="rotate(-32 21.5 21.5)" fill="#fff3c4"/>` + gl("M19.3 13.5c1.7-3 4-4.9 7-5.7", 0.7),
  bookmark:
    sh(11) + `<path d="M11.5 9.5a5 5 0 0 1 5-5h15a5 5 0 0 1 5 5v32c0 1.7-1.8 2.5-3.1 1.5L24 35.5 14.6 43c-1.3 1-3.1.2-3.1-1.5Z" ${f("rd")}/>` + star(24, 19, 1.45) + gl("M14.5 16v-5.5c0-1.8.8-2.9 2.6-3.1", 0.65),
  done:
    sh(14) + `<path d="M24 3.8l5 3.6 6.2 0 1.9 5.9 5 3.6-1.9 5.9 1.9 5.9-5 3.6-1.9 5.9H29l-5 3.6-5-3.6h-6.2l-1.9-5.9-5-3.6 1.9-5.9-1.9-5.9 5-3.6 1.9-5.9H19Z" ${f("gn")} stroke="url(#ba-gn)" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 23.3l5.7 5.7L32.5 17.7" ${line("#fff", 4.4)}/>`,
  progress:
    sh(17) + `<rect x="5" y="27" width="10" height="16.5" rx="3.6" ${f("bl")}/><rect x="17.5" y="19" width="10" height="24.5" rx="3.6" ${f("gn")}/><rect x="30" y="23" width="10" height="20.5" rx="3.6" ${f("or")}/><path d="M34 23V4.5" ${line("#7d8e9b", 2.6)}/><path d="M34.5 4.5 45 9l-10.5 5Z" ${f("rd")} stroke="url(#ba-rd)" stroke-width="1.5" stroke-linejoin="round"/>` + gl("M7.8 34v-2c0-1.3.5-2 1.5-2.3", 0.7) + gl("M20.3 27v-2c0-1.3.5-2 1.5-2.3", 0.7),
  keys:
    sh(17) + `<rect x="3" y="11" width="42" height="29.5" rx="7.5" ${f("ik")}/><rect x="7" y="15" width="8.5" height="8.5" rx="2.6" ${f("cr")}/><rect x="17.5" y="15" width="8.5" height="8.5" rx="2.6" ${f("cr")}/><rect x="28" y="15" width="13" height="8.5" rx="2.6" ${f("or")}/><rect x="7" y="27" width="8.5" height="8.5" rx="2.6" ${f("te")}/><rect x="17.5" y="27" width="23.5" height="8.5" rx="2.6" ${f("cr")}/>`,
  tv:
    sh(15) + `<path d="M15.5 4.5 21 12M32.5 4.5 27 12" ${s("ik", 2.8)}/><rect x="4" y="10.5" width="40" height="30" rx="9" ${f("rd")}/><path d="M13 40v3.5M35 40v3.5" ${s("ik", 3.4)}/><rect x="8.5" y="15" width="31" height="21" rx="5.5" ${f("cr")}/><path d="M20.5 20.3v10.4c0 1 1.1 1.6 2 1l7.8-5.2c.8-.5.8-1.5 0-2l-7.8-5.2c-.9-.6-2 0-2 1Z" ${f("or")}/>` + gl("M7 18.5c0-3 1.2-4.7 3.8-5", 0.55),
  phone:
    sh(11) + `<rect x="12" y="3.5" width="24" height="40.5" rx="6.5" ${f("ik")}/><rect x="14.8" y="7.5" width="18.4" height="31" rx="3.6" ${f("or")}/>` + paw(24, 22.5, 1.15) + `<path d="M21.5 41.3h5" ${line("#8b9aa5", 1.6)}/>`,
  camera:
    sh(16) + `<path d="M16.5 11.5 18.4 8a3 3 0 0 1 2.6-1.5h6A3 3 0 0 1 29.6 8l1.9 3.5Z" ${f("vi")}/><rect x="4" y="11" width="40" height="31.5" rx="9.5" ${f("pk")}/><circle cx="24" cy="27" r="10" ${f("cr")}/><circle cx="24" cy="27" r="6.7" ${f("vi")}/><circle cx="21.8" cy="24.8" r="1.9" fill="#fff"/><circle cx="37.5" cy="18" r="2" fill="#fff"/>`,
  share:
    sh(16) + `<path d="M13 25 34 13M13 25l21 12" ${line("#7d8e9b", 3.4)}/><circle cx="12.5" cy="25" r="7.5" ${f("or")}/><circle cx="35" cy="12" r="7" ${f("bl")}/><circle cx="35" cy="37" r="7" ${f("gn")}/><ellipse cx="10" cy="22" rx="2.300" ry="1.600" fill="#fff" opacity=".75" transform="rotate(-32 10 22)"/>`,
  archive:
    sh(16) + `<rect x="7" y="17" width="34" height="26" rx="5" ${f("gd")}/><rect x="4" y="8" width="40" height="11.5" rx="4.5" ${f("or")}/><path d="M18.5 27.5h11" ${line("#8a4d0c", 3.6)}/>`,
  sun:
    `<path d="M24 4v5M24 39v5M4 24h5M39 24h5M9.9 9.9l3.5 3.5M34.6 34.6l3.5 3.5M38.1 9.9l-3.5 3.5M13.4 34.6l-3.5 3.5" ${s("gd", 4)}/><circle cx="24" cy="24" r="11" ${f("gd")}/>` + gl("M16.7 21.5c.7-2.3 2.2-3.9 4.5-4.7", 0.9),
  moon:
    `<path d="M38.5 30.5A17 17 0 1 1 20.2 6.2a14 14 0 0 0 18.3 24.3Z" ${f("vi")}/>` + star(34, 12.5, 1.1) + gl("M10.5 24.5c0-4.5 1.8-8.3 5-10.9", 0.6),
} as const;

export type ArtName = keyof typeof ART;
