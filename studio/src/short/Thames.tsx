// "Thames diorama" set (v5), after the owner's reference (Dec 5): colourful flat-vector river that curves from the
// far skyline to the bottom of the frame, painted water with highlight strokes, stone embankments, layered round
// trees, a stone bridge, a soft pale skyline and boats with wakes. Drawn in code, not traced; 1858-correct
// landmarks (Westminster clock tower, Victoria Tower, St Paul's dome; no Tower Bridge, no Shard).
import React from "react";
import { peopleSvg } from "./People";
import { figureSvg } from "./Figures";

export interface Walker { fig: string; side?: number; u0: number; u1?: number; lane?: number; pose?: string; look?: number; speed?: number; delay?: number }

const X0 = -160, W = 1400;
const rng = (seed: number) => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const mixc = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
};

export const THAMES_TOP = 860;                 // where the river leaves the skyline
const BOTTOM = 1980;
// river centre line and half width, as a function of depth u (0 far .. 1 near)
const cx = (u: number) => 610 - 330 * Math.sin(Math.PI * u * 1.05) + 160 * u;
const hw = (u: number) => 34 + 600 * Math.pow(u, 1.5);
const yAt = (u: number) => THAMES_TOP + (BOTTOM - THAMES_TOP) * Math.pow(u, 1.25);

interface Pal { sky0: string; sky1: string; far: string; grass0: string; grass1: string; tree: [string, string, string]; water0: string; water1: string; hi: string; stone: string; stoneDk: string; }
const PALS: Record<string, Pal> = {
  day: { sky0: "#9fd0ea", sky1: "#eef6f2", far: "#b8cbd8", grass0: "#c9dd7a", grass1: "#7fb53c", tree: ["#2e6b34", "#4f9a3a", "#93c84a"], water0: "#7fd0e0", water1: "#2f9cc2", hi: "#ffffff", stone: "#d8b27a", stoneDk: "#9a7446" },
  smog: { sky0: "#b9b58a", sky1: "#e6dfb8", far: "#b5ae8c", grass0: "#b9be72", grass1: "#7f9a3c", tree: ["#3e5a2c", "#5f7f34", "#93a84a"], water0: "#9a9248", water1: "#5f5a26", hi: "#e9e2a6", stone: "#c9a874", stoneDk: "#8a6a40" },
  heat: { sky0: "#f2a64a", sky1: "#fde7b0", far: "#e0b88a", grass0: "#d6c86a", grass1: "#9aa23c", tree: ["#4a6a2c", "#6f8f34", "#b0b84a"], water0: "#a59a4a", water1: "#6a5f24", hi: "#fff0b8", stone: "#e0b47a", stoneDk: "#a07040" },
  dusk: { sky0: "#6b5a8a", sky1: "#f6c98a", far: "#b49aa8", grass0: "#b9c46a", grass1: "#5f8a3a", tree: ["#2a4a34", "#3f7038", "#7fa84a"], water0: "#e9b98a", water1: "#5a6a9a", hi: "#fff2d6", stone: "#d4a46e", stoneDk: "#8a5e3e" },
};

const Tree: React.FC<{ x: number; y: number; s: number; pal: Pal; r: () => number }> = ({ x, y, s, pal, r }) => {
  const blobs = [[-0.55, -0.9, 0.62], [0.5, -0.95, 0.6], [0, -1.35, 0.7], [-0.25, -0.6, 0.55], [0.3, -0.55, 0.5]].map(([dx, dy, rr]) => [dx + (r() - 0.5) * 0.2, dy, rr * (0.9 + r() * 0.25)]);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={70} ry={14} fill="#000" opacity={0.18} />
      <rect x={-7} y={-60} width={14} height={62} fill="#6b4a2c" />
      {blobs.map(([dx, dy, rr], i) => <circle key={i} cx={dx * 70} cy={dy * 70} r={rr * 70} fill={pal.tree[0]} />)}
      {blobs.map(([dx, dy, rr], i) => <circle key={`m${i}`} cx={dx * 70 - 8} cy={dy * 70 - 10} r={rr * 58} fill={pal.tree[1]} />)}
      {blobs.slice(0, 3).map(([dx, dy, rr], i) => <circle key={`h${i}`} cx={dx * 70 - 20} cy={dy * 70 - 24} r={rr * 26} fill={pal.tree[2]} />)}
    </g>
  );
};

