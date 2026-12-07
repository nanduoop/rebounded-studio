// Full-colour figures and props for 1830s Mexico / France (ep003 Pastry War, Dec 6).
// Same contract as People.ts: 512x512 box, feet on y=500, facing right, L/R = leg swing in degrees,
// pose = variant, look = palette index so a crowd isn't one outfit. Props also live here under fig-* names
// so SetActor draws them in colour (the black game-icon silhouettes clashed with the colour people).
const INK = "#1c2233";
const SKIN = ["#c98f66", "#b07850", "#e2ad84", "#9a6440", "#f1c9a2"];
const HAIR = ["#1e1610", "#2a1e16", "#4a2e1c", "#7a7a7a"];
const pick = <T,>(a: T[], k: number) => a[((k % a.length) + a.length) % a.length];
const st = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;

const leg = (deg: number, x: number, hip: number, w: number, foot: number, cloth: string, boot: string) =>
  `<g transform="rotate(${deg} ${x} ${hip})"><rect x="${x - w / 2}" y="${hip}" width="${w}" height="${foot - hip - 10}" rx="10" fill="${cloth}" ${st}/>` +
  `<path d="M${x - w / 2 - 2} ${foot - 26} h${w + 4} q22 2 26 18 v8 h-${w + 30} z" fill="${boot}" ${st}/></g>`;
// wooden peg leg (Santa Anna after 1838)
const peg = (deg: number, x: number, hip: number, foot: number, cloth: string) =>
  `<g transform="rotate(${deg} ${x} ${hip})"><rect x="${x - 17}" y="${hip}" width="34" height="70" rx="10" fill="${cloth}" ${st}/>` +
  `<path d="M${x - 9} ${hip + 66} L${x + 9} ${hip + 66} L${x + 5} ${foot} L${x - 5} ${foot} Z" fill="#9a6a34" ${st}/></g>`;
const armSeg = (deg: number, x: number, y: number, len: number, sleeve: string, skin: string, w = 26, cuff = "#f4efe4") =>
  `<g transform="rotate(${deg} ${x} ${y})"><rect x="${x - w / 2}" y="${y}" width="${w}" height="${len}" rx="12" fill="${sleeve}" ${st}/>` +
  `<rect x="${x - w / 2 + 2}" y="${y + len - 14}" width="${w - 4}" height="10" fill="${cuff}"/><circle cx="${x}" cy="${y + len + 8}" r="14" fill="${skin}" ${st}/></g>`;
const face = (cx: number, cy: number, r: number, skin: string, mood = "") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${skin}" ${st}/>` +
  `<path d="M${cx + r - 4} ${cy - 2} q12 6 0 14" fill="${skin}" ${st}/>` +
  `<circle cx="${cx + r * 0.45}" cy="${cy - r * 0.18}" r="4.5" fill="${INK}"/>` +
  (mood === "angry" ? `<path d="M${cx + r * 0.2} ${cy - r * 0.5} l${r * 0.5} ${r * 0.18}" stroke="${INK}" stroke-width="5"/><path d="M${cx + r * 0.15} ${cy + r * 0.55} q12 -8 22 0" stroke="${INK}" stroke-width="4" fill="none"/>`
    : mood === "shout" ? `<ellipse cx="${cx + r * 0.5}" cy="${cy + r * 0.45}" rx="9" ry="12" fill="#5a1f24" ${st}/>`
    : `<path d="M${cx + r * 0.2} ${cy + r * 0.45} q10 4 18 -2" stroke="${INK}" stroke-width="4" fill="none"/>`);
const tash = (cx: number, cy: number, col: string) => `<path d="M${cx - 4} ${cy} q14 -10 30 0 q-14 8 -30 0 z" fill="${col}" ${st}/>`;
const musket = (x: number, y: number, deg: number) =>
  `<g transform="rotate(${deg} ${x} ${y})"><rect x="${x - 5}" y="${y - 250}" width="10" height="300" rx="4" fill="#5a3a1e" ${st}/><rect x="${x - 3}" y="${y - 290}" width="6" height="50" fill="#b8b8c0"/></g>`;

type CFig = (L: number, R: number, pose?: string, look?: number) => string;

