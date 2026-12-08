// 1830s Mexico / France staged worlds for ep003 (Pastry War), Dec 6 2026.
// QC asked for: an adobe-and-stone Mexican town with the Remontel pâtisserie, the Veracruz sea with the
// San Juan de Ulúa fortress under fire, real rooms for the bill / "Mexico said no" / British treaty beats,
// and a cemetery for the leg's state funeral. Full colour flat vector, same depth recipe as Specials.tsx:
// sky -> far (volcano / sea) -> mid (buildings / fort) -> ground where SetActor people stand (y 1240..1800).
import React from "react";
import { interpolate, Easing } from "remotion";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const IO = Easing.bezier(0.45, 0, 0.55, 1);
const INK = "#1c2233";
const SKIES: Record<string, [string, string]> = {
  day: ["#8fc0d8", "#f3e2bc"], dusk: ["#4b3b5a", "#f0b070"], night: ["#141c32", "#3a4a6a"], smoke: ["#7a7468", "#d9c9a0"],
};
const cam = (t: number, dur: number, z0 = 1, z1 = 1.08, dx = -50) => {
  const z = interpolate(t, [0, dur], [z0, z1], { ...clamp, easing: IO });
  const d = interpolate(t, [0, dur], [0, dx], { ...clamp, easing: IO });
  return `translate(${540 + d} 1300) scale(${z}) translate(-540 -1300)`;
};
const Sky: React.FC<{ id: string; time: string }> = ({ id, time }) => {
  const [a, b] = SKIES[time] ?? SKIES.day;
  return <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="0.75" stopColor={b} /></linearGradient></defs>
    <rect x={-300} y={-200} width={1700} height={2400} fill={`url(#${id})`} /></>;
};
const clouds = (t: number, op: number) => [0, 1, 2, 3].map((i) => (
  <g key={i} opacity={op} transform={`translate(${((i * 380 + t * (0.5 + i * 0.15)) % 1700) - 300} ${170 + i * 120})`}>
    <ellipse cx={0} cy={0} rx={140 - i * 15} ry={30} fill="#fff8e8" /><ellipse cx={60} cy={-20} rx={80} ry={30} fill="#fff8e8" /></g>));
const cobbles = (y0: number, col: string, line: string) => <g>
  <rect x={-300} y={y0} width={1700} height={1000} fill={col} />
  {Array.from({ length: 16 }).map((_, r) => Array.from({ length: 24 }).map((_, c) => {
    const yy = y0 + 20 + r * r * 3.2 + r * 22, w = 34 + r * 6;
    return <rect key={`${r}-${c}`} x={-300 + c * (w + 8) + (r % 2) * w / 2} y={yy} width={w} height={10 + r * 2.4} rx={6} fill={line} opacity={0.35} />;
  }))}
</g>;

