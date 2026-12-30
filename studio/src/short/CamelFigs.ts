// Figures for short 152 (US Army camels, 1856). Same 512x512 box and walk-cycle signature as People.ts
// (feet on y=500, facing right). `pose` may hold several words, e.g. "pack spit".
type Kit = {
  INK: string; st: string; SKIN: string[]; HAIR: string[];
  pick: <T>(a: T[], k: number) => T;
  leg: (deg: number, x: number, hip: number, w: number, foot: number, cloth: string, boot: string) => string;
  armSeg: (deg: number, x: number, y: number, len: number, sleeve: string, skin: string, w?: number) => string;
  face: (cx: number, cy: number, r: number, skin: string, nose: boolean) => string;
};
type CFig = (L: number, R: number, pose?: string, look?: number) => string;

// two-segment leg that reaches from a hip to a foot on the ground, so a body can kneel, rise and walk
const ikLeg = (hx: number, hy: number, fx: number, fy: number, a: number, b: number, dir: number) => {
  const dx = fx - hx, dy = fy - hy, d = Math.min(a + b - 0.5, Math.max(12, Math.hypot(dx, dy)));
  const c = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  const th = Math.atan2(dy, dx) - dir * Math.acos(c);
  return { kx: hx + a * Math.cos(th), ky: hy + a * Math.sin(th) };
};

