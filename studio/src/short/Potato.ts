// Figures for short 148 (Parmentier's guarded potato field, France, 1780s). Same 512 box and signature as
// People.ts (feet on y=500, facing right). The drawing helpers are passed in, so this file doesn't import People.ts back.
type CFig = (L: number, R: number, pose?: string, look?: number) => string;
interface Kit {
  INK: string; st: string; SKIN: string[]; HAIR: string[]; pick: <T>(a: T[], k: number) => T;
  leg: (deg: number, x: number, hip: number, w: number, foot: number, cloth: string, boot: string) => string;
  armSeg: (deg: number, x: number, y: number, len: number, sleeve: string, skin: string, w?: number) => string;
  face: (cx: number, cy: number, r: number, skin: string, nose: boolean) => string;
}

export const potatoFigs = ({ INK, st, SKIN, HAIR, pick, leg, armSeg, face }: Kit): Record<string, CFig> => {
  const spud = (x: number, y: number, s = 1, c = "#c9975a") =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 2 Q-26 -18 -4 -19 Q22 -20 25 -2 Q26 17 2 18 Q-20 19 -24 2 Z" fill="${c}" stroke="${INK}" stroke-width="4"/><path d="M-10 -7 l6 2 M8 -8 l5 3 M2 7 l6 -2" stroke="#7a5230" stroke-width="3.5" stroke-linecap="round"/></g>`;
  const bloom = (x: number, y: number, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-10" rx="7.5" ry="10" fill="#efe6fb" stroke="#6a4a8a" stroke-width="2.5" transform="rotate(${a})"/>`).join("")}<circle r="5.5" fill="#f0b52e"/></g>`;
  const plant = (x: number, y: number, s: number) => {
    const leaf = (dx: number, dy: number, a: number, c: string) => `<ellipse cx="${dx}" cy="${dy}" rx="27" ry="15" transform="rotate(${a} ${dx} ${dy})" fill="${c}" stroke="${INK}" stroke-width="3.5"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-4 -40 -22 -66 M0 0 Q4 -44 24 -68 M0 0 V-84" stroke="#3f6a34" stroke-width="7" fill="none"/>` +
      leaf(-34, -30, 24, "#3f7a3a") + leaf(34, -32, -24, "#4a8a42") + leaf(-26, -62, 36, "#5a9a4a") + leaf(27, -64, -36, "#4a8a42") + leaf(0, -50, 90, "#5a9a4a") +
      bloom(-8, -96, 1) + bloom(14, -88, 0.9) + `</g>`;
  };
  const wigFace = (skin: string) => `<rect x="238" y="144" width="38" height="40" rx="8" fill="${skin}" ${st}/>${face(258, 114, 40, skin, false)}
    <path d="M208 100 Q208 58 260 58 Q304 60 300 96 Q276 78 240 90 Q240 112 234 124 Q214 124 208 100 Z" fill="#f1ede2" ${st}/>
    <rect x="206" y="112" width="34" height="15" rx="7" fill="#f1ede2" ${st}/><rect x="208" y="127" width="32" height="15" rx="7" fill="#f1ede2" ${st}/>
    <path d="M212 142 q-20 22 -12 52 l14 -4 q-4 -24 12 -44 z" fill="#1c1c22"/>`;
  // knee breeches, white stockings, buckled shoes
  const hose = (deg: number, x: number, breeches: string, stock = "#efe9dc") => leg(deg, x, 324, 30, 500, stock, "#1a1a1e") +
    `<g transform="rotate(${deg} ${x} 324)"><rect x="${x - 18}" y="322" width="36" height="82" rx="10" fill="${breeches}" ${st}/></g>`;
  const longCoat = (c: string, vest: string) => `<path d="M202 184 Q256 158 310 184 L322 300 L344 408 L286 392 L274 330 L240 330 L226 392 L168 408 L190 300 Z" fill="${c}" ${st}/>
    <path d="M234 184 L280 184 L286 340 L230 340 Z" fill="${vest}" ${st}/>${[232, 262, 292, 320].map((y) => `<circle cx="257" cy="${y}" r="4.5" fill="#e8c46a"/>`).join("")}
    <path d="M242 180 h32 l-6 40 q-10 10 -20 0 z" fill="#fbf8f0" ${st}/>`;
  const platter = `<g transform="translate(364 214)"><ellipse cx="0" cy="8" rx="66" ry="13" fill="#cfd4da" ${st}/>${spud(-30, -8, 0.95)}${spud(28, -8, 0.95, "#d8a868")}${spud(0, -26, 0.95, "#deb676")}</g>`;
  const posy = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M0 44 L-22 -8 M0 44 L0 -18 M0 44 L24 -8" stroke="#3f7a3a" stroke-width="8"/><path d="M-16 40 h32 l-6 26 h-20 z" fill="#a8324a" ${st}/>${bloom(-26, -12, 1.5)}${bloom(26, -12, 1.5)}${bloom(0, -34, 1.6)}${bloom(0, 0, 1.4)}</g>`;

  return {
    // 1780s French soldier: black tricorne, blue coat with red facings, white crossbelt, musket on the shoulder
    "fig-guard": (L, R, _pose, k = 0) => {
      const skin = pick(SKIN, k), blue = "#2f4a86";
      return `<g>${hose(R, 270, "#e9e4d6")}${hose(L, 240, "#f4efe4")}
        ${armSeg(-R * 0.7, 230, 192, 128, blue, skin)}
        ${longCoat(blue, "#f4efe4")}
        <path d="M206 190 L236 186 L232 300 L214 262 Z M308 190 L278 186 L284 300 L300 262 Z" fill="#b8323a" ${st}/>
        <path d="M212 196 L300 322" stroke="${INK}" stroke-width="24"/><path d="M212 196 L300 322" stroke="#fbf8f0" stroke-width="15"/>
        <g transform="rotate(10 312 240)"><rect x="304" y="-34" width="11" height="180" fill="#8a929c" ${st}/><rect x="301" y="120" width="17" height="190" rx="5" fill="#6a4020" ${st}/><path d="M309 -34 v-58" stroke="${INK}" stroke-width="10"/><path d="M309 -34 v-56" stroke="#dfe4ea" stroke-width="5"/></g>
        ${wigFace(skin)}
        <path d="M178 92 Q192 50 258 38 Q322 48 340 90 Q300 72 258 78 Q214 74 178 92 Z" fill="#1c1c24" ${st}/><path d="M182 90 Q214 74 258 78 Q300 74 336 88" stroke="#f1ede2" stroke-width="6" fill="none"/><circle cx="226" cy="62" r="11" fill="#fbf8f0" ${st}/>
        ${armSeg(-28, 284, 192, 92, blue, skin)}</g>`;
    },
    // Antoine Parmentier: powdered wig, plum coat. Poses: "dish" (platter of potatoes), "posy" (potato flowers), "prison" (shirt, bowl)
    "fig-parmentier": (L, R, pose) => {
      const skin = SKIN[0], coat = "#6a3048", jail = pose === "prison";
      if (jail) return `<g>${leg(R, 270, 324, 32, 500, "#6a6252", "#3a2a1c")}${leg(L, 240, 324, 32, 500, "#7a7260", "#3a2a1c")}
        ${armSeg(-24, 234, 192, 104, "#d8ccb0", skin)}<path d="M206 184 Q256 158 308 184 L318 344 L292 332 L270 348 L246 334 L222 348 L196 336 Z" fill="#e2d8bf" ${st}/>
        <path d="M222 260 h30 v28 h-30 z" fill="#a8895a" ${st}/><rect x="238" y="144" width="38" height="40" rx="8" fill="${skin}" ${st}/>${face(258, 114, 40, skin, false)}
        <path d="M212 110 Q206 62 260 62 Q306 64 300 98 Q276 80 242 92 L236 136 L222 142 Z" fill="${HAIR[0]}" ${st}/>
        ${armSeg(-62, 284, 196, 88, "#e2d8bf", skin)}<g transform="translate(372 236)">${spud(-22, -14, 0.9)}${spud(22, -14, 0.9)}${spud(0, -26, 0.9, "#deb676")}<path d="M-50 -10 H50 Q44 34 0 36 Q-44 34 -50 -10 Z" fill="#8a5a34" ${st}/></g></g>`;
      return `<g>${hose(R, 270, "#3a3040")}${hose(L, 240, "#4a3e50")}${armSeg(-R * 0.7, 230, 192, 128, coat, skin)}${longCoat(coat, "#d8b46a")}${wigFace(skin)}
        ${pose === "dish" ? armSeg(-82, 284, 200, 66, coat, skin) + platter : pose === "posy" ? armSeg(-74, 284, 198, 84, coat, skin) + posy(394, 176) : armSeg(-L * 0.7 - 8, 284, 192, 128, coat, skin)}</g>`;
    },
    // Louis XVI: powdered wig, blue silk coat, sash, potato flowers on the lapel
    "fig-louis": (L, R) => `<g>${hose(R, 272, "#c9b06a")}${hose(L, 238, "#d8c07a")}${armSeg(-R * 0.6, 226, 192, 128, "#3f6aa8", SKIN[3])}
        <g transform="translate(256 0) scale(1.14 1) translate(-256 0)">${longCoat("#3f6aa8", "#f4e6c0")}</g><path d="M212 200 L304 330" stroke="#c8412a" stroke-width="18"/>
        <path d="M196 402 l-6 -60 M318 402 l8 -58" stroke="#e8c46a" stroke-width="7"/>${wigFace(SKIN[3])}${bloom(302, 212, 1.5)}${bloom(286, 236, 1.3)}${armSeg(-L * 0.6 - 10, 290, 194, 124, "#3f6aa8", SKIN[3])}</g>`,
    // Marie Antoinette: tall powdered hair with potato flowers, wide silk gown
    "fig-antoinette": (L, R) => `<g><g transform="skewX(${(L - R) * 0.1})" style="transform-origin:256px 498px">
        <path d="M256 262 C150 280 110 400 92 498 L420 498 C402 400 362 280 256 262 Z" fill="#d88a9a" ${st}/><path d="M256 270 L206 498 H306 Z" fill="#f6e2d2" ${st}/>
        ${[330, 390, 450].map((y) => `<path d="M${256 - (y - 262) * 0.2} ${y} q${(y - 262) * 0.2} 22 ${(y - 262) * 0.4} 0" stroke="#d88a9a" stroke-width="9" fill="none"/>`).join("")}</g>
        ${armSeg(-R * 0.4 + 8, 226, 200, 100, "#d88a9a", SKIN[3], 24)}<path d="M216 196 Q256 176 298 196 L286 276 H228 Z" fill="#d88a9a" ${st}/><path d="M228 192 Q258 222 288 192 L280 184 H236 Z" fill="${SKIN[3]}" ${st}/>
        <rect x="242" y="156" width="32" height="38" rx="8" fill="${SKIN[3]}" ${st}/><path d="M242 178 h32" stroke="#a8324a" stroke-width="6"/>${face(258, 132, 35, SKIN[3], false)}<circle cx="276" cy="142" r="6" fill="#e08a8a" opacity="0.7"/>
        <path d="M218 140 Q196 60 226 22 Q260 -4 296 24 Q312 60 296 110 Q270 92 240 108 Q240 130 230 146 Z" fill="#f1ede2" ${st}/><path d="M216 70 Q256 50 300 70" stroke="#c9c2b0" stroke-width="5" fill="none"/>
        <rect x="204" y="132" width="16" height="44" rx="8" fill="#f1ede2" ${st}/>${bloom(284, 34, 1.7)}${bloom(258, 14, 1.6)}${bloom(300, 62, 1.5)}${armSeg(-L * 0.4 - 18, 288, 200, 100, "#d88a9a", SKIN[3], 24)}</g>`,
    // French villager: felt hat and smock. Poses: "recoil" (both hands up), "sack" (stolen potatoes on the back)
    "fig-villager": (L, R, pose, k = 0) => {
      const skin = pick(SKIN, k + 1), smock = pick(["#8a6a44", "#5a6a7a", "#6a7a4a", "#7a4a3a"], k), hair = pick(HAIR, k);
      return `<g>${leg(R, 270, 330, 32, 500, "#5a4a3a", "#3a2a1c")}${leg(L, 240, 330, 32, 500, "#6a5a46", "#3a2a1c")}
        ${pose === "sack" ? `<path d="M214 176 Q150 140 116 200 Q86 290 150 322 Q214 326 222 250 Z" fill="#c9ac78" ${st}/><path d="M140 210 q24 40 14 84" stroke="#8a6a44" stroke-width="5" fill="none"/>${spud(196, 170, 0.9)}${spud(168, 158, 0.9, "#deb676")}` : ""}
        ${armSeg(pose === "recoil" ? -112 : -R * 0.8, 234, 194, pose === "recoil" ? 96 : 126, smock, skin)}
        <path d="M202 186 Q256 160 310 186 L328 364 Q256 380 184 364 Z" fill="${smock}" ${st}/><rect x="192" y="292" width="128" height="15" fill="#3a2a1c"/>
        <rect x="238" y="146" width="38" height="38" rx="8" fill="${skin}" ${st}/>${face(258, 116, 40, skin, pose === "recoil")}
        <path d="M220 106 q-6 28 8 44 l10 -6 q-8 -16 -4 -38 z" fill="${hair}"/><path d="M182 96 Q216 84 222 50 Q260 34 294 52 Q300 84 336 94 Q258 110 182 96 Z" fill="${pick(["#4a3a2c", "#6a5236", "#3a3a42"], k)}" ${st}/>
        ${armSeg(pose === "recoil" ? -132 : pose === "sack" ? 118 : -L * 0.8 - 8, 284, 194, pose === "recoil" ? 100 : pose === "sack" ? 74 : 126, smock, skin)}</g>`;
    },
    // French village woman: white cap, apron. Poses: "recoil", "basket" (potatoes in a basket)
    "fig-villagewoman": (L, R, pose, k = 0) => {
      const skin = pick(SKIN, k), dress = pick(["#a8523a", "#3f6a7a", "#7a5a8a"], k);
      return `<g><g transform="skewX(${(L - R) * 0.15})" style="transform-origin:256px 498px"><path d="M256 250 C190 300 172 420 154 492 L358 492 C340 420 322 300 256 250 Z" fill="${dress}" ${st}/><path d="M262 268 C296 320 312 400 318 466 L234 466 Z" fill="#f1ead8" ${st}/></g>
        ${armSeg(pose === "recoil" ? -114 : -R * 0.6, 234, 196, pose === "recoil" ? 90 : 112, dress, skin, 24)}<path d="M214 186 Q256 166 300 186 L304 278 H210 Z" fill="${dress}" ${st}/><path d="M222 184 L258 236 L292 184 Z" fill="#fbf8f0" ${st}/>
        <rect x="242" y="152" width="32" height="34" rx="8" fill="${skin}" ${st}/>${face(258, 126, 36, skin, pose === "recoil")}<path d="M212 138 Q200 70 260 72 Q306 72 302 112 Q262 92 238 118 L232 146 Z" fill="#fbf8f0" ${st}/><path d="M208 136 q14 10 26 6" stroke="${INK}" stroke-width="5" fill="none"/>
        ${pose === "recoil" ? armSeg(-134, 284, 196, 94, dress, skin, 24) : pose === "basket" ? `<path d="M296 300 q36 -78 78 0" stroke="#6a4a28" stroke-width="10" fill="none"/>${spud(314, 292, 0.9)}${spud(354, 292, 0.9)}${spud(334, 280, 0.9, "#deb676")}<path d="M288 298 h96 l-12 54 h-72 z" fill="#b88a52" ${st}/>${armSeg(-50, 284, 196, 56, dress, skin, 24)}` : armSeg(-L * 0.6 - 10, 284, 196, 112, dress, skin, 24)}</g>`;
    },
    // A wide row of flowering potato plants in tilled soil. Pose "dug" = pulled up, holes and loose potatoes left behind
    "fig-potatorow": (_L, _R, pose) => {
      const xs = Array.from({ length: 15 }).map((_, i) => -560 + i * 116);
      return `<g><path d="M-680 500 Q-640 464 -560 468 ${xs.map((x) => `Q${x + 58} 484 ${x + 116} 466`).join(" ")} Q1230 476 1250 500 Q256 530 -680 500 Z" fill="#6a4a2e" stroke="${INK}" stroke-width="4"/>
        ${xs.map((x, i) => pose === "dug" && i % 3 !== 0 ? `<ellipse cx="${x}" cy="482" rx="42" ry="12" fill="#2e1e12"/>${spud(x + 48, 476, 0.7)}` : plant(x, 484, 1.02 + (i % 3) * 0.1)).join("")}</g>`;
    },
    // Basket heaped with potatoes
    "fig-spudbasket": () => `<g>${[[150, 372], [206, 356], [262, 350], [318, 358], [368, 374], [182, 330], [240, 314], [300, 320], [264, 286]].map(([x, y], i) => spud(x, y, 1.5, i % 2 ? "#deb676" : "#c9975a")).join("")}
        <path d="M104 384 H408 L376 500 H136 Z" fill="#b88a52" ${st}/>${[0, 1, 2].map((r) => `<path d="M${112 + r * 9} ${412 + r * 28} H${400 - r * 9}" stroke="#7a5230" stroke-width="7" stroke-dasharray="26 12"/>`).join("")}<rect x="96" y="374" width="320" height="22" rx="10" fill="#cfa062" ${st}/></g>`,
    // Public notice on a post: a potato struck out
    "fig-bannotice": () => `<g><rect x="246" y="250" width="22" height="250" fill="#6a4a2e" ${st}/><rect x="126" y="60" width="262" height="250" rx="6" fill="#8a6238" ${st}/><path d="M146 78 L368 82 L364 292 L150 288 Z" fill="#f4e8c8" ${st}/>
        <text x="257" y="124" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="36" fill="${INK}">1748</text>${spud(257, 204, 2.5)}<path d="M186 144 L328 266 M328 144 L186 266" stroke="#c8412a" stroke-width="17" stroke-linecap="round"/></g>`,
    // Prison furniture: iron bars across a high window, straw bunk, heap of potatoes
    "fig-cell": () => `<g><path d="M-150 440 H250 V466 H-150 Z" fill="#7a5a38" ${st}/><path d="M-150 440 Q-60 400 40 424 Q150 398 250 440 Z" fill="#d8b860" ${st}/><rect x="-136" y="464" width="22" height="36" fill="#5a4028" ${st}/><rect x="212" y="464" width="22" height="36" fill="#5a4028" ${st}/></g>`,
    // Iron bars that line up with the "room" set's window when placed at x 0.5, y 0, size 1.3
    "fig-cellbars": () => `<g>${[0, 1, 2, 3, 4].map((i) => `<rect x="${112 + i * 68}" y="${[-205, -310, -345, -310, -205][i]}" width="15" height="${[605, 710, 745, 710, 605][i]}" fill="#3a3e48" ${st}/>`).join("")}${[-150, 80, 300].map((y) => `<rect x="94" y="${y}" width="324" height="17" fill="#3a3e48" ${st}/>`).join("")}</g>`,
    // Present-day visitor in jacket and jeans, bringing a potato
    "fig-visitor": (L, R, _pose, k = 0) => {
      const skin = pick(SKIN, k + 2), jacket = pick(["#d9822b", "#2f7a78", "#a8324a"], k), hair = pick(HAIR, k + 1);
      return `<g>${leg(R, 270, 330, 34, 500, "#34507a", "#f1ede2")}${leg(L, 240, 330, 34, 500, "#3f5f8f", "#f1ede2")}${armSeg(-R * 0.8, 232, 194, 126, jacket, skin)}
        <path d="M202 186 Q256 160 310 186 L316 342 Q256 354 196 342 Z" fill="${jacket}" ${st}/><path d="M258 178 V346" stroke="${INK}" stroke-width="5"/><rect x="238" y="146" width="38" height="36" rx="8" fill="${skin}" ${st}/>${face(258, 114, 40, skin, false)}
        <path d="M218 ${k % 2 ? 176 : 132} Q204 60 262 62 Q306 64 300 96 Q272 82 246 96 L240 ${k % 2 ? 170 : 130} Z" fill="${hair}" ${st}/>${armSeg(-66, 284, 198, 86, jacket, skin)}${spud(378, 230, 1.1)}</g>`;
    },
    // Dining table laid with potato dishes and candles
    "fig-feast": () => `<g><path d="M-250 372 H762 L790 500 H-278 Z" fill="#f1ead8" ${st}/><path d="M-250 372 H762 V392 H-250 Z" fill="#fffaf0" ${st}/>${Array.from({ length: 9 }).map((_, i) => `<path d="M${-220 + i * 116} 396 q14 50 -4 100" stroke="#cbbf9f" stroke-width="5" fill="none"/>`).join("")}
        ${[-170, 20, 210, 400, 590].map((x, i) => i % 2 ? `<g transform="translate(${x + 40} 372)">${spud(-26, -20, 0.9)}${spud(20, -20, 0.9)}${spud(-2, -40, 0.9, "#deb676")}<path d="M-60 -10 H60 Q46 4 0 4 Q-46 4 -60 -10 Z" fill="#5a86b0" ${st}/></g>` : `<g transform="translate(${x + 40} 372)"><path d="M-62 -6 Q-56 -58 0 -60 Q56 -58 62 -6 Z" fill="#e2b45a" ${st}/><path d="M-40 -28 q40 -26 80 0" stroke="#a8743a" stroke-width="6" fill="none"/><ellipse cy="-4" rx="74" ry="10" fill="#cfd4da" ${st}/></g>`).join("")}
        ${[-70, 306, 700].map((x) => `<g><circle cx="${x}" cy="264" r="54" fill="#ffd27a" opacity="0.3"/><rect x="${x - 7}" y="290" width="14" height="66" fill="#fbf8f0" ${st}/><path d="M${x} 250 q14 22 0 38 q-14 -16 0 -38 z" fill="#ffb83a" stroke="#c8712a" stroke-width="3"/><path d="M${x - 24} 372 h48 l-10 -18 h-28 z" fill="#c9a04a" ${st}/></g>`).join("")}</g>`,
    // Parmentier's tomb: stone chest with his name, potato plants round it. Pose "gifts" = potatoes left on top
    "fig-spudtomb": (_L, _R, pose) => `<g>${plant(20, 494, 1.1)}${plant(492, 494, 1.1)}<rect x="46" y="452" width="420" height="48" fill="#a8a496" ${st}/><rect x="74" y="292" width="364" height="162" fill="#cfcabb" ${st}/><path d="M50 292 L92 250 H420 L462 292 Z" fill="#b8b3a4" ${st}/><rect x="104" y="322" width="304" height="96" fill="#dedacd" stroke="#8a8678" stroke-width="5"/>
        <text x="256" y="382" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="38" fill="${INK}">PARMENTIER</text>
        ${pose === "gifts" ? [[130, 236], [178, 238], [228, 236], [276, 238], [326, 236], [376, 238], [202, 208], [252, 206], [302, 208]].map(([x, y], i) => spud(x, y, 1.05, i % 2 ? "#deb676" : "#c9975a")).join("") : ""}${plant(-50, 502, 1.2)}${plant(562, 502, 1.2)}</g>`,
  };
};
