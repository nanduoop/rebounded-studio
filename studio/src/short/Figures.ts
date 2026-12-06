// Hand-built period figures for the ink Shorts (v4). 512x512 box, feet on y=500, facing right.
// Legs and arms swing: L/R are degrees from SetActor's walk cycle (0 when standing).
// Names start with "fig-" so the builder knows they are not game-icons.
type Fig = (L: number, R: number, pose?: string) => string;

const legs = (L: number, R: number, hip = 330, w = 30, foot = 500) =>
  `<g transform="rotate(${L} 240 ${hip})"><rect x="${240 - w / 2}" y="${hip}" width="${w}" height="${foot - hip - 8}" rx="10"/><rect x="${236 - w / 2}" y="${foot - 18}" width="${w + 22}" height="18" rx="8"/></g>` +
  `<g transform="rotate(${R} 272 ${hip})"><rect x="${272 - w / 2}" y="${hip}" width="${w}" height="${foot - hip - 8}" rx="10"/><rect x="${268 - w / 2}" y="${foot - 18}" width="${w + 22}" height="18" rx="8"/></g>`;
const arm = (deg: number, x = 256, y = 185, len = 150, w = 26) =>
  `<g transform="rotate(${deg} ${x} ${y})"><rect x="${x - w / 2}" y="${y}" width="${w}" height="${len}" rx="12"/><circle cx="${x}" cy="${y + len + 4}" r="15"/></g>`;

