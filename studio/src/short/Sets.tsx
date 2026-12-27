// Full illustrated sets for the ink Shorts (v3, "moving engraving").
// Reference study (Faith vs Fact, Dec 5): every line plays inside a complete, lit environment; the camera
// never stops drifting; subjects move through the world; flat silhouettes in layers with atmospheric depth.
// All drawn in code: sky -> far skyline -> mid (river/street/field) -> subjects -> foreground silhouettes -> fx.
import React from "react";
import { interpolate, Easing } from "remotion";
import { ThamesSet } from "./Thames";
import { SeaSet } from "./Sea";

export interface ISet {
  kind: string;          // city | river | college | field | room | road | palace | outback | battle | sea
  time?: string;         // day | dusk | night | heat | smog
  water?: string;        // clean | sewage  (river)
  fx?: string[];         // stink | heat | smoke | rain | dust | fumes | glow
  pan?: string;          // left | right | in | up
  seed?: number;
  london?: boolean;
  landmark?: boolean;    // false hides the clock tower
  landmarkX?: number;
  shot?: string;      // road: put the Westminster clock tower on the skyline
  outfall?: boolean;     // river: a sewer pipe in the embankment pouring into the water
  shore?: boolean;       // sea: a beach across the near third (stand people at y >= 0.7)
  coast?: string;        // sea: far coast, "java" (volcanoes and harbour) or "red" (Australia); default small isles
  isles?: number;        // sea: jungle islands in the middle distance, 0 to 2
  curtains?: string;     // room: heavy drapes over the window (color)
}

export const HORIZON = 1080;   // sky above, ground below; captions live in the sky band, subjects on the ground
const W = 1400, X0 = -160;     // sets are drawn wider than the frame so the camera can drift

const SKY: Record<string, [string, string, string]> = {
  day: ["#cfd9d6", "#efe2c6", "#f6ecd4"],
  dusk: ["#4b3b5a", "#d9894e", "#f2cf8e"],
  night: ["#121a2e", "#2a3956", "#4d5f80"],
  heat: ["#d9873a", "#efb85a", "#f8e2a6"],
  smog: ["#6f7448", "#a9a46a", "#d9cf9c"],
};
const INK = "#1c2233";
const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
};
const rng = (seed: number) => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

