// Figures for short 153 (the man who posted himself, 1900). Same 512 box and signature as People.ts (feet on y=500, facing right).
// The drawing helpers are passed in, so this file doesn't import People.ts back. `pose` may hold several words, e.g. "bike tag".
type Kit = {
  INK: string; st: string; SKIN: string[]; HAIR: string[];
  pick: <T>(a: T[], k: number) => T;
  leg: (deg: number, x: number, hip: number, w: number, foot: number, cloth: string, boot: string) => string;
  armSeg: (deg: number, x: number, y: number, len: number, sleeve: string, skin: string, w?: number) => string;
  face: (cx: number, cy: number, r: number, skin: string, nose: boolean) => string;
};
type CFig = (L: number, R: number, pose?: string, look?: number) => string;

export const postalFigs = ({ INK, st, SKIN, HAIR, pick, leg, armSeg, face }: Kit): Record<string, CFig> => {
  const has = (p: string | undefined, w: string) => (p ?? "").split(" ").includes(w);
  const bent = (d: string, c: string, w = 27) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 10}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  const hand = (x: number, y: number, s: string) => `<circle cx="${x}" cy="${y}" r="15" fill="${s}" ${st}/>`;
  // a penny red (no portrait, just a crown) and a luggage label
  const stamp = (x: number, y: number, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-20" y="-25" width="40" height="50" fill="#fffaf0" stroke="${INK}" stroke-width="4" stroke-dasharray="6 3"/><rect x="-14" y="-19" width="28" height="38" fill="#c8362c"/><path d="M-9 6 V-7 L-4 0 L0 -10 L4 0 L9 -7 V6 Z" fill="#fffaf0"/></g>`;
  const label = (x: number, y: number, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-58 -20 L-40 -34 H58 V34 H-40 L-58 20 Z" fill="#f3e2b8" ${st}/><circle cx="-44" cy="0" r="6" fill="${INK}"/><path d="M-28 -12 H12 M-28 4 H12 M-28 20 H-2" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${stamp(36, 0, 0.85)}</g>`;
  const shock = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="11" fill="#6a1f24" stroke="${INK}" stroke-width="3"/>`;
  const wheel = (x: number, a: number) => `<circle cx="${x}" cy="424" r="74" fill="none" stroke="${INK}" stroke-width="15"/><circle cx="${x}" cy="424" r="63" fill="none" stroke="#d8d2c4" stroke-width="5"/><g transform="rotate(${a} ${x} 424)">${[0, 30, 60, 90, 120, 150].map((q) => `<path d="M${x - 62} 424 h124" stroke="#8a8a92" stroke-width="3" transform="rotate(${q} ${x} 424)"/>`).join("")}</g><circle cx="${x}" cy="424" r="9" fill="${INK}"/>`;
  const tube = (d: string) => `<path d="${d}" stroke="${INK}" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#2f6a5a" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bike = (dx: number, spin: number) => `<g transform="translate(${dx} 0)">${wheel(210, spin * 3)}${wheel(420, spin * 3)}${tube("M210 424 L262 316 L386 312 L300 424 Z M262 316 L300 424 M420 424 L380 280")}<path d="M382 282 q-4 -22 -40 -20" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M240 304 q26 -14 52 0 l-8 12 h-36 z" fill="#6a4024" ${st}/><circle cx="300" cy="424" r="16" fill="#b8b4a8" ${st}/><path d="M300 424 l18 34 h16" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
  const dog = (L: number, dx: number, tag: boolean) => {
    const c = "#c47a3c", d = "#a8622c", lg = (x: number, a: number, col: string) => `<g transform="rotate(${a} ${x} 420)"><path d="M${x - 13} 412 h26 v72 q14 2 14 16 h-40 z" fill="${col}" ${st}/></g>`;
    return `<g transform="translate(${dx} 0)">${lg(92, -L, d)}${lg(214, L, d)}<path d="M66 392 Q28 372 40 326 Q54 318 60 336 Q62 358 88 368 Z" fill="${c}" ${st}/>${lg(76, L, c)}${lg(198, -L, c)}
      <path d="M58 392 Q58 348 116 350 L190 344 Q236 346 236 396 Q230 436 188 432 L96 434 Q60 430 58 392 Z" fill="${c}" ${st}/><path d="M80 434 l8 14 l10 -12 l10 14 l12 -14 l12 14 l12 -14 l12 12 l10 -14 z" fill="${d}"/>
      <path d="M186 360 L206 292 Q216 262 250 264 L300 282 Q318 290 312 308 L300 322 Q276 334 262 330 L236 388 Z" fill="${c}" ${st}/><path d="M270 316 q18 26 40 6 q-2 22 -20 24 q-18 0 -20 -30 z" fill="${d}" ${st}/><path d="M214 272 q-6 34 14 44 q18 -10 16 -48 z" fill="${d}" ${st}/><circle cx="312" cy="292" r="9" fill="${INK}"/><circle cx="268" cy="286" r="6" fill="${INK}"/>
      <path d="M196 338 L246 358" stroke="#c8362c" stroke-width="13" stroke-linecap="round"/>${tag ? `<path d="M222 354 L170 384" stroke="${INK}" stroke-width="4"/>${label(142, 392, 0.8, 4)}` : ""}</g>`;
  };
  const turnip = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 -66 Q-70 -110 -52 -170 Q-14 -140 -4 -84 Q-6 -160 24 -190 Q52 -140 12 -70 Q50 -130 92 -122 Q74 -70 14 -60 Z" fill="#5f9a4a" ${st}/><path d="M-84 -8 Q-80 -72 0 -72 Q80 -72 84 -8 Q74 56 12 74 Q6 108 -6 126 Q-10 96 -16 74 Q-74 56 -84 -8 Z" fill="#f2e8cf" ${st}/><path d="M-82 -16 Q-78 -70 0 -70 Q78 -70 82 -16 Q40 -34 0 -22 Q-44 -36 -82 -16 Z" fill="#9a4f86"/><path d="M-50 2 h64 M-50 20 h52 M-42 38 h40" stroke="#6a4024" stroke-width="7" stroke-linecap="round" stroke-dasharray="16 7"/>${stamp(46, 16, 0.85, 8)}</g>`;

  return {
    // Reginald Bray. Look 0: 1900, flat cap, tweed and knickerbockers. Look 1: 1932, grey beard, trilby and overcoat.
    // Poses: "tag" (label round his neck), "bike" (wheels his bicycle), "read" (open rule book), "turnip", "point", "wave", "salute"
    "fig-bray": (L, R, pose, k = 0) => {
      const old = k === 1, sk = SKIN[0], coat = old ? "#5a5548" : "#a8743c", dk = old ? "#4a463c" : "#8f6030", hair = old ? "#cfcac0" : HAIR[0];
      const legs = old ? `${leg(R, 270, 330, 32, 500, "#3f4250", "#1a1a1e")}${leg(L, 240, 330, 32, 500, "#4a4e5e", "#1a1a1e")}`
        : [[R, 270, "#7a522a"], [L, 240, dk]].map(([a, x, c]) => `${leg(+a, +x, 330, 26, 500, "#5b7a5a", "#5a3420")}<g transform="rotate(${a} ${x} 330)"><path d="M${+x - 19} 322 h38 l6 76 q-24 18 -50 0 z" fill="${c}" ${st}/></g>`).join("");
      const hat = old ? `<path d="M216 92 Q218 40 240 44 Q260 54 282 42 Q304 48 302 92 Z" fill="#4a4038" ${st}/><path d="M216 78 h86 v14 h-86 z" fill="#1f1a18"/><path d="M194 92 Q256 80 326 92 Q324 106 306 104 Q256 94 208 106 Z" fill="#4a4038" ${st}/>`
        : `<path d="M208 96 Q204 54 258 50 Q306 54 304 88 Z" fill="#8a5f34" ${st}/><path d="M280 86 Q316 82 336 98 Q312 106 280 98 Z" fill="#7a522a" ${st}/><path d="M232 60 L240 92 M264 52 V90" stroke="#d8b070" stroke-width="4" opacity="0.7"/>`;
      const x = has(pose, "bike") ? 1 : 0;
      const front = x ? `${bent("M284 208 L322 262 L384 268", coat)}${hand(392, 266, sk)}`
        : has(pose, "read") ? `<path d="M296 246 L360 226 L424 246 V332 L360 312 L296 332 Z" fill="#a8302a" ${st}/><path d="M302 238 Q334 218 360 232 V308 Q334 298 302 320 Z M360 232 Q386 218 418 238 V320 Q386 298 360 308 Z" fill="#fffaf0" ${st}/><path d="M312 250 l36 -12 M312 268 l36 -12 M312 286 l36 -12 M372 240 l36 10 M372 258 l36 10 M372 276 l36 10" stroke="#8a8478" stroke-width="4"/>${bent("M284 208 L300 290 L326 316", coat)}${hand(334, 320, sk)}`
        : has(pose, "turnip") ? `${bent("M236 210 L272 300 L330 300", dk)}${turnip(392, 226, 0.95)}${bent("M286 208 L312 280 L352 284", coat)}${hand(362, 284, sk)}`
        : has(pose, "point") ? `${bent("M284 208 L356 186 L404 128", coat)}${hand(410, 120, sk)}`
        : has(pose, "wave") ? `${bent("M284 208 L350 194 L366 120", coat)}${hand(368, 108, sk)}`
        : armSeg(-L * 0.8 - 8, 284, 194, 122, coat, sk);
      return `<g>${x ? bike(130, L) : ""}${legs}${has(pose, "turnip") ? "" : armSeg(-R * 0.8, 230, 194, 122, dk, sk)}
        <path d="M200 182 Q256 156 312 182 L322 ${old ? 420 : 344} Q256 ${old ? 436 : 362} 190 ${old ? 420 : 344} Z" fill="${coat}" ${st}/>
        <path d="M236 176 L276 176 L262 262 Z" fill="#fbf8f0" ${st}/><path d="M248 184 h18 l-5 60 l-6 8 l-5 -10 z" fill="${old ? "#3f5a7a" : "#2f6a5a"}"/>
        ${[282, 316].map((y) => `<circle cx="264" cy="${y}" r="6" fill="#3a2414"/>`).join("")}
        <rect x="238" y="142" width="38" height="40" rx="8" fill="${sk}" ${st}/>${face(258, 112, 41, sk, false)}
        <path d="M218 100 q-6 32 8 46 l12 -4 q-8 -18 -4 -44 z" fill="${hair}" ${st}/>${old ? `<path d="M238 134 Q262 146 298 124 Q300 170 268 172 Q240 168 238 134 Z" fill="${hair}" ${st}/>` : `<path d="M272 128 q14 -8 26 0 q-10 10 -26 6 z" fill="${hair}"/>`}
        ${hat}
        ${has(pose, "tag") ? `<path d="M226 180 L252 246 L292 180" stroke="#6a4024" stroke-width="5" fill="none"/>${label(256, 270, 0.92, -4)}` : ""}${front}</g>`;
    },
    // Edwardian postman: navy with red piping, peaked shako, canvas bag. Poses: "knock", "shock", "dog" (walks the terrier on a lead),
    // "salute", "modern" (today's red jacket and cap), "scratch". Looks 2 and 3 wear the flat peaked cap of 1932.
    "fig-postman": (L, R, pose, k = 0) => {
      const mod = has(pose, "modern"), sk = pick(SKIN, k + 1), coat = mod ? "#c8322a" : "#2b3a66", dk = mod ? "#a02620" : "#22305a", tr = mod ? "#3a3f4c" : "#26345c";
      const flat = !mod && k >= 2, sh = has(pose, "shock");
      const hat = mod ? `<path d="M212 92 Q212 50 258 50 Q302 52 302 90 Z" fill="${coat}" ${st}/><path d="M284 86 Q322 84 340 100 Q312 106 284 98 Z" fill="${dk}" ${st}/>`
        : flat ? `<path d="M200 74 Q256 34 314 72 L302 96 H214 Z" fill="${coat}" ${st}/><path d="M212 82 H304 V96 H212 Z" fill="#c8362c" ${st}/><path d="M280 96 Q314 94 330 108 Q306 114 280 106 Z" fill="#16161a" ${st}/>`
          : `<path d="M216 94 L222 34 Q258 22 296 34 L302 94 Z" fill="${coat}" ${st}/><path d="M221 42 Q258 30 297 42 M216 84 H302" stroke="#c8362c" stroke-width="8" fill="none"/><path d="M280 92 Q318 90 336 106 Q308 112 280 104 Z" fill="#16161a" ${st}/><path d="M196 96 Q206 84 222 90 V104 Z" fill="#16161a" ${st}/><circle cx="276" cy="62" r="11" fill="#e8c46a" ${st}/>`;
      const front = has(pose, "knock") ? `${bent("M284 208 L346 204 L372 156", coat)}${hand(378, 146, sk)}${[30, 70, 110].map((a) => `<path d="M402 146 m0 -30 v-34" stroke="#ffe2a0" stroke-width="10" stroke-linecap="round" transform="rotate(${a} 402 146)"/>`).join("")}`
        : has(pose, "dog") ? `<path d="M356 296 Q440 330 ${590} 350" stroke="#6a4024" stroke-width="7" fill="none"/>${bent("M284 208 L304 282 L346 294", coat)}${hand(354, 296, sk)}`
        : has(pose, "salute") ? `${bent("M284 208 L352 196 L312 114", coat)}${hand(306, 104, sk)}`
        : has(pose, "scratch") ? `${bent("M284 208 L356 160 L304 62", coat)}${hand(298, 54, sk)}`
        : sh ? `${bent("M284 208 L346 236 L366 178", coat)}${hand(368, 166, sk)}` : armSeg(-L * 0.8 - 8, 284, 194, 124, coat, sk);
      return `<g>${has(pose, "dog") ? dog(L, 380, true) : ""}${leg(R, 270, 330, 32, 500, tr, "#16161a")}${armSeg(-R * 0.8, 230, 194, 124, dk, sk)}${leg(L, 240, 330, 32, 500, tr, "#16161a")}
        ${mod ? "" : `<path d="M240 344 V480" stroke="#c8362c" stroke-width="5" transform="rotate(${L} 240 330)"/>`}
        <path d="M200 182 Q256 156 312 182 L320 352 Q256 368 192 352 Z" fill="${coat}" ${st}/>
        ${mod ? `<path d="M194 262 H318 V288 H194 Z" fill="#e8ecef"/><path d="M256 172 V360" stroke="${INK}" stroke-width="4"/>` : `<path d="M220 176 Q256 198 296 176 L292 196 Q256 212 224 196 Z" fill="#c8362c" ${st}/>${[226, 260, 294, 328].map((y) => `<circle cx="266" cy="${y}" r="7" fill="#e8c46a" stroke="${INK}" stroke-width="3"/>`).join("")}`}
        <path d="M288 180 L196 312" stroke="${INK}" stroke-width="19"/><path d="M288 180 L196 312" stroke="#d8c090" stroke-width="11"/>
        <path d="M144 304 H232 L238 394 H138 Z" fill="${mod ? "#c8322a" : "#d8c090"}" ${st}/><path d="M144 304 H232 L226 344 H150 Z" fill="${mod ? "#a02620" : "#c4a870"}" ${st}/><path d="M160 304 l8 -26 l30 8 l-4 18 z" fill="#fffaf0" ${st}/>
        <rect x="238" y="142" width="38" height="38" rx="8" fill="${sk}" ${st}/>${face(258, 112, 41, sk, false)}${sh ? `${shock(284, 132)}<path d="M266 88 q12 -8 20 0" stroke="${INK}" stroke-width="5" fill="none"/>` : !mod && !flat ? `<path d="M262 126 Q282 112 306 126 Q294 142 280 134 Q270 142 262 126 Z" fill="${pick(HAIR, k)}" ${st}/>` : ""}
        <path d="M218 100 q-6 30 6 44 l12 -4 q-6 -18 -2 -42 z" fill="${pick(HAIR, k)}"/>${hat}${front}</g>`;
    },
    // Bray's father: waistcoat, watch chain, grey whiskers. Pose "shock". Looks 1 and 2 are the friend and a householder today.
    "fig-father": (L, R, pose, k = 0) => {
      const sh = has(pose, "shock"), sk = SKIN[(k * 3) % 4], sl = ["#f4efe4", "#c9d6dc", "#4f8a8a"][k % 3], vest = ["#5a2f38", "#4a5a42", "#4f8a8a"][k % 3], hair = ["#b9b4ac", "#6a4024", "#2a1e16"][k % 3];
      return `<g>${leg(R, 270, 324, 32, 500, "#454550", "#1a1a1e")}${leg(L, 240, 324, 32, 500, "#50505c", "#1a1a1e")}${sh ? `${bent("M230 208 L176 230 L170 160", sl)}${hand(168, 148, sk)}` : armSeg(-R * 0.8, 230, 192, 122, sl, sk)}
        <path d="M202 182 Q256 158 310 182 L318 340 L256 354 L194 340 Z" fill="${vest}" ${st}/>${k % 3 === 2 ? "" : `<path d="M236 178 H278 L260 250 Z" fill="#fffaf0" ${st}/><path d="M246 186 l24 0 l-11 20 z" fill="#1a1a1e"/><path d="M262 292 Q290 316 306 288" stroke="#e8c46a" stroke-width="6" fill="none"/>${[270, 300, 328].map((y) => `<circle cx="260" cy="${y}" r="5" fill="#e8c46a"/>`).join("")}`}
        <rect x="238" y="142" width="38" height="40" rx="8" fill="${sk}" ${st}/>${face(258, 110, 41, sk, false)}
        <path d="M216 114 Q206 62 252 60 Q298 60 298 88 Q270 76 246 88 L242 ${k % 3 ? 122 : 146} L224 142 Z" fill="${hair}" ${st}/>${k % 3 ? "" : `<path d="M262 126 Q284 110 308 128 Q296 146 282 136 Q270 146 262 126 Z" fill="${hair}" ${st}/>`}
        ${sh ? `${shock(286, 140)}<path d="M264 84 q12 -10 22 -2" stroke="${INK}" stroke-width="5" fill="none"/>${bent("M284 208 L338 232 L346 160", sl)}${hand(347, 148, sk)}` : armSeg(-L * 0.8 - 10, 284, 192, 122, sl, sk)}</g>`;
    },
    // post office clerk, stands behind fig-counter. Pose "shock"
    "fig-clerk": (L, R, pose, k = 0) => { const sh = has(pose, "shock"), sk = SKIN[(k + 2) % 4];
      return `<g>${leg(R, 270, 324, 32, 500, "#3a3a44", "#141416")}${leg(L, 240, 324, 32, 500, "#3a3a44", "#141416")}${bent(sh ? "M230 208 L170 220 L176 140" : "M230 208 L196 270 L250 292", "#f4efe4")}${hand(sh ? 177 : 258, sh ? 128 : 292, sk)}
        <path d="M202 182 Q256 158 310 182 L318 340 L194 340 Z" fill="#3f5a52" ${st}/><path d="M236 178 H278 L260 260 Z" fill="#fffaf0" ${st}/><path d="M244 186 h28 l-13 22 z" fill="#c8362c"/><rect x="238" y="142" width="38" height="40" rx="8" fill="${sk}" ${st}/>${face(258, 110, 41, sk, false)}
        <path d="M216 108 Q210 62 256 62 Q300 62 298 90 Q262 78 240 92 L238 130 L222 130 Z" fill="#2a1e16" ${st}/><circle cx="277" cy="104" r="15" fill="#e8f4f4" fill-opacity="0.35" stroke="#e8c46a" stroke-width="5"/><path d="M262 102 L226 98" stroke="#e8c46a" stroke-width="4"/>
        ${sh ? shock(284, 134) : ""}${bent(sh ? "M284 208 L344 220 L340 140" : "M284 208 L324 270 L292 292", "#f4efe4")}${hand(sh ? 340 : 286, sh ? 128 : 292, sk)}</g>`; },
    // counter with brass scales. The posted things below share its box, so give them the same x, y and size
    "fig-counter": () => `<g><rect x="-250" y="272" width="1012" height="228" fill="#7a4a2a" ${st}/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${-228 + i * 164}" y="312" width="146" height="164" rx="6" fill="#8f5a34" ${st}/><path d="M${-214 + i * 164} 464 V326 H${-96 + i * 164}" stroke="#c08a58" stroke-width="5" fill="none"/>`).join("")}<rect x="-270" y="248" width="1052" height="30" rx="6" fill="#b87a44" ${st}/><path d="M-260 256 H770" stroke="#e8b880" stroke-width="5"/></g>`,
    "fig-scales": () => `<g><path d="M-120 248 h110 l-12 -20 h-86 z" fill="#d9a83e" ${st}/><rect x="-71" y="150" width="12" height="80" fill="#d9a83e" ${st}/><path d="M-138 160 Q-65 130 8 160" stroke="${INK}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M-138 160 Q-65 130 8 160" stroke="#d9a83e" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-166 170 h56 l-10 18 h-36 z M-20 170 h56 l-10 18 h-36 z" fill="#f0c860" ${st}/></g>`,
    "fig-post-hat": () => `<g transform="translate(155 0)"><path d="M-128 238 Q-126 150 -60 150 Q6 150 8 238 Z" fill="#26262c" ${st}/><path d="M-126 216 H6 V236 H-126 Z" fill="#5a1f24"/><path d="M-168 232 Q-60 262 48 232 Q50 250 20 252 H-140 Q-170 250 -168 232 Z" fill="#26262c" ${st}/><path d="M-104 178 q14 -18 38 -18" stroke="#8a8a96" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-10 238 L22 268" stroke="${INK}" stroke-width="4"/>${label(40, 290, 0.85, 6)}</g>`,
    "fig-post-pump": () => `<g transform="translate(100 0)"><g transform="rotate(-10 256 220)"><rect x="150" y="206" width="180" height="24" rx="8" fill="#c8d0d6" ${st}/><rect x="326" y="212" width="66" height="12" fill="#8a929a" ${st}/><rect x="388" y="196" width="20" height="44" rx="8" fill="#26262c" ${st}/><rect x="138" y="202" width="22" height="32" rx="5" fill="#2f6a5a" ${st}/></g><path d="M250 232 L256 270" stroke="${INK}" stroke-width="4"/>${label(270, 292, 0.85, -4)}</g>`,
    "fig-post-seaweed": (L) => `<g>${[[-60, "#4a7a3a"], [-24, "#6a9a3f"], [14, "#3f6a34"], [50, "#7aa84a"], [82, "#4a7a3a"]].map(([x, c], i) => `<path d="M560 236 q${+x} -30 ${+x * 1.1 + 6} -74 q${i % 2 ? 18 : -18} -26 ${+x * 0.3} -52" stroke="${INK}" stroke-width="28" fill="none" stroke-linecap="round"/><path d="M560 236 q${+x} -30 ${+x * 1.1 + 6} -74 q${i % 2 ? 18 : -18} -26 ${+x * 0.3} -52" stroke="${c}" stroke-width="18" fill="none" stroke-linecap="round"/>`).join("")}<path d="M480 250 Q500 214 560 220 Q628 214 644 250 Z" fill="#5a8a3f" ${st}/>${[[500, 262], [600, 264], [634, 270]].map(([x, y]) => `<path d="M${x} ${y} q-9 16 0 20 q9 -4 0 -20 z" fill="#8fd0e0" stroke="${INK}" stroke-width="3"/>`).join("")}${label(556, 296, 0.85, 3)}</g>`,
    // the two size limits: an elephant with a stamp on its side, and a bee carrying a label (drawn above its box, so it flies over the counter)
    "fig-elephant": (L, R) => { const c = "#8f97a6", d = "#747c8c", lg = (x: number, a: number, f: string) => `<g transform="rotate(${a * 0.4} ${x} 330)"><path d="M${x - 36} 310 H${x + 36} L${x + 34} 500 H${x - 38} Z" fill="${f}" ${st}/>${[-22, 0, 22].map((q) => `<path d="M${x + q - 8} 500 q8 -14 16 0" fill="#e8e0d0" stroke="${INK}" stroke-width="3"/>`).join("")}</g>`;
      return `<g>${lg(120, R, d)}${lg(320, L, d)}<path d="M24 220 Q-14 280 0 350" stroke="${INK}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M-10 346 l20 0 l-4 26 l-16 0 z" fill="${INK}"/>${lg(70, L, c)}${lg(276, R, c)}
        <path d="M10 270 Q10 110 190 100 Q360 96 372 250 Q372 370 300 374 L70 378 Q10 366 10 270 Z" fill="${c}" ${st}/>
        <path d="M330 130 Q360 66 436 80 Q500 96 500 176 Q500 230 516 300 Q526 372 566 366 Q586 358 578 336 L602 330 Q616 392 566 404 Q498 410 476 316 Q464 270 440 262 Q350 262 330 130 Z" fill="${c}" ${st}/><path d="M468 262 Q500 316 548 300 Q506 292 492 246 Z" fill="#fffaf0" ${st}/>
        <path d="M356 100 Q286 84 280 180 Q286 262 350 256 Q392 216 384 142 Z" fill="${d}" ${st}/><path d="M350 118 Q306 116 304 184 Q310 232 344 234" stroke="#a8afbc" stroke-width="7" fill="none"/><circle cx="446" cy="150" r="8" fill="${INK}"/><path d="M432 128 q14 -10 28 0" stroke="${INK}" stroke-width="5" fill="none"/>
        ${label(150, 232, 1.35, -4)}</g>`; },
    "fig-bee": () => `<g transform="translate(0 -500)"><ellipse cx="236" cy="120" rx="30" ry="52" fill="#e8f6fa" opacity="0.85" ${st} transform="rotate(-24 236 160)"/><ellipse cx="282" cy="120" rx="30" ry="52" fill="#e8f6fa" opacity="0.85" ${st} transform="rotate(18 282 160)"/><path d="M196 186 l-26 6 l24 12 z" fill="${INK}"/><ellipse cx="256" cy="190" rx="66" ry="46" fill="#f0b82e" ${st}/><path d="M232 148 V232 M260 145 V235" stroke="${INK}" stroke-width="15"/><circle cx="312" cy="184" r="30" fill="#3a2a1c" ${st}/><circle cx="322" cy="178" r="8" fill="#fff"/><circle cx="324" cy="178" r="4" fill="${INK}"/><path d="M316 156 q4 -26 24 -28 M326 160 q14 -18 32 -14" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M250 234 V268" stroke="${INK}" stroke-width="4"/>${label(262, 296, 0.9, 0)}</g>`,
    // the red pillar box
    "fig-pillarbox": () => `<g><rect x="178" y="470" width="156" height="30" fill="#1f1a18" ${st}/><rect x="188" y="140" width="136" height="334" fill="#c8322a" ${st}/><path d="M172 140 Q178 84 256 78 Q334 84 340 140 Z" fill="#c8322a" ${st}/><rect x="168" y="130" width="176" height="24" rx="8" fill="#a82620" ${st}/><rect x="208" y="184" width="96" height="20" rx="4" fill="#1a1012" ${st}/><rect x="214" y="226" width="84" height="74" fill="#fffaf0" ${st}/><path d="M226 246 h60 M226 262 h60 M226 278 h40" stroke="#8a8478" stroke-width="5"/><path d="M202 166 V460" stroke="#e8705f" stroke-width="8"/><path d="M208 320 H304 V450 H208 Z" fill="none" stroke="#a82620" stroke-width="5"/></g>`,
    "fig-terrier": (L, R, pose) => dog(L, 80, has(pose, "tag")),
    // desk with lamp and a few letters
    "fig-desk": () => `<g><path d="M-40 330 H10 V500 H-40 Z M490 330 H540 V500 H490 Z" fill="#6a3f22" ${st}/><rect x="-70" y="296" width="650" height="38" rx="6" fill="#a86a3a" ${st}/><rect x="20" y="334" width="460" height="54" fill="#8a5430" ${st}/><circle cx="250" cy="360" r="8" fill="#e8c46a" ${st}/>
      <circle cx="470" cy="200" r="150" fill="#ffe09a" opacity="0.22"/><path d="M440 296 h64 l-12 -20 h-40 z" fill="#d9a83e" ${st}/><rect x="465" y="196" width="14" height="82" fill="#d9a83e" ${st}/><path d="M414 200 Q424 146 472 142 Q520 146 530 200 Z" fill="#2f7a5a" ${st}/>
      ${[[-30, 284, -6], [40, 286, 4], [120, 284, -3]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x}" y="${y - 12}" width="78" height="20" fill="#fffaf0" ${st}/><rect x="${x + 58}" y="${y - 8}" width="14" height="12" fill="#c8362c"/></g>`).join("")}</g>`,
  };
};
