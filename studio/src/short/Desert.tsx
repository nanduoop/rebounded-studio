// `desert` set (short 152): 1850s Texas and the Mediterranean ports the camels came from.
// set.place: "open" (mesas and cactus) | "coast" (Navy ship at a landing) | "market" (whitewashed port) | "fort" (Camp Verde)
// Only the back layer lives here; Sets.tsx draws its usual foreground and fx (dust, heat, glow) on top.
import React from "react";

export interface IDesert { place?: string }

const X0 = -160, W = 1400, H = 1080, G = 1240;
const INK = "#1c2233";
const PAL: Record<string, { sky: string[]; far: string; mid: string; ground: string; ground2: string; sun: string; sunY: number; leaf: string }> = {
  day: { sky: ["#7fb4c4", "#c4dcd2", "#f6e6bd"], far: "#c98f6e", mid: "#b06a45", ground: "#d9a968", ground2: "#b98048", sun: "#fff3c9", sunY: 430, leaf: "#5f7d45" },
  heat: { sky: ["#e08a3c", "#f0b75c", "#fae2a2"], far: "#cf8052", mid: "#a9552f", ground: "#d9984f", ground2: "#b06a34", sun: "#fff3c9", sunY: 480, leaf: "#6d7a3a" },
  dusk: { sky: ["#4a3a63", "#cf6f55", "#f6c981"], far: "#8e4f55", mid: "#6b3440", ground: "#a8684a", ground2: "#774238", sun: "#ffe2a0", sunY: 960, leaf: "#3f4f3c" },
  night: { sky: ["#0f1830", "#26365a", "#5b6a8c"], far: "#3a4668", mid: "#28324f", ground: "#4d5470", ground2: "#30374f", sun: "#f3ead2", sunY: 470, leaf: "#26394a" },
};
const S = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };
const mesa = (x: number, y: number, w: number, h: number, c: string, k = 0) => (
  <g key={k}><path d={`M ${x} ${y} l ${w * 0.12} ${-h * 0.55} l ${w * 0.06} ${-h * 0.45} h ${w * 0.6} l ${w * 0.08} ${h * 0.4} l ${w * 0.14} ${h * 0.6} z`} fill={c} />
    <path d={`M ${x + w * 0.13} ${y - h * 0.5} h ${w * 0.73} M ${x + w * 0.09} ${y - h * 0.3} h ${w * 0.82}`} stroke="#fff" strokeWidth={6} opacity={0.12} /></g>
);
const cactus = (x: number, y: number, s: number, c: string, k: number) => (
  <g key={k} transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" fill="none">
    {[[INK, 46], [c, 36]].map(([col, w]) => <path key={String(col)} d="M0 0 V-230 M0 -80 H-62 V-150 M0 -110 H58 V-190" stroke={String(col)} strokeWidth={Number(w)} strokeLinejoin="round" />)}
    <path d="M-6 -8 V-222 M8 -8 V-222" stroke="#fff" strokeWidth={3} opacity={0.2} />
  </g>
);
const palm = (x: number, y: number, s: number, c: string, k: number) => (
  <g key={k} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-10 0 Q-2 -140 16 -260 L30 -258 Q18 -130 14 0 Z" fill="#8a5f38" {...S} />
    {[-165, -130, -95, -50, -15, 20].map((a) => <path key={a} transform={`translate(22 -262) rotate(${a})`} d="M0 0 Q70 -44 140 12 Q70 -8 0 0 Z" fill={c} {...S} strokeWidth={4} />)}</g>
);

