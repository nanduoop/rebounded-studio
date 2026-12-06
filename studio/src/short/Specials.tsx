// Special staged worlds for owner notes on 104 v5 (Dec 5): a detailed Palace of Westminster, the House of Commons
// chamber, a coded portrait of Joseph Bazalgette, and a zoom-out London map with red sewer lines drawing in.
import React from "react";
import { interpolate, Easing } from "remotion";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const IO = Easing.bezier(0.45, 0, 0.55, 1);

// ---------------- Palace of Westminster from across the Thames ----------------
const STONE = "#d9b77a", STONE_D = "#a8834a", STONE_L = "#efd29a", WIN = "#4a3a2a", SLATE = "#5d6474", GOLD = "#e0b44a";
const Bay: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={STONE} />
    <rect x={x} y={y - h} width={6} height={h} fill={STONE_D} />
    <rect x={x + w - 6} y={y - h} width={6} height={h} fill={STONE_L} />
    {[0, 1, 2].map((r) => <path key={r} d={`M ${x + w * 0.3} ${y - h + 40 + r * (h / 3.2) + 40} v ${-h / 5} q ${w * 0.2} -18 ${w * 0.4} 0 v ${h / 5} z`} fill={WIN} />)}
    <polygon points={`${x - 3},${y - h} ${x + 3},${y - h - 34} ${x + 9},${y - h}`} fill={STONE_D} />
    <circle cx={x + 3} cy={y - h - 36} r={3} fill={GOLD} />
  </g>
);
export const WestminsterScene: React.FC<{ t: number; dur: number }> = ({ t, dur }) => {
  const z = interpolate(t, [0, dur], [1.0, 1.12], { ...clamp, easing: IO });
  const drift = interpolate(t, [0, dur], [0, -60], { ...clamp, easing: IO });
  const base = 1260;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b7b07e" /><stop offset="1" stopColor="#efe4ba" /></linearGradient>
        <linearGradient id="wriv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9c8f45" /><stop offset="1" stopColor="#4e421c" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#wsky)" />
      <g transform={`translate(${540 + drift} 1100) scale(${z}) translate(-540 -1100)`}>
        <circle cx={300} cy={330} r={90} fill="#fff4d0" opacity={0.85} />
        {/* the long river front: rows of gothic bays */}
        <rect x={-200} y={base - 300} width={1480} height={320} fill={STONE} />
        {Array.from({ length: 30 }).map((_, i) => <Bay key={i} x={-200 + i * 50} y={base} w={50} h={i % 6 === 2 ? 330 : 280} />)}
        <rect x={-200} y={base - 300} width={1480} height={14} fill={SLATE} />
        {/* central lantern spire */}
        <g transform="translate(560 0)">
          <rect x={-40} y={base - 460} width={80} height={170} fill={STONE} /><polygon points={`-40,${base - 460} 0,${base - 640} 40,${base - 460}`} fill={SLATE} />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${-24 + i * 20} ${base - 330} v -80 q 6 -14 12 0 v 80 z`} fill={WIN} />)}
          <rect x={-2} y={base - 690} width={4} height={50} fill={GOLD} />
        </g>
        {/* Victoria Tower */}
        <g transform="translate(130 0)">
          <rect x={-95} y={base - 860} width={190} height={870} fill={STONE} />
          <rect x={-95} y={base - 860} width={14} height={870} fill={STONE_D} /><rect x={81} y={base - 860} width={14} height={870} fill={STONE_L} />
          {Array.from({ length: 6 }).map((_, r) => [0, 1, 2].map((c) => <path key={`${r}-${c}`} d={`M ${-56 + c * 44} ${base - 760 + r * 120} v -70 q 11 -20 22 0 v 70 z`} fill={WIN} />))}
          <path d={`M -40 ${base} v -160 q 40 -70 80 0 v 160 z`} fill={WIN} />
          {[-95, -30, 30, 85].map((x) => <g key={x}><rect x={x} y={base - 930} width={14} height={70} fill={STONE} /><polygon points={`${x - 2},${base - 930} ${x + 7},${base - 980} ${x + 16},${base - 930}`} fill={STONE_D} /></g>)}
          <rect x={-4} y={base - 1060} width={6} height={130} fill="#3a3a3a" />
          <path d={`M 2 ${base - 1056} q 40 ${-6 + Math.sin(t / 6) * 8} 80 0 l 0 46 q -40 ${-6 + Math.sin(t / 6 + 1) * 8} -80 0 z`} fill="#c8302a" />
        </g>
        {/* Clock tower */}
        <g transform="translate(930 0)">
          <rect x={-58} y={base - 760} width={116} height={770} fill={STONE} />
          <rect x={-58} y={base - 760} width={10} height={770} fill={STONE_D} /><rect x={48} y={base - 760} width={10} height={770} fill={STONE_L} />
          {Array.from({ length: 5 }).map((_, r) => [0, 1].map((c) => <path key={`${r}-${c}`} d={`M ${-30 + c * 40} ${base - 680 + r * 120} v -70 q 10 -18 20 0 v 70 z`} fill={WIN} />))}
          <rect x={-70} y={base - 900} width={140} height={150} fill={STONE} />
          <circle cx={0} cy={base - 825} r={56} fill={GOLD} /><circle cx={0} cy={base - 825} r={48} fill="#f6efd8" />
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={Math.sin(i * Math.PI / 6) * 40} y1={base - 825 - Math.cos(i * Math.PI / 6) * 40} x2={Math.sin(i * Math.PI / 6) * 46} y2={base - 825 - Math.cos(i * Math.PI / 6) * 46} stroke="#222" strokeWidth={3} />)}
          <line x1={0} y1={base - 825} x2={0} y2={base - 860} stroke="#222" strokeWidth={5} /><line x1={0} y1={base - 825} x2={24} y2={base - 815} stroke="#222" strokeWidth={5} />
          <rect x={-60} y={base - 990} width={120} height={90} fill={STONE} />{[0, 1, 2].map((i) => <path key={i} d={`M ${-42 + i * 32} ${base - 910} v -60 q 9 -16 18 0 v 60 z`} fill={WIN} />)}
          <polygon points={`-66,${base - 990} 0,${base - 1180} 66,${base - 990}`} fill={SLATE} />
          {[-50, 50].map((x) => <polygon key={x} points={`${x - 8},${base - 990} ${x},${base - 1040} ${x + 8},${base - 990}`} fill={GOLD} />)}
          <rect x={-3} y={base - 1240} width={6} height={64} fill={GOLD} />
        </g>
        {/* terrace + embankment */}
        <rect x={-200} y={base} width={1480} height={50} fill={STONE_D} />
        <rect x={-200} y={base + 50} width={1480} height={14} fill="#6a5534" />
        {/* the river, brown with muck */}
        <rect x={-200} y={base + 64} width={1480} height={900} fill="url(#wriv)" />
        {Array.from({ length: 26 }).map((_, i) => { const x = ((i * 157 + t * 2) % 1500) - 200, y = base + 100 + ((i * 89) % 560); return <path key={i} d={`M ${x} ${y} q 20 -7 40 0 t 40 0`} stroke="#d9c98a" strokeWidth={4} fill="none" opacity={0.55} />; })}
        {Array.from({ length: 18 }).map((_, i) => { const x = ((i * 211 + t * 1.4) % 1500) - 200, y = base + 130 + ((i * 67) % 600); return <ellipse key={`m${i}`} cx={x} cy={y} rx={14 + (i % 4) * 7} ry={6 + (i % 3) * 2} fill={i % 3 ? "#3e3016" : "#6b5a26"} />; })}
        {/* reflections */}
        <rect x={-200} y={base + 64} width={1480} height={200} fill={STONE} opacity={0.12} />
      </g>
    </svg>
  );
};

// ---------------- House of Commons chamber ----------------
export const CommonsScene: React.FC<{ t: number; dur: number; uproar?: boolean }> = ({ t, dur, uproar }) => {
  const vx = 540, vy = 860;
  const z = interpolate(t, [0, dur], [1.0, 1.08], { ...clamp, easing: IO });
  const rows = 6;
  // bench row k: depth d (0 near .. 1 far)
  const benchY = (d: number) => 1900 - (1900 - vy - 80) * Math.pow(d, 0.7);
  const benchX = (d: number, side: number) => vx + side * (90 + (1 - d) * 520);
  const mp = (x: number, y: number, s: number, i: number, side: number) => {
    const up = uproar && (Math.floor(t / 9 + i) % 3 === 0);
    const bob = Math.sin(t / 7 + i * 1.7) * 3 + (up ? -18 * s : 0);
    const arm = up ? -150 + Math.sin(t / 3 + i) * 25 : Math.sin(t / 11 + i) * 6;
    return <g key={`${side}-${i}-${x}`} transform={`translate(${x} ${y + bob}) scale(${s * side} ${s})`} fill="#1c2233">
      <path d="M -36 0 Q -40 -70 0 -84 Q 40 -70 36 0 Z" />
      <circle cx={0} cy={-104} r={22} fill="#e6c29a" /><path d="M -22 -108 Q 0 -138 22 -108 L 22 -116 Q 0 -134 -22 -116 Z" fill="#3a2a1e" />
      {i % 3 === 0 && <><rect x={-20} y={-160} width={40} height={42} /><rect x={-30} y={-122} width={60} height={8} /></>}
      <rect x={-14} y={-64} width={28} height={8} fill="#f2ead8" />
      <g transform={`rotate(${arm} 26 -70)`}><rect x={18} y={-70} width={14} height={60} rx={6} />{up && <rect x={14} y={-14} width={26} height={34} fill="#f4efe2" transform="rotate(10 26 0)" />}</g>
    </g>;
  };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="cwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a3a22" /><stop offset="1" stopColor="#8a5a32" /></linearGradient>
        <linearGradient id="cfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2416" /><stop offset="1" stopColor="#6a4428" /></linearGradient>
      </defs>
      <g transform={`translate(${vx} ${vy}) scale(${z}) translate(${-vx} ${-vy})`}>
        <rect x={-100} y={0} width={1280} height={1920} fill="url(#cwall)" />
        {/* oak panelling with gothic tracery */}
        {Array.from({ length: 18 }).map((_, i) => <g key={i}><rect x={-100 + i * 72} y={420} width={60} height={420} rx={4} fill="none" stroke="#3a2416" strokeWidth={6} /><path d={`M ${-90 + i * 72} 470 q 20 -40 40 0`} stroke="#3a2416" strokeWidth={5} fill="none" /></g>)}
        {/* high windows with light falling in */}
        {[0, 1, 2, 3, 4].map((i) => <g key={`w${i}`}>
          <path d={`M ${60 + i * 220} 380 v -260 q 50 -80 100 0 v 260 z`} fill="#ffe6a8" />
          <path d={`M ${110 + i * 220} 120 v 260 M ${60 + i * 220} 250 h 100`} stroke="#5a3a22" strokeWidth={6} />
          <polygon points={`${60 + i * 220},380 ${160 + i * 220},380 ${300 + i * 220},1900 ${-40 + i * 220},1900`} fill="#fff1c4" opacity={0.08 + 0.03 * Math.sin(t / 25 + i)} />
        </g>)}
        {/* galleries */}
        <rect x={-100} y={760} width={1280} height={30} fill="#3a2416" /><rect x={-100} y={790} width={1280} height={10} fill="#a07040" />
        {/* floor and aisle */}
        <polygon points={`${vx - 80},${vy} ${vx + 80},${vy} 1180,1920 -100,1920`} fill="url(#cfloor)" />
        <polygon points={`${vx - 40},${vy} ${vx + 40},${vy} ${vx + 260},1920 ${vx - 260},1920`} fill="#7a2a22" opacity={0.85} />
        {/* Speaker's chair at the far end */}
        <g transform={`translate(${vx} ${vy})`}>
          <rect x={-60} y={-200} width={120} height={200} fill="#4a2a16" /><polygon points="-70,-200 0,-280 70,-200" fill="#3a2010" />
          <rect x={-36} y={-130} width={72} height={90} fill="#2f6b3a" /><circle cx={0} cy={-150} r={14} fill="#e6c29a" /><rect x={-20} y={-176} width={40} height={20} fill="#f2ead8" />
        </g>
        {/* the Table with the gold mace */}
        <g transform={`translate(${vx} 1240)`}>
          <polygon points="-90,-60 90,-60 140,60 -140,60" fill="#5a3418" /><polygon points="-90,-60 90,-60 100,-40 -100,-40" fill="#2f6b3a" />
          <rect x={-80} y={-74} width={160} height={14} rx={7} fill="#e0b44a" /><circle cx={-84} cy={-67} r={14} fill="#e0b44a" />
          <rect x={-120} y={-30} width={50} height={36} fill="#f4efe2" transform="rotate(-8 -95 -12)" /><rect x={60} y={-34} width={50} height={36} fill="#f4efe2" transform="rotate(6 85 -16)" />
        </g>
        {/* green benches rising on both sides of the aisle, MPs packed on them (far rows first) */}
        {Array.from({ length: rows }).map((_, rr) => {
          const r = rows - 1 - rr;                       // far to near
          const n0 = 1 - r / rows, n1 = 1 - (r + 1) / rows;
          const Y = (n: number) => vy + 40 + (1880 - vy - 40) * Math.pow(n, 1.6);
          const H = (n: number) => 40 + 230 * Math.pow(n, 1.6);
          const y0 = Y(n0), y1 = Y(n1), rise = 150 * n0;
          const sc = 0.3 + 1.05 * Math.pow(n0, 1.4);
          return <g key={r}>{[-1, 1].map((side) => {
            const xin0 = vx + side * H(n0), xin1 = vx + side * H(n1), xo = side > 0 ? 1200 : -120;
            const count = Math.max(2, Math.floor(Math.abs(xo - xin0) / (95 * sc)));
            return <g key={side}>
              <polygon points={`${xin1},${y1} ${xo},${y1 - rise * 0.8} ${xo},${y0 - rise} ${xin0},${y0}`} fill={r % 2 ? "#2f6b3a" : "#3f7f48"} />
              <polygon points={`${xin0},${y0} ${xo},${y0 - rise} ${xo},${y0 - rise + 26 * sc} ${xin0},${y0 + 26 * sc}`} fill="#5a3418" />
              {Array.from({ length: count }).map((_, k) => { const f = (k + 0.5) / count; const x = xin0 + (xo - xin0) * f; const y = y0 - rise * f - 4; return mp(x, y, sc, k + r * 7, -side); })}
            </g>;
          })}</g>;
        })}
      </g>
    </svg>
  );
};

// ---------------- Joseph Bazalgette, coded portrait ----------------
export const PortraitScene: React.FC<{ t: number; dur: number }> = ({ t, dur }) => {
  const z = interpolate(t, [0, dur], [1.0, 1.1], { ...clamp, easing: IO });
  const blink = (t % 90) > 84 ? 0.15 : 1;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="wpap" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#2f4a3a" /><path d="M40 8 q 14 22 0 44 q -14 -22 0 -44 Z M0 48 q 14 22 0 44 M80 48 q -14 22 0 44" fill="#3b5a46" /></pattern>
        <radialGradient id="plit" cx="0.45" cy="0.4" r="0.7"><stop offset="0" stopColor="#c9b48a" /><stop offset="1" stopColor="#5a4a32" /></radialGradient>
        <clipPath id="oval"><ellipse cx={540} cy={1130} rx={330} ry={430} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="url(#wpap)" />
      <g transform={`translate(540 1130) scale(${z}) translate(-540 -1130)`}>
        <ellipse cx={548} cy={1146} rx={372} ry={472} fill="#000" opacity={0.35} />
        <ellipse cx={540} cy={1130} rx={366} ry={466} fill="#c9952a" /><ellipse cx={540} cy={1130} rx={350} ry={450} fill="#8a6418" /><ellipse cx={540} cy={1130} rx={338} ry={438} fill="#e0b44a" />
        <g clipPath="url(#oval)">
          <rect x={200} y={690} width={680} height={900} fill="url(#plit)" />
          {/* coat, collar, cravat */}
          <path d="M 270 1600 Q 300 1340 440 1290 L 640 1290 Q 780 1340 810 1600 Z" fill="#1e1c1a" />
          <path d="M 470 1290 L 540 1400 L 610 1290 Z" fill="#f2ece0" /><path d="M 505 1310 L 540 1360 L 575 1310 L 560 1300 L 520 1300 Z" fill="#141414" />
          <path d="M 440 1292 L 520 1420 L 470 1440 Z M 640 1292 L 560 1420 L 610 1440 Z" fill="#2e2a26" />
          {/* neck + head */}
          <rect x={495} y={1180} width={90} height={120} fill="#d9a882" />
          <ellipse cx={540} cy={1060} rx={130} ry={165} fill="#e8bf98" />
          <ellipse cx={500} cy={1000} rx={60} ry={70} fill="#f2d0ac" opacity={0.6} />
          {/* receding hair: bald dome, dark sides */}
          <path d="M 412 1050 Q 404 950 440 900 Q 420 980 428 1060 Z" fill="#2a2018" /><path d="M 668 1050 Q 676 950 640 900 Q 660 980 652 1060 Z" fill="#2a2018" />
          <path d="M 470 910 Q 540 880 610 910 Q 540 896 470 910 Z" fill="#3a2e22" opacity={0.6} />
          {/* ears */}
          <ellipse cx={410} cy={1070} rx={18} ry={34} fill="#d9a882" /><ellipse cx={670} cy={1070} rx={18} ry={34} fill="#d9a882" />
          {/* brows + eyes */}
          <path d="M 470 1015 q 25 -14 50 -2" stroke="#2a2018" strokeWidth={10} fill="none" strokeLinecap="round" /><path d="M 560 1013 q 25 -12 50 2" stroke="#2a2018" strokeWidth={10} fill="none" strokeLinecap="round" />
          <ellipse cx={497} cy={1040} rx={14} ry={9 * blink} fill="#1a1410" /><ellipse cx={583} cy={1040} rx={14} ry={9 * blink} fill="#1a1410" />
          {/* nose */}
          <path d="M 540 1040 L 528 1110 Q 540 1120 556 1110" stroke="#b07a58" strokeWidth={6} fill="none" />
          {/* the famous whiskers: big dark moustache joined to long sideburns */}
          <path d="M 420 1060 Q 412 1180 470 1210 Q 500 1150 540 1140 Q 580 1150 610 1210 Q 668 1180 660 1060 Q 650 1130 610 1150 Q 570 1126 540 1130 Q 510 1126 470 1150 Q 430 1130 420 1060 Z" fill="#2a2018" />
          <path d="M 470 1150 Q 540 1110 610 1150 Q 600 1180 540 1172 Q 480 1180 470 1150 Z" fill="#1e1610" />
          <path d="M 510 1196 q 30 10 60 0" stroke="#8a5a40" strokeWidth={5} fill="none" />
        </g>
        {/* brass plaque */}
        <rect x={380} y={1610} width={320} height={64} rx={8} fill="#c9952a" stroke="#8a6418" strokeWidth={4} />
        <text x={540} y={1652} textAnchor="middle" fontFamily="Fraunces" fontWeight={900} fontSize={30} fill="#3a2a10" letterSpacing={3}>J. W. BAZALGETTE</text>
      </g>
    </svg>
  );
};

// ---------------- London map: zoom out while the sewer network draws in red ----------------
export const SewerMapScene: React.FC<{ t: number; dur: number }> = ({ t, dur }) => {
  const z = interpolate(t, [0, dur * 0.8], [2.4, 1.0], { ...clamp, easing: IO });
  const draw = (a: number, b: number) => interpolate(t, [dur * a, dur * b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  // Thames across the map, west (left) to east (right)
  const thames = "M -100 980 C 120 940 200 1080 360 1060 C 520 1040 560 900 700 930 C 840 960 880 1100 1000 1080 C 1100 1060 1150 1000 1200 1010";
  const mains: { d: string; a: number; b: number; w: number }[] = [
    { d: "M 40 780 C 300 740 560 760 760 800 C 900 830 1000 860 1080 880", a: 0.05, b: 0.45, w: 12 },      // northern high level
    { d: "M 20 870 C 260 860 520 880 720 900 C 880 920 980 960 1060 990", a: 0.12, b: 0.52, w: 12 },       // northern middle level
    { d: "M 0 945 C 200 930 300 1020 400 1010 C 520 1000 560 890 700 900 C 850 920 950 1010 1050 1030", a: 0.2, b: 0.6, w: 12 }, // northern low level (embankment)
    { d: "M 30 1220 C 260 1200 500 1170 700 1180 C 860 1190 960 1150 1060 1130", a: 0.15, b: 0.55, w: 12 }, // southern high level
    { d: "M 10 1140 C 240 1130 480 1110 700 1100 C 860 1095 960 1110 1060 1100", a: 0.25, b: 0.62, w: 12 }, // southern low level
  ];
  const r = (i: number) => ((i * 9301 + 49297) % 233280) / 233280;
  const branches = Array.from({ length: 60 }).map((_, i) => {
    const x = 40 + r(i) * 1000, north = r(i + 7) > 0.45, y0 = north ? 600 + r(i + 3) * 200 : 1240 + r(i + 3) * 260, y1 = north ? 800 + r(i + 5) * 120 : 1120 + r(i + 5) * 80;
    return { d: `M ${x} ${y0} L ${x + (r(i + 9) - 0.5) * 80} ${(y0 + y1) / 2} L ${x + (r(i + 11) - 0.5) * 40} ${y1}`, a: 0.35 + r(i + 13) * 0.35 };
  });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs><radialGradient id="mpap" cx="0.5" cy="0.5" r="0.75"><stop offset="0" stopColor="#f2e4c0" /><stop offset="1" stopColor="#c9ad78" /></radialGradient></defs>
      <rect width={1080} height={1920} fill="#3a2a1a" />
      <g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>
        <rect x={-200} y={300} width={1480} height={1400} fill="url(#mpap)" />
        {/* streets grid + districts */}
        {Array.from({ length: 40 }).map((_, i) => <line key={`a${i}`} x1={-200 + i * 40} y1={300} x2={-260 + i * 40 + ((i * 37) % 60)} y2={1700} stroke="#b89a68" strokeWidth={2} opacity={0.5} />)}
        {Array.from({ length: 34 }).map((_, i) => <line key={`b${i}`} x1={-200} y1={320 + i * 42} x2={1280} y2={300 + i * 42 + ((i * 53) % 50)} stroke="#b89a68" strokeWidth={2} opacity={0.5} />)}
        {[[260, 720, 120], [640, 680, 150], [900, 760, 110], [300, 1300, 140], [760, 1320, 160]].map(([x, y, rr], i) => <ellipse key={i} cx={x} cy={y} rx={rr} ry={rr * 0.6} fill="#d9c08e" opacity={0.6} />)}
        <path d={thames} stroke="#6fa8c0" strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d={thames} stroke="#9fcbe0" strokeWidth={14} fill="none" opacity={0.7} />
        {/* street sewers: thin red branches */}
        {branches.map((b, i) => <path key={i} d={b.d} stroke="#c8302a" strokeWidth={4} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(b.a, b.a + 0.2)} opacity={0.8} />)}
        {/* the main intercepting sewers */}
        {mains.map((m, i) => <path key={`m${i}`} d={m.d} stroke="#b0201a" strokeWidth={m.w} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(m.a, m.b)} />)}
        {/* outfalls: Beckton (north) and Crossness (south) */}
        {[[1070, 900], [1060, 1110]].map(([x, y], i) => <g key={i} opacity={draw(0.55, 0.65)}><circle cx={x} cy={y} r={22} fill="#b0201a" /><circle cx={x} cy={y} r={36 + 6 * Math.sin(t / 6)} fill="none" stroke="#b0201a" strokeWidth={4} /></g>)}
        {/* Westminster marker */}
        <g transform="translate(560 900)"><rect x={-8} y={-60} width={16} height={60} fill="#3a2a1a" /><polygon points="-12,-60 0,-90 12,-60" fill="#3a2a1a" /></g>
        <text x={540} y={420} textAnchor="middle" fontFamily="Fraunces" fontWeight={900} fontSize={54} fill="#3a2a1a" letterSpacing={6} opacity={0.85}>LONDON</text>
      </g>
    </svg>
  );
};
