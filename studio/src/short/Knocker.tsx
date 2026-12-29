// Sets for short 151 (the knocker uppers). kind "terrace" is a brick street of small houses with upstairs windows;
// kind "bedroom" is the room behind one of those windows. Both are drawn whole here, so they skip the shared fx.
//
// terrace: window w (0..4) is centred at x = w * 270 px. `wake` lights windows during the line: { w, f, mood }, where f is the
// share of the line (0..1) and mood is "yawn" | "angry" | "wave" | "phone" (leave mood out for a light with nobody in it).
// `peas` = { x, y, w, f } fires dried peas from a point (0..1 of the frame) at window w from f onward. `mill` adds chimneys.
// Use pan "in" whenever an actor has to line up with a window. People stand at y 0.2 or nearer.
// bedroom: `sleeper` = "wake" (hides under the pillow, sits up at `wakeAt`) | "awake" (up all night, moon crosses the window).
import React from "react";

const W = 1500, X0 = -210, INK = "#1c2233", SKIN = ["#f1c9a2", "#e2ad84", "#c98f66", "#f4d2b2"];
const st = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };
export interface IWake { w: number; f: number; mood?: string }
export interface IKnock { kind: string; time?: string; mill?: boolean; wake?: IWake[]; peas?: { x: number; y: number; w: number; f?: number }; sleeper?: string; wakeAt?: number }
interface P { set: IKnock; t: number; dur: number; layer: "back" | "front"; dx: (d: number) => number }

const FLOOR = 1330, WIN_Y = 890;
const TONE: Record<string, { sky: [string, string, string]; brick: string; brickDk: string; roof: string; far: string; road: string; pave: string; dark: string }> = {
  night: { sky: ["#141b38", "#34406c", "#7a6a86"], brick: "#7d4640", brickDk: "#5e332f", roof: "#343a55", far: "#2b3558", road: "#3f4258", pave: "#6d6a78", dark: "#27304c" },
  dusk: { sky: ["#4a4a7c", "#c98078", "#f6c888"], brick: "#a85a46", brickDk: "#7f4034", roof: "#4c4a62", far: "#6a5a7a", road: "#5e5560", pave: "#a0908a", dark: "#3f4868" },
};