export const FIGURES: Record<string, Fig> = {
  // Victorian gentleman: top hat, frock coat with tails, cane
  "fig-gent": (L, R, pose) => `<g fill="currentColor">
    ${legs(L, R)}
    ${arm(-R * 0.8, 236)}
    <path d="M200 175 Q256 150 312 175 L330 300 L346 372 L292 360 L256 340 L220 360 L166 372 L182 300 Z"/>
    <rect x="236" y="140" width="40" height="40" rx="8"/>
    <circle cx="258" cy="112" r="40"/>
    <path d="M272 96 q30 4 30 22 q-10 4 -26 0 z"/>
    <rect x="222" y="18" width="72" height="66" rx="5"/><rect x="204" y="78" width="108" height="14" rx="6"/>
    ${pose === "nose" ? `${arm(198, 280, 185, 84)}` : arm(-L * 0.8 - 8, 280)}
    <rect x="${300 + L * 0.6}" y="300" width="8" height="196" rx="4" transform="rotate(${-6 + L * 0.3} 304 300)"/>
  </g>`,
  // politician / MP: tailcoat, sideburns, no hat
  "fig-mp": (L, R, pose) => `<g fill="currentColor">
    ${legs(L, R)}
    ${arm(-R * 0.8, 236)}
    <path d="M198 178 Q256 152 314 178 L330 310 L344 380 L292 362 L256 344 L220 362 L168 380 L182 310 Z"/>
    <rect x="236" y="140" width="40" height="44" rx="8"/>
    <circle cx="258" cy="108" r="40"/><path d="M218 100 Q222 58 262 60 Q298 62 300 96 Q280 76 240 84 Z"/><path d="M290 112 l26 10 l-24 8 z"/><rect x="222" y="104" width="12" height="40" rx="5"/>
    ${pose === "nose" ? arm(198, 280, 185, 84) : arm(-L * 0.8 - 8, 280)}
  </g>`,
  // Victorian lady: bonnet, bell skirt
  "fig-lady": (L, R, pose) => `<g fill="currentColor">
    <path d="M256 250 C190 300 170 420 150 498 L362 498 C342 420 322 300 256 250 Z"/>
    <path d="M222 180 Q256 160 290 180 L300 270 L212 270 Z"/>
    ${arm(-R * 0.6, 236, 190, 120)}
    <circle cx="258" cy="128" r="36"/>
    <path d="M212 132 Q214 66 262 64 Q310 66 306 120 L292 108 Q262 86 230 112 Z"/>
    ${pose === "nose" ? arm(196, 280, 190, 80) : arm(-L * 0.6 - 10, 280, 190, 120)}
  </g>`,
  // navvy / sewer worker: flat cap, rolled sleeves, shovel over shoulder
  "fig-navvy": (L, R) => `<g fill="currentColor">
    ${legs(L, R, 320, 34)}
    <path d="M202 178 Q256 156 310 178 L318 330 L194 330 Z"/>
    <rect x="238" y="144" width="38" height="40" rx="8"/>
    <circle cx="258" cy="114" r="40"/>
    <path d="M214 104 Q220 64 262 66 Q300 68 304 96 L330 102 L320 112 L214 112 Z"/>
    <rect x="110" y="128" width="12" height="230" rx="5" transform="rotate(-38 116 240)"/>
    <path d="M60 330 l40 -20 l30 40 l-42 22 z" transform="rotate(-38 116 240)"/>
    ${arm(-30 + R * 0.3, 232, 186, 130, 30)}
    ${arm(-55 + L * 0.3, 284, 186, 130, 30)}
  </g>`,
  // Napoleon: bicorne worn sideways, greatcoat, hand in waistcoat
  "fig-napoleon": (L, R) => `<g fill="currentColor">
    ${legs(L, R, 340, 32)}
    ${arm(-R * 0.6, 236)}
    <path d="M196 182 Q256 156 316 182 L332 330 L350 400 L256 372 L162 400 L180 330 Z"/>
    <rect x="232" y="150" width="48" height="38" rx="8"/>
    <circle cx="258" cy="122" r="38"/>
    <path d="M176 100 Q256 18 336 100 Q256 120 176 100 Z"/><path d="M250 44 l12 0 l0 30 l-12 0 z" fill-opacity="0.5"/>
    <path d="M244 210 l40 0 l4 60 l-30 10 z" fill-opacity="0.6"/>
    <g transform="rotate(-80 280 196)"><rect x="268" y="196" width="26" height="70" rx="12"/></g>
  </g>`,
  // soldier: shako, musket on shoulder
  "fig-soldier": (L, R) => `<g fill="currentColor">
    ${legs(L, R, 330, 30)}
    <path d="M204 178 Q256 158 308 178 L318 336 L194 336 Z"/>
    <rect x="238" y="146" width="36" height="36" rx="8"/>
    <circle cx="256" cy="120" r="36"/>
    <path d="M222 92 L226 26 L290 26 L294 92 Z"/><rect x="214" y="88" width="88" height="12" rx="5"/><circle cx="258" cy="22" r="12"/>
    <rect x="300" y="-20" width="12" height="320" rx="5" transform="rotate(12 306 140)"/>
    ${arm(-R * 0.7, 236)}
    ${arm(-150, 286, 190, 110)}
  </g>`,
  // student / don in gown and mortarboard
  "fig-student": (L, R) => `<g fill="currentColor">
    ${legs(L * 0.6, R * 0.6, 400, 28)}
    <path d="M200 176 Q256 152 312 176 L344 430 L168 430 Z"/>
    <rect x="236" y="140" width="40" height="40" rx="8"/>
    <circle cx="258" cy="110" r="40"/>
    <path d="M190 64 L258 40 L326 64 L258 88 Z"/><rect x="226" y="66" width="64" height="22"/><path d="M322 66 l4 50" stroke="currentColor" stroke-width="5"/>
    ${arm(-R * 0.6 + 8, 232, 186, 160, 34)}
    ${arm(-L * 0.6 - 8, 284, 186, 160, 34)}
  </g>`,
  // Byron: open collar, cloak, curly hair, slight limp swagger
  "fig-byron": (L, R) => `<g fill="currentColor">
    ${legs(L, R)}
    <path d="M188 176 Q256 146 324 176 L360 420 L300 392 L256 352 L212 392 L152 420 Z"/>
    <rect x="236" y="138" width="40" height="44" rx="8"/>
    <circle cx="258" cy="106" r="42"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${220 + i * 14}" cy="${70 + (i % 2) * 8}" r="18"/>`).join("")}
    <circle cx="214" cy="100" r="16"/>
    ${arm(-L * 0.6 - 6, 284, 186, 140)}
  </g>`,
  // brown bear on all fours (walks: legs swing)
  "fig-bear": (L, R) => `<g fill="currentColor">
    <g transform="rotate(${L * 0.7} 150 360)"><rect x="128" y="340" width="48" height="150" rx="20"/></g>
    <g transform="rotate(${R * 0.7} 196 360)"><rect x="176" y="340" width="44" height="150" rx="20" fill-opacity="0.75"/></g>
    <g transform="rotate(${R * 0.7} 330 360)"><rect x="310" y="340" width="48" height="150" rx="20"/></g>
    <g transform="rotate(${L * 0.7} 372 360)"><rect x="352" y="340" width="44" height="150" rx="20" fill-opacity="0.75"/></g>
    <ellipse cx="250" cy="335" rx="165" ry="100"/><circle cx="215" cy="262" r="78"/>
    <path d="M340 260 Q380 230 420 236 L470 280 Q500 300 498 318 Q470 334 420 330 Q370 340 340 330 Z"/>
    <circle cx="390" cy="224" r="22"/><ellipse cx="496" cy="312" rx="12" ry="9" fill-opacity="0.4"/>
  </g>`,
};
export const figureSvg = (name: string, L: number, R: number, pose?: string) => FIGURES[name]?.(L, R, pose);
