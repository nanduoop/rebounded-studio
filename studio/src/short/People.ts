// Full-colour period people (v7, owner note on 104 v6: "not good characters").
// Same 512x512 box and walk-cycle signature as Figures.ts (feet on y=500, facing right, L/R leg swing in degrees),
// so SetActor and the Thames walkers can use either. Flat vector with a thin ink outline, skin, clothes, hats,
// a white handkerchief for the "nose" pose. `look` picks a palette so a crowd isn't all one outfit.
import { SEA_FIGS } from "./Sea";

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
const face = (cx: number, cy: number, r: number, skin: string, nose: boolean) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${skin}" ${st}/>` +
  `<path d="M${cx + r - 4} ${cy - 2} q12 6 0 14" fill="${skin}" ${st}/>` +
  `<circle cx="${cx + r * 0.45}" cy="${cy - r * 0.18}" r="4.5" fill="${INK}"/>` +
  (nose ? `<path d="M${cx + r * 0.25} ${cy - r * 0.42} l16 4" stroke="${INK}" stroke-width="4"/>` : `<path d="M${cx + r * 0.2} ${cy + r * 0.45} q10 4 18 -2" stroke="${INK}" stroke-width="4" fill="none"/>`);

type CFig = (L: number, R: number, pose?: string, look?: number) => string;

export const PEOPLE: Record<string, CFig> = {
  ...SEA_FIGS,
  // 1940s sailor in tropical whites. Poses: "carry" (cut branch on the shoulder), "paint" (brush and bucket), "wave"
  "fig-sailor": (L, R, pose, k = 0) => {
    const skin = pick(SKIN, k), hair = pick(HAIR, k), white = pick(["#f4efe2", "#e9e6da"], k);
    const raised = (deg: number) => armSeg(deg, 282, 192, 104, white, skin);
    return `<g>
      ${leg(R, 270, 326, 34, 500, "#dcd6c6", "#1a1a1e")}
      ${leg(L, 240, 326, 34, 500, white, "#1a1a1e")}
      ${pose === "carry" ? `<path d="M120 214 L440 150" stroke="#7a5a38" stroke-width="16" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${130 + i * 34} ${212 - i * 7} q-46 ${i % 2 ? 54 : -70} -86 ${i % 2 ? 40 : -34} q40 ${i % 2 ? -44 : 10} 86 ${i % 2 ? -40 : 34} z" fill="${i % 2 ? "#4a7f40" : "#5f9a4a"}" ${st}/>`).join("")}` : ""}
      ${pose === "paint" ? `<path d="M196 326 h48 l-6 50 h-36 z" fill="#8a96a0" ${st}/><path d="M196 326 h48" stroke="#8a8272" stroke-width="12"/>` : ""}
      ${armSeg(pose === "paint" ? 4 : -R * 0.8, 230, 192, 132, white, skin)}
      <path d="M204 184 Q256 158 308 184 L316 332 Q256 348 196 332 Z" fill="${white}" ${st}/>
      <path d="M222 178 L256 238 L292 178 L304 196 L262 254 L250 254 L208 196 Z" fill="#2f4f8a" ${st}/>
      <rect x="198" y="318" width="116" height="16" fill="#2c3440"/>
      <rect x="238" y="144" width="38" height="38" rx="8" fill="${skin}" ${st}/>
      ${face(258, 114, 40, skin, false)}
      <path d="M220 104 q-4 26 8 40 l8 -6 q-6 -14 -2 -34 z" fill="${hair}"/>
      <path d="M210 92 Q206 54 260 52 Q314 54 310 92 Z" fill="#fbf8f0" ${st}/><rect x="212" y="80" width="98" height="17" rx="5" fill="#23304e" ${st}/>
      ${pose === "carry" ? raised(-128) : pose === "wave" ? raised(-150 + L * 0.8) : pose === "paint" ? `${raised(-104)}<path d="M384 214 l34 -10" stroke="#7a5a38" stroke-width="12"/><path d="M414 190 l28 -8 l8 28 l-28 8 z" fill="#8a8272" ${st}/>` : armSeg(-L * 0.8 - 8, 282, 192, 132, white, skin)}
    </g>`;
  },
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
      ${nose ? noseArm(280, 192, "#23252e", skin, 286, 100) : armSeg(-L * 0.8 - 8, 282, 190, 142, "#23252e", skin)}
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
};
export const peopleSvg = (name: string, L: number, R: number, pose?: string, look?: number) => PEOPLE[name]?.(L, R, pose, look);