const Skyline: React.FC<{ pal: Pal; y: number }> = ({ pal, y }) => {
  const c = pal.far, d = mixc(pal.far, "#405060", 0.22), win = mixc(pal.far, "#ffffff", 0.35);
  const pin = (x: number, h: number, w = 10) => <polygon points={`${x - w / 2},${y - h} ${x},${y - h - 26} ${x + w / 2},${y - h}`} fill={c} />;
  return (
    <g>
      {/* city behind: soft pale blocks */}
      {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={X0 + i * 66} y={y - 70 - ((i * 37) % 60)} width={60} height={200} fill={mixc(c, "#ffffff", 0.25)} />)}
      {/* St Paul's dome, far right */}
      <g transform={`translate(1010 ${y - 60})`} fill={mixc(c, "#ffffff", 0.15)}>
        <rect x={-70} y={-40} width={140} height={60} /><path d="M-56 -40 Q0 -150 56 -40 Z" /><rect x={-6} y={-175} width={12} height={40} /><circle cx={0} cy={-180} r={8} />
      </g>
      {/* Palace of Westminster: long gothic front with pinnacles */}
      <rect x={180} y={y - 120} width={560} height={140} fill={c} />
      {Array.from({ length: 19 }).map((_, i) => pin(186 + i * 30, 120, 8))}
      {Array.from({ length: 12 }).map((_, i) => <rect key={`w${i}`} x={200 + i * 44} y={y - 100} width={14} height={40} rx={7} fill={win} />)}
      {/* Victoria Tower */}
      <rect x={160} y={y - 330} width={110} height={340} fill={d} />
      {[160, 190, 222, 254].map((x) => pin(x + 8, 330, 14))}
      {Array.from({ length: 3 }).map((_, i) => <rect key={`vt${i}`} x={182 + i * 26} y={y - 300} width={12} height={90} rx={6} fill={win} />)}
      {/* Clock tower */}
      <g transform={`translate(720 ${y})`}>
        <rect x={-38} y={-430} width={76} height={440} fill={d} />
        <rect x={-46} y={-500} width={92} height={78} fill={d} />
        <circle cx={0} cy={-461} r={30} fill="#f4ecd2" stroke={mixc(d, "#000", 0.3)} strokeWidth={4} />
        <line x1={0} y1={-461} x2={0} y2={-484} stroke="#333" strokeWidth={4} /><line x1={0} y1={-461} x2={14} y2={-455} stroke="#333" strokeWidth={4} />
        <polygon points="-50,-500 0,-640 50,-500" fill={d} /><rect x={-3} y={-680} width={6} height={44} fill={d} />
        {Array.from({ length: 4 }).map((_, i) => <rect key={i} x={-26 + i * 15} y={-400} width={8} height={300} rx={4} fill={win} opacity={0.7} />)}
      </g>
    </g>
  );
};