export const camelFigs = ({ INK, st, SKIN, HAIR, pick, leg, armSeg, face }: Kit): Record<string, CFig> => {
  const COAT = ["#c99355", "#b87f45", "#d8a968", "#a87440"];
  const limb = (hx: number, hy: number, fx: number, fy: number, dir: number, col: string, foot: string, up = 91, low = 96) => {
    const { kx, ky } = ikLeg(hx, hy, fx, fy - 10, up, low, dir);
    const p = `M${hx} ${hy} L${kx.toFixed(1)} ${ky.toFixed(1)} L${fx} ${fy - 10}`;
    return `<path d="${p}" stroke="${INK}" stroke-width="35" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${p}" stroke="${col}" stroke-width="25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M${fx - 20} ${fy} q-2 -20 18 -22 q26 0 30 22 z" fill="${foot}" ${st}/>`;
  };
  const bale = (x: number, y: number) =>
    `<rect x="${x}" y="${y}" width="92" height="62" rx="8" fill="#e2bd55" ${st}/>` +
    [0, 1, 2, 3].map((i) => `<path d="M${x + 8} ${y + 12 + i * 13} h${70 + (i % 2) * 8}" stroke="#b98f2f" stroke-width="3"/>`).join("") +
    `<path d="M${x + 26} ${y} v62 M${x + 66} ${y} v62" stroke="#7a4a22" stroke-width="5"/>`;
  const man = (L: number, R: number, o: { coat: string; coatDk: string; trouser: string; skin: string; hair: string; hat: string; nose?: boolean; front?: string; armL?: number; armR?: number; extra?: string; beard?: boolean; long?: boolean }) => `<g>
      ${leg(R, 270, 320, 32, 500, o.trouser, "#1f1a18")}
      ${leg(L, 240, 320, 32, 500, o.trouser, "#1f1a18")}
      ${armSeg(o.armR ?? -R * 0.8, 232, 190, 136, o.coatDk, o.skin)}
      <path d="M202 180 Q256 156 310 180 L322 296 L${o.long ? "336 392 L176 392" : "322 344 L190 344"} L190 296 Z" fill="${o.coat}" ${st}/>
      ${o.front ?? ""}
      <rect x="238" y="142" width="38" height="38" rx="8" fill="${o.skin}" ${st}/>
      ${face(258, 112, 40, o.skin, !!o.nose)}
      <path d="M220 98 q-6 30 6 48 l12 -2 q-6 -20 -2 -44 z" fill="${o.hair}" ${st}/>
      ${o.beard ? `<path d="M240 134 q28 22 56 -6 q-2 34 -30 38 q-22 -4 -26 -32 z" fill="${o.hair}" ${st}/>` : ""}
      ${o.hat}
      ${o.extra ?? ""}
      ${armSeg(o.armL ?? -L * 0.8 - 8, 284, 190, 136, o.coat, o.skin)}
    </g>`;
  const cap = `<path d="M216 86 Q216 46 262 46 Q296 46 300 74 L300 88 Z" fill="#26375f" ${st}/><rect x="216" y="78" width="84" height="12" fill="#1a2543"/><path d="M296 82 q32 2 34 14 l-36 -2 z" fill="#15151a" ${st}/><circle cx="282" cy="68" r="6" fill="#e8c46a"/>`;
  const wideHat = (col: string) => `<path d="M218 88 Q214 36 258 40 Q302 36 298 88 Z" fill="${col}" ${st}/><ellipse cx="258" cy="88" rx="74" ry="12" fill="${col}" ${st}/><path d="M219 78 h78" stroke="#4a2414" stroke-width="8"/>`;
  const buttons = [205, 235, 265, 295].map((y) => `<circle cx="272" cy="${y}" r="5" fill="#e8c46a"/>`).join("");
  const laughMouth = `<path d="M268 126 q14 18 26 -4 z" fill="#6a1f1f" ${st}/>`;

  return {
    // dromedary. poses: "kneel", "rise:<0..1>" (use motion "rise"), "hay" (four bales), "pack", "spit", "graze", "cap", "wild" (no halter)
    "fig-camel": (L, R, pose = "", k = 0) => {
      const coat = pick(COAT, k), dk = "#8a5c30";
      const m = /rise:([\d.]+)/.exec(pose);
      const up = m ? Number(m[1]) : pose.includes("kneel") ? 0 : 1;
      const d = (1 - up) * 122, s = up;
      const step = (g: number) => ({ x: g * 1.7 * s });
      const a = step(L), b = step(R);
      const graze = pose.includes("graze");
      const neck = graze ? "M322 262 Q392 330 424 398" : "M318 268 Q396 306 400 214 Q402 170 412 142";
      const hx = graze ? 424 : 412, hy = graze ? 404 : 128;
      const hay = pose.includes("hay"), pack = pose.includes("pack");
      const head = `<g transform="translate(${hx} ${hy}) rotate(${graze ? 48 : 0})">
        <path d="M-22 -14 l-8 -24 l20 12 z" fill="${coat}" ${st}/>
        <path d="M-28 6 Q-30 -26 4 -28 Q30 -26 52 -8 Q78 -2 78 16 Q76 32 50 30 Q20 38 -6 32 Q-26 26 -28 6 Z" fill="${coat}" ${st}/>
        <path d="M44 22 q18 2 32 -4" stroke="${INK}" stroke-width="4" fill="none"/>
        <circle cx="66" cy="4" r="3.5" fill="${INK}"/>
        <circle cx="16" cy="-6" r="8" fill="#fbf4e2" ${st}/><circle cx="19" cy="-4" r="4" fill="${INK}"/>
        <path d="M5 -9 q11 -9 23 1" stroke="${INK}" stroke-width="7" fill="none"/>
        ${pose.includes("wild") ? "" : `<path d="M-14 -20 Q-6 8 -10 28 M-10 14 Q18 20 40 10 M42 -14 Q36 8 44 30" stroke="#9a2f22" stroke-width="6" fill="none"/>`}
        ${pose.includes("cap") ? `<g transform="translate(-262 -112) scale(1)">${cap}</g>` : ""}
        ${pose.includes("spit") ? [[100, 14, 9], [124, 12, 12], [152, 20, 8], [176, 24, 11], [204, 38, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d7e2a0" stroke="${INK}" stroke-width="3"/>`).join("") : ""}
      </g>`;
      return `<g>
        ${limb(182, 306 + d, 176 + b.x + (1 - s) * 40, 500, 1, dk, "#6a4524")}
        ${limb(318, 300 + d, 318 + a.x + (1 - s) * 34, 500, -1, dk, "#6a4524")}
        <g transform="translate(0 ${d.toFixed(1)})">
          <path d="M112 262 q-34 34 -22 96" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M112 262 q-34 34 -22 96" stroke="${dk}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M80 350 l24 0 l-10 34 z" fill="#6a4524" ${st}/>
          ${hay ? bale(138, 118) + bale(236, 118) : ""}
          <path d="${neck}" stroke="${INK}" stroke-width="62" fill="none" stroke-linecap="round"/>
          <path d="M108 270 Q112 222 168 214 Q188 138 228 138 Q268 140 282 212 Q344 214 350 268 Q350 334 292 338 L180 338 Q108 338 108 270 Z" fill="${coat}" ${st}/>
          <path d="${neck}" stroke="${coat}" stroke-width="51" fill="none" stroke-linecap="round"/>
          <path d="M206 158 q22 -22 44 0" stroke="#7a4f28" stroke-width="10" fill="none" stroke-linecap="round"/>
          <path d="M140 318 Q230 344 320 312" stroke="${dk}" stroke-width="8" fill="none" opacity="0.6"/>
          ${head}
        </g>
        ${limb(150, 304 + d, 146 + a.x + (1 - s) * 44, 500, 1, coat, "#7a5230")}
        ${limb(292, 304 + d, 290 + b.x + (1 - s) * 38, 500, -1, coat, "#7a5230")}
        <g transform="translate(0 ${d.toFixed(1)})">
          ${hay || pack ? `<path d="M164 200 Q228 170 292 200 L304 262 Q228 280 152 262 Z" fill="#a83a2c" ${st}/><path d="M158 244 Q228 262 300 244" stroke="#e8c46a" stroke-width="7" fill="none"/>` : ""}
          ${hay ? bale(130, 206) + bale(228, 206) + `<path d="M176 206 Q226 150 274 206" stroke="#7a4a22" stroke-width="7" fill="none"/>` : ""}
          ${pack ? `<rect x="146" y="214" width="78" height="78" rx="6" fill="#8a5a34" ${st}/><path d="M146 240 h78 M146 266 h78" stroke="#5a3820" stroke-width="4"/><text x="185" y="262" font-family="serif" font-weight="900" font-size="34" text-anchor="middle" fill="#f4e6c4">US</text>
            <rect x="236" y="216" width="70" height="74" rx="22" fill="#6d7f86" ${st}/><path d="M238 238 h66 M238 268 h66" stroke="${INK}" stroke-width="5"/><path d="M170 214 Q226 160 284 216" stroke="#7a4a22" stroke-width="8" fill="none"/>` : ""}
        </g></g>`;
    },
    // army mule. poses: "pack", "drink" (head down), "tired", "bolt" (wide eyes, galloping)
    "fig-mule": (L, R, pose = "", k = 0) => {
      const coat = pick(["#6b5443", "#7d6552", "#54463c"], k), dk = "#463629";
      const down = pose.includes("drink") || pose.includes("tired"), bolt = pose.includes("bolt");
      const a = L * 1.8, b = R * 1.8, neck = down ? "M326 268 Q372 300 392 344" : "M320 268 Q352 220 372 180";
      const hx = down ? 396 : 376, hy = down ? 352 : 172;
      return `<g>
        ${limb(176, 318, 172 + b - (bolt ? 60 : 0), bolt ? 486 : 500, 1, dk, "#2a2018", 83, 88)}
        ${limb(316, 318, 316 + a + (bolt ? 74 : 0), bolt ? 470 : 500, -1, dk, "#2a2018", 83, 88)}
        <path d="M116 268 q-40 ${bolt ? "-20 -60 10" : "30 -26 104"}" stroke="${INK}" stroke-width="15" fill="none" stroke-linecap="round"/>
        <path d="${neck}" stroke="${INK}" stroke-width="66" fill="none" stroke-linecap="round"/>
        <path d="M110 276 Q112 232 180 230 Q250 246 316 226 Q352 232 350 280 Q346 344 288 344 L184 344 Q112 344 110 276 Z" fill="${coat}" ${st}/>
        <path d="${neck}" stroke="${coat}" stroke-width="55" fill="none" stroke-linecap="round"/>
        <g transform="translate(${hx} ${hy}) rotate(${down ? 52 : bolt ? -8 : 22})">
          <path d="M-20 -14 q-30 -40 -18 -78 q26 22 28 72 z" fill="${coat}" ${st}/><path d="M0 -20 q-14 -44 6 -78 q20 30 16 78 z" fill="${coat}" ${st}/>
          <path d="M-28 4 Q-28 -28 8 -28 L74 -8 Q96 4 88 24 Q76 36 40 30 L-8 32 Q-28 26 -28 4 Z" fill="${coat}" ${st}/>
          <path d="M62 -11 Q96 2 88 24 Q78 34 58 32 Z" fill="#cdb79c" ${st}/>
          <circle cx="18" cy="-6" r="${bolt ? 11 : 7}" fill="#fbf4e2" ${st}/><circle cx="20" cy="-5" r="4.5" fill="${INK}"/>
          ${down ? `<path d="M7 -12 h23" stroke="${INK}" stroke-width="7"/>` : ""}
          ${bolt ? `<path d="M56 26 q18 22 30 2 z" fill="#6a1f1f" ${st}/>` : ""}
          ${pose.includes("tired") ? `<path d="M74 30 q12 34 -4 40 q-14 -8 -6 -38 z" fill="#d9707a" ${st}/>` : ""}
        </g>
        ${limb(148, 320, 144 + a - (bolt ? 70 : 0), bolt ? 478 : 500, 1, coat, "#2a2018", 83, 88)}
        ${limb(290, 320, 288 + b + (bolt ? 86 : 0), bolt ? 480 : 500, -1, coat, "#2a2018", 83, 88)}
        ${pose.includes("pack") ? `<path d="M176 236 Q230 220 290 236 L296 286 L170 286 Z" fill="#8a7a5a" ${st}/><rect x="182" y="206" width="104" height="52" rx="16" fill="#b9a57c" ${st}/><path d="M212 206 v80 M256 206 v80" stroke="#5a3820" stroke-width="6"/>` : ""}
        </g>`;
    },
    // 1850s US soldier: dark blue coat, sky-blue trousers, forage cap. poses: "nose", "laugh", "lead", "salute", "point"
    "fig-bluecoat": (L, R, pose = "", k = 0) => {
      const skin = pick(SKIN, k), nose = pose.includes("nose");
      const armL = pose.includes("salute") ? undefined : pose.includes("lead") ? -76 : pose.includes("point") ? -92 : undefined;
      const base = man(L, R, { coat: "#2b3e6b", coatDk: "#223257", trouser: "#7f9dbf", skin, hair: pick(HAIR, k), hat: cap, nose, armL: nose ? 0 : armL, armR: pose.includes("laugh") ? 34 : undefined,
        front: buttons + `<path d="M190 300 h132" stroke="#15151a" stroke-width="14"/><rect x="250" y="291" width="24" height="18" rx="3" fill="#e8c46a" ${st}/>`,
        extra: pose.includes("laugh") ? laughMouth : "" });
      if (!nose && !pose.includes("salute")) return base;
      const to = nose ? [300, 136] : [312, 84];
      const cut = base.slice(0, base.lastIndexOf(`<g transform="rotate(`)) ;
      return cut + `<path d="M284 200 L346 ${nose ? 214 : 176} L${to[0]} ${to[1]}" stroke="${INK}" stroke-width="35" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M284 200 L346 ${nose ? 214 : 176} L${to[0]} ${to[1]}" stroke="#2b3e6b" stroke-width="25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${to[0]}" cy="${to[1]}" r="15" fill="${skin}" ${st}/></g>`;
    },
    // army officer in a frock coat. poses: "point", "purse", "proud"
    "fig-officer": (L, R, pose = "", k = 0) => man(L, R, { coat: "#26375f", coatDk: "#1d2b4d", trouser: "#7f9dbf", skin: SKIN[0], hair: HAIR[2], long: true, beard: true, hat: wideHat("#1d1d22"),
      armL: pose.includes("point") ? -96 : pose.includes("purse") ? -62 : undefined, armR: pose.includes("proud") ? 38 : undefined,
      front: buttons + `<path d="M194 292 h130" stroke="#a83a2c" stroke-width="16"/><path d="M196 184 l34 -8 M282 176 l32 8" stroke="#e8c46a" stroke-width="12"/>`,
      extra: pose.includes("purse") ? `<path d="M396 258 q-26 8 -26 40 q2 26 32 26 q32 0 32 -28 q-2 -30 -26 -38 z" fill="#a8742f" ${st}/><text x="402" y="308" font-family="serif" font-weight="900" font-size="38" text-anchor="middle" fill="#f8e7b0">$</text>` : "" }),
    // Texan bystander: wide hat, waistcoat. poses: "laugh", "shock", "nose"
    "fig-texan": (L, R, pose = "", k = 0) => man(L, R, { coat: pick(["#8a5a34", "#5f6b3f", "#8a3f35", "#4d5e70"], k), coatDk: pick(["#6f4627", "#4b5531", "#6d3029", "#3b4958"], k), trouser: pick(["#4a4038", "#5a4a3a"], k),
      skin: pick(SKIN, k + 1), hair: pick(HAIR, k), hat: wideHat(pick(["#c9a56a", "#7a5230", "#3f342c"], k)), nose: pose.includes("shock"), beard: k % 3 === 1 && !pose,
      armL: pose.includes("laugh") ? -88 : pose.includes("shock") ? -148 : undefined, armR: pose.includes("laugh") ? 30 : pose.includes("shock") ? 146 : undefined,
      front: `<path d="M236 176 h42 l-6 160 h-30 z" fill="#efe4cc" ${st}/><path d="M240 178 l34 0 l-17 22 z" fill="#a83a2c" ${st}/>`,
      extra: pose.includes("laugh") ? laughMouth : pose.includes("shock") ? `<ellipse cx="282" cy="132" rx="8" ry="12" fill="#6a1f1f" ${st}/>` : "" }),
    // camel trader and handler: long robe, wrapped headcloth. poses: "lead", "offer"
    "fig-handler": (L, R, pose = "", k = 0) => {
      const robe = pick(["#e9dcc0", "#3f7a78", "#b5653a"], k), sash = pick(["#a83a2c", "#e0b040", "#2f4a6a"], k), skin = pick(["#b87f55", "#a56e46", "#c98f66"], k);
      return `<g>${leg(R * 0.6, 270, 380, 26, 500, "#efe6d2", "#6a3a1e")}${leg(L * 0.6, 240, 380, 26, 500, "#efe6d2", "#6a3a1e")}
        ${armSeg(-R * 0.7, 232, 192, 128, robe, skin, 32)}
        <path d="M206 182 Q256 158 306 182 L328 452 Q256 470 184 452 Z" fill="${robe}" ${st}/><path d="M256 176 V462" stroke="${INK}" stroke-width="3" opacity="0.35"/>
        <path d="M194 300 Q256 316 318 300 L320 326 Q256 342 192 326 Z" fill="${sash}" ${st}/>
        <rect x="238" y="142" width="38" height="38" rx="8" fill="${skin}" ${st}/>${face(258, 114, 39, skin, false)}
        <path d="M242 134 q26 20 52 -4 q-4 28 -28 30 q-20 -4 -24 -26 z" fill="#2a1e16" ${st}/>
        <path d="M212 98 Q208 46 260 46 Q308 48 304 96 Q258 76 212 98 Z" fill="${pick(["#c8412a", "#f3ead6", "#e0b040"], k)}" ${st}/><path d="M216 82 Q256 52 300 78 M226 62 Q262 60 296 92" stroke="${INK}" stroke-width="3" fill="none" opacity="0.5"/>
        ${armSeg(pose.includes("lead") || pose.includes("offer") ? -74 : -L * 0.7 - 8, 284, 192, 128, robe, skin, 32)}</g>`;
    },
    // Jefferson Davis, plain grey suit (a simplified figure, not a portrait)
    "fig-davis": (L, R) => man(L, R, { coat: "#8b8d8c", coatDk: "#727473", trouser: "#6a6c6c", skin: SKIN[3], hair: HAIR[3], long: true,
      hat: `<path d="M220 92 Q222 60 262 62 Q298 64 298 92 Q270 78 236 90 Z" fill="${HAIR[3]}" ${st}/>`,
      front: `<path d="M236 176 h42 l-6 120 h-30 z" fill="#f4efe4" ${st}/><path d="M242 178 h30 l-15 24 z" fill="#1a1a1e"/>`, extra: `<path d="M274 146 q14 24 20 -6 z" fill="${HAIR[3]}" ${st}/>` }),
    // props
    "fig-hatched-sign": () => `<g><rect x="246" y="250" width="20" height="250" fill="#6a4524" ${st}/><rect x="106" y="150" width="300" height="140" rx="8" fill="#e9d3a0" ${st}/><path d="M118 196 h276 M118 244 h276" stroke="#c9ab6c" stroke-width="4"/>
      <text x="256" y="208" font-family="Fraunces, serif" font-weight="900" font-size="50" text-anchor="middle" fill="#8a2a1c">CAMELS</text><text x="256" y="268" font-family="Fraunces, serif" font-weight="900" font-size="50" text-anchor="middle" fill="#1c2233">FOR SALE</text></g>`,
    "fig-thornbush": (_L, _R, _p, k = 0) => `<g>${Array.from({ length: 13 }).map((_, i) => { const a = -160 + i * 11.6, r = 170 + ((i * 37 + k * 11) % 60), x = 256 + r * Math.cos((a * Math.PI) / 180) * 1.05, y = 500 + r * Math.sin((a * Math.PI) / 180);
      return `<path d="M256 498 Q${(256 + x) / 2 + 12} ${(500 + y) / 2 - 24} ${x.toFixed(0)} ${y.toFixed(0)}" stroke="#5b5a2c" stroke-width="9" fill="none" stroke-linecap="round"/>` + [0.45, 0.65, 0.85, 1].map((q, j) => { const px = 256 + (x - 256) * q, py = 500 + (y - 500) * q - 10 * (1 - q); return `<ellipse cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" rx="17" ry="8" transform="rotate(${a + (j % 2 ? 50 : -50)} ${px.toFixed(0)} ${py.toFixed(0)})" fill="${j % 2 ? "#8f9a4a" : "#74823c"}" stroke="${INK}" stroke-width="3"/>`; }).join(""); }).join("")}</g>`,
    "fig-trough": () => `<g><path d="M70 400 h372 l-26 84 h-320 z" fill="#8a5a34" ${st}/><ellipse cx="256" cy="402" rx="184" ry="20" fill="#7fa6b5" ${st}/><path d="M130 400 q40 -8 80 0 M270 404 q40 8 90 -2" stroke="#d8eaf0" stroke-width="5" fill="none"/><path d="M130 484 v16 M382 484 v16" stroke="${INK}" stroke-width="14"/></g>`,
    "fig-buggy": (L) => `<g><path d="M150 300 h220 l30 -66 h24 l-30 110 h-250 z" fill="#5a2f22" ${st}/><path d="M160 300 q-24 -130 80 -150 h74 v18 h-60 q-54 20 -44 132 z" fill="#2a2a30" ${st}/><path d="M394 330 h110" stroke="#6a4524" stroke-width="12"/>
      ${[190, 360].map((x) => `<g transform="translate(${x} 416) rotate(${L * 6})"><circle r="82" fill="none" stroke="${INK}" stroke-width="18"/><circle r="82" fill="none" stroke="#a8742f" stroke-width="9"/>${[0, 45, 90, 135].map((q) => `<path d="M-78 0 H78" transform="rotate(${q})" stroke="#a8742f" stroke-width="7"/>`).join("")}<circle r="14" fill="#6a4524" ${st}/></g>`).join("")}</g>`,
  };
};
