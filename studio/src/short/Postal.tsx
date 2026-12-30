// `post` set (short 153): Forest Hill, London, around 1900.
// set.place: "street" (brick villas with a front door) | "office" (post office interior) | "study" (Bray's room with a wall map).
// street: `door` "shut" | "open", or `doorAt` 0..1 (share of the line when it opens). The doorway is centred at x 0.78: stand people in it at y 0.04.
// study: `route: true` draws a delivery route across the map, mile by mile.
// Only the back layer lives here; Sets.tsx draws its usual fx on top, and its foreground strip on the street only.
import React from "react";

export interface IPostal { place?: string; door?: string; doorAt?: number; route?: boolean }

const X0 = -160, W = 1400, G = 1250;
const INK = "#1c2233";
const S = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };
const PAL: Record<string, { sky: string[]; far: string; brick: string; brickDk: string; stone: string; roof: string; pave: string; road: string; glass: string; hedge: string }> = {
  day: { sky: ["#86b8cc", "#c6dedb", "#f4ead0"], far: "#a3aeb4", brick: "#b8674a", brickDk: "#96503a", stone: "#efe2c6", roof: "#5a6478", pave: "#cdbfa6", road: "#a08e78", glass: "#5f7f92", hedge: "#5f8a4a" },
  dusk: { sky: ["#4a4a7c", "#d08474", "#f6c888"], far: "#7a6480", brick: "#a05646", brickDk: "#7c4038", stone: "#e2c8a6", roof: "#484a66", pave: "#a8948a", road: "#746470", glass: "#ffd98a", hedge: "#46644a" },
};