// ---- adobe building with arched portal, balcony, flat roof and parapet ----
const Adobe: React.FC<{ x: number; y: number; w: number; h: number; c: string; trim: string; arches?: number; balcony?: boolean }> = ({ x, y, w, h, c, trim, arches = 2, balcony }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={4} />
    <rect x={x - 6} y={y - h - 16} width={w + 12} height={20} fill={trim} stroke={INK} strokeWidth={4} />
    {Array.from({ length: Math.max(1, Math.floor(w / 46)) }).map((_, i) => <rect key={`v${i}`} x={x + 10 + i * 46} y={y - h - 2} width={12} height={10} fill={INK} opacity={0.5} />)}
    {Array.from({ length: arches }).map((_, i) => {
      const aw = w / arches, ax = x + i * aw + aw * 0.18, ww = aw * 0.64;
      return <path key={i} d={`M ${ax} ${y} v ${-h * 0.32} q ${ww / 2} ${-ww * 0.6} ${ww} 0 v ${h * 0.32} z`} fill="#3a2a22" stroke={INK} strokeWidth={4} />;
    })}
    {Array.from({ length: arches }).map((_, i) => {
      const aw = w / arches, wx = x + i * aw + aw * 0.3;
      return <g key={`w${i}`}><rect x={wx} y={y - h * 0.86} width={aw * 0.4} height={h * 0.26} fill="#4a5a6a" stroke={trim} strokeWidth={8} />
        {balcony && <><rect x={wx - 14} y={y - h * 0.6} width={aw * 0.4 + 28} height={10} fill={INK} />{[0, 1, 2, 3, 4].map((k) => <rect key={k} x={wx - 10 + k * (aw * 0.4 + 20) / 4} y={y - h * 0.6 - 34} width={4} height={34} fill={INK} />)}<rect x={wx - 14} y={y - h * 0.6 - 38} width={aw * 0.4 + 28} height={6} fill={INK} /></>}</g>;
    })}
  </g>
);
// ---- baroque cathedral with twin bell towers and a tiled dome ----
const Cathedral: React.FC<{ x: number; y: number; s: number; c: string; d: string }> = ({ x, y, s, c, d }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-330} width={400} height={330} fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -90 -330 Q 0 -460 90 -330 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -60 0 v -150 q 60 -80 120 0 v 150 z" fill="#3a2a22" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-250} r={34} fill="#e8c46a" stroke={INK} strokeWidth={5} />
    {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 250} 0)`}>
      <rect x={-60} y={-560} width={120} height={560} fill={c} stroke={INK} strokeWidth={5} />
      <rect x={-50} y={-680} width={100} height={130} fill={c} stroke={INK} strokeWidth={5} />
      <path d="M -26 -580 v -60 q 26 -30 52 0 v 60 z" fill="#3a2a22" />
      <path d="M -50 -680 Q 0 -770 50 -680 Z" fill={d} stroke={INK} strokeWidth={5} />
      <rect x={-4} y={-820} width={8} height={70} fill={INK} /><rect x={-20} y={-800} width={40} height={8} fill={INK} />
    </g>)}
    <path d="M -110 -330 Q -110 -520 0 -540 Q 110 -520 110 -330 Z" fill={d} stroke={INK} strokeWidth={5} />
    {[-60, -20, 20, 60].map((xx) => <path key={xx} d={`M ${xx} -330 Q ${xx * 0.7} -470 0 -538`} stroke={INK} strokeWidth={3} fill="none" opacity={0.5} />)}
    <rect x={-12} y={-600} width={24} height={60} fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const volcano = (col: string, snow: string) => <g>
  <path d="M -200 1000 L 260 560 Q 330 520 400 560 L 860 1000 Z" fill={col} />
  <path d="M 230 590 L 260 560 Q 330 520 400 560 L 430 590 Q 395 610 370 590 Q 345 620 320 595 Q 290 615 265 595 Z" fill={snow} />
  <path d="M 700 1000 L 980 720 Q 1030 700 1080 730 L 1400 1000 Z" fill={col} opacity={0.85} />
</g>;

// ---------------- 1. Mexican town square with the Remontel pâtisserie ----------------
export const PlazaScene: React.FC<{ t: number; dur: number; time?: string; variant?: string }> = ({ t, dur, time = "day", variant = "shop" }) => {
  const looted = variant === "looted", mob = variant === "mob";
  const night = time === "night" || time === "dusk";
  const shopX = variant === "wide" ? 600 : 500;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Sky id={`psky-${time}`} time={time} />
      <g transform={cam(t, dur, 1, 1.08, variant === "shop" ? -60 : 50)}>
        {clouds(t, night ? 0.15 : 0.6)}
        {time !== "night" && <circle cx={820} cy={time === "dusk" ? 900 : 360} r={90} fill="#fff1c9" opacity={0.9} />}
        {volcano(night ? "#3a3a58" : "#8a9ab8", night ? "#c8c8e0" : "#fbf8f0")}
        <Cathedral x={240} y={1160} s={0.62} c={night ? "#9a7a62" : "#e8c9a0"} d={night ? "#5a7a8a" : "#3f8a9a"} />
        {/* back row of houses across the square */}
        {[["#d9873a", "#fbf0d8"], ["#e8b0a0", "#7a3a2a"], ["#6aa0b8", "#fbf0d8"], ["#e8d07a", "#8a4a2a"], ["#c8604a", "#fbf0d8"]].map(([c, tr], i) =>
          <Adobe key={i} x={470 + i * 150} y={1180} w={150} h={240 + (i % 2) * 40} c={c} trim={tr} arches={1} />)}
        {/* the square: cobbles + fountain */}
        {cobbles(1180, night ? "#7a6a5a" : "#c9a87a", "#5a4632")}
        <g transform="translate(150 1280)">
          <ellipse cx={0} cy={40} rx={130} ry={34} fill="#9a8a72" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={30} rx={110} ry={24} fill="#6aa0b8" />
          <rect x={-14} y={-80} width={28} height={110} fill="#b8a88a" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={-80} rx={50} ry={14} fill="#b8a88a" stroke={INK} strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => { const ph = ((t * 2 + i * 12) % 48) / 48; return <circle key={i} cx={(i - 1.5) * 20 * ph * 3} cy={-80 + 110 * ph * ph - 40 * ph} r={5} fill="#cfe6f0" opacity={1 - ph} />; })}
        </g>
        {/* the pâtisserie, front right */}
        <g transform={`translate(${shopX} 0)`}>
          <rect x={0} y={760} width={500} height={480} fill="#f2d6a0" stroke={INK} strokeWidth={5} />
          <rect x={-8} y={740} width={516} height={28} fill="#8a4a2a" stroke={INK} strokeWidth={5} />
          <rect x={30} y={960} width={440} height={64} rx={6} fill="#1f3a6e" stroke={INK} strokeWidth={5} />
          <text x={250} y={1004} textAnchor="middle" fontFamily="Fraunces" fontWeight={900} fontSize={30} textLength={400} lengthAdjust="spacingAndGlyphs" fill="#f4d58a">PÂTISSERIE REMONTEL</text>
          {/* striped awning */}
          <g transform={looted ? "rotate(9 20 1030)" : undefined}>
            {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${i * 50} 1030 h 50 l 10 70 h -50 z`} fill={i % 2 ? "#fbf8f0" : "#c8324a"} stroke={INK} strokeWidth={3} />)}
            {Array.from({ length: 10 }).map((_, i) => <path key={`s${i}`} d={`M ${10 + i * 50} 1100 q 25 22 50 0`} fill={i % 2 ? "#fbf8f0" : "#c8324a"} stroke={INK} strokeWidth={3} />)}
          </g>
          {/* display window with cakes, or smashed */}
          <rect x={30} y={1110} width={260} height={130} fill={looted ? "#2a2420" : "#fff2c8"} stroke="#5a3a1e" strokeWidth={10} />
          {!looted && <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${70 + i * 80} 1200)`}>
            <path d="M -28 30 h 56 v -26 h -56 z" fill={["#f2b8c6", "#fbf0d8", "#c89a6a"][i]} stroke={INK} strokeWidth={3} />
            <path d="M -18 4 h 36 v -18 h -36 z" fill={["#fbf0d8", "#f2b8c6", "#fbf0d8"][i]} stroke={INK} strokeWidth={3} /><circle cx={0} cy={-20} r={6} fill="#c8324a" /></g>)}</g>}
          {looted && <g stroke="#e8f0f4" strokeWidth={4} fill="none"><path d="M 160 1170 l -90 -50 M 160 1170 l 110 -40 M 160 1170 l -60 60 M 160 1170 l 90 60 M 160 1170 l 10 -60" /><path d="M 120 1150 l 30 30 l -20 25" /></g>}
          {/* door: open + hanging when looted */}
          <rect x={330} y={1100} width={130} height={140} fill="#2a1e14" stroke={INK} strokeWidth={5} />
          <rect x={330} y={1100} width={130} height={140} fill="#7a4a26" stroke={INK} strokeWidth={5} transform={looted ? "rotate(-28 330 1240) skewY(6)" : undefined} />
          {/* upper floor: balcony + windows */}
          {[60, 300].map((x) => <g key={x}><rect x={x} y={800} width={120} height={130} fill="#4a5a6a" stroke="#fbf0d8" strokeWidth={10} />
            <rect x={x - 16} y={922} width={152} height={10} fill={INK} />{[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x - 12 + k * 28} y={890} width={4} height={34} fill={INK} />)}</g>)}
          {night && <rect x={30} y={1110} width={260} height={130} fill="#ffc860" opacity={looted ? 0 : 0.35} />}
        </g>
        {/* flower pots, crates, a burro cart on the left */}
        <g transform="translate(-40 1250)"><rect x={0} y={0} width={160} height={60} fill="#8a5a2a" stroke={INK} strokeWidth={4} /><circle cx={30} cy={70} r={36} fill="#5a3a1e" stroke={INK} strokeWidth={4} /><circle cx={130} cy={70} r={36} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((i) => <ellipse key={i} cx={30 + i * 50} cy={-6} rx={24} ry={16} fill={["#d9873a", "#e8c46a", "#7aa04a"][i]} stroke={INK} strokeWidth={3} />)}</g>
        {looted && Array.from({ length: 9 }).map((_, i) => <g key={i} transform={`translate(${shopX + 30 + i * 52} ${1290 + (i % 3) * 30}) rotate(${i * 40})`}>
          <path d="M -16 10 h 32 v -16 h -32 z" fill={["#f2b8c6", "#fbf0d8", "#c89a6a"][i % 3]} stroke={INK} strokeWidth={3} /></g>)}
        {mob && Array.from({ length: 10 }).map((_, i) => { const fl = Math.sin(t / 3 + i) * 6; return <g key={i} transform={`translate(${-40 + i * 120} ${1150 + (i % 3) * 20})`}>
          <rect x={-4} y={0} width={8} height={90} fill="#5a3a1e" /><path d={`M 0 0 q ${-14 + fl} -30 0 -60 q ${16 + fl} 20 10 60 z`} fill="#ff9a3a" /><path d={`M 0 -6 q ${-6 + fl / 2} -20 0 -34 q 8 14 4 34 z`} fill="#fff1a0" />
          <circle cx={0} cy={-30} r={70} fill="#ffb060" opacity={0.15} /></g>; })}
      </g>
      {night && <rect x={0} y={0} width={1080} height={1920} fill="#1a1440" opacity={0.25} style={{ mixBlendMode: "multiply" }} />}
    </svg>
  );
};

// ---------------- 2. Veracruz: the sea, the French fleet and San Juan de Ulúa ----------------
const Ship: React.FC<{ x: number; y: number; s: number; t: number; fire?: boolean; k: number }> = ({ x, y, s, t, fire, k }) => {
  const bob = Math.sin((t + k * 17) / 14) * 6, roll = Math.sin((t + k * 11) / 18) * 1.6;
  const flash = fire && ((t + k * 13) % 40) < 6;
  return <g transform={`translate(${x} ${y + bob}) scale(${s}) rotate(${roll})`}>
    <path d="M -230 0 L 230 0 L 190 70 L -200 70 Z" fill="#3a2414" stroke={INK} strokeWidth={6} />
    <rect x={-215} y={18} width={420} height={14} fill="#e8c46a" />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-190 + i * 44} y={38} width={18} height={14} fill={INK} />)}
    {[-120, 0, 120].map((mx, i) => <g key={mx}>
      <rect x={mx - 5} y={-360 + i * 30} width={10} height={360 - i * 30} fill="#5a3a1e" />
      {[0, 1, 2].map((r) => { const x0 = mx - 70 + r * 8, w = 140 - r * 16, y0 = -330 + i * 30 + r * 100;
        return <g key={r}>
          <path d={`M ${x0} ${y0} h ${w} q 10 45 0 88 h ${-w} q -10 -45 0 -88 z`} fill="#f4ecd8" />
          {/* belly shade on the lee side, a soft core shadow, seams and the yard on top */}
          <path d={`M ${x0 + w * 0.62} ${y0} h ${w * 0.38} q 10 45 0 88 h ${-w * 0.38} q 12 -44 0 -88 z`} fill="#c9b48e" />
          <path d={`M ${x0 + w * 0.5} ${y0 + 4} q 10 40 0 80`} stroke="#ddcba8" strokeWidth={10} fill="none" />
          <path d={`M ${x0 - 6} ${y0 + 88} q ${w / 2 + 6} -12 ${w + 12} 0`} stroke="#b8a27a" strokeWidth={6} fill="none" opacity={0.8} />
          {[1, 2, 3].map((q) => <path key={q} d={`M ${x0 + (w * q) / 4} ${y0 + 2} q ${q === 3 ? 6 : 3} 42 0 84`} stroke="#a8936c" strokeWidth={2} fill="none" opacity={0.7} />)}
          <path d={`M ${x0} ${y0} h ${w} q 10 45 0 88 h ${-w} q -10 -45 0 -88 z`} fill="none" stroke={INK} strokeWidth={4} />
          <rect x={x0 - 10} y={y0 - 6} width={w + 20} height={8} rx={4} fill="#5a3a1e" />
        </g>; })}
    </g>)}
    <g transform={`translate(120 ${-360 + 60})`}><rect x={0} y={-40} width={24} height={30} fill="#1f3a6e" /><rect x={24} y={-40} width={24} height={30} fill="#fbf8f0" /><rect x={48} y={-40} width={24} height={30} fill="#d8283a" /></g>
    {flash && Array.from({ length: 4 }).map((_, i) => <g key={i}><circle cx={-240} cy={45} r={50 - i * 8} fill={i % 2 ? "#ffd25a" : "#fff4c8"} transform={`translate(${-i * 4} 0)`} /></g>)}
    {fire && [0, 1, 2].map((i) => { const ph = ((t + k * 13 + i * 13) % 40) / 40; return <circle key={`sm${i}`} cx={-250 - ph * 140} cy={40 - ph * 70} r={30 + ph * 70} fill="#e8e0d0" opacity={0.7 * (1 - ph)} />; })}
  </g>;
};
export const VeracruzScene: React.FC<{ t: number; dur: number; fire?: boolean; time?: string; ships?: number; near?: boolean }> = ({ t, dur, fire, time = "day", ships = 6, near }) => {
  const hits = fire ? [0, 1, 2, 3].map((i) => ((t + i * 19) % 46)) : [];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Sky id={`vsky-${time}`} time={fire ? "smoke" : time} />
      <g transform={cam(t, dur, 1, 1.07, -70)}>
        {clouds(t, 0.5)}
        <circle cx={800} cy={fire ? 520 : 400} r={90} fill="#fff1c9" opacity={fire ? 0.5 : 0.9} />
        {/* sea */}
        <rect x={-300} y={1000} width={1700} height={1200} fill="#2f6f8a" />
        <rect x={-300} y={1000} width={1700} height={60} fill="#5a9ab0" opacity={0.6} />
        {Array.from({ length: 14 }).map((_, i) => { const yy = 1040 + i * i * 4 + i * 30, off = (t * (2 + i * 0.4)) % 200;
          return <path key={i} d={`M ${-300 - off} ${yy} ${Array.from({ length: 12 }).map(() => `q 50 -14 100 0 t 100 0`).join(" ")}`} stroke="#9ac8d8" strokeWidth={3 + i * 0.4} fill="none" opacity={0.5} />; })}
        {/* the fleet on the horizon line */}
        {Array.from({ length: ships }).map((_, i) => <Ship key={i} k={i} t={t} fire={fire} x={-120 + i * (1300 / ships) + ((i % 2) * 40)} y={1040 + (i % 2) * 30} s={0.32 + (i % 2) * 0.05} />)}
        {/* San Juan de Ulúa: low stone bastions on the reef, foreground */}
        <g>
          <path d="M -300 1500 L -300 1330 L 80 1330 L 140 1270 L 560 1270 L 620 1330 L 1400 1330 L 1400 1500 Z" fill="#b8a07a" stroke={INK} strokeWidth={6} />
          <path d="M -300 1330 L 80 1330 L 140 1270 L 560 1270 L 620 1330 L 1400 1330 L 1400 1352 L -300 1352 Z" fill="#d6c09a" />
          {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-300 + i * 58} y={1302 - (i > 6 && i < 15 ? 60 : 0)} width={34} height={30} fill="#b8a07a" stroke={INK} strokeWidth={4} />)}
          {Array.from({ length: 9 }).map((_, i) => <rect key={`c${i}`} x={-260 + i * 180} y={1390} width={40} height={24} rx={4} fill={INK} />)}
          {[140, 560].map((x) => <g key={x} transform={`translate(${x} 1270)`}><rect x={-30} y={-90} width={60} height={90} fill="#c8b08a" stroke={INK} strokeWidth={5} /><path d="M -36 -90 L 0 -130 L 36 -90 Z" fill="#a8583a" stroke={INK} strokeWidth={5} /></g>)}
          {/* the watchtower + Mexican tricolour */}
          <g transform="translate(350 1270)"><rect x={-50} y={-130} width={100} height={130} fill="#c8b08a" stroke={INK} strokeWidth={5} /><rect x={-60} y={-150} width={120} height={24} fill="#d6c09a" stroke={INK} strokeWidth={5} />
            <rect x={-3} y={-260} width={6} height={120} fill={INK} />
            <g transform={`translate(3 -260) skewY(${Math.sin(t / 8) * 4})`}><rect x={0} y={0} width={36} height={56} fill="#2e7d4a" /><rect x={36} y={0} width={36} height={56} fill="#fbf8f0" /><rect x={72} y={0} width={36} height={56} fill="#b8282e" /><circle cx={54} cy={28} r={9} fill="#8a5a2a" /></g></g>
          <rect x={-300} y={1500} width={1700} height={500} fill="#3a7f98" />
          {Array.from({ length: 10 }).map((_, i) => { const off = (t * 3 + i * 40) % 220; return <path key={`w${i}`} d={`M ${-300 - off} ${1520 + i * 34} ${Array.from({ length: 12 }).map(() => `q 55 -16 110 0 t 110 0`).join(" ")}`} stroke="#bfe0ea" strokeWidth={4} fill="none" opacity={0.6} />; })}
          {/* the reef/foam line against the walls */}
          {Array.from({ length: 24 }).map((_, i) => <ellipse key={`f${i}`} cx={-300 + i * 72 + Math.sin(t / 6 + i) * 8} cy={1504} rx={40} ry={10} fill="#eef6f8" opacity={0.85} />)}
        </g>
        {/* shells landing: wall bursts and splashes */}
        {hits.map((h, i) => {
          const x = [80, 420, 700, 260][i], wall = i % 2 === 0;
          if (h > 18) return null;
          const k = h / 18;
          return wall ? <g key={i} opacity={1 - k}>
            <circle cx={x} cy={1280} r={30 + k * 110} fill="#ffb84a" /><circle cx={x} cy={1280} r={14 + k * 60} fill="#fff1a0" />
            {[0, 1, 2, 3, 4].map((d) => <rect key={d} x={x + Math.cos(d * 1.3) * k * 160} y={1280 - Math.sin(d * 0.9 + 0.4) * k * 200 + k * k * 120} width={18} height={14} fill="#b8a07a" stroke={INK} strokeWidth={3} />)}
            <circle cx={x - 20} cy={1230 - k * 120} r={50 + k * 80} fill="#8a8274" opacity={0.6} />
          </g> : <g key={i} opacity={1 - k}><path d={`M ${x - 40} 1600 Q ${x} ${1600 - 260 * Math.sin(k * Math.PI)} ${x + 40} 1600 Z`} fill="#dff0f4" /><ellipse cx={x} cy={1600} rx={60 + k * 60} ry={12} fill="#eef6f8" /></g>;
        })}
        {/* near: one French warship big in the foreground, broadside firing at the fort */}
        {near && <g>
          <Ship k={3} t={t} fire x={800} y={1740} s={1.2} />
          {[0, 1].map((i) => { const ph = ((t + 3 * 13 + i * 20) % 40) / 40; return ph < 0.5 ? <circle key={`ball${i}`} cx={512 - ph * 2 * 300} cy={1794 - ph * 2 * 420 + ph * ph * 4 * 140} r={12} fill={INK} /> : null; })}
        </g>}
        {fire && Array.from({ length: 5 }).map((_, i) => { const ph = ((t * 0.8 + i * 24) % 120) / 120; return <circle key={`s${i}`} cx={-100 + i * 260 + ph * 80} cy={1240 - ph * 500} r={60 + ph * 120} fill="#6a6458" opacity={0.45 * (1 - ph)} />; })}
      </g>
    </svg>
  );
};

// ---------------- 3. Government rooms: Paris ministry, Mexican cabinet, British treaty table ----------------
export const OfficeScene: React.FC<{ t: number; dur: number; nation?: string; papers?: boolean }> = ({ t, dur, nation = "france", papers }) => {
  const P = nation === "mexico" ? { wall: "#2f6a4a", trim: "#e0b44a", floor: "#6a3a1e", drape: "#b8282e" }
    : nation === "britain" ? { wall: "#7a2a2e", trim: "#e0b44a", floor: "#4a2e1c", drape: "#1f3a6e" }
    : nation === "bank" ? { wall: "#4a4a2a", trim: "#c8a040", floor: "#3a2a1a", drape: "#2a4a3a" }
    : { wall: "#2e4a8a", trim: "#e0b44a", floor: "#7a4a2a", drape: "#8a1f2a" };
  const stack = papers ? interpolate(t, [0, dur * 0.8], [2, 16], clamp) : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <g transform={cam(t, dur, 1, 1.07, nation === "mexico" ? 50 : -50)}>
        <rect x={-300} y={-200} width={1700} height={1460} fill={P.wall} />
        {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-260 + i * 190} y={260} width={150} height={820} rx={6} fill="none" stroke={P.trim} strokeWidth={6} opacity={0.5} />)}
        <rect x={-300} y={180} width={1700} height={30} fill={P.trim} />
        {/* tall window with the city outside */}
        <g>
          <path d="M 640 1060 v -620 q 150 -180 300 0 v 620 z" fill={nation === "mexico" ? "#9ac8e0" : "#c8d8e0"} stroke={P.trim} strokeWidth={14} />
          {nation === "mexico" ? <g opacity={0.8}><path d="M 650 1000 L 760 860 Q 790 840 820 860 L 930 1000 Z" fill="#8a9ab8" /><path d="M 650 1060 v -90 h 60 v -40 h 40 v 40 h 80 v -60 h 50 v 60 h 50 v 90 z" fill="#d9873a" /></g>
            : nation === "britain" ? <g opacity={0.8}><path d="M 650 1060 v -130 h 50 v -60 h 40 v 60 h 70 v -160 l 20 -40 l 20 40 v 160 h 80 v 130 z" fill="#8a8a9a" /></g>
            : <g opacity={0.8}><path d="M 650 1060 v -120 h 70 v -50 h 60 v 50 h 40 v -90 h 30 v 90 h 90 v 120 z" fill="#a8b0c0" /><path d="M 760 930 q 40 -70 80 0 z" fill="#a8b0c0" /></g>}
          <path d="M 790 440 v 620 M 640 760 h 300" stroke={P.trim} strokeWidth={10} />
          <polygon points="640,1060 940,1060 1060,1800 520,1800" fill="#fff4d0" opacity={0.12 + 0.03 * Math.sin(t / 15)} />
          {[0, 1].map((sd) => <path key={sd} d={sd ? "M 940 380 C 900 600 960 900 900 1080 L 1010 1080 C 1000 900 1030 600 1010 380 Z" : "M 640 380 C 680 600 620 900 680 1080 L 570 1080 C 580 900 550 600 570 380 Z"} fill={P.drape} stroke={INK} strokeWidth={5} />)}
        </g>
        {/* portrait or flag on the wall, left */}
        <g transform="translate(150 360)">
          <rect x={-110} y={0} width={220} height={280} fill={P.trim} stroke={INK} strokeWidth={6} /><rect x={-92} y={18} width={184} height={244} fill="#3a2a22" />
          {nation === "mexico" ? <g><rect x={-92} y={18} width={61} height={244} fill="#2e7d4a" /><rect x={-31} y={18} width={62} height={244} fill="#fbf8f0" /><rect x={31} y={18} width={61} height={244} fill="#b8282e" /><circle cx={0} cy={140} r={24} fill="#8a5a2a" /></g>
            : nation === "britain" ? <g><rect x={-92} y={18} width={184} height={244} fill="#1f3a6e" /><path d="M -92 18 L 92 262 M 92 18 L -92 262" stroke="#fbf8f0" strokeWidth={26} /><path d="M 0 18 v 244 M -92 140 h 184" stroke="#fbf8f0" strokeWidth={40} /><path d="M 0 18 v 244 M -92 140 h 184" stroke="#c8283a" strokeWidth={22} /></g>
            : <g><path d="M -50 262 q 0 -110 50 -120 q 50 10 50 120 z" fill="#1e2a48" /><path d="M -40 190 L 50 262" stroke="#b8282e" strokeWidth={12} /><path d="M -34 120 Q -36 60 0 58 Q 36 60 34 120 Q 34 150 0 152 Q -34 150 -34 120 Z" fill="#f1c9a2" /><path d="M -34 100 Q -26 66 2 66 Q 28 68 34 94 Q 10 84 -20 92 Z" fill="#6a5a4a" /></g>}
        </g>
        {/* floor + carpet */}
        <rect x={-300} y={1240} width={1700} height={800} fill={P.floor} />
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={-300 + i * 150} y1={1240} x2={-500 + i * 170} y2={1920} stroke={INK} strokeWidth={4} opacity={0.25} />)}
        <path d="M 60 1300 L 1020 1300 L 1180 1900 L -100 1900 Z" fill={nation === "britain" ? "#1f3a6e" : "#8a1f2a"} opacity={0.75} />
        <rect x={-300} y={1230} width={1700} height={20} fill={P.trim} opacity={0.8} />
        {/* the big desk / treaty table at the back of the floor */}
        <g transform="translate(300 1250)">
          <rect x={-10} y={-20} width={500} height={34} rx={6} fill="#6a3a1e" stroke={INK} strokeWidth={5} />
          <rect x={10} y={14} width={460} height={70} fill="#5a2e14" stroke={INK} strokeWidth={5} />
          <rect x={40} y={-60} width={70} height={40} fill="#f4ecd8" stroke={INK} strokeWidth={3} transform="rotate(-6 75 -40)" />
          <g transform="translate(400 -20)"><rect x={-20} y={-30} width={40} height={30} fill="#2a2a34" stroke={INK} strokeWidth={3} /><path d="M 0 -30 q 30 -70 60 -90" stroke="#fbf8f0" strokeWidth={6} fill="none" /></g>
          {Array.from({ length: Math.floor(stack) }).map((_, i) => <rect key={i} x={150 + (i % 2) * 6} y={-30 - i * 12} width={150} height={12} fill={i % 3 ? "#f4ecd8" : "#e8dcc0"} stroke={INK} strokeWidth={2} />)}
          {papers && <rect x={150} y={-30 - Math.floor(stack) * 12 - interpolate((t % 20) / 20, [0, 1], [180, 0])} width={150} height={12} fill="#f4ecd8" stroke={INK} strokeWidth={2} opacity={stack >= 16 ? 0 : 1} />}
          {nation === "bank" && <g>
            {[0, 1, 2, 3, 4].map((c) => Array.from({ length: 4 + ((c * 3) % 5) + Math.floor(interpolate(t, [0, dur * 0.7], [0, 4], clamp)) }).map((_, i) => <ellipse key={`${c}-${i}`} cx={40 + c * 46} cy={-24 - i * 9} rx={20} ry={6} fill={i % 2 ? "#e8c45a" : "#d4a83a"} stroke={INK} strokeWidth={2} />))}
            <g transform="translate(300 -40) rotate(-4)"><rect x={0} y={-10} width={170} height={30} fill="#7a1f1f" stroke={INK} strokeWidth={4} /><rect x={8} y={-18} width={154} height={10} fill="#f4ecd8" stroke={INK} strokeWidth={2} /><line x1={85} y1={-18} x2={85} y2={20} stroke={INK} strokeWidth={3} /></g>
          </g>}
          {nation === "britain" && <g transform="translate(200 -24)"><rect x={0} y={-6} width={110} height={10} fill="#f4ecd8" stroke={INK} strokeWidth={3} /><circle cx={90} cy={-2} r={12} fill="#b8282e" stroke={INK} strokeWidth={3} /></g>}
        </g>
        {nation === "bank" && <g>
          <g transform="translate(150 360)"><rect x={-120} y={-10} width={240} height={300} fill="#5a3a1e" stroke={INK} strokeWidth={6} />
            {[0, 1, 2].map((r) => Array.from({ length: 9 }).map((_, i) => <rect key={`${r}-${i}`} x={-108 + i * 24} y={10 + r * 95} width={20} height={78} fill={["#7a1f1f", "#1f3a6e", "#2e5a3a", "#8a6a2a"][(i + r) % 4]} stroke={INK} strokeWidth={2} />))}</g>
          <g transform="translate(860 1330)"><rect x={-110} y={-170} width={220} height={190} rx={10} fill="#3a3a44" stroke={INK} strokeWidth={6} /><circle cx={0} cy={-80} r={40} fill="#5a5a66" stroke="#c8a040" strokeWidth={6} />
            {[0, 1, 2, 3].map((k) => <line key={k} x1={0} y1={-80} x2={Math.cos(k * 1.57 + t / 20) * 36} y2={-80 + Math.sin(k * 1.57 + t / 20) * 36} stroke="#c8a040" strokeWidth={5} />)}</g>
          {[[120, 1400], [230, 1420], [60, 1460]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><path d="M -50 0 Q -70 -70 -20 -90 L -30 -110 L 30 -110 L 20 -90 Q 70 -70 50 0 Z" fill="#c8a870" stroke={INK} strokeWidth={5} /><text x={0} y={-30} textAnchor="middle" fontSize={40} fontWeight={800} fill={INK}>₣</text></g>)}
        </g>}
        {/* chandelier */}
        <g transform={`translate(420 ${-20 + Math.sin(t / 30) * 3})`}><rect x={-3} y={0} width={6} height={200} fill={P.trim} /><path d="M -120 220 Q 0 290 120 220" stroke={P.trim} strokeWidth={10} fill="none" />
          {[-120, -60, 0, 60, 120].map((x) => <g key={x}><rect x={x - 5} y={190 + Math.abs(x) * 0.2} width={10} height={30} fill="#fbf8f0" /><circle cx={x} cy={180 + Math.abs(x) * 0.2} r={8} fill="#ffd25a" /><circle cx={x} cy={180 + Math.abs(x) * 0.2} r={30} fill="#ffd25a" opacity={0.2} /></g>)}</g>
      </g>
    </svg>
  );
};

// ---------------- 4. Santa Paula cemetery: the leg's monument, cypresses, cannons, mourners ----------------
export const CemeteryScene: React.FC<{ t: number; dur: number; time?: string; dug?: boolean; salute?: boolean }> = ({ t, dur, time = "day", dug, salute }) => {
  const boom = salute ? ((t + 8) % 50) : 99;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Sky id={`csky-${time}`} time={time} />
      <g transform={cam(t, dur, 1, 1.08, 60)}>
        {clouds(t, 0.5)}
        {volcano(time === "dusk" ? "#5a4a6a" : "#9aa8c0", "#fbf8f0")}
        {/* cemetery wall with niches + gate */}
        <rect x={-300} y={980} width={1700} height={220} fill="#e8d0a8" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M ${-280 + i * 80} 1140 v -90 q 25 -30 50 0 v 90 z`} fill="#b89a72" stroke={INK} strokeWidth={3} />)}
        <rect x={-300} y={968} width={1700} height={18} fill="#c8604a" />
        {/* cypresses */}
        {[-80, 60, 880, 1020, 1160].map((x, i) => <path key={x} d={`M ${x} 1220 q -40 -200 0 ${-420 - (i % 2) * 80} q 40 ${220 + (i % 2) * 80} 0 ${420 + (i % 2) * 80} z`} fill="#2f5a3a" stroke={INK} strokeWidth={4} />)}
        <rect x={-300} y={1200} width={1700} height={900} fill={time === "dusk" ? "#7a7448" : "#a8a060"} />
        <path d="M 300 1200 L 760 1200 L 1100 1920 L -40 1920 Z" fill="#c9b080" opacity={0.7} />
        {/* the monument: a column with an urn for the leg */}
        <g transform="translate(540 1230)">
          <rect x={-120} y={-40} width={240} height={40} fill="#d8d0c0" stroke={INK} strokeWidth={5} />
          <rect x={-80} y={-110} width={160} height={70} fill="#e8e0d0" stroke={INK} strokeWidth={5} />
          <rect x={-34} y={-330} width={68} height={220} fill="#efe8da" stroke={INK} strokeWidth={5} />
          {[-18, 0, 18].map((x) => <line key={x} x1={x} y1={-325} x2={x} y2={-115} stroke={INK} strokeWidth={2} opacity={0.4} />)}
          <rect x={-50} y={-350} width={100} height={22} fill="#d8d0c0" stroke={INK} strokeWidth={5} />
          <path d="M -36 -350 Q -50 -400 -20 -420 L 20 -420 Q 50 -400 36 -350 Z" fill="#a8783a" stroke={INK} strokeWidth={5} />
          <rect x={-12} y={-440} width={24} height={22} fill="#a8783a" stroke={INK} strokeWidth={4} />
          {/* wreaths */}
          {[-100, 100].map((x) => <g key={x} transform={`translate(${x} -20)`}><circle r={34} fill="none" stroke="#2e7d4a" strokeWidth={14} /><path d="M -10 30 l -10 30 M 10 30 l 10 30" stroke="#b8282e" strokeWidth={8} /></g>)}
          {dug && <g><ellipse cx={0} cy={60} rx={170} ry={40} fill="#3a2414" stroke={INK} strokeWidth={5} /><path d="M 150 60 q 60 -80 140 -10 q 30 40 -20 50 z" fill="#6a4426" stroke={INK} strokeWidth={4} />
            <rect x={-40} y={-200} width={80} height={60} fill="#efe8da" stroke={INK} strokeWidth={4} transform="rotate(70 0 -170) translate(-160 -60)" /></g>}
        </g>
        {/* tricolour bunting on the wall */}
        {!dug && Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${-260 + i * 110} 990 l 55 0 l -27 50 z`} fill={["#2e7d4a", "#fbf8f0", "#b8282e"][i % 3]} stroke={INK} strokeWidth={2} />)}
        {/* salute cannons left and right */}
        {salute && [[-20, 1], [1100, -1]].map(([x, d], i) => <g key={i} transform={`translate(${x} 1300) scale(${d} 1)`}>
          <path d="M 0 0 L 170 -24 Q 186 -24 186 -8 L 186 8 Q 184 20 170 18 L 10 34 Z" fill="#a8783a" stroke={INK} strokeWidth={4} />
          <circle cx={60} cy={40} r={44} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
          {boom < 8 && <g><circle cx={220} cy={-4} r={40 + boom * 6} fill="#ffd25a" opacity={1 - boom / 8} /><circle cx={220} cy={-4} r={20 + boom * 3} fill="#fff4c8" /></g>}
          {boom < 40 && [0, 1, 2].map((k) => <circle key={k} cx={230 + boom * 4 + k * 30} cy={-20 - boom * 3 - k * 20} r={30 + boom * 2 + k * 10} fill="#e8e0d0" opacity={0.6 * (1 - boom / 40)} />)}
        </g>)}
      </g>
      {time === "dusk" && <rect x={0} y={0} width={1080} height={1920} fill="#3a2440" opacity={0.18} style={{ mixBlendMode: "multiply" }} />}
    </svg>
  );
};