// ---------- skyline pieces (silhouettes) ----------
const buildings = (r: () => number, y: number, h0: number, h1: number, col: string, chimneys = true, from = X0, to = X0 + W) => {
  const out: React.ReactNode[] = []; let x = from; let k = 0;
  while (x < to) {
    const w = 60 + r() * 110, h = h0 + r() * (h1 - h0);
    out.push(<rect key={`b${k}`} x={x} y={y - h} width={w + 2} height={h + 400} fill={col} />);
    if (r() > 0.45) out.push(<polygon key={`r${k}`} points={`${x},${y - h} ${x + w / 2},${y - h - 30 - r() * 30} ${x + w},${y - h}`} fill={col} />);
    if (chimneys && r() > 0.5) out.push(<rect key={`c${k}`} x={x + w * 0.7} y={y - h - 40} width={14} height={42} fill={col} />);
    x += w; k++;
  }
  return out;
};
const clockTower = (x: number, y: number, s: number, col: string, face: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-45} y={-520} width={90} height={520} fill={col} />
    <rect x={-55} y={-600} width={110} height={90} fill={col} />
    <circle cx={0} cy={-555} r={34} fill={face} /><line x1={0} y1={-555} x2={0} y2={-580} stroke={col} strokeWidth={5} /><line x1={0} y1={-555} x2={16} y2={-548} stroke={col} strokeWidth={5} />
    <polygon points="-60,-600 0,-760 60,-600" fill={col} /><rect x={-4} y={-800} width={8} height={50} fill={col} />
  </g>
);
const gothic = (x: number, y: number, w: number, h: number, col: string, win: string) => {
  const n = Math.floor(w / 60);
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h + 300} fill={col} />
      {Array.from({ length: n }).map((_, i) => (
        <path key={i} d={`M ${x + 20 + i * 60} ${y - h * 0.25} v ${-h * 0.4} q 12 -26 24 0 v ${h * 0.4} z`} fill={win} />
      ))}
      {Array.from({ length: n + 1 }).map((_, i) => (
        <polygon key={`p${i}`} points={`${x + i * (w / n) - 7},${y - h} ${x + i * (w / n)},${y - h - 46} ${x + i * (w / n) + 7},${y - h}`} fill={col} />
      ))}
    </g>
  );
};
const tower = (x: number, y: number, h: number, col: string, win: string) => (
  <g>
    <rect x={x - 50} y={y - h} width={100} height={h + 300} fill={col} />
    {[-50, 30].map((dx) => <rect key={dx} x={x + dx} y={y - h - 70} width={20} height={70} fill={col} />)}
    {[-50, 30].map((dx) => <polygon key={`t${dx}`} points={`${x + dx - 4},${y - h - 70} ${x + dx + 10},${y - h - 120} ${x + dx + 24},${y - h - 70}`} fill={col} />)}
    <path d={`M ${x - 16} ${y - h + 120} v -60 q 16 -30 32 0 v 60 z`} fill={win} />
  </g>
);
const hills = (y: number, amp: number, col: string, ph: number) => {
  let d = `M ${X0} ${y}`;
  for (let x = X0; x <= X0 + W; x += 40) d += ` L ${x} ${y - amp * (0.5 + 0.5 * Math.sin(x / 230 + ph)) - amp * 0.3 * Math.sin(x / 90 + ph * 2)}`;
  return <path d={`${d} L ${X0 + W} 2200 L ${X0} 2200 Z`} fill={col} />;
};
const tree = (x: number, y: number, s: number, col: string, gum = false) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-120} width={16} height={120} fill={col} />
    {gum ? <><ellipse cx={-30} cy={-140} rx={50} ry={22} fill={col} /><ellipse cx={30} cy={-170} rx={56} ry={24} fill={col} /><ellipse cx={0} cy={-205} rx={40} ry={18} fill={col} /></>
      : <><circle cx={0} cy={-170} r={70} fill={col} /><circle cx={-45} cy={-130} r={48} fill={col} /><circle cx={45} cy={-130} r={48} fill={col} /></>}
  </g>
);

