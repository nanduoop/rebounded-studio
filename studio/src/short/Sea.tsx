// Tropical sea set and ships (first used by 147-island-warship, Java 1942).
// SeaSet: sky -> far isles -> jungle isle / red coast -> open water with moving swell -> optional beach.
// SEA_FIGS share the 512x512 actor box of People.ts (waterline on y=490, bow to the right), so a layer
// such as "fig-ship-foliage" lands exactly on "fig-minesweeper" when x, y and size match.
import React from "react";

const INK = "#1c2233";
const X0 = -160, W = 1400, HOR = 1080;
export const SHORE_Y = 1560;

const PAL: Record<string, { sky: [string, string, string]; far: string; jungle: string; jungleHi: string; water: [string, string, string]; foam: string; sand: string }> = {
  day: { sky: ["#6fb3c4", "#b9dccb", "#f7e6ba"], far: "#7fa79a", jungle: "#3f6f4a", jungleHi: "#5f9152", water: ["#5fb0a8", "#2f8390", "#1d5468"], foam: "#e8f4e4", sand: "#e2c48c" },
  dusk: { sky: ["#3f3560", "#d2714e", "#f6c47c"], far: "#8a5a62", jungle: "#3a3f4a", jungleHi: "#5a5648", water: ["#c9805e", "#6a5470", "#33304f"], foam: "#ffdcae", sand: "#b98a62" },
  night: { sky: ["#0e1730", "#22345a", "#4a6286"], far: "#2f4464", jungle: "#182a3a", jungleHi: "#24404a", water: ["#3a5678", "#213a5c", "#101d36"], foam: "#a9c2dc", sand: "#6a6a72" },
};

const palm = (x: number, y: number, s: number, trunk: string, leaf: string, k: string | number) => (
  <g key={k} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -7 0 Q 4 -70 22 -140 L 32 -138 Q 18 -66 9 0 Z" fill={trunk} />
    {[-160, -125, -80, -35, 5, 35].map((a) => <path key={a} d="M 0 0 Q 45 -34 96 6 Q 48 -8 0 8 Z" transform={`translate(27 -140) rotate(${a})`} fill={leaf} />)}
  </g>
);
const isle = (x: number, y: number, w: number, h: number, col: string, hi: string, sand: string, k: string) => (
  <g key={k}>
    <path d={`M ${x - w / 2 - 20} ${y} q ${w / 2 + 20} -26 ${w + 40} 0 z`} fill={sand} />
    <path d={`M ${x - w / 2} ${y - 8} C ${x - w * 0.42} ${y - h * 0.7} ${x - w * 0.22} ${y - h * 0.8} ${x - w * 0.12} ${y - h} C ${x + w * 0.05} ${y - h * 1.05} ${x + w * 0.3} ${y - h * 0.8} ${x + w / 2} ${y - 8} Z`} fill={col} />
    {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={x - w * 0.38 + i * w * 0.095} cy={y - 14 - h * 0.34 * Math.sin((i + 0.6) / 9.2 * Math.PI)} rx={w * 0.075} ry={h * 0.15} fill={i % 2 ? hi : col} />)}
    {[-0.3, -0.05, 0.24].map((p, i) => palm(x + w * p, y - h * (0.42 + 0.3 * (i % 2)), h / 240, col, hi, i))}
  </g>
);

