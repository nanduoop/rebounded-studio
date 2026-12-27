// Full-colour period people (v7, owner note on 104 v6: "not good characters").
// Same 512x512 box and walk-cycle signature as Figures.ts (feet on y=500, facing right, L/R leg swing in degrees),
// so SetActor and the Thames walkers can use either. Flat vector with a thin ink outline, skin, clothes, hats,
// a white handkerchief for the "nose" pose. `look` picks a palette so a crowd isn't all one outfit.
const INK = "#1c2233";
const SKIN = ["#f1c9a2", "#e2ad84", "#c98f66", "#f4d2b2"];
const HAIR = ["#4a2e1c", "#2a1e16", "#7a5230", "#9a9a9a"];
const COATS = ["#2f3d5c", "#5a3424", "#3b4a32", "#4a2f4f", "#2b2b30"];
const DRESSES = ["#7a2f4a", "#2f5a6a", "#6a4a8a", "#8a5a2a", "#3f6a4a"];
const pick = <T,>(a: T[], k: number) => a[((k % a.length) + a.length) % a.length];
const st = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;

const leg = (deg: number, x: number, hip: number, w: number, foot: number, cloth: string, boot: string) =>
  `<g transform="rotate(${deg} ${x} ${hip})"><rect x="${x - w / 2}" y="${hip}" width="${w}" height="${foot - hip - 10}" rx="10" fill="${cloth}" ${st}/>` +
  `<path d="M${x - w / 2 - 2} ${foot - 26} h${w + 4} q22 2 26 18 v8 h-${w + 30} z" fill="${boot}" ${st}/></g>`;
const armSeg = (deg: number, x: number, y: number, len: number, sleeve: string, skin: string, w = 26) =>
  `<g transform="rotate(${deg} ${x} ${y})"><rect x="${x - w / 2}" y="${y}" width="${w}" height="${len}" rx="12" fill="${sleeve}" ${st}/>` +
  `<rect x="${x - w / 2 + 2}" y="${y + len - 14}" width="${w - 4}" height="10" fill="#f4efe4"/><circle cx="${x}" cy="${y + len + 8}" r="14" fill="${skin}" ${st}/></g>`;
// raised hand pressing a handkerchief to the nose
const noseArm = (x: number, y: number, sleeve: string, skin: string, faceX: number, faceY: number) =>
  `<path d="M${x} ${y + 6} Q${x + 46} ${y + 40} ${faceX + 6} ${faceY + 26}" stroke="${INK}" stroke-width="34" fill="none" stroke-linecap="round"/>` +
  `<path d="M${x} ${y + 6} Q${x + 46} ${y + 40} ${faceX + 6} ${faceY + 26}" stroke="${sleeve}" stroke-width="24" fill="none" stroke-linecap="round"/>` +
  `<path d="M${faceX - 6} ${faceY + 2} l34 -6 l8 30 l-30 12 z" fill="#fbf8f0" ${st}/><circle cx="${faceX + 8}" cy="${faceY + 30}" r="12" fill="${skin}" ${st}/>`;
// raised hand holding a brass whistle to the lips, with three blow lines
const whistleArm = (x: number, y: number, sleeve: string, skin: string) =>
  `<path d="M${x} ${y + 6} Q${x + 62} ${y + 30} 322 142" stroke="${INK}" stroke-width="34" fill="none" stroke-linecap="round"/>` +
  `<path d="M${x} ${y + 6} Q${x + 62} ${y + 30} 322 142" stroke="${sleeve}" stroke-width="24" fill="none" stroke-linecap="round"/>` +
  `<rect x="296" y="116" width="46" height="16" rx="6" fill="#e0b44a" ${st}/><circle cx="322" cy="140" r="13" fill="${skin}" ${st}/>` +
  `<path d="M356 112 l34 -16 M360 124 l40 0 M356 136 l34 16" stroke="#fff6e2" stroke-width="8" stroke-linecap="round"/>`;
const face = (cx: number, cy: number, r: number, skin: string, nose: boolean) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${skin}" ${st}/>` +
  `<path d="M${cx + r - 4} ${cy - 2} q12 6 0 14" fill="${skin}" ${st}/>` +
  `<circle cx="${cx + r * 0.45}" cy="${cy - r * 0.18}" r="4.5" fill="${INK}"/>` +
  (nose ? `<path d="M${cx + r * 0.25} ${cy - r * 0.42} l16 4" stroke="${INK}" stroke-width="4"/>` : `<path d="M${cx + r * 0.2} ${cy + r * 0.45} q10 4 18 -2" stroke="${INK}" stroke-width="4" fill="none"/>`);