// ---------- the set ----------
export const SetBackdrop: React.FC<{ set: ISet; t: number; dur: number; layer: "back" | "front" }> = ({ set, t, dur, layer }) => {
  const time = set.time ?? "day";
  const [s0, s1, s2] = SKY[time] ?? SKY.day;
  const far = mix(INK, s2, 0.62), mid = mix(INK, s2, 0.38), near = mix(INK, s2, 0.12);
  const lit = time === "night" ? "#f2c26b" : mix(s2, "#ffffff", 0.3);
  const r = rng(set.seed ?? (set.kind.length * 7 + 3));
  // camera drift inside the set: every layer moves, nearer layers move more (parallax)
  const p = interpolate(t, [0, Math.max(1, dur)], [0, 1]);
  const dir = -1;   // owner rule: camera drifts one way, smooth and stable
  const dx = (d: number) => (set.pan === "in" || set.pan === "up" ? 0 : dir * 70 * p * d);
  const dy = (d: number) => (set.pan === "up" ? 120 * (1 - p) * d : 0);
  const L = (d: number, kids: React.ReactNode) => <g transform={`translate(${dx(d)} ${dy(d)})`}>{kids}</g>;
  const fx = set.fx ?? [];

  if (set.kind === "thames" && layer === "back") return <ThamesSet time={time} water={set.water} t={t} seed={set.seed} outfall={set.outfall} walkers={(set as any).walkers} layer="back" dx={dx} />;
  if (set.kind === "sea" && layer === "back") return <SeaSet time={time} t={t} layer="back" dx={dx} shore={set.shore} coast={set.coast} isles={set.isles} smoke={fx.includes("smoke")} />;
  if (layer === "front") {
    // foreground silhouettes + atmosphere, drawn over the subjects
    const fr = rng((set.seed ?? 5) + 99);
    return (
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {L(1.6, <>
          {set.kind === "thames" && <ThamesSet time={time} water={set.water} t={t} seed={set.seed} layer="front" dx={(d) => dx(d) / 1.6} />}
          {set.kind === "sea" && <SeaSet time={time} t={t} layer="front" dx={dx} shore={set.shore} />}
          {set.kind !== "room" && set.kind !== "thames" && set.kind !== "sea" && <path d={`M ${X0} 1920 L ${X0} 1800 ${Array.from({ length: 36 }).map((_, i) => `L ${X0 + i * 40} ${1790 - fr() * 40}`).join(" ")} L ${X0 + W} 1800 L ${X0 + W} 1920 Z`} fill={INK} opacity={0.92} />}
          {(set.kind === "city" || set.kind === "river" || set.kind === "road") && <g>
            <rect x={-60} y={1250} width={16} height={560} fill={INK} /><rect x={-80} y={1230} width={56} height={40} fill={INK} />
            <circle cx={-52} cy={1250} r={60} fill={lit} opacity={time === "night" ? 0.25 : 0} />
          </g>}
          {(set.kind === "field" || set.kind === "palace" || set.kind === "outback") && <g>
            {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${X0 + i * 110 + 30} 1800 q 10 -70 30 -110 q -4 60 6 110 z`} fill={INK} />)}
          </g>}
        </>)}
        <g style={{ filter: "blur(7px)" }} transform={`translate(${dx(2.4)} 0)`}>
          {(set.kind === "city" || set.kind === "river" || set.kind === "road") && <><rect x={1050} y={0} width={80} height={1920} fill={INK} /><rect x={760} y={1640} width={500} height={36} fill={INK} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={790 + i * 52} y={1676} width={16} height={300} fill={INK} />)}</>}
          {(set.kind === "college" || set.kind === "hall") && <><rect x={-120} y={0} width={190} height={1920} fill={INK} /><rect x={-150} y={0} width={260} height={90} fill={INK} /></>}
          {(set.kind === "field" || set.kind === "palace" || set.kind === "battle" || set.kind === "outback") && Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${i < 5 ? -60 + i * 40 : 900 + (i - 5) * 50} 1920 q ${20 + i * 3} -300 ${60 + i * 4} -${520 + (i % 3) * 120} q -10 300 30 ${520 + (i % 3) * 120} z`} fill={INK} />)}
          {set.kind === "sewer" && <path d="M -200 1920 L -200 -100 L 160 -100 Q 60 600 120 1920 Z" fill="#0d0b08" />}
          {set.kind === "room" && <path d="M 1300 -50 L 940 -50 Q 1010 900 960 1980 L 1300 1980 Z" fill={set.curtains ?? INK} />}
        </g>
        {fx.includes("stink") && Array.from({ length: 14 }).map((_, i) => {
          const ph = (t * 1.1 + i * 23) % 200, life = Math.sin((ph / 200) * Math.PI);
          const x = 40 + ((i * 83) % 1000) + Math.sin((t + i * 40) / 22) * 50, y = 1700 - ph * 4.2;
          return <g key={i} opacity={0.5 * life} style={{ filter: "blur(10px)" }}>
            <ellipse cx={x} cy={y} rx={70 + ph * 0.5} ry={40 + ph * 0.3} fill={i % 2 ? "#9aae3a" : "#7d8f2a"} />
            <ellipse cx={x + 40} cy={y - 40} rx={50 + ph * 0.3} ry={30 + ph * 0.2} fill="#b8c24a" />
          </g>;
        })}
        {fx.includes("stink") && Array.from({ length: 8 }).map((_, i) => {
          const ph = (t * 0.9 + i * 37) % 180, x = 80 + i * 130 + Math.sin((t + i * 40) / 25) * 30;
          return <path key={`c${i}`} d={`M ${x} ${1620 - ph * 3.4} q 46 -70 0 -140 q -46 -70 0 -140`} stroke="#8a9a2a" strokeWidth={30} fill="none" strokeLinecap="round"
            opacity={0.6 * Math.sin((ph / 180) * Math.PI)} style={{ filter: "blur(4px)" }} />;
        })}
        {fx.includes("fumes") && <rect x={0} y={0} width={1080} height={1920} fill="#8a9a3c" opacity={0.18 + 0.05 * Math.sin(t / 12)} style={{ mixBlendMode: "multiply" }} />}
        {fx.includes("heat") && Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M ${X0} ${1220 + i * 70} ${Array.from({ length: 30 }).map((_, k) => `Q ${X0 + k * 50 + 25} ${1220 + i * 70 + Math.sin((t + k * 9 + i * 13) / 6) * 8} ${X0 + k * 50 + 50} ${1220 + i * 70}`).join(" ")}`}
            stroke="#fff3cf" strokeWidth={3} fill="none" opacity={0.25} />
        ))}
        {fx.includes("rain") && Array.from({ length: 70 }).map((_, i) => {
          const x = (i * 157) % 1180 - 50, y = ((t * 38 + i * 211) % 2100) - 100;
          return <line key={i} x1={x} y1={y} x2={x - 18} y2={y + 70} stroke="#dfe6ee" strokeWidth={3} opacity={0.45} />;
        })}
        {fx.includes("dust") && Array.from({ length: 30 }).map((_, i) => {
          const x = ((i * 97 + t * (2 + (i % 3))) % 1200) - 60, y = 1300 + ((i * 53) % 500) - Math.sin((t + i * 20) / 18) * 30;
          return <circle key={i} cx={x} cy={y} r={3 + (i % 4)} fill="#f1dcae" opacity={0.5} />;
        })}
        {fx.includes("glow") && <rect x={0} y={0} width={1080} height={1920} fill="url(#glw)" />}
        <defs><radialGradient id="glw" cx="0.5" cy="0.62" r="0.6"><stop offset="0" stopColor="#ffd890" stopOpacity={0.35} /><stop offset="1" stopColor="#ffd890" stopOpacity={0} /></radialGradient></defs>
      </svg>
    );
  }

  // ---- back layers ----
  const sunY = time === "dusk" ? 1080 : time === "heat" ? 520 : 420;
  const water = set.water === "sewage" ? ["#5b5a2e", "#7a6a35", "#3e3d22"] : time === "night" ? ["#24324f", "#3a4b6c", "#18223a"] : ["#7e98a3", "#a7bcc2", "#5d7680"];
  let mid_: React.ReactNode = null, far_: React.ReactNode = null;
  switch (set.kind) {
    case "city": case "river": case "road":
      far_ = <>{buildings(r, HORIZON - 20, 120, 300, far)}{(set.kind !== "road" || set.london) && set.landmark !== false && clockTower(set.landmarkX ?? 820, HORIZON - 10, 0.95, far, lit)}<polygon points={`300,${HORIZON - 200} 330,${HORIZON - 420} 360,${HORIZON - 200}`} fill={far} /></>;
      mid_ = buildings(r, HORIZON + 80, 60, 200, mid);
      break;
    case "college":
      far_ = <>{hills(HORIZON - 40, 60, far, 1)}{tower(160, HORIZON + 40, 420, far, lit)}{tower(920, HORIZON + 40, 380, far, lit)}</>;
      mid_ = <>{gothic(X0, HORIZON + 120, W, 260, mid, lit)}<path d={`M 470 ${HORIZON + 120} v -150 q 70 -90 140 0 v 150 z`} fill={mix(mid, "#000000", 0.3)} /></>;
      break;
    case "palace":
      far_ = <>{hills(HORIZON - 10, 70, far, 2)}<g>{gothic(560, HORIZON - 30, 420, 130, far, lit)}<rect x={720} y={HORIZON - 260} width={100} height={130} fill={far} /><polygon points={`710,${HORIZON - 260} 770,${HORIZON - 330} 830,${HORIZON - 260}`} fill={far} /></g></>;
      mid_ = <>{hills(HORIZON + 140, 50, mid, 4)}{tree(120, HORIZON + 130, 1.2, mid)}{tree(260, HORIZON + 120, 0.9, mid)}</>;
      break;
    case "field": case "battle":
      far_ = <>{hills(HORIZON - 30, 90, far, 0.5)}{tree(900, HORIZON - 40, 0.8, far)}{tree(980, HORIZON - 30, 0.6, far)}</>;
      mid_ = <>{hills(HORIZON + 130, 60, mid, 3)}<g stroke={mid} strokeWidth={8}>{Array.from({ length: 12 }).map((_, i) => <line key={i} x1={X0 + i * 120} y1={HORIZON + 150} x2={X0 + i * 120} y2={HORIZON + 230} />)}<line x1={X0} y1={HORIZON + 170} x2={X0 + W} y2={HORIZON + 170} /></g></>;
      break;
    case "outback":
      far_ = <>{hills(HORIZON, 30, far, 0)}{tree(200, HORIZON, 0.7, far, true)}{tree(860, HORIZON + 10, 0.9, far, true)}</>;
      mid_ = <>{tree(620, HORIZON + 140, 1.3, mid, true)}</>;
      break;
    case "sewer": {
      // brick tunnel receding to a vanishing point: strongest depth cue we have
      const vx = 540, vy = 1060;
      far_ = <g>
        <rect x={X0} y={0} width={W} height={1920} fill="#1a1712" />
        {Array.from({ length: 9 }).map((_, i) => {
          const k = Math.pow(0.72, i), w = 1500 * k, h = 1700 * k, y0 = vy + 520 * k;
          const c = mix("#8a5a3a", "#120f0b", i / 9);
          return <g key={i}>
            <path d={`M ${vx - w / 2} ${y0} L ${vx - w / 2} ${y0 - h * 0.45} A ${w / 2} ${h * 0.55} 0 0 1 ${vx + w / 2} ${y0 - h * 0.45} L ${vx + w / 2} ${y0} Z`} fill="none" stroke={c} strokeWidth={70 * k + 6} />
            {i % 2 === 0 && <circle cx={vx - w / 2 + 60 * k} cy={y0 - h * 0.4} r={22 * k + 4} fill="#ffcf7a" opacity={0.9} />}
            {i % 2 === 0 && <circle cx={vx - w / 2 + 60 * k} cy={y0 - h * 0.4} r={120 * k + 10} fill="#ffcf7a" opacity={0.18} />}
          </g>;
        })}
        <path d={`M ${X0} 1920 L ${vx - 30} ${vy + 40} L ${vx + 30} ${vy + 40} L ${X0 + W} 1920 Z`} fill="#3a3326" />
        <path d={`M 300 1920 L ${vx - 12} ${vy + 40} L ${vx + 12} ${vy + 40} L 780 1920 Z`} fill={set.water === "sewage" ? "#4e4a26" : "#40556a"} />
        {Array.from({ length: 10 }).map((_, i) => { const ph = ((t * 0.012 + i / 10) % 1); const yy = vy + 40 + ph * ph * 880, hw = 12 + ph * ph * 230;
          return <line key={i} x1={vx - hw} y1={yy} x2={vx + hw} y2={yy} stroke="#c9b98a" strokeWidth={2 + ph * 5} opacity={0.35} />; })}
      </g>;
      break;
    }
    case "hall": {
      // House of Commons, warm and colourful (owner approved the v5 colour look)
      const wall = "#c99a62", wallDk = "#9a6a3a", glass = "#ffe3a0", bench = "#3f7a4a", floor = "#7a4a2a";
      far_ = <g>
        <rect x={X0} y={0} width={W} height={1920} fill={wall} />
        {Array.from({ length: 30 }).map((_, i) => <line key={`pl${i}`} x1={X0 + i * 50} y1={0} x2={X0 + i * 50} y2={1080} stroke={wallDk} strokeWidth={3} opacity={0.35} />)}
        {[0, 1, 2, 3].map((i) => <g key={i}>
          <path d={`M ${X0 + 80 + i * 360} 1000 v -560 q 110 -150 220 0 v 560 z`} fill={glass} stroke={wallDk} strokeWidth={14} />
          <path d={`M ${X0 + 190 + i * 360} 440 v 560 M ${X0 + 80 + i * 360} 700 h 220`} stroke={wallDk} strokeWidth={10} />
          {[0, 1, 2].map((k) => <rect key={k} x={X0 + 100 + i * 360 + k * 70} y={740} width={40} height={60} fill={["#c94a3a", "#3a6ac9", "#e0b030"][(i + k) % 3]} opacity={0.55} />)}
          <polygon points={`${X0 + 80 + i * 360},1000 ${X0 + 300 + i * 360},1000 ${X0 + 420 + i * 360},1920 ${X0 - 60 + i * 360},1920`} fill="#fff1c0" opacity={0.16 + 0.04 * Math.sin(t / 20 + i)} />
        </g>)}
        <rect x={X0} y={1060} width={W} height={40} fill={wallDk} />
        <rect x={X0} y={1080} width={W} height={900} fill={floor} />
        {[0, 1, 2, 3, 4].map((i) => <g key={`b${i}`}><rect x={X0} y={1110 + i * 70 + i * i * 6} width={W} height={34 + i * 6} rx={8} fill={bench} /><rect x={X0} y={1110 + i * 70 + i * i * 6} width={W} height={8} fill="#6fae6a" /></g>)}
        <rect x={420} y={1180} width={240} height={90} fill="#6a3a1e" /><rect x={430} y={1170} width={220} height={16} fill="#2f6b3a" />
      </g>;
      break;
    }
    case "room":
      far_ = <g>
        <rect x={X0} y={0} width={W} height={1920} fill={mix(s1, INK, 0.55)} />
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={X0 + 40 + i * 180} y={300} width={140} height={900} rx={6} fill="none" stroke={mix(s1, INK, 0.7)} strokeWidth={10} />)}
        <path d={`M 400 1140 v -560 q 140 -170 280 0 v 560 z`} fill={lit} opacity={0.75} />
        {set.curtains && <g>
          <rect x={300} y={360} width={480} height={40} rx={10} fill={INK} />
          {[0, 1].map((side) => <path key={side} d={side ? `M 780 390 C 700 600 760 900 690 1170 L 830 1170 C 820 900 860 600 840 390 Z` : `M 300 390 C 380 600 320 900 390 1170 L 250 1170 C 260 900 220 600 240 390 Z`}
            fill={set.curtains} stroke={INK} strokeWidth={6} />)}
          {Array.from({ length: 8 }).map((_, i) => <path key={`dr${i}`} d={`M ${i < 4 ? 270 + i * 30 : 700 + (i - 4) * 35} 420 q ${10 * Math.sin(t / 10 + i)} 380 0 740`} stroke={INK} strokeWidth={4} opacity={0.35} fill="none" />)}
          {Array.from({ length: 6 }).map((_, i) => { const ph = (t * 1.2 + i * 25) % 150; return <circle key={`dp${i}`} cx={i < 3 ? 290 + i * 30 : 740 + (i - 3) * 30} cy={1100 + ph * 0.6} r={9} fill="#9fbf4a" opacity={1 - ph / 150} />; })}
        </g>}
        <rect x={X0} y={1180} width={W} height={800} fill={mix(s1, INK, 0.75)} />
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={X0 + i * 130} y1={1180} x2={X0 + i * 130 - 260} y2={1920} stroke={mix(s1, INK, 0.85)} strokeWidth={6} />)}
      </g>;
      break;
  }
  const isRoom = set.kind === "room" || set.kind === "sewer" || set.kind === "hall";
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`sky-${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s0} /><stop offset="0.55" stopColor={s1} /><stop offset="0.62" stopColor={s2} /></linearGradient>
        <linearGradient id={`haze-${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s2} stopOpacity={0} /><stop offset="0.7" stopColor={s2} stopOpacity={0.55} /><stop offset="1" stopColor={s2} stopOpacity={0} /></linearGradient>
        <linearGradient id="gshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.5} /></linearGradient>
        <linearGradient id={`wat-${set.water}-${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={water[1]} /><stop offset="1" stopColor={water[2]} /></linearGradient>
      </defs>
      {!isRoom && <rect x={X0} y={0} width={W} height={1920} fill={`url(#sky-${time})`} />}
      {!isRoom && L(0.15, <>
        <circle cx={760} cy={sunY} r={time === "heat" ? 190 : 110} fill={time === "night" ? "#f3ead2" : "#fff1c9"} opacity={time === "night" ? 0.9 : 0.85} />
        {time === "heat" && <circle cx={760} cy={sunY} r={300 + 12 * Math.sin(t / 8)} fill="#fff1c9" opacity={0.18} />}
        {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 430 + t * (0.6 + i * 0.2)) % 1500) - 200} cy={260 + i * 150} rx={220 - i * 40} ry={26} fill="#fff8e6" opacity={time === "night" ? 0.08 : 0.35} />)}
      </>)}
      {!isRoom && time !== "night" && L(0.15, Array.from({ length: 5 }).map((_, i) => (
        <polygon key={`ray${i}`} points={`760,${sunY} ${-200 + i * 260 + 40 * Math.sin(t / 40 + i)},1920 ${-60 + i * 260 + 40 * Math.sin(t / 40 + i)},1920`} fill="#fff4d6" opacity={0.07} />)))}
      {L(0.35, far_)}
      {!isRoom && <rect x={X0} y={HORIZON - 260} width={W} height={420} fill={`url(#haze-${time})`} />}
      {fx.includes("smoke") && L(0.35, Array.from({ length: 6 }).map((_, i) => {
        const ph = (t * 0.7 + i * 30) % 120;
        return <circle key={i} cx={150 + i * 170 + ph * 0.8} cy={HORIZON - 300 - ph * 2.4} r={20 + ph * 0.5} fill={mix(far, s2, 0.4)} opacity={0.5 * (1 - ph / 120)} />;
      }))}
      {L(0.7, mid_)}
      {!isRoom && <rect x={X0} y={HORIZON - 40} width={W} height={260} fill={`url(#haze-${time})`} opacity={0.6} />}
      {!isRoom && L(1, <>
        <rect x={X0} y={HORIZON + 160} width={W} height={800} fill={set.kind === "outback" ? "#a8693a" : set.kind === "field" || set.kind === "palace" || set.kind === "battle" ? mix("#6f7a3e", s2, 0.25) : mix(near, "#6b5a45", 0.4)} />
        {set.kind === "river" && <g>
          <rect x={X0} y={HORIZON + 230} width={W} height={330} fill={`url(#wat-${set.water}-${time})`} />
          {Array.from({ length: 9 }).map((_, i) => {
            const yy = HORIZON + 260 + i * 34, off = ((t * (3 + i * 0.5)) % 160);
            return <path key={i} d={`M ${X0 - off} ${yy} ${Array.from({ length: 12 }).map((_, k) => `q 40 -10 80 0 t 80 0`).join(" ")}`} stroke={water[0]} strokeWidth={4 + (i % 3)} fill="none" opacity={0.6} />;
          })}
          {set.water === "sewage" && Array.from({ length: 16 }).map((_, i) => {
            const x = ((i * 173 + t * (2.2 + (i % 4) * 0.6)) % 1500) - 200, yy = HORIZON + 270 + ((i * 61) % 260);
            return <ellipse key={`d${i}`} cx={x} cy={yy + Math.sin((t + i * 30) / 10) * 5} rx={14 + (i % 5) * 6} ry={7 + (i % 3) * 3} fill={i % 3 ? "#3a2f17" : "#6f6a3a"} opacity={0.9} />;
          })}
          {set.outfall && <g>
            <path d={`M 60 ${HORIZON + 240} q 40 60 70 330`} stroke="#5a4a22" strokeWidth={90} fill="none" opacity={0.95} />
            {Array.from({ length: 10 }).map((_, i) => { const ph = (t * 4 + i * 33) % 330; return <ellipse key={`o${i}`} cx={70 + ph * 0.18 + (i % 3) * 12} cy={HORIZON + 240 + ph} rx={16} ry={10} fill={i % 2 ? "#3a2f17" : "#7a6a35"} />; })}
            <rect x={-40} y={HORIZON + 130} width={240} height={140} fill={mix(near, "#8a7a62", 0.3)} />
            <circle cx={80} cy={HORIZON + 220} r={62} fill={INK} /><circle cx={80} cy={HORIZON + 220} r={46} fill="#2a2414" />
          </g>}
          <rect x={X0} y={HORIZON + 210} width={W} height={26} fill={mix(near, "#8a7a62", 0.3)} />
          <rect x={X0} y={HORIZON + 556} width={W} height={30} fill={mix(near, "#8a7a62", 0.2)} />
        </g>}
        {set.kind === "road" && Array.from({ length: 30 }).map((_, i) => <rect key={i} x={X0 + (i % 15) * 100 + (i >= 15 ? 50 : 0)} y={HORIZON + 300 + (i >= 15 ? 60 : 0)} width={90} height={50} rx={14} fill={mix(near, "#9a8a70", 0.25)} />)}
      </>)}
      <rect x={X0} y={HORIZON + 160} width={W} height={800} fill="url(#gshade)" />
    </svg>
  );
};

// subjects placed in a set: y 0..1 maps onto the ground plane, farther = smaller
export const groundY = (y: number) => HORIZON + 160 + Math.min(Math.max(y, 0), 1) * 560;
export const depthScale = (y: number) => 0.75 + Math.min(Math.max(y, 0), 1) * 0.55;
export const easeIO = Easing.bezier(0.45, 0, 0.55, 1);