export const SeaSet: React.FC<{ time?: string; t: number; layer: "back" | "front"; dx: (d: number) => number; shore?: boolean; coast?: string; isles?: number; smoke?: boolean }> =
({ time = "day", t, layer, dx, shore, coast, isles = 2, smoke }) => {
  const P = PAL[time] ?? PAL.day;
  if (layer === "front") {
    // foreground: beach grass at the foot of the frame; open water stays clear
    return shore ? (
      <g fill={INK} opacity={0.9}>
        {Array.from({ length: 34 }).map((_, i) => <path key={i} d={`M ${X0 + i * 42} 1930 q ${6 + (i % 4) * 5} ${-60 - (i % 5) * 16} ${26 + (i % 3) * 14} ${-90 - (i % 5) * 20} q -10 60 4 ${90 + (i % 5) * 20} z`} />)}
      </g>
    ) : null;
  }
  const sunY = time === "dusk" ? 1010 : 430;
  const g = `sea-${time}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`${g}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.sky[0]} /><stop offset="0.4" stopColor={P.sky[1]} /><stop offset="0.57" stopColor={P.sky[2]} /></linearGradient>
        <linearGradient id={`${g}-water`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.water[0]} /><stop offset="0.35" stopColor={P.water[1]} /><stop offset="1" stopColor={P.water[2]} /></linearGradient>
      </defs>
      <rect x={X0} y={0} width={W} height={1920} fill={`url(#${g}-sky)`} />
      <g transform={`translate(${dx(0.15)} 0)`}>
        {time === "night" && Array.from({ length: 46 }).map((_, i) => <circle key={i} cx={X0 + ((i * 197) % W)} cy={60 + ((i * 131) % 860)} r={1.6 + (i % 3)} fill="#f3ead2" opacity={0.35 + 0.3 * Math.sin(t / 14 + i)} />)}
        <circle cx={770} cy={sunY} r={time === "night" ? 78 : 105} fill={time === "night" ? "#f3ead2" : "#fff3cc"} opacity={0.92} />
        {[0, 1, 2, 3].map((i) => {
          const cx = ((i * 410 + t * (0.5 + i * 0.15)) % 1600) - 260, cy = 330 + i * 165;
          return <g key={i} fill="#fff8e6" opacity={time === "night" ? 0.1 : 0.55}><ellipse cx={cx} cy={cy} rx={170} ry={24} /><ellipse cx={cx - 40} cy={cy - 24} rx={70} ry={34} /><ellipse cx={cx + 46} cy={cy - 18} rx={56} ry={26} /></g>;
        })}
      </g>
      <g transform={`translate(${dx(0.3)} 0)`}>
        {coast === "red"
          ? <><path d={`M ${X0} ${HOR + 10} L ${X0} ${HOR - 70} q 180 -46 380 -20 t 420 -14 t 620 8 L ${X0 + W} ${HOR + 10} Z`} fill={time === "night" ? P.far : "#c98a5a"} /><path d={`M ${X0} ${HOR + 10} L ${X0} ${HOR - 30} q 220 -26 460 -6 t 520 -8 t 440 4 L ${X0 + W} ${HOR + 10} Z`} fill={time === "night" ? P.jungle : "#a8623c"} />
            {Array.from({ length: 13 }).map((_, i) => <g key={i}><rect x={X0 + 60 + i * 108} y={HOR - 78} width={7} height={52} fill="#5a4030" /><ellipse cx={X0 + 63 + i * 108} cy={HOR - 84} rx={34 + (i % 3) * 8} ry={16} fill="#6d7a48" /></g>)}</>
          : coast === "java"
            ? <><path d={`M ${X0} ${HOR + 10} L ${X0} ${HOR - 90} L 60 ${HOR - 150} L 250 ${HOR - 330} L 300 ${HOR - 322} L 500 ${HOR - 130} L 700 ${HOR - 190} L 860 ${HOR - 270} L 1010 ${HOR - 150} L ${X0 + W} ${HOR - 90} L ${X0 + W} ${HOR + 10} Z`} fill={P.far} />
              <path d={`M ${X0} ${HOR + 10} ${Array.from({ length: 20 }).map((_, i) => `L ${X0 + i * 74} ${HOR - 60 - ((i * 47) % 40)}`).join(" ")} L ${X0 + W} ${HOR + 10} Z`} fill={P.jungle} />
              {/* harbour sheds and cranes */}
              {[80, 210, 560, 690].map((x, i) => <path key={x} d={`M ${x} ${HOR + 6} v -62 l 50 -26 l 50 26 v 62 z`} fill={i % 2 ? P.jungleHi : INK} opacity={0.9} />)}
              {[380, 900].map((x) => <path key={x} d={`M ${x} ${HOR + 6} l 20 -150 l 20 150 M ${x + 20} ${HOR - 144} l 96 -46 v 40`} stroke={INK} strokeWidth={8} fill="none" />)}</>
            : [isle(150, HOR + 8, 330, 90, P.far, P.far, P.far, "f1"), isle(640, HOR + 8, 220, 56, P.far, P.far, P.far, "f2"), isle(1040, HOR + 8, 300, 110, P.far, P.far, P.far, "f3")]}
        {smoke && [170, 610, 860].map((x, j) => Array.from({ length: 9 }).map((_, i) => {
          const ph = (t * 0.8 + i * 22) % 198;
          return <circle key={`${j}-${i}`} cx={x + ph * 0.7 + Math.sin(ph / 14 + j) * 12} cy={HOR - 50 - ph * 2.1} r={18 + ph * 0.42} fill="#2a2630" opacity={0.62 * (1 - ph / 198)} />;
        }))}
      </g>
      <rect x={X0} y={HOR} width={W} height={840} fill={`url(#${g}-water)`} />
      {/* light on the water under the sun or moon */}
      <g transform={`translate(${dx(0.2)} 0)`}>{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={770 - 34 - i * 7 + Math.sin(t / 9 + i * 2) * 12} y={HOR + 8 + i * 30} width={68 + i * 14} height={6} rx={3} fill="#fff3cc" opacity={0.5 - i * 0.03} />)}</g>
      <g transform={`translate(${dx(0.6)} 0)`}>
        {isles > 0 && isle(60, HOR + 92, 420, 200, P.jungle, P.jungleHi, P.sand, "m1")}
        {isles > 1 && isle(1010, HOR + 66, 330, 150, P.jungle, P.jungleHi, P.sand, "m2")}
      </g>
      <g transform={`translate(${dx(1)} 0)`}>
        {Array.from({ length: 11 }).map((_, i) => {
          const y = HOR + 60 + i * 44 + i * i * 2.4, off = (t * (1.2 + i * 0.25)) % 240;
          return <path key={i} d={`M ${X0 - off} ${y} ${Array.from({ length: 8 }).map(() => `q 60 ${-7 - i} 120 0 t 120 0`).join(" ")}`} stroke={i % 3 ? P.water[0] : P.foam} strokeWidth={3 + i * 0.35} fill="none" opacity={i % 3 ? 0.55 : 0.4} strokeDasharray={`${90 + i * 14} ${60 + i * 9}`} />;
        })}
        {shore && <g>
          <path d={`M ${X0} ${SHORE_Y + 4} q 200 -34 440 -6 t 480 -8 t 480 2 L ${X0 + W} 1920 L ${X0} 1920 Z`} fill={P.foam} opacity={0.8} transform={`translate(0 ${-10 + Math.sin(t / 16) * 9})`} />
          <path d={`M ${X0} ${SHORE_Y + 16} q 200 -34 440 -6 t 480 -8 t 480 2 L ${X0 + W} 1920 L ${X0} 1920 Z`} fill={P.sand} />
          {Array.from({ length: 24 }).map((_, i) => <ellipse key={i} cx={X0 + ((i * 211) % W)} cy={SHORE_Y + 70 + ((i * 67) % 250)} rx={16 + (i % 4) * 6} ry={4} fill="#8a6a45" opacity={0.25} />)}
        </g>}
      </g>
    </svg>
  );
};