export const PEOPLE_MX: Record<string, CFig> = {
  // French pastry chef: white double-breasted jacket, tall toque, apron, moustache
  "fig-chef": (L, R, pose, k = 0) => {
    const skin = pick(["#f1c9a2", "#e2ad84"], k), mood = pose ?? "";
    const up = pose === "shout" || pose === "angry";
    return `<g>
      ${leg(R, 270, 330, 32, 500, "#4a4a56", "#1a1a1e")}
      ${leg(L, 240, 330, 32, 500, "#55556a", "#1a1a1e")}
      ${armSeg(up ? -150 : -R * 0.8, 232, 190, 136, "#fbf8f0", skin)}
      <path d="M200 180 Q256 158 312 180 L322 340 L190 340 Z" fill="#fbf8f0" ${st}/>
      <path d="M214 250 L298 250 L310 420 L202 420 Z" fill="#f4efe4" ${st}/>
      <path d="M214 250 Q256 262 298 250" stroke="${INK}" stroke-width="4" fill="none"/>
      ${[200, 232, 264].map((y) => `<circle cx="240" cy="${y}" r="4" fill="${INK}"/><circle cx="272" cy="${y}" r="4" fill="${INK}"/>`).join("")}
      <path d="M232 176 L280 176 L272 196 L240 196 Z" fill="#c8324a" ${st}/>
      <rect x="238" y="142" width="38" height="40" rx="8" fill="${skin}" ${st}/>
      ${face(258, 114, 38, skin, mood)}${tash(272, 128, "#3a2414")}
      <path d="M220 92 L224 8 Q240 -20 258 0 Q276 -24 294 6 L298 92 Z" fill="#fbf8f0" ${st}/>
      <rect x="216" y="80" width="86" height="16" rx="6" fill="#fbf8f0" ${st}/>
      ${armSeg(up ? -170 : -L * 0.8 - 8, 282, 190, 136, "#fbf8f0", skin)}
      ${pose === "cake" ? `<g transform="translate(300 250)"><rect x="-6" y="40" width="90" height="10" rx="5" fill="#d8d8e0" ${st}/><path d="M6 40 h66 v-30 h-66 z" fill="#f2b8c6" ${st}/><path d="M16 10 h46 v-24 h-46 z" fill="#fbf0d8" ${st}/><circle cx="39" cy="-22" r="7" fill="#c8324a" ${st}/></g>` : ""}
    </g>`;
  },
  // Antonio López de Santa Anna: blue general's coat, red collar and cuffs, gold epaulettes, sash, plumed bicorne.
  // pose "peg" = after 1838 (wooden left leg + crutch). pose "point" = sword arm up.
  "fig-santaanna": (L, R, pose) => {
    const skin = "#d9a27a", coat = "#1f3a6e", red = "#b8282e", gold = "#e0b44a";
    const pg = pose === "peg";
    return `<g>
      ${leg(R, 270, 326, 32, 500, "#f4efe4", "#141416")}
      ${pg ? peg(L * 0.4, 240, 326, 500, "#f4efe4") : leg(L, 240, 326, 32, 500, "#ece6d8", "#141416")}
      ${pg ? `<rect x="168" y="214" width="12" height="290" rx="5" fill="#7a5230" ${st} transform="rotate(-8 174 214)"/><rect x="150" y="204" width="50" height="14" rx="6" fill="#7a5230" ${st} transform="rotate(-8 174 214)"/>` : ""}
      ${armSeg(pg ? 14 : -R * 0.8, 232, 190, 140, coat, skin, 28, red)}
      <path d="M196 180 Q256 154 316 180 L332 320 L346 392 L292 368 L256 350 L220 368 L166 392 L180 320 Z" fill="${coat}" ${st}/>
      <path d="M236 184 L276 184 L274 330 L238 330 Z" fill="#ece6d8" ${st}/>
      ${[210, 240, 270, 300].map((y) => `<circle cx="232" cy="${y}" r="5" fill="${gold}"/><circle cx="280" cy="${y}" r="5" fill="${gold}"/>`).join("")}
      <path d="M200 300 Q256 320 312 300 L310 326 Q256 344 202 326 Z" fill="${red}" ${st}/>
      <path d="M200 200 L312 280" stroke="#2e7d4a" stroke-width="14"/><path d="M200 200 L312 280" stroke="#fbf8f0" stroke-width="4"/>
      <ellipse cx="206" cy="184" rx="34" ry="14" fill="${gold}" ${st}/><ellipse cx="306" cy="184" rx="34" ry="14" fill="${gold}" ${st}/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${178 + i * 11}" y="192" width="5" height="22" fill="${gold}"/><rect x="${282 + i * 11}" y="192" width="5" height="22" fill="${gold}"/>`).join("")}
      <rect x="236" y="140" width="42" height="44" rx="8" fill="${red}" ${st}/>
      ${face(258, 110, 40, skin, pose === "shout" ? "shout" : "")}
      <path d="M220 100 Q222 70 258 68 Q292 70 298 96 Q276 84 240 92 L236 140 L222 132 Z" fill="${HAIR[0]}" ${st}/>
      <path d="M176 78 Q258 4 340 78 Q258 96 176 78 Z" fill="#16161a" ${st}/><path d="M250 20 l18 0 l-2 54 l-14 0 z" fill="${gold}"/>
      ${[0, 1, 2].map((i) => `<path d="M${240 + i * 14} 30 q${-30 + i * 20} -40 ${-10 + i * 18} -60" stroke="${["#fbf8f0", "#2e7d4a", red][i]}" stroke-width="12" fill="none" stroke-linecap="round"/>`).join("")}
      ${pose === "point" ? armSeg(-160, 282, 190, 140, coat, skin, 28, red) + `<rect x="300" y="-80" width="8" height="190" fill="#c8c8d0" ${st} transform="rotate(20 304 30)"/>` : armSeg(-L * 0.8 - 8, 282, 190, 140, coat, skin, 28, red)}
    </g>`;
  },
  // Mexican infantryman 1830s: blue coat, red facings, white cross-belts and trousers, shako, musket
  "fig-mexsoldier": (L, R, pose, k = 0) => {
    const skin = pick(SKIN, k);
    return `<g>
      ${leg(R, 270, 330, 30, 500, "#ece6d8", "#141416")}
      ${leg(L, 240, 330, 30, 500, "#f4efe4", "#141416")}
      ${armSeg(-R * 0.7, 234, 190, 134, "#24427a", skin, 26, "#b8282e")}
      <path d="M204 178 Q256 158 308 178 L318 340 L194 340 Z" fill="#24427a" ${st}/>
      <path d="M210 186 L300 330 M302 186 L212 330" stroke="#fbf8f0" stroke-width="12"/>
      <rect x="196" y="318" width="120" height="16" fill="#b8282e" ${st}/>
      <rect x="238" y="146" width="36" height="36" rx="8" fill="#b8282e" ${st}/>
      ${face(256, 118, 36, skin, pose === "angry" ? "angry" : pose === "shout" ? "shout" : "")}${tash(268, 132, HAIR[0])}
      <path d="M222 92 L226 30 L290 30 L294 92 Z" fill="#16161a" ${st}/><rect x="214" y="86" width="88" height="12" rx="5" fill="#16161a" ${st}/>
      <circle cx="258" cy="46" r="12" fill="#b8282e" ${st}/><rect x="226" y="40" width="64" height="8" fill="#e0b44a"/>
      ${pose === "loot" ? armSeg(-140, 284, 190, 120, "#24427a", skin, 26, "#b8282e") + `<g transform="translate(290 10)"><path d="M0 40 h70 v-30 h-70 z" fill="#f2b8c6" ${st}/><path d="M10 10 h50 v-22 h-50 z" fill="#fbf0d8" ${st}/></g>`
        : musket(306, 200, 12) + armSeg(-150, 286, 190, 110, "#24427a", skin, 26, "#b8282e")}
    </g>`;
  },
  // French marine / sailor: striped shirt, blue jacket, red-pompom bonnet, white trousers
  "fig-sailor": (L, R, pose, k = 0) => {
    const skin = pick(["#f1c9a2", "#e2ad84", "#f4d2b2"], k);
    return `<g>
      ${leg(R, 270, 330, 32, 500, "#f4efe4", "#141416")}
      ${leg(L, 240, 330, 32, 500, "#fbf8f0", "#141416")}
      ${armSeg(-R * 0.7, 234, 190, 134, "#1f3a6e", skin)}
      <path d="M204 178 Q256 158 308 178 L316 336 L196 336 Z" fill="#fbf8f0" ${st}/>
      ${[210, 240, 270, 300].map((y) => `<rect x="200" y="${y}" width="114" height="10" fill="#1f3a6e"/>`).join("")}
      <path d="M204 178 L230 178 L232 336 L196 336 Z M282 178 L308 178 L316 336 L280 336 Z" fill="#1f3a6e" ${st}/>
      <rect x="238" y="146" width="36" height="36" rx="8" fill="${skin}" ${st}/>
      ${face(256, 118, 36, skin)}
      <path d="M218 98 Q256 66 296 98 Z" fill="#1f3a6e" ${st}/><circle cx="256" cy="72" r="13" fill="#d8283a" ${st}/>
      ${musket(306, 200, 12)}${armSeg(-150, 286, 190, 110, "#1f3a6e", skin)}
    </g>`;
  },
  // King Louis-Philippe: pear-shaped head, side-whiskers, dark coat, red sash, star, gold epaulettes
  "fig-king": (L, R, pose) => {
    const skin = "#f1c9a2";
    return `<g>
      ${leg(R, 270, 330, 34, 500, "#2a2a34", "#141416")}
      ${leg(L, 240, 330, 34, 500, "#33333e", "#141416")}
      ${armSeg(-R * 0.7, 232, 190, 140, "#1e2a48", skin, 28, "#e0b44a")}
      <path d="M194 182 Q256 156 318 182 L334 330 L344 392 L256 370 L168 392 L178 330 Z" fill="#1e2a48" ${st}/>
      <path d="M200 194 L316 330" stroke="#b8282e" stroke-width="22"/>
      <path d="M232 250 l10 -24 l10 24 l-20 -14 h20 z" fill="#e0b44a"/>
      <ellipse cx="204" cy="186" rx="32" ry="13" fill="#e0b44a" ${st}/><ellipse cx="308" cy="186" rx="32" ry="13" fill="#e0b44a" ${st}/>
      <rect x="238" y="144" width="38" height="42" rx="8" fill="${skin}" ${st}/>
      <path d="M218 120 Q214 60 258 58 Q300 60 298 120 Q300 162 258 164 Q214 162 218 120 Z" fill="${skin}" ${st}/>
      <circle cx="278" cy="102" r="4.5" fill="${INK}"/><path d="M270 138 q10 4 18 -2" stroke="${INK}" stroke-width="4" fill="none"/>
      <path d="M218 92 Q226 50 262 52 Q292 54 298 84 Q270 70 236 80 Z" fill="#6a5a4a" ${st}/>
      <path d="M220 104 q-6 40 12 58 l8 -10 q-10 -20 -6 -46 z" fill="#6a5a4a" ${st}/>
      ${pose === "write" ? armSeg(-70, 282, 190, 120, "#1e2a48", skin, 28, "#e0b44a") : armSeg(-L * 0.7 - 8, 282, 190, 140, "#1e2a48", skin, 28, "#e0b44a")}
    </g>`;
  },
  // Mexican townsman: straw sombrero, serape over white cotton; pose angry/shout/drag
  "fig-peasant": (L, R, pose, k = 0) => {
    const skin = pick(SKIN, k), ser = pick(["#b8282e", "#2e7d4a", "#d9873a", "#6a3a8a", "#1f6a8a"], k);
    const up = pose === "shout" || pose === "angry";
    return `<g>
      ${leg(R, 270, 330, 32, 500, "#f4efe4", "#7a5230")}
      ${leg(L, 240, 330, 32, 500, "#fbf8f0", "#7a5230")}
      ${armSeg(up ? -160 : pose === "drag" ? -60 : -R * 0.7, 232, 190, 134, "#f4efe4", skin)}
      <path d="M204 180 Q256 160 308 180 L314 336 L198 336 Z" fill="#f4efe4" ${st}/>
      <path d="M196 182 Q256 160 316 182 L300 300 L212 300 Z" fill="${ser}" ${st}/>
      ${[0, 1, 2].map((i) => `<rect x="204" y="${206 + i * 30}" width="104" height="8" fill="#fbf0c8" opacity="0.8"/>`).join("")}
      <rect x="238" y="146" width="36" height="36" rx="8" fill="${skin}" ${st}/>
      ${face(256, 120, 36, skin, pose === "drag" ? "angry" : up ? (pose === "shout" ? "shout" : "angry") : "")}${tash(268, 134, HAIR[k % 2])}
      <ellipse cx="258" cy="94" rx="92" ry="20" fill="#e8c46a" ${st}/><path d="M226 92 Q230 44 258 42 Q286 44 290 92 Z" fill="#e8c46a" ${st}/>
      <rect x="228" y="80" width="60" height="9" fill="#8a1f2a"/>
      ${armSeg(up ? (pose === "shout" ? -170 : -150) : pose === "drag" ? -50 : -L * 0.7 - 8, 282, 190, 134, "#f4efe4", skin)}
      ${pose === "shout" ? `<rect x="300" y="-60" width="8" height="200" fill="#7a5230" ${st} transform="rotate(12 304 40)"/>` : ""}
    </g>`;
  },
  // Mexican townswoman: rebozo shawl, long skirt
  "fig-senora": (L, R, pose, k = 0) => {
    const skin = pick(SKIN, k + 1), sk = pick(["#2e5a8a", "#8a2f4a", "#3f6a4a", "#a8632a"], k), rb = pick(["#5a2f6a", "#1f6a6a", "#8a1f2a"], k);
    const sway = (L - R) * 0.15;
    return `<g>
      <g transform="skewX(${sway})" style="transform-origin:256px 498px">
        <path d="M256 250 C196 300 176 420 160 496 L352 496 C336 420 316 300 256 250 Z" fill="${sk}" ${st}/>
        <path d="M168 460 Q256 480 344 460" stroke="#fbf0c8" stroke-width="8" fill="none" opacity="0.8"/>
      </g>
      <path d="M220 178 Q256 160 292 178 L302 272 L210 272 Z" fill="#fbf8f0" ${st}/>
      ${armSeg(pose === "mourn" ? -40 : -R * 0.6, 234, 192, 116, "#fbf8f0", skin, 24)}
      ${face(258, 128, 34, skin, pose === "angry" ? "angry" : "")}
      <path d="M220 136 Q218 84 258 82 Q298 84 296 128 L300 200 Q256 220 212 200 Z" fill="${pose === "mourn" ? "#16161a" : rb}" ${st} opacity="0.95"/>
      <path d="M232 112 Q258 96 284 112 L282 150 Q258 160 234 150 Z" fill="${skin}"/>
      <circle cx="274" cy="124" r="4" fill="${INK}"/>
      <path d="M204 196 Q256 224 316 190 L320 250 Q256 280 200 252 Z" fill="${pose === "mourn" ? "#16161a" : rb}" ${st}/>
      ${armSeg(pose === "mourn" ? -40 : -L * 0.6 - 10, 282, 192, 116, "#fbf8f0", skin, 24)}
    </g>`;
  },

  // ---------------- props (colour) ----------------
  // bronze field cannon on a wooden carriage; pose "fire" = muzzle flash + smoke ring, animated by L (walk phase)
  "fig-cannon": (L, _R, pose) => `<g>
    ${pose === "fire" ? `<g opacity="${0.7 + 0.3 * Math.sin(L)}"><circle cx="470" cy="300" r="70" fill="#ffd25a"/><circle cx="470" cy="300" r="40" fill="#fff4c8"/><polygon points="420,300 520,250 500,300 520,350" fill="#ff8a3a"/></g><circle cx="430" cy="250" r="50" fill="#d8d0c0" opacity="0.8"/><circle cx="480" cy="210" r="40" fill="#e8e0d0" opacity="0.7"/>` : ""}
    <path d="M110 300 L410 270 Q430 270 432 292 L432 318 Q430 336 410 334 L120 360 Q90 362 88 330 Z" fill="#a8783a" ${st}/>
    <rect x="404" y="266" width="32" height="72" rx="8" fill="#8a5a26" ${st}/><circle cx="96" cy="330" r="22" fill="#8a5a26" ${st}/>
    <path d="M60 470 L200 330 L250 360 L130 490 Z" fill="#6a4426" ${st}/>
    <circle cx="210" cy="420" r="80" fill="#5a3a1e" ${st}/><circle cx="210" cy="420" r="18" fill="#2a1e14"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="210" y1="420" x2="${210 + 76 * Math.cos(i * Math.PI / 3)}" y2="${420 + 76 * Math.sin(i * Math.PI / 3)}" stroke="#2a1e14" stroke-width="8"/>`).join("")}
  </g>`,
  // Santa Anna's amputated leg in its boot (pose "bone" adds a bone end for the dug-up scenes)
  "fig-leg": (_L, _R, pose) => `<g transform="rotate(-70 256 300)">
    <rect x="226" y="120" width="64" height="200" rx="26" fill="#ece6d8" ${st}/>
    <path d="M222 300 h72 v120 q60 6 70 50 v20 h-142 z" fill="#16161a" ${st}/>
    <rect x="222" y="300" width="72" height="18" fill="#3a2414"/>
    ${pose === "bone" ? `<rect x="244" y="70" width="28" height="70" rx="10" fill="#f4ecd8" ${st}/><circle cx="246" cy="70" r="16" fill="#f4ecd8" ${st}/><circle cx="270" cy="70" r="16" fill="#f4ecd8" ${st}/>` : ""}
  </g>`,
  // flag-draped coffin on a gun carriage (state funeral)
  "fig-coffin": () => `<g>
    <path d="M70 330 L440 330 L470 380 L40 380 Z" fill="#5a3a1e" ${st}/>
    <path d="M90 250 L420 250 L450 330 L60 330 Z" fill="#3a2414" ${st}/>
    <path d="M90 250 L200 250 L190 330 L60 330 Z" fill="#2e7d4a"/><path d="M200 250 L310 250 L320 330 L190 330 Z" fill="#fbf8f0"/><path d="M310 250 L420 250 L450 330 L320 330 Z" fill="#b8282e"/>
    <path d="M90 250 L420 250 L450 330 L60 330 Z" fill="none" ${st}/>
    <circle cx="255" cy="290" r="18" fill="#a8783a" ${st}/>
    ${[120, 390].map((x) => `<circle cx="${x}" cy="430" r="66" fill="#6a4426" ${st}/><circle cx="${x}" cy="430" r="14" fill="#2a1e14"/>${[0, 1, 2, 3].map((i) => `<line x1="${x}" y1="430" x2="${x + 62 * Math.cos(i * Math.PI / 4)}" y2="${430 + 62 * Math.sin(i * Math.PI / 4)}" stroke="#2a1e14" stroke-width="7"/><line x1="${x}" y1="430" x2="${x - 62 * Math.cos(i * Math.PI / 4)}" y2="${430 - 62 * Math.sin(i * Math.PI / 4)}" stroke="#2a1e14" stroke-width="7"/>`).join("")}`).join("")}
  </g>`,
  // a big tiered French cake for the hook
  // Mexican foreign minister: dark green tailcoat, tricolour sash (green/white/red), gold collar, grey hair, spectacles
  "fig-minister": (L, R, pose) => {
    const skin = "#c98f66", coat = "#1f4a36", gold = "#e0b44a";
    return `<g>
      ${leg(R, 270, 326, 32, 500, "#2a2a30", "#141416")}
      ${leg(L, 240, 326, 32, 500, "#33333a", "#141416")}
      ${armSeg(-R * 0.8, 232, 190, 140, coat, skin, 28, gold)}
      <path d="M196 180 Q256 154 316 180 L332 322 L348 396 L292 370 L256 350 L220 370 L164 396 L180 322 Z" fill="${coat}" ${st}/>
      <path d="M236 184 L276 184 L274 330 L238 330 Z" fill="#f4efe4" ${st}/><path d="M246 188 l20 0 l-10 20 z" fill="#1a1a1e"/>
      <path d="M190 196 L322 312" stroke="#2e7d4a" stroke-width="30"/><path d="M190 196 L322 312" stroke="#fbf8f0" stroke-width="12"/><path d="M196 186 L330 302" stroke="#b8282e" stroke-width="9"/>
      <circle cx="292" cy="236" r="16" fill="${gold}" ${st}/><path d="M286 236 l6 -8 l6 8 l-6 8 z" fill="#b8282e"/>
      <rect x="236" y="140" width="42" height="44" rx="8" fill="${skin}" ${st}/><path d="M228 170 L286 170 L280 192 L234 192 Z" fill="${coat}" ${st}/>
      <path d="M232 174 h50" stroke="${gold}" stroke-width="6"/>
      ${face(258, 110, 40, skin, pose === "angry" ? "angry" : "")}${tash(270, 126, "#8a8a8a")}
      <circle cx="276" cy="104" r="11" fill="none" stroke="${INK}" stroke-width="4"/><path d="M265 104 h-18" stroke="${INK}" stroke-width="3"/>
      <path d="M220 108 Q220 66 260 64 Q296 66 300 92 Q280 76 248 84 L238 146 L222 138 Z" fill="#9a9a9a" ${st}/>
      ${pose === "refuse" ? armSeg(-100, 282, 190, 140, coat, skin, 28, gold) : armSeg(-L * 0.8 - 8, 282, 190, 140, coat, skin, 28, gold)}
    </g>`;
  },
  // Paris ministry clerk: brown frock coat, high white collar, spectacles, bald crown, quill behind the ear, ledger
  "fig-clerk": (L, R, pose, k = 0) => {
    const skin = pick(["#f1c9a2", "#f4d2b2", "#e2ad84"], k), coat = pick(["#6a4a2a", "#4a3a5a", "#5a4a3a"], k);
    return `<g>
      ${leg(R, 268, 330, 28, 500, "#8a8070", "#1a1a1e")}
      ${leg(L, 244, 330, 28, 500, "#968a78", "#1a1a1e")}
      ${armSeg(-R * 0.7, 234, 196, 130, coat, skin, 24)}
      <path d="M206 186 Q256 166 306 186 L316 340 L196 340 Z" fill="${coat}" ${st}/>
      <path d="M240 190 L272 190 L268 300 L244 300 Z" fill="#e8d8b8" ${st}/>
      <rect x="240" y="146" width="34" height="44" rx="8" fill="${skin}" ${st}/><path d="M236 176 L278 176 L274 196 L240 196 Z" fill="#fbf8f0" ${st}/>
      ${face(258, 118, 36, skin)}
      <circle cx="274" cy="112" r="10" fill="#dfe8ee" opacity="0.6" stroke="${INK}" stroke-width="4"/>
      <path d="M224 104 q-6 26 6 40 l8 -4 q-6 -16 -2 -34 z M286 92 q12 6 10 22 l-8 2 z" fill="#6a5a4a" ${st}/>
      <path d="M236 118 L206 70 Q200 52 214 60 Q226 74 240 112 Z" fill="#fbf8f0" stroke="${INK}" stroke-width="3"/>
      <g transform="translate(270 230) rotate(-8)"><rect x="0" y="0" width="76" height="96" rx="4" fill="#7a2a24" ${st}/><rect x="8" y="6" width="6" height="84" fill="#e0b44a"/></g>
      ${armSeg(-30, 282, 196, 110, coat, skin, 24)}
    </g>`;
  },
  // Paris banker: portly, glossy top hat, plum waistcoat with gold watch chain, grey frock coat, money bag
  "fig-banker": (L, R, pose) => {
    const skin = "#f1c9a2", coat = "#4a4a52", vest = "#6a2a4a", gold = "#e0b44a";
    return `<g>
      ${leg(R, 272, 340, 36, 500, "#2a2a30", "#141416")}
      ${leg(L, 238, 340, 36, 500, "#33333a", "#141416")}
      ${armSeg(-R * 0.6, 226, 192, 140, coat, skin, 30)}
      <path d="M190 182 Q256 156 322 182 Q360 270 334 352 L178 352 Q152 270 190 182 Z" fill="${coat}" ${st}/>
      <path d="M226 186 Q256 176 286 186 Q318 260 300 344 L212 344 Q194 260 226 186 Z" fill="${vest}" ${st}/>
      <path d="M220 290 Q256 318 292 288" stroke="${gold}" stroke-width="5" fill="none"/><circle cx="292" cy="288" r="9" fill="${gold}" ${st}/>
      ${[230, 262, 300].map((y) => `<circle cx="256" cy="${y}" r="4" fill="${gold}"/>`).join("")}
      <path d="M240 178 L272 178 L268 206 L244 206 Z" fill="#fbf8f0" ${st}/>
      <rect x="236" y="140" width="42" height="42" rx="10" fill="${skin}" ${st}/>
      ${face(258, 112, 42, skin)}<path d="M226 130 q-8 26 10 40 q20 6 34 -4" fill="#b88a6a" ${st}/>
      <rect x="220" y="14" width="76" height="70" rx="5" fill="#101014" ${st}/><path d="M228 22 v54" stroke="#4a4a58" stroke-width="6"/>
      <rect x="220" y="62" width="76" height="12" fill="${gold}" opacity="0.7"/><rect x="198" y="78" width="120" height="14" rx="7" fill="#101014" ${st}/>
      ${armSeg(-30, 286, 192, 120, coat, skin, 30)}
      <g transform="translate(300 300)"><path d="M10 0 Q-20 30 -8 70 Q30 92 68 70 Q80 30 50 0 Z" fill="#c8a870" ${st}/><path d="M14 0 q16 -12 32 0" stroke="#7a5230" stroke-width="6" fill="none"/><text x="30" y="58" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="34" fill="#3a2414">F</text></g>
    </g>`;
  },
  // British envoy (Richard Pakenham, 1839): navy diplomatic coat with gold oak-leaf embroidery, white breeches,
  // fore-and-aft bicorne with white plume trim, sword, treaty roll
  "fig-envoy": (L, R, pose) => {
    const skin = "#f4d2b2", coat = "#18264a", gold = "#e8c46a";
    return `<g>
      ${leg(R, 270, 326, 30, 500, "#fbf8f0", "#141416")}
      ${leg(L, 240, 326, 30, 500, "#f4efe4", "#141416")}
      <rect x="186" y="300" width="8" height="150" fill="#c8c8d0" ${st} transform="rotate(24 190 300)"/>
      ${armSeg(-R * 0.8, 232, 190, 140, coat, skin, 28, gold)}
      <path d="M198 180 Q256 154 314 180 L328 316 L344 392 L292 368 L256 350 L220 368 L168 392 L184 316 Z" fill="${coat}" ${st}/>
      ${[200, 236, 272].map((y) => `<path d="M206 ${y} q14 -10 24 4 q-12 8 -24 -4 z M306 ${y} q-14 -10 -24 4 q12 8 24 -4 z" fill="${gold}"/>`).join("")}
      <path d="M236 184 L276 184 L274 330 L238 330 Z" fill="#f4efe4" ${st}/>
      ${[214, 244, 274, 304].map((y) => `<circle cx="256" cy="${y}" r="5" fill="${gold}"/>`).join("")}
      <rect x="236" y="140" width="42" height="44" rx="8" fill="${coat}" ${st}/><path d="M238 152 h38 M238 166 h38" stroke="${gold}" stroke-width="5"/>
      ${face(258, 108, 40, skin)}
      <path d="M222 104 Q222 68 260 66 Q294 68 298 92 Q278 80 246 86 L240 140 L224 134 Z" fill="#c8a070" ${st}/>
      <path d="M200 86 Q258 0 316 86 Q258 74 200 86 Z" fill="#16161a" ${st}/><path d="M206 82 Q258 8 310 82" stroke="#fbf8f0" stroke-width="8" fill="none"/>
      <path d="M252 30 l12 0 l0 44 l-12 0 z" fill="${gold}"/>
      ${pose === "treaty" ? armSeg(-80, 282, 190, 130, coat, skin, 28, gold) + `<g transform="translate(380 250) rotate(-8)"><rect x="0" y="0" width="90" height="70" fill="#f4ecd8" ${st}/><rect x="-8" y="-6" width="106" height="14" rx="7" fill="#c9a86a" ${st}/><circle cx="70" cy="56" r="10" fill="#b8282e"/></g>` : armSeg(-L * 0.8 - 8, 282, 190, 140, coat, skin, 28, gold)}
    </g>`;
  },
  "fig-cake": () => `<g>
    <ellipse cx="256" cy="486" rx="200" ry="22" fill="#d8d8e0" ${st}/>
    <path d="M86 480 V380 H426 V480 Z" fill="#f2b8c6" ${st}/><path d="M86 380 q42 30 85 0 q42 30 85 0 q42 30 85 0 q42 30 85 0" stroke="#fbf8f0" stroke-width="12" fill="none"/>
    <path d="M136 380 V290 H376 V380 Z" fill="#fbf0d8" ${st}/><path d="M136 290 q30 24 60 0 q30 24 60 0 q30 24 60 0 q30 24 60 0" stroke="#e8a0b4" stroke-width="10" fill="none"/>
    <path d="M186 290 V214 H326 V290 Z" fill="#f2b8c6" ${st}/>
    <circle cx="256" cy="196" r="22" fill="#c8324a" ${st}/><path d="M256 174 q10 -24 26 -28" stroke="#2e7d4a" stroke-width="6" fill="none"/>
  </g>`,
  // a long bill / scroll held open (only a big number, kept short so it never fights the caption)
  "fig-bill": (_L, _R, pose) => `<g>
    <rect x="90" y="40" width="332" height="430" fill="#f4ecd8" ${st}/>
    <rect x="70" y="20" width="372" height="34" rx="16" fill="#c9a86a" ${st}/><rect x="70" y="456" width="372" height="34" rx="16" fill="#c9a86a" ${st}/>
    ${Array.from({ length: 9 }).map((_, i) => `<rect x="120" y="${90 + i * 26}" width="${150 + ((i * 47) % 120)}" height="8" rx="4" fill="#8a7a62" opacity="0.7"/>`).join("")}
    <text x="256" y="390" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${pose === "60k" ? 70 : 62}" fill="#b8282e">${pose === "60k" ? "60,000" : "600,000"}</text>
    <text x="256" y="430" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="26" letter-spacing="4" fill="#3a2414">PESOS</text>
    <circle cx="370" cy="110" r="30" fill="#b8282e" ${st}/>
  </g>`,
};
