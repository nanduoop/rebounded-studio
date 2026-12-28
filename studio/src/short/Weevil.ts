// Figures for short 149 (the Saint-Julien weevil trial, France, 1587). Same 512 box and signature as
// People.ts (feet on y=500, facing right). The drawing helpers are passed in, so this file doesn't import People.ts back.
type CFig = (L: number, R: number, pose?: string, look?: number) => string;
interface Kit {
  INK: string; st: string; SKIN: string[]; HAIR: string[]; pick: <T>(a: T[], k: number) => T;
  leg: (deg: number, x: number, hip: number, w: number, foot: number, cloth: string, boot: string) => string;
  armSeg: (deg: number, x: number, y: number, len: number, sleeve: string, skin: string, w?: number) => string;
  face: (cx: number, cy: number, r: number, skin: string, nose: boolean) => string;
}

export const weevilFigs = ({ INK, st, SKIN, HAIR, pick, leg, armSeg, face }: Kit): Record<string, CFig> => {
  // side view, feet at y=0, about 330 wide; `s` is the leg swing in degrees
  const weevil = (x: number, y: number, k = 1, s = 0, body = "#3f9a5a") => {
    const lg = (hx: number, a: number, far: boolean) => `<g transform="rotate(${a} ${hx} -66)"><path d="M${hx} -66 L${hx + (hx < 0 ? -34 : 24)} -84 L${hx + (hx < 0 ? -48 : 40)} -4 h16" stroke="${INK}" stroke-width="${far ? 13 : 16}" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${k})">${lg(-70, -s * 0.6, true)}${lg(-6, s * 0.6, true)}${lg(56, -s * 0.6, true)}
      <path d="M128 -112 Q186 -118 198 -52 Q200 -36 188 -36 Q178 -84 124 -84 Z" fill="#2c6b44" ${st}/><path d="M160 -104 L176 -148 L212 -140" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="214" cy="-139" r="9" fill="${INK}"/>
      <path d="M52 -140 Q104 -150 134 -118 Q142 -80 112 -66 L52 -58 Z" fill="${body}" ${st}/>
      <path d="M66 -148 Q20 -206 -62 -186 Q-138 -160 -142 -92 Q-120 -48 -30 -46 L62 -56 Z" fill="${body}" ${st}/>
      <path d="M62 -112 Q-40 -132 -140 -96" stroke="${INK}" stroke-width="5" fill="none"/><path d="M30 -160 Q-40 -186 -104 -142" stroke="#a8e2a0" stroke-width="11" fill="none" stroke-linecap="round" opacity="0.8"/>
      ${[-96, -58, -20, 18].map((d) => `<circle cx="${d}" cy="-90" r="5" fill="#1f5a38"/><circle cx="${d + 12}" cy="-72" r="4" fill="#1f5a38"/>`).join("")}
      <circle cx="114" cy="-112" r="13" fill="#fffaf0" ${st}/><circle cx="118" cy="-111" r="6" fill="${INK}"/>
      ${lg(-78, s, false)}${lg(-14, -s, false)}${lg(48, s, false)}</g>`;
  };
  const leaf = (x: number, y: number, k: number, a: number, c: string, bitten = false) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 40 Q-26 44 -44 26 L-34 10 L-58 -8 L-34 -22 L-34 -48 L-12 -40 L0 -64 L12 -40 L34 -48 L34 -22 L58 -8 L34 10 L44 26 Q26 44 0 40 Z" fill="${c}" ${st}/><path d="M0 40 V-44 M0 14 L-34 -6 M0 14 L34 -6" stroke="${INK}" stroke-width="3" opacity="0.45"/>
      ${bitten ? `<circle cx="-18" cy="4" r="12" fill="#3a2c1c"/><circle cx="20" cy="-18" r="10" fill="#3a2c1c"/><circle cx="14" cy="22" r="8" fill="#3a2c1c"/>` : ""}</g>`;
  const grapes = (x: number, y: number, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${[[-22, 0], [0, 0], [22, 0], [-12, 18], [12, 18], [0, 36]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="13" fill="#6a3a7a" stroke="${INK}" stroke-width="3.5"/><circle cx="${a - 4}" cy="${b - 4}" r="3.5" fill="#c9a0d6"/>`).join("")}</g>`;
  const ruff = (x: number, y: number, w: number) => `<path d="M${x - w} ${y} ${Array.from({ length: 6 }).map((_, i) => `q${w / 6} ${i % 2 ? 18 : -14} ${w / 3} 0`).join(" ")} q0 18 -${w} 20 q-${w} -2 -${w} -20 z" fill="#fbf8f0" ${st}/>`;
  const quill = (x: number, y: number) => `<path d="M${x} ${y} q34 -40 26 -92 q-36 34 -26 92" fill="#fbf8f0" ${st}/>`;
  // an open book, centred on 0,0
  const openBook = (k: number, x: number, y: number) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-66 -8 Q-34 -26 0 -8 Q34 -26 66 -8 V46 Q34 28 0 46 Q-34 28 -66 46 Z" fill="#f7efd8" ${st}/><path d="M0 -8 V46" stroke="${INK}" stroke-width="4"/>${[6, 18, 30].map((d) => `<path d="M-52 ${d - 6} q20 -8 42 2 M10 ${d - 4} q22 -10 42 -2" stroke="#8a7a5a" stroke-width="3.5" fill="none"/>`).join("")}</g>`;
  const tuft = (x: number, y: number, c = "#9a8648") => `<path d="M${x} ${y} l-14 -34 M${x} ${y} v-44 M${x} ${y} l15 -32" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>`;

  return {
    // green vine weevil, drawn far larger than life
    "fig-weevil": (L, _R, _pose, k = 0) => weevil(244, 498, 1.18, L, pick(["#3f9a5a", "#4aa86a", "#358a62"], k)),
    // the accused in the dock: three weevils looking over the rail
    "fig-weevildock": () => `<g><rect x="70" y="210" width="16" height="150" fill="#4a2c18" ${st}/><rect x="426" y="210" width="16" height="150" fill="#4a2c18" ${st}/><rect x="86" y="262" width="340" height="100" fill="#2e1c10"/>
        ${weevil(116, 352, 0.42, 6)}${weevil(246, 344, 0.48, -5, "#4aa86a")}${weevil(382, 352, 0.42, 4, "#358a62")}
        <path d="M44 346 H468 V500 H44 Z" fill="#8a5630" ${st}/>${[0, 1, 2, 3].map((i) => `<rect x="${62 + i * 101}" y="378" width="84" height="102" rx="5" fill="#a86c3e" ${st}/>`).join("")}<rect x="32" y="330" width="448" height="26" rx="8" fill="#b87a48" ${st}/></g>`,
    // church judge behind a high carved bench with a cross above. Pose "point" = arm out over the court
    "fig-judgebench": (_L, _R, pose) => `<g><path d="M120 500 V70 Q256 -40 392 70 V500 Z" fill="#5a3620" ${st}/><path d="M146 480 V86 Q256 0 366 86 V480 Z" fill="#7a2f3a" ${st}/>
        <path d="M256 14 V92 M232 40 H280" stroke="${INK}" stroke-width="17"/><path d="M256 16 V90 M234 40 H278" stroke="#e8c46a" stroke-width="9"/>
        <path d="M176 340 Q186 232 256 224 Q326 232 336 340 Z" fill="#5a2f6a" ${st}/><path d="M212 236 Q256 292 300 236 L292 340 H220 Z" fill="#fbf8f0" ${st}/><path d="M244 232 h24 v72 h-24 z" fill="#5a2f6a" ${st}/>
        ${face(256, 178, 38, SKIN[0], false)}<path d="M222 194 Q226 236 262 238 Q288 232 290 200 Q272 212 256 206 Q236 210 222 194 Z" fill="#d8d4ca" ${st}/><path d="M212 160 L220 116 Q256 100 292 116 L300 160 Q256 146 212 160 Z" fill="#5a2f6a" ${st}/><circle cx="256" cy="106" r="9" fill="#e8c46a" ${st}/>
        ${pose === "point" ? `<path d="M312 270 L392 282" stroke="${INK}" stroke-width="36" stroke-linecap="round"/><path d="M312 270 L392 282" stroke="#5a2f6a" stroke-width="26" stroke-linecap="round"/><path d="M404 282 h34" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M404 282 h32" stroke="${SKIN[0]}" stroke-width="8" stroke-linecap="round"/><circle cx="406" cy="284" r="14" fill="${SKIN[0]}" ${st}/>` : ""}
        <path d="M70 338 H442 V500 H70 Z" fill="#8a5630" ${st}/>${[0, 1, 2].map((i) => `<path d="M${94 + i * 114} 482 V408 q48 -44 96 0 V482 Z" fill="#6a4024" ${st}/>`).join("")}<rect x="54" y="322" width="404" height="26" rx="8" fill="#b87a48" ${st}/>${quill(132, 324)}<path d="M330 322 h76 v-14 h-76 z M338 308 h62 v-12 h-62 z" fill="#a8324a" ${st}/></g>`,
    // the weevils' lawyer: black gown, white ruff, flat cap. Poses: "argue", "bible", "refuse"
    "fig-lawyer": (L, R, pose) => {
      const skin = SKIN[1], gown = "#22242e";
      return `<g>${leg(R, 270, 380, 26, 500, "#3a3a44", "#141416")}${leg(L, 240, 380, 26, 500, "#44444e", "#141416")}${armSeg(pose === "refuse" ? 26 : -R * 0.6, 230, 200, 124, gown, skin, 34)}
        <path d="M200 196 Q256 168 312 196 L336 330 L350 462 Q256 484 162 462 L176 330 Z" fill="${gown}" ${st}/><path d="M238 196 L230 470 M276 196 L284 470" stroke="#8a6a34" stroke-width="9"/><path d="M256 206 V474" stroke="#0e0f16" stroke-width="5"/>
        ${face(258, 122, 40, skin, false)}<path d="M236 138 Q240 184 274 184 Q300 176 298 142 Q278 152 262 144 Z" fill="${HAIR[0]}" ${st}/><path d="M274 150 q12 5 20 -1" stroke="#f1c9a2" stroke-width="5" fill="none"/><path d="M220 108 q-6 28 8 44 l10 -4 q-8 -16 -4 -40 z" fill="${HAIR[0]}"/>${ruff(258, 180, 52)}
        <path d="M200 104 Q190 72 226 64 Q262 48 306 68 Q330 84 312 104 Q256 88 200 104 Z" fill="#16171f" ${st}/>
        ${pose === "argue" ? armSeg(-148, 288, 204, 96, gown, skin, 34) : pose === "refuse" ? `${armSeg(-94, 288, 210, 90, gown, skin, 34)}<path d="M388 184 v44" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M388 184 v44" stroke="${skin}" stroke-width="14" stroke-linecap="round"/>` : pose === "bible" ? `${armSeg(-66, 288, 208, 78, gown, skin, 34)}${openBook(0.95, 384, 222)}` : armSeg(-L * 0.6 - 8, 288, 204, 124, gown, skin, 34)}</g>`;
    },
    // 1580s villager: jerkin, breeches, felt hat. Poses: "fist", "pray", "offer"
    "fig-winegrower": (L, R, pose, k = 0) => {
      const skin = pick(SKIN, k), coat = pick(["#a8623a", "#4a6a7a", "#7a7a3a", "#8a3f3a"], k), hair = pick(HAIR, k + 1), hat = pick(["#4a3426", "#2f3a4a", "#6a5230"], k);
      const hose = (d: number, x: number) => leg(d, x, 330, 28, 500, "#d8c9a4", "#3a2a1c") + `<g transform="rotate(${d} ${x} 330)"><rect x="${x - 24}" y="322" width="48" height="76" rx="20" fill="#5a4636" ${st}/></g>`;
      return `<g>${hose(R, 272)}${hose(L, 238)}${armSeg(pose === "pray" ? -58 : -R * 0.8, 232, 194, pose === "pray" ? 88 : 122, "#efe6cf", skin)}
        <path d="M204 188 Q256 164 308 188 L304 292 L326 356 Q256 374 186 356 L208 292 Z" fill="${coat}" ${st}/><rect x="206" y="284" width="100" height="16" fill="#3a2a1c"/><path d="M256 180 V284" stroke="${INK}" stroke-width="4"/>
        ${face(258, 120, 40, skin, pose === "fist")}<path d="M220 112 q-6 28 8 44 l10 -4 q-8 -16 -4 -40 z" fill="${hair}"/>${k % 2 ? `<path d="M238 136 Q242 176 272 176 Q298 168 296 138 Q276 148 262 140 Z" fill="${hair}" ${st}/>` : ""}<path d="M226 174 L258 200 L290 174 L280 164 H238 Z" fill="#fbf8f0" ${st}/>
        <path d="M194 100 Q222 94 224 56 Q258 34 292 56 Q298 92 324 98 Q258 116 194 100 Z" fill="${hat}" ${st}/>
        ${pose === "fist" ? armSeg(-146, 284, 198, 98, "#efe6cf", skin) : pose === "pray" ? armSeg(-112, 284, 214, 66, "#efe6cf", skin) : pose === "offer" ? armSeg(-78, 284, 200, 100, "#efe6cf", skin) : armSeg(-L * 0.8 - 8, 284, 194, 122, "#efe6cf", skin)}</g>`;
    },
    // 1580s village woman: white coif, laced bodice, apron. Poses: "fist", "pray"
    "fig-winegrowerwoman": (L, R, pose, k = 0) => {
      const skin = pick(SKIN, k + 3), dress = pick(["#7a3f5a", "#3f6a5a", "#a8703a"], k);
      return `<g><g transform="skewX(${(L - R) * 0.15})" style="transform-origin:256px 498px"><path d="M256 252 C186 296 166 420 150 494 L362 494 C346 420 326 296 256 252 Z" fill="${dress}" ${st}/><path d="M260 268 C296 320 314 400 320 470 L232 470 Z" fill="#f1ead8" ${st}/></g>
        ${armSeg(pose === "pray" ? -58 : -R * 0.6, 234, 198, pose === "pray" ? 82 : 110, "#efe6cf", skin, 24)}<path d="M214 188 Q256 168 300 188 L300 278 H212 Z" fill="${dress}" ${st}/><path d="M236 180 H278 L270 232 H244 Z" fill="#fbf8f0" ${st}/>
        ${face(258, 130, 36, skin, pose === "fist")}<path d="M212 152 Q196 76 260 76 Q308 78 300 116 Q264 98 240 122 L236 166 Q218 166 212 152 Z" fill="#fbf8f0" ${st}/>
        ${pose === "fist" ? armSeg(-142, 284, 200, 92, "#efe6cf", skin, 24) : pose === "pray" ? armSeg(-112, 284, 214, 62, "#efe6cf", skin, 24) : armSeg(-L * 0.6 - 10, 284, 198, 110, "#efe6cf", skin, 24)}</g>`;
    },
    // priest leading a procession with a tall cross
    "fig-crossbearer": (L, R) => `<g>${leg(R, 268, 400, 26, 500, "#2a2a32", "#141416")}${leg(L, 242, 400, 26, 500, "#34343e", "#141416")}${armSeg(-54, 232, 200, 92, "#fbf8f0", SKIN[3], 34)}
        <path d="M204 194 Q256 168 308 194 L344 476 H168 Z" fill="#2a2a32" ${st}/><path d="M204 194 Q256 168 308 194 L326 382 Q256 398 186 382 Z" fill="#fbf8f0" ${st}/><path d="M232 186 L226 384 M280 186 L286 384" stroke="#c9a04a" stroke-width="15"/>
        ${face(258, 126, 40, SKIN[3], false)}<path d="M216 128 Q212 78 260 78 Q306 80 300 108 Q262 96 240 112 L234 146 Z" fill="${HAIR[3]}" ${st}/>
        <rect x="344" y="-40" width="14" height="440" fill="#c9a04a" ${st}/><path d="M308 4 h86 v18 h-86 z M342 -52 h18 v106 h-18 z" fill="#e8c46a" ${st}/>${armSeg(-72, 286, 204, 72, "#fbf8f0", SKIN[3], 34)}</g>`,
    // a wide row of staked vines with grapes. Pose "eaten" = holed brown leaves, few grapes, weevils on them
    "fig-vinerow": (_L, _R, pose) => {
      const xs = Array.from({ length: 11 }).map((_, i) => -560 + i * 160), bad = pose === "eaten", g = bad ? ["#a8924a", "#8a7a3a", "#7a8a42"] : ["#4a8a42", "#5a9a4a", "#3f7a3a"];
      return `<g><path d="M-680 500 Q-600 472 -500 480 T-180 480 T140 480 T460 480 T780 480 T1100 480 Q1220 476 1250 500 Q256 526 -680 500 Z" fill="#6a4a2e" stroke="${INK}" stroke-width="4"/>
        <path d="M-640 300 H1120" stroke="#6a5030" stroke-width="7"/>
        ${xs.map((x, i) => `<rect x="${x - 6}" y="216" width="13" height="272" fill="#8a6238" ${st}/><path d="M${x + 12} 488 Q${x - 16} 420 ${x + 14} 370 Q${x + 34} 320 ${x + 4} 280" stroke="${INK}" stroke-width="20" fill="none"/><path d="M${x + 12} 488 Q${x - 16} 420 ${x + 14} 370 Q${x + 34} 320 ${x + 4} 280" stroke="#6a4a30" stroke-width="12" fill="none"/>
          ${leaf(x - 52, 306, 0.95, -20, g[i % 3], bad)}${leaf(x + 58, 296, 1, 18, g[(i + 1) % 3], bad)}${leaf(x + 2, 262, 1, 4, g[(i + 2) % 3], bad && i % 2 === 0)}${leaf(x + 40, 366, 0.8, 40, g[i % 3], bad)}${bad && i % 3 ? "" : grapes(x - 30, 352, 1.05)}
          ${bad && i % 2 ? weevil(x + 16, 262, 0.34, 8) : ""}`).join("")}</g>`;
    },
    // extreme close-up: a weevil on a vine leaf with a grain of rice for scale
    "fig-leafscale": (L) => `<g><path d="M-70 470 Q-20 420 40 372" stroke="${INK}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M-70 470 Q-20 420 40 372" stroke="#6a8a3a" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M30 380 Q-60 330 -40 230 Q-10 250 14 236 Q-14 150 60 90 Q96 130 128 122 Q150 40 262 20 Q276 78 318 92 Q380 50 462 96 Q444 150 474 178 Q560 200 566 290 Q520 300 512 334 Q520 410 440 452 Q404 424 372 436 Q330 500 236 486 Q220 446 176 440 Q90 460 30 380 Z" fill="#5a9a4a" ${st}/>
        <path d="M30 380 Q250 330 520 290 M150 352 Q190 220 250 60 M150 352 Q240 420 260 470 M290 324 Q380 230 446 120 M300 324 Q380 390 430 432" stroke="#3f7a3a" stroke-width="9" fill="none" stroke-linecap="round"/>
        ${[[60, 200, 24], [486, 246, 22], [318, 446, 20], [350, 118, 18]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#4a3a24" ${st}/>`).join("")}${weevil(196, 316, 1.0, L)}
        <g transform="translate(-150 62) rotate(-6 392 330)"><ellipse cx="392" cy="322" rx="112" ry="34" fill="#fbf6e6" ${st}/><path d="M316 312 Q390 292 460 312" stroke="#d8ccaa" stroke-width="6" fill="none"/></g></g>`,
    // sheep and hen for the creation scene
    "fig-sheep": (L, R) => `<g>${[[170, L], [214, R], [310, R], [350, L]].map(([x, d]) => `<rect x="${x - 10}" y="392" width="20" height="106" rx="6" fill="#4a3e38" ${st} transform="rotate(${d * 0.7} ${x} 392)"/>`).join("")}<path d="M140 380 Q96 340 130 296 Q140 246 194 256 Q230 222 272 250 Q324 226 350 268 Q402 280 386 332 Q396 392 336 398 Q250 420 186 402 Q150 404 140 380 Z" fill="#f4eedd" ${st}/>
        <path d="M352 250 Q376 214 416 232 L452 286 Q446 312 414 306 Q366 312 352 250 Z" fill="#4a3e38" ${st}/><path d="M362 244 l-26 14 l26 14 z" fill="#4a3e38" ${st}/><circle cx="406" cy="256" r="6" fill="#fffaf0"/></g>`,
    "fig-hen": (L, R) => `<g><path d="M236 420 l${L * 0.7} 76 h26 M276 420 l${R * 0.7} 76 h26" stroke="#d9822b" stroke-width="12" fill="none"/><path d="M130 270 Q96 220 120 190 Q170 210 200 282 Q262 300 296 214 Q312 172 348 184 Q384 200 372 252 Q386 430 256 436 Q150 432 130 270 Z" fill="#b8623a" ${st}/><path d="M190 316 Q250 300 290 344 Q240 396 190 316 Z" fill="#8a4426" ${st}/><path d="M326 182 q0 -34 18 -20 q10 -24 20 0 q20 -8 10 26 z" fill="#c8412a" ${st}/><path d="M374 214 l34 12 l-34 14 z" fill="#f0b52e" ${st}/><circle cx="352" cy="214" r="6" fill="${INK}"/></g>`,
    // the first man, dressed in leaves
    "fig-firstman": (L, R) => `<g>${leg(R, 270, 330, 32, 500, SKIN[1], SKIN[1])}${leg(L, 240, 330, 32, 500, SKIN[1], SKIN[1])}${armSeg(-R * 0.8, 232, 194, 124, SKIN[1], SKIN[1])}<path d="M206 188 Q256 164 306 188 L322 372 H190 Z" fill="#4a8a42" ${st}/>${[[222, 220], [286, 224], [254, 258], [216, 296], [294, 300], [254, 332], [212, 366], [300, 368], [256, 382]].map(([x, y], i) => leaf(x, y, 0.75, i * 47, i % 2 ? "#5a9a4a" : "#3f7a3a")).join("")}
        ${face(258, 120, 40, SKIN[1], false)}<path d="M214 150 Q196 66 262 66 Q310 68 300 104 Q268 90 242 108 L240 156 Z" fill="${HAIR[2]}" ${st}/>${armSeg(-L * 0.8 - 14, 284, 194, 124, SKIN[1], SKIN[1])}</g>`,
    // the land offered to the weevils: fenced plot with a sign. Pose "barren" = dry cracked soil and a dead shrub
    "fig-weevilplot": (_L, _R, pose) => {
      const dry = pose === "barren", posts = Array.from({ length: 8 }).map((_, i) => -190 + i * 126);
      return `<g><path d="M-260 500 L-170 372 H690 L780 500 Q256 536 -260 500 Z" fill="${dry ? "#c9a468" : "#7f9a4a"}" ${st}/>
        ${dry ? `<path d="M-120 470 l60 -30 l40 20 l70 -36 M120 494 l50 -46 l70 16 l40 -40 M400 488 l46 -40 l66 12 l50 -36 M600 470 l40 -30" stroke="#8a6a3a" stroke-width="7" fill="none"/>${tuft(-60, 420)}${tuft(330, 420)}${tuft(560, 496)}<path d="M610 440 q-8 -70 -4 -120 M607 390 l-46 -48 M607 366 l42 -56 M606 340 l-20 -46" stroke="${INK}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M610 440 q-8 -70 -4 -120 M607 390 l-46 -48 M607 366 l42 -56 M606 340 l-20 -46" stroke="#8a6a4a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M60 452 q20 -26 48 -10 q24 12 6 24 h-50 z" fill="#a8a08e" ${st}/>`
          : `${[-90, 20, 390, 520, 640].map((x, i) => `<path d="M${x} 440 v-50" stroke="#6a4a30" stroke-width="13"/><circle cx="${x}" cy="${358 - (i % 2) * 12}" r="${44 + (i % 3) * 7}" fill="${["#4a8a42", "#5a9a4a", "#3f7a3a"][i % 3]}" ${st}/>`).join("")}<path d="M330 396 q-30 40 20 60 q40 20 10 60" stroke="#7fb4c9" stroke-width="20" fill="none"/>`}
        ${posts.map((x) => `<rect x="${x}" y="446" width="15" height="70" fill="#a87a48" ${st}/>`).join("")}<path d="M-200 470 H708" stroke="${INK}" stroke-width="17"/><path d="M-200 470 H708" stroke="#b88a52" stroke-width="9"/>
        <rect x="204" y="350" width="17" height="152" fill="#6a4a2e" ${st}/><rect x="92" y="250" width="240" height="112" rx="6" fill="#d8b478" ${st}/><text x="212" y="296" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="36" fill="${INK}">FOR THE</text><text x="212" y="340" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="40" fill="${INK}">WEEVILS</text></g>`;
    },
    // the court record on a table, last page torn out. Pose "crumbs" = nibbled edge, scraps and a weevil on the page
    "fig-lastpage": (_L, _R, pose) => `<g><path d="M-60 372 H572 V404 H-60 Z" fill="#8a5630" ${st}/><rect x="-30" y="404" width="30" height="98" fill="#6a4024" ${st}/><rect x="512" y="404" width="30" height="98" fill="#6a4024" ${st}/>
        <path d="M34 366 L74 196 H438 L478 366 Z" fill="#6a2f2a" ${st}/><path d="M52 354 L88 200 Q176 176 256 206 L256 360 Q150 330 52 354 Z" fill="#f7efd8" ${st}/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${102 - i * 7} ${230 + i * 24} Q170 ${212 + i * 24} 236 ${234 + i * 25}" stroke="#7a6a4a" stroke-width="6" fill="none"/>`).join("")}
        ${pose === "crumbs" ? `<path d="M256 206 q26 -10 40 4 q-10 22 8 34 q-22 12 -6 34 q-24 10 -10 34 q-20 10 -6 34 L256 360 Z" fill="#f7efd8" ${st}/>${[[330, 250], [372, 300], [342, 334], [412, 262], [420, 340]].map(([x, y], i) => `<path d="M${x} ${y} l18 -8 l12 12 l-14 14 z" fill="#f7efd8" stroke="${INK}" stroke-width="3" transform="rotate(${i * 40} ${x} ${y})"/>`).join("")}${weevil(360, 318, 0.46, 8)}`
        : `<path d="M256 206 l26 -8 l-8 26 l16 22 l-14 26 l16 24 l-14 28 l10 26 L256 360 Z" fill="#f7efd8" ${st}/><text x="376" y="318" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="112" fill="#e8c46a">?</text>`}
        ${quill(502, 372)}<path d="M482 372 h44 l-6 -30 h-32 z" fill="#2a2a38" ${st}/><rect x="-32" y="306" width="24" height="64" fill="#fbf8f0" ${st}/><circle cx="-20" cy="284" r="46" fill="#ffd27a" opacity="0.3"/><path d="M-20 262 q16 24 0 42 q-16 -18 0 -42 z" fill="#ffb83a" stroke="#c8712a" stroke-width="3"/></g>`,
  };
};