type SFig = (L: number, R: number, pose?: string, look?: number) => string;
const st = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
const wake = `<path d="M-40 494 Q40 474 110 492 T260 492 T410 492 T560 490" stroke="#e8f4e4" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.85"/>`;
const leafBlob = (x: number, y: number, r: number, c: string) =>
  `<path d="M${x - r} ${y} q${-r * 0.1} ${-r * 0.6} ${r * 0.45} ${-r * 0.62} q${r * 0.3} ${-r * 0.55} ${r * 0.75} ${-r * 0.12} q${r * 0.62} ${-r * 0.08} ${r * 0.62} ${r * 0.52} q${r * 0.2} ${r * 0.55} ${-r * 0.5} ${r * 0.56} h${-r * 0.95} q${-r * 0.5} 0 ${-r * 0.37} ${-r * 0.34} z" fill="${c}" ${st}/>`;
const shipPalm = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0 Q2 -60 14 -120 L26 -118 Q16 -58 9 0 Z" fill="#7a5a38" ${st}/>` +
  [-165, -128, -85, -40, 0, 30].map((a, i) => `<path d="M0 0 Q36 -30 82 4 Q40 -4 0 10 Z" transform="translate(20 -120) rotate(${a})" fill="${i % 2 ? "#5f9a4a" : "#44793c"}" ${st}/>`).join("") + `</g>`;
const HULL = "M20 400 L58 400 L64 424 L352 424 L372 388 L500 376 L462 490 L44 490 Q24 446 20 400 Z";