// iron jackscrews on timber blocks, reaching `h` units up from the ground across a building's width
const jackscrews = (h: number) => `<rect x="10" y="${500 - h}" width="492" height="${h}" fill="#241a14"/>` +
  `<rect x="4" y="${500 - h - 4}" width="504" height="16" fill="#a8763e" ${st}/>` + [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const x = 34 + i * 74;
    return `<rect x="${x - 9}" y="${500 - h + 10}" width="18" height="${h - 34}" fill="#b9bec8" stroke="${INK}" stroke-width="4"/>` +
      Array.from({ length: Math.floor((h - 40) / 11) }).map((_, j) => `<path d="M${x - 9} ${500 - h + 22 + j * 11} l18 -6" stroke="${INK}" stroke-width="3"/>`).join("") +
      `<rect x="${x - 18}" y="456" width="36" height="22" rx="4" fill="#5a6070" ${st}/><path d="M${x} 467 h34" stroke="#8a5a2a" stroke-width="8" stroke-linecap="round"/><rect x="${x - 26}" y="478" width="52" height="22" fill="#a8763e" ${st}/>`;
  }).join("");

type CFig = (L: number, R: number, pose?: string, look?: number) => string;

export const PEOPLE: Record<string, CFig> = {
  // Victorian gentleman: top hat, frock coat, waistcoat, cravat, striped trousers, cane
  "fig-gent": (L, R, pose, k = 0) => {
    const skin = pick(SKIN, k), hair = pick(HAIR, k + 1), coat = pick(COATS, k), nose = pose === "nose";
    const coatDk = coat + "";
    return `<g>
      ${leg(R, 270, 320, 32, 500, "#55555f", "#1a1a1e")}
      <rect x="${312 + L * 0.5}" y="300" width="9" height="198" rx="4" fill="#3a2414" ${st} transform="rotate(${-6 + L * 0.3} 316 300)"/>
      ${leg(L, 240, 320, 32, 500, "#606070", "#1a1a1e")}
      ${armSeg(-R * 0.8, 232, 188, 140, coatDk, skin)}
      <path d="M200 178 Q256 154 312 178 L330 300 L348 376 L292 362 L256 340 L220 362 L164 376 L182 300 Z" fill="${coat}" ${st}/>
      <path d="M236 182 L276 182 L282 300 L256 318 L230 300 Z" fill="#9a6a34" ${st}/>
      <path d="M244 176 L268 176 L262 214 L250 214 Z" fill="#fbf8f0" ${st}/><path d="M246 190 l20 0 l-10 18 z" fill="#8a1f2a"/>
      ${[230, 258, 284].map((y) => `<circle cx="256" cy="${y}" r="4" fill="#e8c46a"/>`).join("")}
      <rect x="238" y="140" width="38" height="40" rx="8" fill="${skin}" ${st}/>
      ${face(258, 112, 40, skin, nose)}
      <path d="M222 100 q-6 30 6 46 l10 -2 q-6 -18 -2 -42 z" fill="${hair}" ${st}/>
      <rect x="222" y="24" width="72" height="62" rx="5" fill="#16161a" ${st}/><rect x="222" y="66" width="72" height="12" fill="#5a1f24"/>
      <rect x="202" y="80" width="112" height="14" rx="7" fill="#16161a" ${st}/>
      ${nose ? noseArm(280, 190, coat, skin, 286, 104) : armSeg(-L * 0.8 - 8, 282, 188, 140, coat, skin)}
    </g>`;
  },
  // MP: black tailcoat, white shirt, cravat, sideburns, no hat
  "fig-mp": (L, R, pose, k = 0) => {
    const skin = pick(SKIN, k + 2), hair = pick(HAIR, k), nose = pose === "nose";
    return `<g>
      ${leg(R, 270, 324, 32, 500, "#3a3a44", "#141416")}
      ${leg(L, 240, 324, 32, 500, "#44444e", "#141416")}
      ${armSeg(-R * 0.8, 232, 190, 142, "#1e2028", skin)}
      <path d="M198 180 Q256 154 314 180 L330 310 L346 384 L292 364 L256 344 L220 364 L166 384 L182 310 Z" fill="#23252e" ${st}/>
      <path d="M232 182 L280 182 L272 320 L256 334 L240 320 Z" fill="#f4f0e6" ${st}/><path d="M244 186 l24 0 l-12 22 z" fill="#1a1a1e"/>
      <rect x="238" y="142" width="38" height="42" rx="8" fill="${skin}" ${st}/>
      ${face(258, 108, 40, skin, nose)}
      <path d="M218 104 Q220 60 262 60 Q300 62 300 94 Q282 78 244 86 L240 150 L224 146 Z" fill="${hair}" ${st}/>
      ${pose === "whistle" ? whistleArm(280, 192, "#23252e", skin) : nose ? noseArm(280, 192, "#23252e", skin, 286, 100) : armSeg(-L * 0.8 - 8, 282, 190, 142, "#23252e", skin)}
    </g>`;
  },
  // Victorian lady: straw bonnet with ribbon, shawl, full skirt
  "fig-lady": (L, R, pose, k = 0) => {
    const skin = pick(SKIN, k + 3), dress = pick(DRESSES, k), hair = pick(HAIR, k + 2), nose = pose === "nose";
    const sway = (L - R) * 0.15;
    return `<g>
      <g transform="skewX(${sway})" style="transform-origin:256px 498px">
        <path d="M256 246 C188 300 166 420 146 496 L366 496 C346 420 324 300 256 246 Z" fill="${dress}" ${st}/>
        <path d="M156 470 Q256 490 356 470" stroke="#f4efe4" stroke-width="8" fill="none" opacity="0.7"/>
        ${[0, 1, 2].map((i) => `<path d="M${206 + i * 50} 300 Q${200 + i * 56} 400 ${186 + i * 70} 494" stroke="${INK}" stroke-width="3" fill="none" opacity="0.3"/>`).join("")}
      </g>
      <path d="M180 494 l30 0 l0 6 l-34 0 z" fill="#1a1a1e" transform="translate(${L * 0.6} 0)"/>
      <path d="M220 178 Q256 160 292 178 L302 272 L210 272 Z" fill="${dress}" ${st}/>
      <path d="M206 186 Q256 170 306 186 L318 250 Q256 280 194 250 Z" fill="#e2cfa8" ${st}/>
      ${armSeg(-R * 0.6, 234, 192, 116, "#e2cfa8", skin, 24)}
      ${face(258, 128, 36, skin, nose)}
      <path d="M226 116 q-4 22 8 34 l8 -6 q-8 -12 -4 -28 z" fill="${hair}"/>
      <path d="M208 134 Q206 62 262 60 Q316 62 310 122 L294 110 Q262 88 230 112 L222 140 Z" fill="#d8b46a" ${st}/>
      <path d="M232 132 q-10 30 -2 52" stroke="#a8324a" stroke-width="8" fill="none"/><path d="M208 128 Q260 140 306 116" stroke="#a8324a" stroke-width="9" fill="none"/>
      ${nose ? noseArm(282, 196, "#e2cfa8", skin, 284, 118) : armSeg(-L * 0.6 - 10, 282, 192, 116, "#e2cfa8", skin, 24)}
    </g>`;
  },
  // Six-storey brick hotel (1850s Chicago). Guests stand in the lit windows. `pose`:
  //   none     = at street level, short front steps
  //   "jacked" = no steps, for use with motion "lift" in front of fig-jackscrews
  //   "raised" = standing on its jackscrews, with a long steep flight of steps up to the door
  "fig-hotel": (_L, _R, pose, k = 0) => {
    const up = pose === "raised" ? 84 : 0, b = 500 - up;
    const brick = "#9c4a34", stone = "#e6d3a8", lit = "#ffd98a";
    const guest = (x: number, y: number, c: string) => `<circle cx="${x}" cy="${y - 24}" r="8" fill="${pick(SKIN, x + k)}" stroke="${INK}" stroke-width="2"/><path d="M${x - 12} ${y} v-9 q12 -12 24 0 v9 z" fill="${c}"/>`;
    const floors = [0, 1, 2, 3, 4].map((f) => {
      const y = b - 92 - f * 62;
      return `<rect x="4" y="${y + 14}" width="504" height="6" fill="${stone}"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => {
        const x = 22 + c * 54, on = (f * 5 + c * 3 + k) % 4 !== 0;
        return `<rect x="${x}" y="${y - 36}" width="34" height="44" fill="${on ? lit : "#4a4350"}" stroke="${stone}" stroke-width="4"/>` +
          ((f * 7 + c * 5 + k) % 4 === 1 && on ? guest(x + 17, y + 7, pick(COATS, f + c)) : "") + `<path d="M${x} ${y - 14} h34" stroke="${stone}" stroke-width="2.5"/>`;
      }).join("");
    }).join("");
    const steps = pose === "jacked" ? "" : Array.from({ length: pose === "raised" ? 8 : 3 }).map((_, i, a) => {
      const h = (up + 18) / a.length, w = 84 + i * (pose === "raised" ? 5 : 14);
      return `<rect x="${256 - w / 2}" y="${b - 18 + i * h}" width="${w}" height="${h + 1}" fill="${i % 2 ? "#cdb78a" : stone}" stroke="${INK}" stroke-width="3"/>`;
    }).join("");
    return `<g>${pose === "raised" ? jackscrews(up) : ""}
      <rect x="4" y="${b - 400}" width="504" height="400" fill="${brick}" ${st}/>${floors}
      <rect x="-8" y="${b - 412}" width="528" height="20" rx="3" fill="${stone}" ${st}/>
      ${[70, 400].map((x) => `<rect x="${x}" y="${b - 446}" width="34" height="36" fill="${brick}" ${st}/>`).join("")}
      <rect x="4" y="${b - 66}" width="504" height="66" fill="#6e3526" ${st}/>
      ${[24, 92, 160, 306, 374, 442].map((x) => `<path d="M${x} ${b - 6} v-34 q23 -22 46 0 v34 z" fill="${lit}" stroke="${stone}" stroke-width="4"/>`).join("")}
      <rect x="226" y="${b - 60}" width="60" height="44" fill="#3a2414" stroke="${stone}" stroke-width="5"/><path d="M256 ${b - 58} v40" stroke="${stone}" stroke-width="3"/>
      <rect x="146" y="${b - 90}" width="220" height="26" rx="3" fill="#20304a" ${st}/>
      <text x="256" y="${b - 70}" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="19" fill="${stone}">TREMONT HOUSE</text>
      ${steps}</g>`;
  },
  // A row of joined brick shops with awnings, for the Lake Street lift
  "fig-shoprow": (_L, _R, _pose, k = 0) => {
    const walls = ["#9c4a34", "#b88a52", "#7a5a6a", "#8a5a3a"], aw = ["#a8324a", "#2f5a6a", "#3f6a4a", "#c08a2a"], h = [262, 300, 246, 286];
    return `<g>${[0, 1, 2, 3].map((i) => {
      const x = -60 + i * 158, t = 500 - h[i];
      return `<rect x="${x}" y="${t}" width="158" height="${h[i]}" fill="${pick(walls, i + k)}" ${st}/><rect x="${x - 4}" y="${t - 12}" width="166" height="16" fill="#e6d3a8" ${st}/>` +
        [0, 1, 2].map((c) => `<rect x="${x + 16 + c * 46}" y="${t + 28}" width="32" height="56" fill="${(i + c) % 3 ? "#ffd98a" : "#4a4350"}" stroke="#e6d3a8" stroke-width="4"/>`).join("") +
        `<rect x="${x + 14}" y="414" width="80" height="66" fill="#ffd98a" ${st}/><rect x="${x + 106}" y="408" width="38" height="90" fill="#3a2414" ${st}/>` +
        `<path d="M${x + 6} 384 h146 l8 30 h-162 z" fill="${pick(aw, i)}" ${st}/>` + [0, 1, 2].map((c) => `<path d="M${x + 24 + c * 44} 385 h20 l2 28 h-22 z" fill="#f4efe4"/>`).join("");
    }).join("")}</g>`;
  },
  // Row of iron jackscrews on timber blocks; stands behind a building that has motion "lift"
  "fig-jackscrews": () => `<g>${jackscrews(110)}</g>`,
  // Pool of street mud and rainwater
  "fig-mud": () => `<g><ellipse cx="256" cy="478" rx="300" ry="38" fill="#4a3522"/><ellipse cx="250" cy="472" rx="262" ry="28" fill="#6b5334"/>
    <ellipse cx="190" cy="468" rx="120" ry="10" fill="#8c9a94" opacity="0.7"/><ellipse cx="370" cy="480" rx="80" ry="7" fill="#8c9a94" opacity="0.6"/></g>`,
  // New street level: a bank of fill with a plank road on top, cut open at the front
  "fig-roadfill": () => `<g><path d="M-420 500 L-390 372 H902 L932 500 Z" fill="#7a5a38" ${st}/>
    <path d="M-410 456 H922 M-400 414 H912" stroke="#5c4228" stroke-width="7" stroke-dasharray="60 26"/>
    ${Array.from({ length: 26 }).map((_, i) => `<circle cx="${-370 + i * 50}" cy="${398 + ((i * 37) % 84)}" r="${5 + (i % 3) * 3}" fill="#a88a5c"/>`).join("")}
    ${Array.from({ length: 27 }).map((_, i) => `<rect x="${-398 + i * 48.4}" y="352" width="48" height="24" fill="${i % 2 ? "#c79a5e" : "#b5884e"}" stroke="${INK}" stroke-width="3"/>`).join("")}</g>`,
};
export const peopleSvg = (name: string, L: number, R: number, pose?: string, look?: number) => PEOPLE[name]?.(L, R, pose, look);