export const ThamesSet: React.FC<{ time?: string; water?: string; t: number; seed?: number; outfall?: boolean; boats?: boolean; walkers?: Walker[]; layer: "back" | "front"; dx: (d: number) => number }> = ({ time = "day", water, t, seed = 3, outfall, boats = true, walkers = [], layer, dx }) => {
  const base = PALS[time] ?? PALS.day;
  const pal: Pal = water === "sewage" ? { ...base, water0: "#9c8f45", water1: "#56481f", hi: "#d9c98a" } : water === "clean" ? { ...base, water0: PALS.day.water0, water1: PALS.day.water1, hi: "#ffffff" } : base;
  const r = rng(seed);
  const N = 40;
  const us = Array.from({ length: N + 1 }).map((_, i) => i / N);
  const leftEdge = us.map((u) => [cx(u) - hw(u), yAt(u)]), rightEdge = us.map((u) => [cx(u) + hw(u), yAt(u)]);
  const river = `M ${leftEdge.map((p) => p.join(" ")).join(" L ")} L ${rightEdge.slice().reverse().map((p) => p.join(" ")).join(" L ")} Z`;
  const bank = (side: number, off: number) => us.map((u) => [cx(u) + side * (hw(u) + off * (0.3 + u)), yAt(u) + off * 0.15 * u]);
  const wallL = `M ${bank(-1, 0).map((p) => p.join(" ")).join(" L ")} L ${bank(-1, 40).slice().reverse().map((p) => p.join(" ")).join(" L ")} Z`;
  const wallR = `M ${bank(1, 0).map((p) => p.join(" ")).join(" L ")} L ${bank(1, 40).slice().reverse().map((p) => p.join(" ")).join(" L ")} Z`;
  const L = (d: number, kids: React.ReactNode) => <g transform={`translate(${dx(d)} 0)`}>{kids}</g>;

  if (layer === "front") {
    // big foreground foliage at the bottom corners, soft focus, moving fastest
    const fr = rng(seed + 50);
    return <g style={{ filter: "blur(3px)" }} transform={`translate(${dx(1.8)} 0)`}>
      {[[-120, 2000, 3.4], [60, 2060, 2.6], [1150, 2010, 3.2], [980, 2080, 2.4]].map(([x, y, s], i) => <Tree key={i} x={x} y={y} s={s} pal={{ ...pal, tree: [mixc(pal.tree[0], "#000", 0.1), pal.tree[1], pal.tree[2]] }} r={fr} />)}
    </g>;
  }

  // v7: a paved embankment promenade runs along both banks (people walk HERE, never on the trees);
  // trees stand behind it, sorted far to near together with the walkers so near trees hide far people
  const wallOut = (u: number) => hw(u) + 40 * (0.3 + u);
  const pw = (u: number) => 36 + 200 * u;
  const prom = (side: number) => {
    const inner = us.map((u) => [cx(u) + side * wallOut(u), yAt(u) + 6 * u]);
    const outer = us.map((u) => [cx(u) + side * (wallOut(u) + pw(u)), yAt(u) + 6 * u]);
    return `M ${inner.map((p) => p.join(" ")).join(" L ")} L ${outer.slice().reverse().map((p) => p.join(" ")).join(" L ")} Z`;
  };
  const paving = mixc(pal.stone, "#ffffff", 0.35), kerb = mixc(pal.stoneDk, "#000000", 0.1);
  const items: { y: number; el: React.ReactNode }[] = [];
  for (let i = 0; i < 48; i++) {
    const u = 0.05 + r() * 0.85, side = r() > 0.5 ? 1 : -1;
    const x = cx(u) + side * (wallOut(u) + pw(u) + 40 + r() * 260 * (0.4 + u));
    const tr = { x, y: yAt(u) + 20, s: 0.35 + Math.pow(u, 1.2) * 2.0 };
    items.push({ y: tr.y, el: <Tree key={`t${i}`} x={tr.x} y={tr.y} s={tr.s} pal={pal} r={r} /> });
  }
  // gas lamps along the river railing
  for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
    const u = 0.1 + i * 0.15, x = cx(u) + side * (wallOut(u) + 6 + 8 * u), y = yAt(u) + 6 * u, s = 0.2 + 0.9 * u;
    items.push({ y: y - 1, el: <g key={`l${i}${side}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-5} y={-230} width={10} height={230} fill="#2a2a30" /><rect x={-14} y={-12} width={28} height={12} fill="#2a2a30" />
      <path d="M-20 -232 L20 -232 L14 -272 L-14 -272 Z" fill="#fff2b0" stroke="#2a2a30" strokeWidth={5} /><path d="M-22 -272 L22 -272 L0 -292 Z" fill="#2a2a30" />
    </g> });
  }
  walkers.forEach((w, i) => {
    const lt = Math.max(0, t - (w.delay ?? 0));
    const v = (w.speed ?? 0.0011) * Math.sign((w.u1 ?? w.u0 - 0.2) - w.u0);
    const lim = w.u1 ?? w.u0 - 0.2;
    let u = w.u0 + v * lt; if ((v > 0 && u > lim) || (v < 0 && u < lim)) u = lim;
    const side = w.side ?? 1, lane = w.lane ?? 0.45;
    const x = cx(u) + side * (wallOut(u) + pw(u) * lane), y = yAt(u) + 6 * u;
    const s = 0.08 + 0.6 * Math.pow(u, 1.1);
    const moving = u !== lim;
    const sw = moving ? Math.sin((lt * Math.abs(v) * 2600) + i) * 22 : 0;
    const bob = moving ? -Math.abs(Math.sin(lt * Math.abs(v) * 2600 + i)) * 6 : 0;
    // face the way they move on screen
    const dxdu = (cx(u + 0.01) + side * (wallOut(u + 0.01) + pw(u + 0.01) * lane)) - x;
    const flip = (dxdu * v) < 0 ? -1 : 1;
    const svg = peopleSvg(w.fig, sw, -sw, w.pose, w.look ?? i) ?? (figureSvg(w.fig, sw, -sw, w.pose) ?? "").replace(/currentColor/g, "#1c2233");
    items.push({ y, el: <g key={`w${i}`} transform={`translate(${x} ${y + bob * s}) scale(${s * flip} ${s}) translate(-256 -500)`}>
      <ellipse cx={256} cy={502} rx={110} ry={16} fill="#000" opacity={0.22} />
      <g dangerouslySetInnerHTML={{ __html: svg }} />
    </g> });
  });
  items.sort((a, b) => a.y - b.y);
  // water highlight strokes drift downstream (toward camera)
  const strokes = Array.from({ length: 34 }).map((_, i) => {
    const u = ((i * 0.618 + t * 0.0016) % 1), side = ((i * 37) % 100) / 100 - 0.5;
    const x = cx(u) + side * hw(u) * 1.6, y = yAt(u), len = 10 + 70 * u;
    return <path key={i} d={`M ${x - len} ${y} q ${len / 2} ${-6 - 6 * u} ${len} 0 t ${len} 0`} stroke={pal.hi} strokeWidth={2 + 4 * u} fill="none" opacity={0.7 * Math.min(1, u * 4)} strokeLinecap="round" />;
  });
  const debris = water === "sewage" ? Array.from({ length: 22 }).map((_, i) => {
    const u = ((i * 0.45 + t * 0.0012) % 1), side = ((i * 53) % 100) / 100 - 0.5;
    return <ellipse key={i} cx={cx(u) + side * hw(u) * 1.5} cy={yAt(u)} rx={6 + 26 * u} ry={3 + 11 * u} fill={i % 3 ? "#3e3016" : "#6b5a26"} />;
  }) : null;
  // boats: a paddle steamer coming downstream, a rowing boat going up
  const boat = (u: number, kind: number, key: string) => {
    const x = cx(u) + (kind ? 0.35 : -0.25) * hw(u), y = yAt(u), s = 0.25 + u * 1.5;
    return <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M -140 10 L -260 60 M 140 10 L 260 60`} stroke={pal.hi} strokeWidth={5} opacity={0.7} />
      <ellipse cx={0} cy={14} rx={150} ry={16} fill="#000" opacity={0.2} />
      {kind === 0 ? <>
        <path d="M -130 -10 L 130 -10 L 110 14 L -110 14 Z" fill="#f4f0e6" stroke="#2a2a2a" strokeWidth={4} />
        <rect x={-90} y={-44} width={160} height={34} fill="#fbf7ee" stroke="#2a2a2a" strokeWidth={3} />
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-80 + i * 25} y={-36} width={12} height={14} fill="#3b4a5a" />)}
        <rect x={-10} y={-96} width={22} height={54} fill="#b8432c" /><rect x={-10} y={-96} width={22} height={10} fill="#222" />
        {[0, 1, 2].map((i) => { const ph = (t * 0.8 + i * 20) % 60; return <circle key={i} cx={2 - ph * 0.6} cy={-110 - ph * 1.2} r={12 + ph * 0.4} fill="#e8e4dc" opacity={0.8 - ph / 75} />; })}
        <circle cx={0} cy={0} r={26} fill="#7a5a3a" stroke="#2a2a2a" strokeWidth={3} />
      </> : <>
        <path d="M -60 -6 L 60 -6 L 46 10 L -46 10 Z" fill="#8a5a34" stroke="#2a2a2a" strokeWidth={3} />
        <circle cx={0} cy={-22} r={10} fill="#2a2a2a" /><rect x={-6} y={-14} width={12} height={10} fill="#2a2a2a" />
        <line x1={-70} y1={8} x2={70} y2={-20} stroke="#5a3a20" strokeWidth={4} />
      </>}
    </g>;
  };
  const by = yAt(0.22), bu = 0.22;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`tsky-${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={pal.sky0} /><stop offset="1" stopColor={pal.sky1} /></linearGradient>
        <linearGradient id={`tgr-${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={pal.grass0} /><stop offset="1" stopColor={pal.grass1} /></linearGradient>
        <linearGradient id={`twa-${time}-${water}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={pal.water0} /><stop offset="1" stopColor={pal.water1} /></linearGradient>
        <linearGradient id={`thz-${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={pal.sky1} stopOpacity={0} /><stop offset="1" stopColor={pal.sky1} stopOpacity={0.7} /></linearGradient>
      </defs>
      <rect x={X0} y={0} width={W} height={1920} fill={`url(#tsky-${time})`} />
      {L(0.08, <>
        {time === "heat" && <g transform={`translate(760 300) rotate(${t * 0.3})`}>{Array.from({ length: 16 }).map((_, i) => <polygon key={i} points="-22,0 22,0 0,-620" transform={`rotate(${i * 22.5})`} fill="#fff8d0" opacity={0.22} />)}</g>}
        {time === "heat" && <circle cx={760} cy={300} r={330 + 14 * Math.sin(t / 7)} fill="#fff3c0" opacity={0.25} />}
        {time === "heat" && <circle cx={760} cy={300} r={240} fill="#fff6d0" opacity={0.35} />}
        <circle cx={time === "heat" ? 760 : 840} cy={time === "heat" ? 300 : 260} r={time === "heat" ? 170 : 80} fill={time === "heat" ? "#fffbe8" : "#fff6d8"} opacity={0.95} />
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${((i * 380 + t * 0.5) % 1600) - 300} ${180 + i * 110})`} fill="#ffffff" opacity={time === "smog" ? 0.25 : 0.75}>
          <ellipse cx={0} cy={0} rx={110} ry={28} /><circle cx={-30} cy={-18} r={34} /><circle cx={24} cy={-24} r={42} /></g>)}
      </>)}
      {L(0.2, <><Skyline pal={pal} y={THAMES_TOP} /><rect x={X0} y={THAMES_TOP - 300} width={W} height={320} fill={`url(#thz-${time})`} /></>)}
      {L(0.5, <>
        <rect x={X0} y={THAMES_TOP - 6} width={W} height={1200} fill={`url(#tgr-${time})`} />
        {/* soft bands of light on the grass */}
        {[0.15, 0.35, 0.6].map((u, i) => <ellipse key={i} cx={cx(u) + (i % 2 ? 1 : -1) * (hw(u) + 260)} cy={yAt(u) + 40} rx={260 + 300 * u} ry={40 + 60 * u} fill="#ffffff" opacity={0.12} />)}
        <path d={prom(-1)} fill={paving} stroke={kerb} strokeWidth={3} /><path d={prom(1)} fill={paving} stroke={kerb} strokeWidth={3} />
        <path d={wallL} fill={pal.stone} /><path d={wallR} fill={pal.stoneDk} />
        <path d={river} fill={`url(#twa-${time}-${water})`} />
        <clipPath id={`rclip-${time}-${water}`}><path d={river} /></clipPath><g clipPath={`url(#rclip-${time}-${water})`}>{strokes}{debris}</g>
        {/* old Westminster Bridge: stone arches across the far reach */}
        <g>
          <rect x={cx(bu) - hw(bu) - 80} y={by - 46} width={2 * hw(bu) + 160} height={26} fill={pal.stone} />
          <rect x={cx(bu) - hw(bu) - 80} y={by - 52} width={2 * hw(bu) + 160} height={8} fill={pal.stoneDk} />
          {Array.from({ length: 7 }).map((_, i) => { const w = (2 * hw(bu) + 160) / 7, x = cx(bu) - hw(bu) - 80 + i * w;
            return <g key={i}><rect x={x} y={by - 20} width={w} height={30} fill={pal.stone} /><path d={`M ${x + 8} ${by + 10} q ${w / 2 - 8} -34 ${w - 16} 0 z`} fill={mixc(pal.water1, "#000", 0.35)} /></g>; })}
        </g>
        {outfall && <g>
          <circle cx={cx(0.55) - hw(0.55) - 10} cy={yAt(0.55) - 6} r={44} fill="#3a2e18" stroke={pal.stoneDk} strokeWidth={10} />
          {Array.from({ length: 8 }).map((_, i) => { const ph = (t * 3 + i * 18) % 140; return <ellipse key={i} cx={cx(0.55) - hw(0.55) + ph * 0.9} cy={yAt(0.55) + ph * 0.25} rx={18 + ph * 0.1} ry={9} fill={i % 2 ? "#4a3a18" : "#7a6a30"} />; })}
        </g>}
        {boats && boat((0.2 + t * 0.0018) % 1, 0, "st")}
        {boats && boat(1 - ((0.3 + t * 0.0012) % 1), 1, "rw")}
        {items.map((it) => it.el)}
      </>)}
      {time === "smog" && <rect x={X0} y={0} width={W} height={1920} fill="#b5a860" opacity={0.18} />}
    </svg>
  );
};