export const SEA_FIGS: Record<string, SFig> = {
  // small 1930s Dutch minesweeper: raised bow, one gun forward, bridge, tripod mast, single funnel
  "fig-minesweeper": () => `<g>
    <path d="M286 262 L300 130 L314 262 M300 150 h-34 M300 150 h34 M300 134 L456 380 M300 134 L60 402" stroke="${INK}" stroke-width="5" fill="none"/>
    <path d="M170 262 h54 l6 122 h-66 z" fill="#8a96a0" ${st}/><path d="M169 278 h56 l2 22 h-59 z" fill="#2c3440"/>
    <rect x="92" y="368" width="206" height="58" fill="#aab4ba" ${st}/>
    <rect x="258" y="312" width="104" height="114" fill="#b8c1c6" ${st}/><rect x="248" y="258" width="104" height="58" rx="5" fill="#c6ced2" ${st}/>
    ${[262, 284, 306, 328].map((x) => `<rect x="${x}" y="272" width="15" height="18" fill="#2c3440"/>`).join("")}
    ${[112, 146, 180, 214].map((x) => `<circle cx="${x}" cy="396" r="8" fill="#2c3440"/>`).join("")}
    <path d="M396 384 v-26 h38 v22 z" fill="#8a96a0" ${st}/><path d="M428 364 l54 -14" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="${HULL}" fill="#7d8a94" ${st}/><path d="M34 470 L468 470 L462 490 L44 490 Z" fill="#7a3a34"/>
    <path d="M26 400 v-52" stroke="${INK}" stroke-width="5"/><path d="M26 348 h-34 v8 h34 z" fill="#b8323a"/><path d="M26 356 h-34 v8 h34 z" fill="#f4f0e6"/><path d="M26 364 h-34 v8 h34 z" fill="#2f4f8a"/>
    ${wake}</g>`,
  // rock paint over every bit of hull that still shows
  "fig-ship-rocks": () => `<g><path d="${HULL}" fill="#8a8272" ${st}/>
    ${[[40, 414, 74, 60], [122, 436, 84, 48], [214, 428, 70, 56], [292, 440, 82, 46], [372, 402, 74, 70]].map(([x, y, w, h], i) => `<path d="M${x} ${y + h} l${w * 0.14} ${-h * 0.72} l${w * 0.4} ${-h * 0.26} l${w * 0.36} ${h * 0.34} l${w * 0.1} ${h * 0.64} z" fill="${["#a39a86", "#6f6859", "#978d78"][i % 3]}" ${st}/><path d="M${x + w * 0.5} ${y + h * 0.06} l${-w * 0.12} ${h * 0.5}" stroke="${INK}" stroke-width="4" opacity="0.5"/>`).join("")}
    ${wake}</g>`,
  // cut trees and branches piled over deck, bridge and funnel
  "fig-ship-foliage": () => `<g>
    ${shipPalm(112, 330, 1.05)}${shipPalm(214, 250, 1.1)}${shipPalm(318, 220, 1.0)}${shipPalm(420, 360, 0.95)}
    ${[[196, 300, 62, "#3f6f3a"], [300, 262, 70, "#4a7f40"], [250, 330, 74, "#5f9a4a"], [120, 366, 66, "#4a7f40"], [350, 336, 70, "#3f6f3a"], [60, 398, 46, "#5f9a4a"], [190, 388, 66, "#3f6f3a"], [280, 396, 64, "#4a7f40"], [420, 380, 58, "#5f9a4a"], [116, 412, 46, "#3f6f3a"], [364, 408, 48, "#5f9a4a"], [464, 384, 34, "#3f6f3a"]].map(([x, y, r, c]) => leafBlob(x as number, y as number, r as number, c as string)).join("")}
  </g>`,
  // the finished disguise in one piece, for the scenes where the island sails (pose "night" darkens it)
  "fig-island-ship": (L, R, pose) => `<g${pose === "night" ? ` style="filter:brightness(0.5) saturate(0.75)"` : ""}>${SEA_FIGS["fig-ship-rocks"](L, R)}${SEA_FIGS["fig-ship-foliage"](L, R)}</g>`,
  // three patrol aircraft, drawn far above the box so they fly over the captions; the actor shadow falls on the water below them
  "fig-warplanes": () => [[250, -290, 1], [60, -220, 0.72], [90, -360, 0.72]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 30 Q10 6 70 4 L190 8 Q232 14 236 30 Q230 46 190 48 L60 46 Z" fill="#6f7a5a" ${st}/><path d="M4 28 L-14 -26 L20 -22 L48 10 Z" fill="#5f6a4c" ${st}/>
    <path d="M112 2 q30 -26 62 4 z" fill="#cfe3e6" ${st}/><path d="M92 34 L60 82 L104 84 L164 38 Z" fill="#5f6a4c" ${st}/>
    <circle cx="80" cy="26" r="11" fill="#b8323a"/><ellipse cx="240" cy="30" rx="5" ry="40" fill="#e8e2d0" opacity="0.6"/></g>`).join(""),
};