export const PostalSet: React.FC<{ set: IPostal; time: string; t: number; dur: number; dx: (d: number) => number }> = ({ set, time, t, dur, dx }) => {
  const place = set.place ?? "street", c = PAL[time] ?? PAL.day, id = `post-${place}-${time}`;
  const L = (d: number, kids: React.ReactNode) => <g transform={`translate(${dx(d)} 0)`}>{kids}</g>;
  const svg = (kids: React.ReactNode) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs><linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.sky[0]} /><stop offset="0.4" stopColor={c.sky[1]} /><stop offset="0.6" stopColor={c.sky[2]} /></linearGradient>
      <radialGradient id={`${id}-l`}><stop offset="0" stopColor="#ffe3a0" stopOpacity={0.7} /><stop offset="1" stopColor="#ffe3a0" stopOpacity={0} /></radialGradient>
      <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#1a0f08" stopOpacity={0.5} /></linearGradient></defs>{kids}</svg>;

  if (place === "office") return svg(<>
    <rect x={X0} y={0} width={W} height={1920} fill="#5f8078" />
    {L(0.3, <>
      {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={X0 + i * 90} y={0} width={44} height={1000} fill="#6b8d84" />)}
      <rect x={90} y={480} width={900} height={120} rx={8} fill="#a8302a" {...S} /><rect x={106} y={496} width={868} height={88} fill="none" stroke="#e8c46a" strokeWidth={5} />
      <text x={540} y={564} textAnchor="middle" fontFamily="Fraunces" fontWeight={900} fontSize={72} letterSpacing={8} fill="#fff3d0">POST OFFICE</text>
      {/* pigeonholes stuffed with letters and parcels */}
      <rect x={X0 + 10} y={880} width={760} height={360} fill="#6a4024" {...S} />
      {Array.from({ length: 24 }).map((_, i) => { const x = X0 + 26 + (i % 8) * 92, y = 896 + Math.floor(i / 8) * 114; return <g key={i}><rect x={x} y={y} width={82} height={102} fill="#3f2616" {...S} strokeWidth={4} />
        {(i * 7) % 5 === 0 ? <><rect x={x + 10} y={y + 44} width={60} height={54} fill="#c49a64" {...S} strokeWidth={4} /><path d={`M ${x + 40} ${y + 44} v 54 M ${x + 10} ${y + 70} h 60`} stroke="#6a4024" strokeWidth={4} /></>
          : [0, 1, 2].map((q) => <rect key={q} x={x + 12 + q * 18} y={y + 34 + ((i + q) % 3) * 10} width={14} height={66 - ((i + q) % 3) * 10} fill={["#fffaf0", "#f0dcb0", "#dbe6ea"][(i + q) % 3]} stroke={INK} strokeWidth={3} />)}</g>; })}
      {/* arched window to the street */}
      <path d="M 700 1200 V 960 Q 700 850 830 850 Q 960 850 960 960 V 1200 Z" fill="#f6e6bd" {...S} strokeWidth={14} /><path d="M 830 850 V 1200 M 700 1030 H 960" stroke="#6a4024" strokeWidth={9} />
      <polygon points="700,1200 960,1200 760,1920 380,1920" fill="#fff1c0" opacity={0.16 + 0.03 * Math.sin(t / 22)} />
      <circle cx={1040} cy={760} r={62} fill="#fffaf0" {...S} strokeWidth={12} /><path d={`M 1040 760 V 716`} stroke={INK} strokeWidth={7} /><path d="M 1040 760 V 728" stroke={INK} strokeWidth={9} transform={`rotate(${120 + t * 0.4} 1040 760)`} />
    </>)}
    <rect x={X0} y={1200} width={W} height={40} fill="#4a2c18" {...S} />
    {L(1, <>{Array.from({ length: 7 }).map((_, r) => Array.from({ length: 16 }).map((__, i) => { const h = 60 + r * 14, y = 1240 + r * 60 + r * r * 7; return <rect key={`${r}${i}`} x={X0 + i * 100 - 60} y={y} width={100} height={h} fill={(i + r) % 2 ? "#e6d4ac" : "#a05a44"} />; }))}</>)}
    <rect x={X0} y={1240} width={W} height={700} fill={`url(#${id}-f)`} />
  </>);

  if (place === "study") {
    const pts: [number, number][] = [[190, 1090], [270, 1010], [370, 1040], [450, 960], [560, 1040], [640, 975]];
    const q = set.route ? Math.min(1, Math.max(0, (t / Math.max(1, dur) - 0.4) / 0.5)) * (pts.length - 1) : 0, s = Math.min(pts.length - 2, Math.floor(q)), f = q - s;
    const at = [pts[s][0] + (pts[s + 1][0] - pts[s][0]) * f, pts[s][1] + (pts[s + 1][1] - pts[s][1]) * f];
    return svg(<>
      <rect x={X0} y={0} width={W} height={1920} fill="#46605e" />
      {L(0.3, <>
        {Array.from({ length: 18 }).map((_, i) => <g key={i}><rect x={X0 + i * 80} y={0} width={38} height={1240} fill="#4f6b68" />{Array.from({ length: 11 }).map((__, r) => <circle key={r} cx={X0 + i * 80 + 59} cy={60 + r * 112 + (i % 2) * 56} r={8} fill="#8fae9a" opacity={0.5} />)}</g>)}
        {/* wall map of south London */}
        <rect x={60} y={800} width={690} height={400} fill="#6a4024" {...S} /><rect x={80} y={820} width={650} height={360} fill="#f0e0b6" {...S} />
        <path d="M 80 870 Q 200 930 300 870 T 520 860 T 730 880 V 846 Q 620 820 520 834 T 300 842 T 80 838 Z" fill="#8fb8c4" /><circle cx={620} cy={1080} r={44} fill="#a8c08a" /><circle cx={290} cy={1130} r={32} fill="#a8c08a" />
        {[[80, 960, 730, 1010], [80, 1100, 730, 1060], [180, 880, 240, 1180], [400, 870, 360, 1180], [560, 870, 520, 1180], [680, 880, 700, 1180]].map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#c8ac78" strokeWidth={8} />)}
        {set.route && <>
          <path d={`M ${pts.slice(0, s + 1).map((v) => v.join(" ")).join(" L ")} L ${at.join(" ")}`} stroke="#c8322a" strokeWidth={13} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {pts.slice(1).map(([x, y], i) => q >= i + 1 && <g key={i}><circle cx={x} cy={y} r={11} fill="#fffaf0" {...S} /><g transform={`translate(${x} ${y + 48})`}><circle r={24} fill="#c4783c" {...S} /><circle r={17} fill="none" stroke="#8a4e22" strokeWidth={3} /><text y={10} textAnchor="middle" fontFamily="Fraunces" fontWeight={900} fontSize={28} fill="#3a1f0c">d</text></g></g>)}
          <g transform={`translate(${pts[0][0]} ${pts[0][1]})`}><rect x={-15} y={-26} width={30} height={42} fill="#c8322a" {...S} /><rect x={-9} y={-14} width={18} height={6} fill={INK} /></g>
          <path d="M 616 962 v -34 l 26 -24 l 26 24 v 34 z" fill="#b8674a" {...S} />
        </>}
        {/* window and bookshelf */}
        <rect x={830} y={860} width={330} height={360} fill="#6a4024" {...S} />{[0, 1, 2].map((r) => <g key={r}><rect x={844} y={876 + r * 114} width={302} height={100} fill="#3a2214" />{Array.from({ length: 10 }).map((_, i) => <rect key={i} x={850 + i * 29} y={890 + r * 114 + ((i * 5 + r) % 4) * 7} width={25} height={86 - ((i * 5 + r) % 4) * 7} fill={["#a8302a", "#d9a83e", "#3f6a8a", "#5f8a4a", "#8a5a7a"][(i * 3 + r) % 5]} stroke={INK} strokeWidth={3} />)}</g>)}
      </>)}
      <rect x={X0} y={1206} width={W} height={36} fill="#4a2c18" {...S} /><rect x={X0} y={1240} width={W} height={700} fill="#8a5a36" />
      {L(1, <>{Array.from({ length: 15 }).map((_, i) => <line key={i} x1={X0 + i * 100} y1={1240} x2={540 + (X0 + i * 100 - 540) * 1.7} y2={1920} stroke="#6a4024" strokeWidth={5} />)}<ellipse cx={520} cy={1610} rx={620} ry={170} fill="#a8443a" {...S} /><ellipse cx={520} cy={1610} rx={560} ry={145} fill="none" stroke="#e8c46a" strokeWidth={9} /></>)}
      <circle cx={640} cy={1220} r={520} fill={`url(#${id}-l)`} opacity={0.55} /><rect x={X0} y={1240} width={W} height={700} fill={`url(#${id}-f)`} />
    </>);
  }

  const open = set.door === "open" ? 1 : set.doorAt !== undefined ? Math.min(1, Math.max(0, (t - set.doorAt * dur) / 10)) : 0;
  const DX = 842, lit = time === "dusk";
  const win = (x: number, y: number, w: number, h: number, k: number) => <g key={k}><rect x={x - 12} y={y - 26} width={w + 24} height={28} fill={c.stone} {...S} /><rect x={x} y={y} width={w} height={h} fill={c.glass} {...S} />
    <path d={`M ${x} ${y} h ${w * 0.34} q -2 ${h * 0.5} ${-w * 0.34} ${h * 0.72} z M ${x + w} ${y} h ${-w * 0.34} q 2 ${h * 0.5} ${w * 0.34} ${h * 0.72} z`} fill="#fbf3e0" opacity={0.9} /><path d={`M ${x} ${y + h / 2} h ${w} M ${x + w / 2} ${y} v ${h}`} stroke="#fffaf0" strokeWidth={8} /><rect x={x} y={y} width={w} height={h} fill="none" {...S} strokeWidth={6} /><rect x={x - 14} y={y + h} width={w + 28} height={18} fill={c.stone} {...S} /></g>;
  return svg(<>
    <rect x={X0} y={0} width={W} height={1920} fill={`url(#${id}-s)`} />
    {L(0.12, <>{[0, 1, 2, 3].map((i) => { const x = ((i * 390 + t * (0.5 + i * 0.15)) % 1560) - 240, y = 260 + i * 95; return <g key={i} fill="#fff8e6" opacity={lit ? 0.3 : 0.7}><ellipse cx={x} cy={y} rx={150} ry={24} /><ellipse cx={x + 30} cy={y - 22} rx={76} ry={28} /></g>; })}</>)}
    {L(0.3, <>{Array.from({ length: 13 }).map((_, i) => <path key={i} d={`M ${X0 + i * 118} 760 V ${560 + ((i * 41) % 50)} l 59 -44 l 59 44 V 760 Z M ${X0 + i * 118 + 82} ${540 + ((i * 41) % 50)} v -50 h 20 v 66 z`} fill={c.far} />)}
      <path d="M 300 760 V 470 h 56 V 760 Z M 292 470 L 328 330 L 364 470 Z" fill={c.far} /></>)}
    {L(0.6, <>
      <path d={`M ${X0} 690 L ${X0 + 40} 620 H ${X0 + W - 40} L ${X0 + W} 690 Z`} fill={c.roof} {...S} />
      {[90, 560, 1010].map((x, i) => <g key={x}><rect x={x} y={520} width={110} height={130} fill={c.brickDk} {...S} />{[14, 46, 78].map((q) => <rect key={q} x={x + q} y={484} width={22} height={38} fill="#c9764e" {...S} strokeWidth={4} />)}
        {[0, 1, 2, 3].map((k) => { const a = (t * 0.7 + k * 32 + i * 11) % 128; return <circle key={k} cx={x + 56 + a * 0.8} cy={478 - a * 1.1} r={12 + a * 0.3} fill="#fff8ee" opacity={0.45 * (1 - a / 128)} />; })}</g>)}
      <rect x={X0} y={690} width={W} height={G - 660} fill={c.brick} />
      {Array.from({ length: 27 }).map((_, r) => <g key={r} opacity={0.35}><line x1={X0} y1={712 + r * 21} x2={X0 + W} y2={712 + r * 21} stroke={c.brickDk} strokeWidth={3} />{Array.from({ length: 30 }).map((__, i) => <line key={i} x1={X0 + i * 48 + (r % 2) * 24} y1={691 + r * 21} x2={X0 + i * 48 + (r % 2) * 24} y2={712 + r * 21} stroke={c.brickDk} strokeWidth={3} />)}</g>)}
      <rect x={X0} y={684} width={W} height={20} fill={c.stone} {...S} /><rect x={X0} y={880} width={W} height={16} fill={c.stone} {...S} strokeWidth={4} />
      {win(-60, 730, 110, 130, 1)}{win(250, 730, 110, 130, 2)}{win(530, 730, 110, 130, 3)}{win(786, 730, 110, 130, 4)}
      {/* bay window */}
      <path d="M 170 930 H 590 L 610 960 H 150 Z" fill={c.roof} {...S} /><rect x={170} y={960} width={420} height={290} fill={c.stone} {...S} />{win(192, 990, 90, 170, 5)}{win(310, 990, 140, 170, 6)}{win(478, 990, 90, 170, 7)}
      {win(-60, 990, 110, 170, 8)}
    </>)}
    {L(1, <>
      {/* porch: fixed to the ground plane so people line up with the doorway */}
      <rect x={DX - 128} y={856} width={256} height={G - 846} fill={c.stone} {...S} /><path d={`M ${DX - 150} 858 L ${DX} 792 L ${DX + 150} 858 Z`} fill={c.stone} {...S} />
      <rect x={DX - 92} y={890} width={184} height={G - 880} fill="#5a3a28" {...S} />
      <g opacity={open}><rect x={DX - 92} y={890} width={184} height={G - 880} fill="#f6cf86" {...S} /><rect x={DX - 92} y={1120} width={184} height={130} fill="#b8804a" /><path d={`M ${DX - 60} 930 h 50 v 66 h -50 z`} fill="#8a5a7a" {...S} strokeWidth={4} /><circle cx={DX + 44} cy={930} r={16} fill="#fff6d8" /></g>
      <g transform={`translate(${DX - 92} 0) scale(${1 - open * 0.8} 1)`}><rect x={0} y={890} width={184} height={G - 880} fill="#2f5a4a" {...S} /><path d="M 22 918 h 60 v 120 h -60 z M 102 918 h 60 v 120 h -60 z M 22 1080 h 60 v 140 h -60 z M 102 1080 h 60 v 140 h -60 z" fill="#3a6a58" stroke={INK} strokeWidth={4} /><rect x={66} y={1050} width={52} height={14} fill="#e8c46a" {...S} strokeWidth={4} /><circle cx={92} cy={990} r={12} fill="none" stroke="#e8c46a" strokeWidth={8} /></g>
      <rect x={DX - 150} y={G - 4} width={300} height={26} fill={c.stone} {...S} />
      {/* hedges, pavement, cobbles */}
      {[[X0, 860]].map(([x, w]) => <g key={x}><path d={`M ${x} ${G + 20} V ${G - 60} ${Array.from({ length: 12 }).map(() => "q 18 -36 36 0 q 18 -24 35 0").join(" ")} V ${G + 20} Z`} fill={c.hedge} {...S} /><rect x={x} y={G + 4} width={w - 8} height={22} fill={c.brickDk} {...S} /></g>)}
      <rect x={X0} y={G + 22} width={W} height={230} fill={c.pave} />{Array.from({ length: 19 }).map((_, i) => <path key={i} d={`M ${X0 + i * 90} ${G + 22} l ${(i - 8) * 9} 230`} stroke={INK} strokeWidth={4} opacity={0.22} />)}<path d={`M ${X0} ${G + 110} h ${W}`} stroke={INK} strokeWidth={4} opacity={0.22} />
      <rect x={X0} y={G + 248} width={W} height={26} fill={c.stone} {...S} /><rect x={X0} y={G + 274} width={W} height={600} fill={c.road} />
      {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 18 }).map((__, i) => { const w = 86 + r * 10; return <rect key={`${r}-${i}`} x={X0 + i * w + (r % 2) * (w / 2)} y={G + 284 + r * 48 + r * r * 3} width={w - 10} height={36 + r * 5} rx={12} fill="#fff3da" opacity={0.1 + ((i * 7 + r * 3) % 4) * 0.04} />; }))}
      {lit && <circle cx={DX} cy={1080} r={300} fill={`url(#${id}-l)`} opacity={0.6 * open + 0.2} />}
    </>)}
    <rect x={X0} y={G + 100} width={W} height={700} fill={`url(#${id}-f)`} />
  </>);
};
