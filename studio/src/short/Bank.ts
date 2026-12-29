// Figures for short 150 (the Bank of England sewer man, 1836). Same 512 box and signature as People.ts
// (feet on y=500, facing right). The drawing helpers are passed in, so this file doesn't import People.ts back.
type CFig = (L: number, R: number, pose?: string, look?: number) => string;
interface Kit {
  INK: string; st: string; SKIN: string[]; HAIR: string[]; pick: <T>(a: T[], k: number) => T;
  leg: (deg: number, x: number, hip: number, w: number, foot: number, cloth: string, boot: string) => string;
  armSeg: (deg: number, x: number, y: number, len: number, sleeve: string, skin: string, w?: number) => string;
  face: (cx: number, cy: number, r: number, skin: string, nose: boolean) => string;
}

export const bankFigs = ({ INK, st, SKIN, HAIR, pick, leg, armSeg, face }: Kit): Record<string, CFig> => {
  // lantern hanging from a hand at x,y, with its own pool of light
  const lantern = (x: number, y: number, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="58" r="150" fill="#ffd070" opacity="0.16"/><circle cx="0" cy="58" r="80" fill="#ffdc8a" opacity="0.3"/>
    <path d="M-16 24 Q0 -14 16 24" stroke="${INK}" stroke-width="6" fill="none"/><path d="M-22 26 H22 L28 40 H-28 Z M-28 84 H28 V96 H-28 Z" fill="#4a4038" ${st}/><rect x="-23" y="40" width="46" height="44" fill="#ffe9a8" ${st}/><path d="M0 78 Q-12 64 0 46 Q12 64 0 78 Z" fill="#f08a2a"/></g>`;
  const scrawl = (x: number, y: number, w: number, n: number, gap: number, sw = 4) => Array.from({ length: n }).map((_, i) =>
    `<path d="M${x} ${y + i * gap} q${w * 0.1} -${gap * 0.5} ${w * 0.2} 0 t${w * 0.2} 0 t${w * 0.2} 0 t${w * (i === n - 1 ? 0.05 : 0.3)} 0" stroke="#4a3a6a" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`).join("");
  const letterAt = (x: number, y: number, k: number, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-46 -58 H46 V58 H-46 Z" fill="#fbf3dc" ${st}/><path d="M-46 -16 H46 M-46 22 H46" stroke="#cbb98e" stroke-width="3"/>${scrawl(-34, -36, 68, 5, 18)}</g>`;
  const bar = (x: number, y: number, c = "#e8b03a") => `<path d="M${x} ${y} L${x + 12} ${y - 42} H${x + 84} L${x + 96} ${y} Z" fill="${c}" ${st}/><path d="M${x + 22} ${y - 31} H${x + 66}" stroke="#fff0b0" stroke-width="7" stroke-linecap="round"/>`;
  // bust shared by the man on his feet and the man coming through the floor
  const sewerHead = (cap: boolean) => `${face(258, 124, 40, SKIN[1], false)}<path d="M222 134 Q222 176 256 180 Q296 178 296 146 Q276 156 262 148 Q240 152 222 134 Z" fill="${HAIR[2]}" ${st}/><path d="M272 153 q12 5 20 -1" stroke="#f1c9a2" stroke-width="5" fill="none"/>
    <path d="M218 112 q-6 28 8 44 l10 -4 q-8 -16 -4 -40 z" fill="${HAIR[2]}"/>${cap ? `<path d="M208 108 Q206 60 260 60 Q304 62 304 100 L334 106 Q336 118 318 118 Q256 98 208 108 Z" fill="#5a6a4a" ${st}/>` : `<path d="M216 116 Q214 74 262 74 Q300 78 300 106 Q264 92 216 116 Z" fill="${HAIR[2]}" ${st}/>`}`;
  const sewerTorso = `<path d="M202 190 Q256 164 310 190 L318 350 H194 Z" fill="#c9b48a" ${st}/><path d="M222 184 L230 236 H284 L292 184" stroke="#6a4226" stroke-width="12" fill="none"/><path d="M222 232 H292 L306 384 H206 Z" fill="#8a5630" ${st}/><path d="M228 180 Q256 204 288 180 L280 204 L256 214 L236 204 Z" fill="#b8402e" ${st}/>`;

  return {
    // Bank director, 1830s: tailcoat, high collar, cravat, light trousers. Poses: "lantern", "listen", "read", "laugh", "shock", "pay", "down"
    "fig-director": (L, R, pose, k = 0) => {
      const skin = pick(SKIN, k), coat = pick(["#2f3d5c", "#4a2f3a", "#2f4a3e", "#3a3340"], k), vest = pick(["#c89a3a", "#a8483a", "#7a8a5a", "#5a7a9a"], k), hair = pick(["#8a8a88", "#5a3a22", "#e0dcd2", "#2a1e16"], k);
      const bowed = pose === "down" || pose === "listen" || pose === "read";
      const head = `<g transform="${bowed ? "rotate(12 256 168)" : pose === "laugh" ? "rotate(-12 256 168)" : ""}"><rect x="238" y="138" width="38" height="44" rx="8" fill="${skin}" ${st}/>${face(258, 112, 41, skin, false)}
        ${pose === "laugh" ? `<path d="M266 124 q14 4 26 -4 q0 24 -14 22 q-12 -2 -12 -18 z" fill="#6a1f24" ${st}/>` : pose === "shock" ? `<ellipse cx="280" cy="132" rx="8" ry="12" fill="#6a1f24" ${st}/><circle cx="276" cy="104" r="11" fill="#fffaf0" ${st}/><circle cx="279" cy="105" r="5" fill="${INK}"/>` : ""}
        <path d="M216 116 Q208 62 260 62 Q302 64 300 96 Q276 84 246 92 Q244 124 246 150 L228 158 Q214 144 216 116 Z" fill="${hair}" ${st}/></g>`;
      const front = pose === "lantern" ? `${lantern(392, 178)}${armSeg(-92, 288, 206, 86, coat, skin, 28)}`
        : pose === "listen" ? `<path d="M288 212 L338 236 L312 150" stroke="${INK}" stroke-width="36" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M288 212 L338 236 L312 150" stroke="${coat}" stroke-width="26" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="308" cy="140" r="15" fill="${skin}" ${st}/>`
        : pose === "read" ? `${armSeg(-78, 286, 210, 74, coat, skin, 28)}${letterAt(386, 206, 0.95, 8)}`
        : pose === "laugh" ? `${armSeg(-104, 288, 208, 84, coat, skin, 28)}${letterAt(400, 176, 0.72, -14)}`
        : pose === "shock" ? armSeg(-148, 288, 204, 92, coat, skin, 28)
        : pose === "pay" ? `<path d="M352 226 Q336 292 394 296 Q452 292 434 226 Q412 206 394 214 Q372 206 352 226 Z" fill="#c9a468" ${st}/><path d="M368 220 H420" stroke="#7a2f2a" stroke-width="11"/><path d="M378 218 l-10 -28 h50 l-10 28 z" fill="#c9a468" ${st}/><circle cx="394" cy="258" r="17" fill="#e8b03a" ${st}/>${armSeg(-84, 288, 206, 76, coat, skin, 28)}`
        : pose === "down" ? armSeg(-40, 286, 200, 118, coat, skin, 28) + `<path d="M368 298 l16 24" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>`
        : armSeg(-L * 0.8 - 8, 284, 194, 132, coat, skin, 28);
      return `<g>${leg(R, 270, 330, 32, 500, "#b8ae98", "#1a1a1e")}${armSeg(pose === "shock" ? 60 : -R * 0.8, 230, 194, 126, coat, skin, 28)}<path d="M196 300 L176 424 L226 416 L246 320 Z" fill="${coat}" ${st}/>${leg(L, 240, 330, 32, 500, "#cbc1aa", "#1a1a1e")}
        <path d="M198 186 Q256 160 314 186 L308 330 Q256 350 204 330 Z" fill="${coat}" ${st}/><path d="M238 184 H288 L300 330 Q276 340 248 336 Z" fill="${vest}" ${st}/>${[226, 256, 286].map((y) => `<circle cx="272" cy="${y}" r="4.5" fill="#fff0c0"/>`).join("")}<path d="M250 306 q24 20 46 0" stroke="#ffe08a" stroke-width="5" fill="none"/>
        <path d="M232 178 Q256 152 292 176 L276 222 H250 Z" fill="#fbf8f0" ${st}/>${head}${front}</g>`;
    },
    // the sewer man: flat cap, shirt, leather apron, high boots. Poses: "lantern", "knock" (lantern, then raps upward once he stops), "push" (both arms up), "cap" (cap off)
    "fig-sewerman": (L, R, pose) => {
      const boot = (d: number, x: number) => leg(d, x, 340, 34, 500, "#4a4a42", "#2a2018") + `<g transform="rotate(${d} ${x} 340)"><rect x="${x - 20}" y="410" width="40" height="70" rx="6" fill="#3a2a1e" ${st}/></g>`;
      const sl = "#c9b48a", sk = SKIN[1];
      const knocking = pose === "knock" && L === 0; // he has stopped walking: rap on the boards with a pole
      return `<g>${boot(R, 272)}${pose === "push" || knocking ? "" : armSeg(-R * 0.8, 230, 200, 120, sl, sk, 28)}${boot(L, 238)}${sewerTorso}${sewerHead(pose !== "cap")}
        ${pose === "push" ? armSeg(-172, 226, 206, 158, sl, sk, 28) + armSeg(-188, 292, 206, 158, sl, sk, 28)
          : pose === "cap" ? `${armSeg(-66, 288, 212, 72, sl, sk, 28)}<path d="M330 268 Q330 222 380 224 Q420 226 420 260 L446 268 Q444 280 426 278 Q376 262 330 268 Z" fill="#5a6a4a" ${st}/>`
          : pose === "lantern" || pose === "knock" ? `${knocking ? `<path d="M196 128 V-122" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M196 128 V-122" stroke="#a87444" stroke-width="11" stroke-linecap="round"/>${armSeg(164, 222, 212, 96, sl, sk, 28)}` : ""}${lantern(388, 230)}${armSeg(-78, 288, 210, 84, sl, sk, 28)}` : armSeg(-L * 0.8 - 8, 286, 200, 120, sl, sk, 28)}</g>`;
    },
    // the square hole in the vault floor, boards thrown back
    "fig-hatch": () => `<g><path d="M96 500 L150 412 H362 L416 500 Z" fill="#120d0b" ${st}/><path d="M112 474 L150 412 H362 L400 474 Z" fill="#5a3a24" opacity="0.55"/><circle cx="256" cy="470" r="96" fill="#ffd070" opacity="0.22"/>
        <path d="M96 500 L40 372 L84 356 L150 412 Z" fill="#a87444" ${st}/><path d="M66 366 L124 464" stroke="${INK}" stroke-width="5"/><path d="M416 500 L486 392 L444 364 L362 412 Z" fill="#9a6a40" ${st}/><path d="M464 378 L390 458" stroke="${INK}" stroke-width="5"/>
        ${[[56, 384], [74, 374], [474, 396], [452, 382]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#d8dde2" stroke="${INK}" stroke-width="3"/>`).join("")}</g>`,
    // the sewer man out of the hole to the waist, cap raised. Stand it on the same spot as fig-hatch
    "fig-hatchman": () => `<g><g transform="translate(0 112)">${armSeg(38, 226, 206, 104, "#c9b48a", SKIN[1], 28)}${sewerTorso}${sewerHead(false)}<path d="M288 212 L352 188 L352 112" stroke="${INK}" stroke-width="36" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M288 212 L352 188 L352 112" stroke="#c9b48a" stroke-width="26" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="352" cy="98" r="15" fill="${SKIN[1]}" ${st}/><path d="M304 88 Q304 42 354 44 Q394 46 394 80 L420 88 Q418 100 400 98 Q350 82 304 88 Z" fill="#5a6a4a" ${st}/></g>
        <path d="M84 500 L104 470 H408 L428 500 Z" fill="#a87444" ${st}/><path d="M190 470 L182 500 M322 470 L330 500" stroke="${INK}" stroke-width="5"/></g>`,
    // dust and splinters kicked up where the boards are knocked from below
    "fig-knock": () => `<g>${[-60, -34, 0, 34, 60].map((a) => `<path d="M256 486 m0 -40 v-74" stroke="#ffe2a0" stroke-width="15" stroke-linecap="round" transform="rotate(${a} 256 486)"/>`).join("")}<ellipse cx="256" cy="490" rx="120" ry="16" fill="#e8cfa0" opacity="0.6"/></g>`,
    // a pallet of gold bars
    "fig-goldstack": () => `<g><circle cx="256" cy="380" r="210" fill="#ffd870" opacity="0.14"/><rect x="40" y="474" width="432" height="26" fill="#6a4226" ${st}/>${[0, 1, 2, 3].map((i) => bar(58 + i * 100, 474)).join("")}${[0, 1, 2].map((i) => bar(108 + i * 100, 432, "#f2c04a")).join("")}${[0, 1].map((i) => bar(158 + i * 100, 390)).join("")}${bar(208, 348, "#f2c04a")}</g>`,
    // directors' desk: leather top, inkwell, candle
    "fig-bankdesk": () => `<g><circle cx="404" cy="262" r="120" fill="#ffd070" opacity="0.2"/><rect x="36" y="336" width="440" height="30" rx="6" fill="#8a4a2e" ${st}/><rect x="60" y="326" width="392" height="12" fill="#3f6a4a" ${st}/><path d="M58 366 H190 V500 H58 Z M322 366 H454 V500 H322 Z" fill="#7a3f26" ${st}/>${[384, 428, 466].map((y) => `<path d="M72 ${y} H176 M336 ${y} H440" stroke="${INK}" stroke-width="5"/><circle cx="124" cy="${y + 14}" r="6" fill="#e8c46a"/><circle cx="388" cy="${y + 14}" r="6" fill="#e8c46a"/>`).join("")}
        <rect x="394" y="276" width="20" height="50" fill="#fbf3dc" ${st}/><path d="M404 274 Q390 256 404 234 Q418 256 404 274 Z" fill="#f5a030" ${st}/><path d="M112 326 v-26 h40 v26 z" fill="#2a2f45" ${st}/><path d="M134 300 q34 -34 28 -84 q-36 30 -28 84" fill="#fbf8f0" ${st}/><path d="M210 326 l14 -14 h110 l-14 14 z" fill="#fbf3dc" ${st}/></g>`,
    // the anonymous letter, held up to the camera. Pose "second" adds a clock face for "any hour"
    "fig-bigletter": (_L, _R, pose) => `<g transform="rotate(-4 256 300)"><path d="M70 110 H442 V492 H70 Z" fill="#fbf3dc" ${st}/><path d="M70 236 H442 M70 364 H442" stroke="#d9c79a" stroke-width="6"/><path d="M256 110 V492" stroke="#e6d7b0" stroke-width="5"/>
        ${pose === "second" ? `${scrawl(104, 160, 300, 3, 34, 8)}<circle cx="256" cy="344" r="74" fill="#fffaf0" stroke="#4a3a6a" stroke-width="9"/><path d="M256 344 V290 M256 344 L268 300" stroke="#4a3a6a" stroke-width="9" stroke-linecap="round"/>${Array.from({ length: 12 }).map((_, i) => `<path d="M256 278 v12" stroke="#4a3a6a" stroke-width="5" transform="rotate(${i * 30} 256 344)"/>`).join("")}${scrawl(104, 452, 300, 1, 34, 8)}` : scrawl(104, 160, 300, 9, 36, 8)}
        <circle cx="392" cy="${pose === "second" ? 460 : 456}" r="26" fill="#a8322a" ${st}/><path d="M380 456 h24" stroke="#d86a5a" stroke-width="6"/></g>`,
    // Foot Guards sentry of the Bank's night guard: bearskin, red coat, musket
    "fig-sentry": (L, R) => `<g>${leg(R, 270, 330, 30, 500, "#e8e4d8", "#1a1a1e")}${armSeg(-R * 0.6, 232, 196, 122, "#b8302a", "#fbf8f0")}${leg(L, 240, 330, 30, 500, "#f4f0e4", "#1a1a1e")}
        <path d="M202 188 Q256 164 310 188 L304 300 L312 332 H200 L208 300 Z" fill="#c8362c" ${st}/><path d="M214 192 L296 296 M298 192 L216 296" stroke="#fbf8f0" stroke-width="16"/><rect x="206" y="292" width="100" height="16" fill="#fbf8f0" ${st}/><circle cx="256" cy="244" r="11" fill="#e8c46a" ${st}/><path d="M196 190 h36 v14 h-40 z M282 190 h34 l4 14 h-38 z" fill="#e8c46a" ${st}/><rect x="232" y="166" width="48" height="20" fill="#22306a" ${st}/>
        ${face(258, 130, 38, SKIN[0], false)}<path d="M206 118 Q196 6 258 4 Q318 6 310 112 Q258 96 206 118 Z" fill="#17161c" ${st}/><path d="M222 116 Q236 172 288 160" stroke="#e8c46a" stroke-width="6" fill="none"/>
        <g transform="rotate(5 330 300)"><rect x="318" y="96" width="12" height="230" fill="#8a929a" ${st}/><path d="M314 220 H334 V366 L346 420 H306 L314 366 Z" fill="#7a4526" ${st}/><path d="M321 96 L324 24 L328 96 Z" fill="#dfe6ec" ${st}/></g>${armSeg(-62, 286, 200, 74, "#c8362c", "#fbf8f0")}</g>`,
    // the Bank from the street: Soane's windowless wall, columns, bronze doors
    "fig-bankfront": () => `<g><path d="M-190 176 H702 V500 H-190 Z" fill="#cbb994" ${st}/>${[230, 290, 350, 410].map((y) => `<path d="M-190 ${y} H702" stroke="#a08e6c" stroke-width="4"/>`).join("")}<path d="M-204 150 H716 V178 H-204 Z" fill="#e0d1ae" ${st}/><path d="M-190 464 H702 V500 H-190 Z" fill="#a8987a" ${st}/>
        <path d="M88 150 L256 62 L424 150 Z" fill="#e0d1ae" ${st}/><path d="M136 140 L256 78 L376 140 Z" fill="#b8a680" ${st}/><circle cx="256" cy="116" r="17" fill="#e8c46a" ${st}/><path d="M190 500 V262 Q256 200 322 262 V500 Z" fill="#4a3424" ${st}/><path d="M256 232 V500" stroke="${INK}" stroke-width="6"/>${[300, 370, 440].map((y) => `<path d="M206 ${y} h38 v46 h-38 z M268 ${y} h38 v46 h-38 z" fill="#6a4c30" ${st}/>`).join("")}
        ${[104, 148, 340, 384].map((x) => `<rect x="${x}" y="186" width="30" height="284" fill="#efe3c6" ${st}/><path d="M${x + 10} 192 V464 M${x + 20} 192 V464" stroke="#b8a680" stroke-width="4"/><path d="M${x - 8} 176 h46 v14 h-46 z M${x - 8} 466 h46 v16 h-46 z" fill="#e0d1ae" ${st}/>`).join("")}
        ${[-130, 26, 460, 616].map((x) => `<path d="M${x} 400 V270 a24 24 0 0 1 48 0 V400 Z" fill="#a8987a" ${st}/>`).join("")}<g><circle cx="256" cy="246" r="54" fill="#ffd070" opacity="0.3"/><circle cx="256" cy="240" r="13" fill="#ffe9a8" ${st}/></g></g>`,
    // archivist today: cardigan, glasses, an open ledger with nothing on the page
    "fig-archivist": (L, R) => `<g>${leg(R, 270, 330, 32, 500, "#38405a", "#6a4226")}${armSeg(-30, 230, 200, 96, "#3f7a78", SKIN[2], 28)}${leg(L, 240, 330, 32, 500, "#424b68", "#6a4226")}<path d="M202 188 Q256 164 310 188 L316 356 H196 Z" fill="#3f7a78" ${st}/><path d="M238 180 H284 L262 260 Z" fill="#fbf8f0" ${st}/><path d="M262 260 V354" stroke="${INK}" stroke-width="5"/>
        <g transform="rotate(10 256 168)">${face(258, 122, 40, SKIN[2], false)}<circle cx="276" cy="116" r="15" fill="#fff" fill-opacity="0.35" stroke="${INK}" stroke-width="5"/><path d="M261 114 L226 108" stroke="${INK}" stroke-width="5"/><path d="M214 128 Q204 66 260 68 Q304 70 302 100 Q272 86 244 98 Q246 150 236 186 Q206 176 214 128 Z" fill="${HAIR[1]}" ${st}/></g>
        <path d="M306 268 L398 240 L490 268 L486 344 L396 318 L310 344 Z" fill="#7a2f2a" ${st}/><path d="M314 262 Q360 236 398 254 Q438 236 482 262 V330 Q438 306 398 322 Q358 306 314 330 Z" fill="#fbf3dc" ${st}/><path d="M398 254 V322" stroke="${INK}" stroke-width="4"/>${armSeg(-72, 286, 208, 60, "#3f7a78", SKIN[2], 28)}</g>`,
    // archive shelves full of ledgers
    "fig-ledgers": () => `<g><rect x="20" y="10" width="472" height="490" fill="#4a2c1c" ${st}/>${[0, 1, 2, 3].map((r) => `<rect x="36" y="${24 + r * 118}" width="440" height="104" fill="#2a1810"/>${Array.from({ length: 13 }).map((_, i) => { const h = 74 + ((i * 7 + r * 11) % 24); return `<rect x="${42 + i * 33}" y="${128 + r * 118 - h}" width="30" height="${h}" fill="${["#7a2f2a", "#3a5a4a", "#a8703a", "#2f3d5c", "#c9a468"][(i * 3 + r) % 5]}" stroke="${INK}" stroke-width="3"/><path d="M${46 + i * 33} ${142 + r * 118 - h} h22" stroke="#e8c46a" stroke-width="4"/>`; }).join("")}`).join("")}</g>`,
    // the architect's sheet: the vaults on top, and the sewer running out from under them in red
    "fig-sewerplan": () => `<g><path d="M20 120 Q256 96 492 120 V484 Q256 460 20 484 Z" fill="#f4e8c8" ${st}/><rect x="70" y="160" width="190" height="120" fill="#e2cd98" stroke="#3a4a7a" stroke-width="7"/>${[0, 1, 2].map((i) => `<path d="M${84 + i * 58} 280 V214 a23 23 0 0 1 46 0 V280" fill="#f4e8c8" stroke="#3a4a7a" stroke-width="5"/>`).join("")}${[0, 1, 2].map((i) => `<path d="M${94 + i * 58} 274 l4 -18 h18 l4 18 z" fill="#e8b03a" stroke="${INK}" stroke-width="3"/>`).join("")}
        <path d="M164 284 V346 H330 Q372 346 386 380 L410 440" stroke="#c8362c" stroke-width="26" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M164 292 V346 H330 Q372 346 386 380 L406 430" stroke="#f4e8c8" stroke-width="7" stroke-dasharray="16 14" fill="none"/><path d="M296 446 q22 -14 44 0 t44 0 t44 0 t44 0" stroke="#3a6a9a" stroke-width="9" fill="none"/>
        ${scrawl(300, 172, 150, 4, 26, 5)}<path d="M60 420 h150 M60 412 v16 M110 412 v16 M160 412 v16 M210 412 v16" stroke="#3a4a7a" stroke-width="5"/></g>`,
  };
};