const Sleeper: React.FC<{ mood: string; k: number; t: number; up: number }> = ({ mood, k, t, up }) => {
  const shake = mood === "angry" ? Math.sin(t / 2.2) * 9 : mood === "wave" ? Math.sin(t / 5) * 14 : 0;
  const skin = SKIN[k % 4], gown = ["#f3ead2", "#b9d0dc", "#e8c9c0", "#d6dcb8"][k % 4], cap = ["#c8513f", "#3f7a78", "#d99a2b", "#6a4a8a"][k % 4];
  return <g transform={`translate(0 ${(1 - up) * 120})`}>
    {mood === "phone" && <circle cx={34} cy={74} r={62} fill="#bfe6ff" opacity={0.4 + 0.15 * Math.sin(t / 3)} />}
    <path d="M -42 150 Q -44 96 0 92 Q 44 96 42 150 Z" fill={gown} {...st} />
    <circle cx={0} cy={62} r={30} fill={skin} {...st} />
    <path d="M -31 56 Q -30 24 2 22 Q 32 26 31 54 Q 0 40 -31 56 Z" fill={cap} {...st} />
    {mood !== "phone" && <><path d="M 24 34 Q 54 38 48 74" stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" /><path d="M 24 34 Q 54 38 48 74" stroke={cap} strokeWidth={8} fill="none" strokeLinecap="round" /><circle cx={48} cy={78} r={8} fill="#fffaf0" stroke={INK} strokeWidth={3} /></>}
    {mood === "yawn" ? <><path d="M -17 60 h 11 M 6 60 h 11" stroke={INK} strokeWidth={4} strokeLinecap="round" /><ellipse cx={0} cy={77} rx={8} ry={9} fill="#6a1f24" /></>
      : mood === "angry" ? <><path d="M -20 50 l 14 7 M 20 50 l -14 7" stroke={INK} strokeWidth={5} strokeLinecap="round" /><circle cx={-10} cy={62} r={4} fill={INK} /><circle cx={10} cy={62} r={4} fill={INK} /><path d="M -10 80 q 10 -12 20 0 z" fill="#6a1f24" stroke={INK} strokeWidth={3} /></>
        : <><circle cx={-9} cy={60} r={4} fill={INK} /><circle cx={11} cy={60} r={4} fill={INK} /><path d="M -8 74 q 9 7 18 0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /></>}
    {mood === "angry" || mood === "wave" ? <g transform={`rotate(${shake} -34 116)`}><path d="M -34 116 L -56 66" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M -34 116 L -56 66" stroke={gown} strokeWidth={13} strokeLinecap="round" /><circle cx={-58} cy={56} r={12} fill={skin} stroke={INK} strokeWidth={4} /></g>
      : mood === "phone" ? <g transform={`translate(${Math.sin(t * 1.6) * 3} 0)`}><rect x={22} y={52} width={28} height={48} rx={6} fill="#20242e" {...st} strokeWidth={4} /><rect x={27} y={58} width={18} height={34} fill="#c8ecff" /><circle cx={36} cy={104} r={11} fill={skin} stroke={INK} strokeWidth={4} /></g> : null}
  </g>;
};

const Terrace: React.FC<P> = ({ set, t, dur, layer, dx }) => {
  const c = TONE[set.time ?? "night"] ?? TONE.night, p = t / Math.max(1, dur);
  const peas = set.peas;
  if (layer === "front") {
    if (!peas) return null;
    const t0 = (peas.f ?? 0) * dur, sx = peas.x * 1080, sy = peas.y * 1920, ex = peas.w * 270, ey = WIN_Y + 78;
    return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", zIndex: 101 }}>
      {t >= t0 && Array.from({ length: 5 }).map((_, i) => {
        const a = t - t0 - i * 4; if (a < 0) return null;
        const q = (a % 20) / 14;
        if (q > 1) return <g key={i} opacity={1 - (q - 1) / 0.45}>{[-70, -20, 40].map((r) => <path key={r} d="M 0 -20 v -20" stroke="#fff0b0" strokeWidth={6} strokeLinecap="round" transform={`translate(${ex - 20} ${ey}) rotate(${r})`} />)}</g>;
        const x = sx + (ex - 20 - sx) * q, y = sy + (ey - sy) * q - Math.sin(q * Math.PI) * 40;
        return <circle key={i} cx={x} cy={y} r={11} fill="#a9cf4e" stroke={INK} strokeWidth={4} />;
      })}
    </svg>;
  }
  const lit = "#ffd479";
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs>
      <linearGradient id={`ksky-${set.time ?? "night"}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.sky[0]} /><stop offset="0.6" stopColor={c.sky[1]} /><stop offset="1" stopColor={c.sky[2]} /></linearGradient>
      <radialGradient id="klamp"><stop offset="0" stopColor="#ffe09a" stopOpacity={0.75} /><stop offset="1" stopColor="#ffe09a" stopOpacity={0} /></radialGradient>
      <linearGradient id="kroad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#0c0f1e" stopOpacity={0.6} /></linearGradient>
    </defs>
    <rect x={X0} y={0} width={W} height={960} fill={`url(#ksky-${set.time ?? "night"})`} />
    <g transform={`translate(${dx(0.15)} 0)`}>
      {set.time !== "dusk" ? <><g transform="translate(20 130)"><circle cx={850} cy={420} r={150} fill="#f6ecd0" opacity={0.12} /><circle cx={850} cy={420} r={74} fill="#f6ecd0" /><circle cx={826} cy={404} r={14} fill="#ddd0ae" /><circle cx={872} cy={446} r={10} fill="#ddd0ae" /></g>
        {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(i * 211) % 1080} cy={60 + ((i * 137) % 560)} r={2 + (i % 3)} fill="#fff6dc" opacity={0.45 + 0.35 * Math.sin(t / 14 + i)} />)}</> : <circle cx={800} cy={690} r={110} fill="#fff0c4" opacity={0.85} />}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 470 + t * 0.7) % 1600) - 220} cy={330 + i * 110} rx={210 - i * 30} ry={20} fill="#fff" opacity={0.1} />)}
    </g>
    <g transform={`translate(${dx(0.35)} 0)`}>
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${X0 + i * 112} 900 V ${730 + ((i * 47) % 60)} l 56 -38 l 56 38 V 900 Z M ${X0 + i * 112 + 74} ${716 + ((i * 47) % 60)} v -44 h 18 v 60 z`} fill={c.far} />)}
      {set.mill && <g>{[170, 470, 900].map((x, i) => <g key={x}><path d={`M ${x - 24} 900 L ${x - 15} ${500 + i * 36} H ${x + 15} L ${x + 24} 900 Z`} fill={c.far} /><rect x={x - 21} y={492 + i * 36} width={42} height={16} fill={c.far} />
        {[0, 1, 2, 3, 4].map((k) => { const a = (t * 0.8 + k * 26 + i * 9) % 130; return <circle key={k} cx={x + a * 1.1} cy={486 + i * 36 - a * 1.2} r={16 + a * 0.4} fill="#a69aa8" opacity={0.5 * (1 - a / 130)} />; })}</g>)}
        <rect x={530} y={660} width={310} height={260} fill={c.far} />{[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((q) => <rect key={`${r}${q}`} x={548 + q * 58} y={682 + r * 54} width={36} height={34} fill={lit} opacity={0.85} />))}</g>}
    </g>
    <g transform={`translate(${dx(0.7)} 0)`}>
      <path d={`M ${X0} 852 V 772 H ${X0 + W} V 852 Z`} fill={c.roof} {...st} />
      {[792, 812, 832].map((y) => <line key={y} x1={X0} y1={y} x2={X0 + W} y2={y} stroke={INK} strokeWidth={3} opacity={0.35} />)}
      <rect x={X0} y={852} width={W} height={FLOOR - 852} fill={c.brick} />
      {Array.from({ length: 24 }).map((_, r) => <g key={r} opacity={0.4}><line x1={X0} y1={872 + r * 20} x2={X0 + W} y2={872 + r * 20} stroke={c.brickDk} strokeWidth={3} />{Array.from({ length: 34 }).map((__, i) => <line key={i} x1={X0 + i * 45 + (r % 2) * 22} y1={852 + r * 20} x2={X0 + i * 45 + (r % 2) * 22} y2={872 + r * 20} stroke={c.brickDk} strokeWidth={3} />)}</g>)}
      <rect x={X0} y={846} width={W} height={14} fill="#c9b898" {...st} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((w) => {
        const x = w * 270, wk = (set.wake ?? []).find((q) => q.w === w), a = wk ? t - wk.f * dur : -1, on = a >= 0, up = Math.min(1, Math.max(0, (a - 4) / 9));
        const door = ["#2f5a6a", "#7a2f3a", "#3f6a4a", "#8a5a2a", "#3b3f6a"][w];
        return <g key={w} transform={`translate(${x} 0)`}>
          <rect x={-139} y={852} width={8} height={FLOOR - 852} fill={c.brickDk} />
          <g transform="translate(-135 0)"><rect x={-38} y={700} width={76} height={78} fill={c.brickDk} {...st} />{[-20, 20].map((q) => <rect key={q} x={q - 10} y={672} width={20} height={30} fill="#b0603e" {...st} strokeWidth={4} />)}</g>
          {on && <ellipse cx={0} cy={WIN_Y + 75} rx={150} ry={130} fill="url(#klamp)" opacity={Math.min(1, a / 8)} />}
          <rect x={-70} y={WIN_Y - 16} width={140} height={18} fill="#d8c8a6" {...st} strokeWidth={4} />
          <rect x={-60} y={WIN_Y} width={120} height={146} fill={on ? lit : c.dark} {...st} />
          {on && wk!.mood ? <><clipPath id={`kw${w}-${Math.round(wk!.f * 100)}`}><rect x={-95} y={WIN_Y - 14} width={190} height={160} /></clipPath>
            <path d={`M -60 ${WIN_Y} q 26 60 4 146 h -4 z M 60 ${WIN_Y} q -26 60 -4 146 h 4 z`} fill="#f6ead0" stroke={INK} strokeWidth={3} />
            <g clipPath={`url(#kw${w}-${Math.round(wk!.f * 100)})`}><g transform={`translate(0 ${WIN_Y})`}><Sleeper mood={wk!.mood} k={w} t={t} up={up} /></g></g></>
            : <><path d={`M -60 ${WIN_Y} h 40 q 0 80 -40 120 z M 60 ${WIN_Y} h -40 q 0 80 40 120 z`} fill={on ? "#f6ead0" : "#58648a"} opacity={0.85} /><path d={`M 0 ${WIN_Y} v 146 M -60 ${WIN_Y + 73} h 120`} stroke="#e6dcc4" strokeWidth={7} /></>}
          <rect x={-60} y={WIN_Y} width={120} height={146} fill="none" stroke="#e6dcc4" strokeWidth={7} />
          <rect x={-74} y={WIN_Y + 146} width={148} height={16} fill="#d8c8a6" {...st} strokeWidth={4} />
          <rect x={-106} y={1084} width={112} height={FLOOR - 1084} fill="#d8c8a6" {...st} /><rect x={-94} y={1120} width={88} height={FLOOR - 1120} fill={door} {...st} /><rect x={-94} y={1094} width={88} height={24} fill={c.dark} {...st} strokeWidth={4} />
          <path d="M -82 1136 h 28 v 70 h -28 z M -46 1136 h 28 v 70 h -28 z M -82 1222 h 28 v 80 h -28 z M -46 1222 h 28 v 80 h -28 z" fill="none" stroke={INK} strokeWidth={4} opacity={0.5} /><circle cx={-20} cy={1216} r={6} fill="#e8c46a" stroke={INK} strokeWidth={3} />
          <rect x={26} y={1120} width={92} height={120} fill={c.dark} {...st} /><path d="M 26 1120 h 28 q 0 60 -28 90 z M 118 1120 h -28 q 0 60 28 90 z" fill="#58648a" /><path d="M 72 1120 v 120 M 26 1180 h 92" stroke="#e6dcc4" strokeWidth={6} /><rect x={18} y={1240} width={108} height={14} fill="#d8c8a6" {...st} strokeWidth={4} />
          <rect x={-116} y={FLOOR - 14} width={132} height={22} fill="#cdbfa6" {...st} strokeWidth={4} />
        </g>;
      })}
    </g>
    <g transform={`translate(${dx(1)} 0)`}>
      <rect x={X0} y={FLOOR} width={W} height={130} fill={c.pave} />{Array.from({ length: 18 }).map((_, i) => <path key={i} d={`M ${X0 + i * 90} ${FLOOR} l ${(i - 8) * 5} 130`} stroke={INK} strokeWidth={4} opacity={0.3} />)}<path d={`M ${X0} ${FLOOR + 58} h ${W}`} stroke={INK} strokeWidth={4} opacity={0.3} />
      <rect x={X0} y={FLOOR + 126} width={W} height={24} fill="#b8aa98" {...st} strokeWidth={4} />
      <rect x={X0} y={FLOOR + 150} width={W} height={500} fill={c.road} />
      {Array.from({ length: 7 }).map((_, r) => Array.from({ length: 20 - r }).map((__, i) => { const w = 78 + r * 10; return <rect key={`${r}-${i}`} x={X0 + i * w + (r % 2) * (w / 2)} y={FLOOR + 160 + r * 40 + r * r * 3} width={w - 10} height={30 + r * 5} rx={12} fill="#8c8ca6" opacity={0.2 + (i * 7 + r * 3) % 4 * 0.04} />; }))}
      <rect x={X0} y={FLOOR + 150} width={W} height={500} fill="url(#kroad)" />
      <g transform="translate(985 0)"><ellipse cx={0} cy={1470} rx={330} ry={90} fill="url(#klamp)" opacity={0.6} /><circle cx={0} cy={1000} r={150 + Math.sin(t / 6) * 5} fill="url(#klamp)" /><rect x={-7} y={1040} width={14} height={410} fill={INK} /><rect x={-16} y={1410} width={32} height={46} fill={INK} /><path d="M -34 1040 L -24 970 H 24 L 34 1040 Z" fill="#ffe9ac" {...st} transform="rotate(180 0 1005)" /><path d="M -40 970 L 0 938 L 40 970 Z" fill={INK} /></g>
    </g>
  </svg>;
};