export const DesertSet: React.FC<{ set: IDesert; time: string; t: number; dx: (d: number) => number }> = ({ set, time, t, dx }) => {
  const c = PAL[time] ?? PAL.day, place = set.place ?? "open", id = `ds-${time}`;
  const L = (d: number, kids: React.ReactNode) => <g transform={`translate(${dx(d)} 0)`}>{kids}</g>;
  const wall = time === "dusk" ? "#d9a27c" : "#f3e7cf", shade = time === "dusk" ? "#b0765c" : "#d8c29a", dark = "#4a3428";
  const sea = place === "coast" || place === "market";
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.sky[0]} /><stop offset="0.4" stopColor={c.sky[1]} /><stop offset="0.6" stopColor={c.sky[2]} /></linearGradient>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.ground} /><stop offset="1" stopColor={c.ground2} /></linearGradient>
      </defs>
      <rect x={X0} y={0} width={W} height={1920} fill={`url(#${id}-s)`} />
      {L(0.12, <>
        {time === "night" && Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={(i * 197) % 1300 - 80} cy={(i * 131) % 940} r={2 + (i % 3)} fill="#fff6dc" opacity={0.45 + 0.4 * Math.sin(t / 14 + i)} />)}
        <circle cx={790} cy={c.sunY} r={210} fill={c.sun} opacity={0.18} /><circle cx={790} cy={c.sunY} r={104} fill={c.sun} opacity={0.95} />
        {[0, 1, 2, 3].map((i) => { const x = ((i * 390 + t * (0.5 + i * 0.15)) % 1560) - 240, y = 330 + i * 110; return <g key={i} fill="#fff8e6" opacity={time === "night" ? 0.1 : 0.55}><ellipse cx={x} cy={y} rx={150} ry={22} /><ellipse cx={x + 30} cy={y - 20} rx={76} ry={26} /></g>; })}
      </>)}
      {!sea && L(0.35, <>{mesa(-120, G - 40, 460, 300, c.far, 1)}{mesa(560, G - 40, 340, 220, c.far, 2)}{mesa(880, G - 40, 420, 340, c.far, 3)}</>)}
      {!sea && L(0.6, <>{mesa(300, G + 10, 380, 170, c.mid, 4)}<path d={`M ${X0} ${G + 40} Q 100 ${G - 90} 420 ${G - 10} T 900 ${G - 40} T ${X0 + W} ${G} V 1400 H ${X0} Z`} fill={c.mid} /></>)}
      {sea && L(0.5, <>
        <rect x={X0} y={H} width={W} height={260} fill={time === "dusk" ? "#6a5a7c" : "#3f8a96"} />
        {Array.from({ length: 7 }).map((_, i) => { const y = H + 14 + i * 24, off = (t * (0.8 + i * 0.25)) % 160; return <path key={i} d={`M ${X0 - 160 + off} ${y} ${Array.from({ length: 11 }).map(() => "q 40 -9 80 0 t 80 0").join(" ")}`} stroke={time === "dusk" ? "#f0b48a" : "#a8d6d6"} strokeWidth={3 + i * 0.5} fill="none" opacity={0.55} />; })}
      </>)}
      {place === "coast" && L(0.8, <g transform={`translate(0 ${3 * Math.sin(t / 22)})`}>
        {[[640, 800], [780, 760], [920, 810]].map(([x, y], i) => <g key={i}><rect x={x - 6} y={y} width={12} height={H + 60 - y} fill="#6a4524" {...S} strokeWidth={3} />
          {[0.2, 0.52].map((q) => <g key={q}><rect x={x - 74} y={y + 320 * q} width={148} height={8} fill="#6a4524" {...S} strokeWidth={3} /><path d={`M ${x - 72} ${y + 320 * q + 8} q 18 24 36 6 q 18 24 36 4 q 18 22 36 4 q 18 22 36 -6 z`} fill="#f4ead2" {...S} strokeWidth={3} /></g>)}</g>)}
        <path d={`M 480 ${H + 30} L 640 800 L 780 760 L 920 810 L 1060 ${H + 30}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.7} />
        <path d={`M 520 ${H + 36} H 1076 L 1040 ${H + 160} H 600 Q 540 ${H + 120} 470 ${H + 26} Z`} fill="#2b2a30" {...S} />
        <path d={`M 516 ${H + 62} H 1068 L 1062 ${H + 88} H 536 Z`} fill="#f0e4c8" {...S} strokeWidth={3} />
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={572 + i * 60} y={H + 66} width={20} height={18} fill={INK} />)}
        <path d={`M 1040 ${H + 30} V ${H - 90}`} stroke="#6a4524" strokeWidth={8} />
        <g transform={`translate(1036 ${H - 90}) scale(-1 1)`}>{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M 0 ${i * 10} q 45 ${8 * Math.sin(t / 9)} 104 0 v 10 q -59 ${8 * Math.sin(t / 9)} -104 0 z`} fill={i % 2 ? "#f6efdf" : "#b8392c"} />)}<rect width={44} height={40} fill="#2b3e6b" /></g>
      </g>)}
      {place === "market" && L(0.7, <>
        <g><rect x={-120} y={900} width={330} height={400} fill={wall} {...S} /><path d="M 0 900 A 90 90 0 0 1 180 900 Z" fill={shade} {...S} /><rect x={86} y={790} width={8} height={30} fill={dark} />
          <rect x={250} y={840} width={64} height={460} fill={wall} {...S} /><rect x={236} y={930} width={92} height={18} fill={shade} {...S} /><path d="M 246 840 L 282 750 L 318 840 Z" fill="#5c7f86" {...S} />
          <rect x={330} y={1000} width={260} height={300} fill={shade} {...S} /><rect x={820} y={930} width={400} height={360} fill={wall} {...S} /><rect x={800} y={916} width={440} height={22} fill={shade} {...S} />
          {[20, 120, 370, 480, 870, 980].map((x, i) => <path key={i} d={`M ${x} ${i > 3 ? 1080 : 1090} v -56 q 22 -34 44 0 v 56 z`} fill={dark} {...S} strokeWidth={4} />)}
        </g>
        {[[330, "#b8392c"], [830, "#2f6f78"]].map(([x, col], i) => <g key={i}><path d={`M ${x} 1130 h 250 l 24 70 h -298 z`} fill={String(col)} {...S} />{[0, 1, 2].map((q) => <path key={q} d={`M ${Number(x) + 34 + q * 84} 1130 h 40 l ${-4 + q * 6} 70 h -46 z`} fill="#f3e7cf" />)}<path d={`M ${Number(x) - 14} 1200 v 90 M ${Number(x) + 264} 1200 v 90`} stroke={dark} strokeWidth={9} /></g>)}
        {palm(690, G + 30, 1.05, c.leaf, 1)}{palm(-20, G + 40, 1.2, c.leaf, 2)}
      </>)}
      {L(1, <><path d={`M ${X0} ${G - 8} Q 240 ${G - 26} 560 ${G - 6} T ${X0 + W} ${G - 14} V 1920 H ${X0} Z`} fill={`url(#${id}-g)`} />
        {Array.from({ length: 34 }).map((_, i) => { const y = G + 20 + ((i * 71) % 560), x = X0 + ((i * 263) % W), q = 0.5 + (y - G) / 560; return i % 3 ? <path key={i} d={`M ${x} ${y} q ${50 * q} ${-12 * q} ${110 * q} 0`} stroke={c.ground2} strokeWidth={5 * q} fill="none" opacity={0.6} /> : <ellipse key={i} cx={x} cy={y} rx={13 * q} ry={7 * q} fill={c.ground2} opacity={0.8} />; })}
      </>)}
      {place === "coast" && L(0.9, <g><path d={`M 610 ${H + 128} l 64 -18 L 800 ${G + 78} l -118 0 Z`} fill="#a8743f" {...S} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${626 + i * 12} ${H + 148 + i * 17} l ${68 + i * 7} -14`} stroke="#6a4524" strokeWidth={5} />)}
        {[-60, 60, 180].map((x) => <g key={x}><rect x={x} y={G - 60} width={20} height={90} fill="#6a4524" {...S} /></g>)}<rect x={-160} y={G - 66} width={390} height={18} fill="#a8743f" {...S} /></g>)}
      {place === "fort" && L(0.8, <>
        <rect x={-120} y={G - 200} width={400} height={230} fill="#c98f5c" {...S} /><rect x={-134} y={G - 216} width={430} height={26} fill="#a06a3e" {...S} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={-100 + i * 60} cy={G - 172} r={8} fill="#6a4524" {...S} strokeWidth={3} />)}
        <rect x={0} y={G - 120} width={62} height={150} fill={dark} {...S} />{[120, 210].map((x) => <rect key={x} x={x} y={G - 130} width={46} height={50} fill={dark} {...S} />)}
        <rect x={420} y={820} width={10} height={G - 800} fill="#6a4524" {...S} strokeWidth={3} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M 430 ${826 + i * 13} q 70 ${14 * Math.sin(t / 10)} 160 0 v 13 q -90 ${14 * Math.sin(t / 10)} -160 0 z`} fill={i % 2 ? "#f6efdf" : "#b8392c"} />)}<rect x={430} y={826} width={68} height={52} fill="#2b3e6b" />
        {[600, 730, 860, 990, 1120].map((x) => <rect key={x} x={x} y={G - 96} width={18} height={126} fill="#8a5a34" {...S} strokeWidth={4} />)}{[-74, -30].map((y) => <rect key={y} x={600} y={G + y} width={640} height={14} fill="#a8743f" {...S} strokeWidth={4} />)}
      </>)}
      {place === "open" && L(1, <>{cactus(110, G + 50, 1.0, c.leaf, 1)}{cactus(965, G + 26, 0.72, c.leaf, 2)}{cactus(430, G + 6, 0.42, c.leaf, 3)}</>)}
    </svg>
  );
};