const Bedroom: React.FC<P> = ({ set, t, dur, layer }) => {
  if (layer === "front") return null;
  const awakeAll = set.sleeper === "awake", at = (set.wakeAt ?? 0.7) * dur, a = t - at, up = awakeAll ? 1 : Math.min(1, Math.max(0, a / 8)), p = t / Math.max(1, dur);
  const tap = !awakeAll ? Math.abs(Math.sin(t / 4)) : 0, blink = awakeAll && t % 50 < 4, tossing = !awakeAll && up === 0 ? Math.sin(t / 3) * 3 : 0;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs><linearGradient id="kbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2448" /><stop offset="1" stopColor="#6a6590" /></linearGradient><radialGradient id="kbg"><stop offset="0" stopColor="#ffd98a" stopOpacity={0.65} /><stop offset="1" stopColor="#ffd98a" stopOpacity={0} /></radialGradient></defs>
    <rect x={X0} y={0} width={W} height={1400} fill="#4f5a7c" />
    {Array.from({ length: 19 }).map((_, i) => <g key={i}><rect x={X0 + i * 80} y={0} width={34} height={1300} fill="#5b678a" />{Array.from({ length: 12 }).map((__, r) => <path key={r} d={`M ${X0 + i * 80 + 57} ${40 + r * 108 + (i % 2) * 54} q 10 -18 0 -30 q -10 12 0 30 m 0 0 q 14 -4 18 -16 m -18 16 q -14 -4 -18 -16`} stroke="#8f9abc" strokeWidth={4} fill="none" opacity={0.55} />)}</g>)}
    <g transform="translate(700 0)">
      <rect x={-34} y={852} width={328} height={26} rx={8} fill="#7a4e30" {...st} /><rect x={-14} y={880} width={288} height={290} fill="#efe4cc" {...st} /><rect x={6} y={900} width={248} height={250} fill="url(#kbs)" {...st} />
      <clipPath id="kbw"><rect x={6} y={900} width={248} height={250} /></clipPath>
      <g clipPath="url(#kbw)">{[[40, 930], [90, 980], [180, 930], [220, 1000], [130, 940]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={3} fill="#fff" />)}<circle cx={awakeAll ? 10 + p * 230 : 205} cy={awakeAll ? 990 - Math.sin(p * Math.PI) * 50 : 950} r={28} fill="#f6ecd0" /><path d="M 0 1150 V 1090 l 40 -30 l 40 30 h 30 v -34 h 16 v 34 l 44 -34 l 50 34 h 50 v 60 z" fill="#232c4e" />
        {!awakeAll && <g transform={`translate(${-tap * 16} ${tap * 5})`}><path d="M 128 1010 L 236 1190" stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d="M 128 1010 L 236 1190" stroke="#d0a060" strokeWidth={9} strokeLinecap="round" /><circle cx={126} cy={1006} r={13} fill="#8a929a" stroke={INK} strokeWidth={4} /></g>}</g>
      <path d="M 130 900 v 250 M 6 1025 h 248" stroke="#efe4cc" strokeWidth={10} />
      {!awakeAll && tap < 0.35 && [-120, -70, -20].map((r) => <path key={r} d="M 0 -26 v -26" stroke="#fff0b0" strokeWidth={8} strokeLinecap="round" transform={`translate(112 1002) rotate(${r})`} />)}
      <path d="M -26 872 h 74 q -4 170 -74 300 z M 286 872 h -74 q 4 170 74 300 z" fill="#b8574a" {...st} />
    </g>
    <rect x={X0} y={1290} width={W} height={700} fill="#6a4630" />{Array.from({ length: 13 }).map((_, i) => <path key={i} d={`M ${540 + (i - 6) * 100} 1290 L ${540 + (i - 6) * 210} 1960`} stroke="#3f281a" strokeWidth={6} />)}<rect x={X0} y={1268} width={W} height={24} fill="#8a6040" {...st} />
    <ellipse cx={500} cy={1720} rx={520} ry={110} fill="#8a3f48" {...st} /><ellipse cx={500} cy={1720} rx={440} ry={84} fill="none" stroke="#e0b878" strokeWidth={9} />
    <ellipse cx={150} cy={1160} rx={300} ry={300} fill="url(#kbg)" opacity={0.85 + 0.08 * Math.sin(t / 5)} />
    <g><rect x={62} y={1290} width={150} height={210} fill="#7a4e30" {...st} /><rect x={50} y={1272} width={174} height={22} fill="#956240" {...st} /><path d="M 78 1330 h 118" stroke={INK} strokeWidth={5} /><circle cx={137} cy={1350} r={7} fill="#e8c46a" />
      <rect x={122} y={1196} width={26} height={70} fill="#fbf3dc" {...st} /><path d={`M 135 1192 Q ${114 + Math.sin(t / 4) * 3} 1166 135 1132 Q ${156 + Math.sin(t / 4) * 3} 1166 135 1192 Z`} fill="#f5a030" {...st} /><ellipse cx={135} cy={1270} rx={44} ry={9} fill="#c8a05a" {...st} />
      {awakeAll && <g><path d="M 172 1226 h 40 v 42 h -40 z" fill="#e8e0d0" {...st} /><path d="M 212 1236 q 20 8 0 24" stroke={INK} strokeWidth={6} fill="none" />{[0, 1].map((i) => <path key={i} d={`M ${184 + i * 16} 1218 q ${8 * Math.sin(t / 8 + i)} -16 0 -34`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} />)}</g>}</g>
    {awakeAll && <g><path d="M 620 1420 L 584 905" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 620 1420 L 584 905" stroke="#d0a060" strokeWidth={12} strokeLinecap="round" /></g>}
    {/* brass bed, head to the left */}
    <g transform="translate(250 0)">
      <path d="M 0 1640 V 1230 Q 0 1200 30 1200" stroke={INK} strokeWidth={26} fill="none" /><path d="M 0 1640 V 1230" stroke="#d8a840" strokeWidth={15} /><circle cx={0} cy={1212} r={20} fill="#e8c05a" {...st} />
      <rect x={-6} y={1470} width={700} height={76} rx={14} fill="#efe6d2" {...st} />
      <path d={`M 20 1470 q -10 -70 60 -74 h 90 q 60 4 50 74 z`} fill="#fffaf0" {...st} />
      {up > 0 ? <g transform={`translate(0 ${(1 - up) * 80})`}>
        <path d="M 120 1490 Q 116 1330 196 1322 Q 282 1330 276 1490 Z" fill="#d9d2ec" {...st} /><path d="M 196 1326 V 1470" stroke={INK} strokeWidth={4} opacity={0.5} />
        <circle cx={204} cy={1262} r={62} fill={SKIN[0]} {...st} /><path d="M 262 1256 q 20 10 0 24" fill={SKIN[0]} {...st} />
        <path d="M 140 1254 Q 136 1184 206 1184 Q 268 1188 268 1240 Q 206 1218 140 1254 Z" fill="#c8513f" {...st} /><path d="M 160 1206 Q 108 1210 112 1282" stroke={INK} strokeWidth={28} fill="none" strokeLinecap="round" /><path d="M 160 1206 Q 108 1210 112 1282" stroke="#c8513f" strokeWidth={18} fill="none" strokeLinecap="round" /><circle cx={112} cy={1292} r={15} fill="#fffaf0" {...st} strokeWidth={4} />
        {blink ? <path d="M 200 1258 h 22 M 236 1258 h 20" stroke={INK} strokeWidth={6} /> : <><circle cx={212} cy={1258} r={14} fill="#fffaf0" stroke={INK} strokeWidth={4} /><circle cx={246} cy={1258} r={13} fill="#fffaf0" stroke={INK} strokeWidth={4} /><circle cx={215} cy={1259} r={6} fill={INK} /><circle cx={249} cy={1259} r={6} fill={INK} /></>}
        {awakeAll ? <path d="M 200 1280 q 12 8 24 2 M 236 1278 q 10 6 18 0" stroke="#a87858" strokeWidth={5} fill="none" /> : null}<path d={awakeAll ? "M 216 1300 h 30" : "M 214 1302 q 16 -12 32 0"} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M 176 1370 Q 230 1440 330 1448" stroke={INK} strokeWidth={42} fill="none" strokeLinecap="round" /><path d="M 176 1370 Q 230 1440 330 1448" stroke="#cbc3e2" strokeWidth={31} fill="none" strokeLinecap="round" /><circle cx={342} cy={1448} r={18} fill={SKIN[0]} {...st} />
      </g> : <g transform={`rotate(${tossing} 150 1440)`}>
        <circle cx={150} cy={1410} r={58} fill={SKIN[0]} {...st} /><path d="M 120 1424 h 22 M 166 1424 h 22" stroke={INK} strokeWidth={6} strokeLinecap="round" /><path d="M 138 1448 q 16 -12 32 0" stroke={INK} strokeWidth={6} fill="none" />
        <path d="M 62 1404 Q 60 1322 150 1318 Q 250 1322 246 1402 Q 150 1372 62 1404 Z" fill="#fffaf0" {...st} /><path d="M 246 1460 Q 290 1400 226 1366" stroke={INK} strokeWidth={38} fill="none" strokeLinecap="round" /><path d="M 246 1460 Q 290 1400 226 1366" stroke="#cbc3e2" strokeWidth={27} fill="none" strokeLinecap="round" /><circle cx={218} cy={1360} r={17} fill={SKIN[0]} {...st} />
      </g>}
      <path d={`M 190 1560 V 1470 Q 260 ${1440 + Math.sin(t / 14) * 4} 340 1446 Q 420 1390 520 1444 Q 610 1400 694 1460 V 1600 H 190 Z`} fill="#3f7a78" {...st} />
      {[0, 1, 2, 3, 4, 5].map((i) => [0, 1].map((r) => <rect key={`${i}${r}`} x={212 + i * 80} y={1478 + r * 58} width={62} height={46} rx={4} fill={["#d99a2b", "#c8513f", "#efe0b8", "#5a78a8"][(i + r * 3) % 4]} stroke={INK} strokeWidth={3} />))}
      <path d="M 694 1650 V 1330" stroke={INK} strokeWidth={26} /><path d="M 694 1650 V 1330" stroke="#d8a840" strokeWidth={15} /><circle cx={694} cy={1322} r={20} fill="#e8c05a" {...st} />
    </g>
  </svg>;
};
export const KnockSet: React.FC<P> = (q) => (q.set.kind === "bedroom" ? <Bedroom {...q} /> : <Terrace {...q} />);
