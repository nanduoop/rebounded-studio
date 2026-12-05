// "Journey" scenes (v5). Owner rule, Dec 5: show a process as one continuous physical journey, never text or icons
// standing in for it. Example: London sewage travels from a house, down its pipe, along the drain under the street
// (a gutter joins it), out of the embankment and into the Thames. One cross-section world, wider than the frame;
// the camera tracks the traveller smoothly in ONE direction (left to right), no cuts, no jitter.
import React from "react";
import { interpolate, Easing } from "remotion";

const WORLD = 3400, STREET = 1000, DRAIN = 1360, RIVER_X = 2620, WATER = 1290;
const PATH: [number, number][] = [[470, 860], [470, 960], [470, 1330], [700, 1345], [1300, 1365], [2000, 1395], [2600, 1420], [2680, 1440], [2730, 1560], [2780, 1600], [3150, 1610]];
const seglen = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]));
const TOTAL = seglen.reduce((a, b) => a + b, 0);
const at = (d: number): [number, number] => {
  let k = 0, rest = Math.max(0, Math.min(TOTAL, d));
  while (k < seglen.length - 1 && rest > seglen[k]) { rest -= seglen[k]; k++; }
  const f = rest / seglen[k], a = PATH[k], b = PATH[k + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
};

const Poo: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={34} ry={14} fill="#5a3a18" />
    <ellipse cx={0} cy={-14} rx={26} ry={12} fill="#6b4520" />
    <ellipse cx={2} cy={-26} rx={17} ry={10} fill="#7a5226" />
    <path d="M 4 -34 q 8 -8 0 -16" stroke="#7a5226" strokeWidth={8} fill="none" strokeLinecap="round" />
    <ellipse cx={-10} cy={-18} rx={7} ry={3} fill="#c99a5a" opacity={0.7} />
  </g>
);

export const JourneyScene: React.FC<{ t: number; dur: number }> = ({ t, dur }) => {
  const p = interpolate(t, [0, dur * 0.92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.42, 0, 0.58, 1) });
  const d = p * TOTAL;
  const [bx, by] = at(d);
  const Z = 1.3, camX = Math.min(WORLD - 1080 / Z, Math.max(0, bx - 330));
  const flow = (t * 6) % 80;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9b58a" /><stop offset="1" stopColor="#ece4bf" /></linearGradient>
        <linearGradient id="jearth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6a46" /><stop offset="1" stopColor="#4a3622" /></linearGradient>
        <linearGradient id="jriver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9c8f45" /><stop offset="1" stopColor="#4a3e1c" /></linearGradient>
        <pattern id="jbrick" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#a8583a" /><path d="M0 15 H60 M30 0 V15 M0 15 V30 M60 15 V30" stroke="#7a3a24" strokeWidth={3} /></pattern>
        <pattern id="jcob" width="44" height="22" patternUnits="userSpaceOnUse"><rect width="44" height="22" fill="#7c7466" /><rect x={3} y={3} width={38} height={16} rx={7} fill="#968c7a" /></pattern>
      </defs>
      <g transform={`translate(${-camX * Z} -420) scale(${Z})`}>
        <rect x={0} y={0} width={WORLD} height={WATER + 20} fill="url(#jsky)" />
        {/* soft far skyline with the clock tower, parallax handled by drawing it at 0.6x */}
        <g transform={`translate(${camX * 0.4} 0)`} fill="#b3ab88">
          {Array.from({ length: 40 }).map((_, i) => { const top = 860 - ((i * 53) % 90); return <g key={i}><rect x={i * 90} y={top} width={86} height={400} /><polygon points={`${i * 90},${top} ${i * 90 + 43},${top - 40} ${i * 90 + 86},${top}`} />{i % 3 === 0 && <rect x={i * 90 + 60} y={top - 60} width={12} height={40} />}</g>; })}
          <rect x={1900} y={300} width={70} height={400} /><polygon points="1890,300 1935,180 1980,300" /><circle cx={1935} cy={340} r={24} fill="#efe6c8" />
        </g>
        {/* ground cross-section */}
        <rect x={0} y={STREET} width={RIVER_X} height={920} fill="url(#jearth)" />
        {Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={(i * 263) % RIVER_X} cy={1150 + ((i * 97) % 600)} rx={30 + (i % 4) * 14} ry={14} fill="#3e2c1a" opacity={0.35} />)}
        {/* street */}
        <rect x={0} y={STREET - 40} width={RIVER_X} height={50} fill="url(#jcob)" />
        <rect x={0} y={STREET + 8} width={RIVER_X} height={10} fill="#4a4034" />
        {/* house cutaway */}
        <g>
          <rect x={160} y={360} width={600} height={STREET - 360} fill="#c9a77a" />
          <rect x={160} y={360} width={600} height={STREET - 360} fill="url(#jbrick)" opacity={0.35} />
          <polygon points="140,370 460,200 780,370" fill="#5a3a2a" /><rect x={600} y={210} width={46} height={110} fill="#6a4a3a" />
          {[0, 1, 2].map((i) => { const ph = (t * 0.7 + i * 25) % 75; return <circle key={i} cx={623 + ph * 0.5} cy={200 - ph * 1.5} r={14 + ph * 0.4} fill="#8a8478" opacity={0.6 - ph / 130} />; })}
          {/* rooms */}
          <rect x={190} y={400} width={540} height={250} fill="#efdcb6" /><rect x={190} y={680} width={540} height={280} fill="#e6cfa2" />
          <rect x={190} y={650} width={540} height={30} fill="#7a5a3a" />
          {/* upstairs: bed + window */}
          <rect x={250} y={560} width={200} height={60} rx={8} fill="#8a3a2a" /><rect x={240} y={530} width={30} height={90} fill="#5a3a2a" /><rect x={260} y={540} width={60} height={30} rx={10} fill="#f6f0e2" />
          <rect x={540} y={450} width={120} height={140} fill="#9fc3d6" stroke="#5a3a2a" strokeWidth={10} /><line x1={600} y1={450} x2={600} y2={590} stroke="#5a3a2a" strokeWidth={6} />
          {/* downstairs: privy seat over the pipe */}
          <rect x={410} y={880} width={120} height={60} rx={6} fill="#7a5232" /><ellipse cx={470} cy={882} rx={36} ry={10} fill="#2a1a0e" />
          <rect x={300} y={760} width={70} height={190} fill="#6a4a30" /><circle cx={355} cy={860} r={6} fill="#d9b25a" />
          <rect x={600} y={820} width={90} height={120} fill="#5a3a2a" /><rect x={612} y={760} width={66} height={60} fill="#8a6a4a" />
        </g>
        {/* the neighbours: every house drains the same way */}
        {[900, 1500, 2060].map((hx, i) => <g key={`h${i}`}>
          <rect x={hx} y={560 + i * 30} width={420} height={STREET - 560 - i * 30} fill={["#b98a5e", "#9a7a5a", "#c49a6a"][i]} />
          <rect x={hx} y={560 + i * 30} width={420} height={STREET - 560 - i * 30} fill="url(#jbrick)" opacity={0.25} />
          <polygon points={`${hx - 20},${570 + i * 30} ${hx + 210},${440 + i * 30} ${hx + 440},${570 + i * 30}`} fill={["#4a2e22", "#5a3a2a", "#3e2a20"][i]} />
          <rect x={hx + 320} y={450 + i * 30} width={34} height={90} fill="#5a3a2a" />
          {[0, 1].map((k) => { const ph = (t * 0.7 + k * 30 + i * 13) % 75; return <circle key={k} cx={hx + 337 + ph * 0.5} cy={440 + i * 30 - ph * 1.4} r={12 + ph * 0.35} fill="#8a8478" opacity={0.55 - ph / 140} />; })}
          {[0, 1, 2].map((k) => <rect key={`w${k}`} x={hx + 40 + k * 130} y={640 + i * 30} width={70} height={90} fill={(Math.floor(t / 40) + k + i) % 4 ? "#f2d27a" : "#9fb3c0"} stroke="#4a3022" strokeWidth={8} />)}
          <rect x={hx + 170} y={STREET - 150} width={80} height={110} fill="#4a3022" />
          <rect x={hx + 300} y={940} width={28} height={DRAIN - 940 + (hx - 400) * 0.027} fill="#5d5d5d" />
          {[0, 1, 2].map((k) => { const yy = 960 + ((t * 7 + k * 60 + i * 20) % (DRAIN - 960)); return <ellipse key={`d${k}`} cx={hx + 314} cy={yy} rx={8} ry={11} fill="#6b4520" />; })}
        </g>)}
        {/* rats in the drain */}
        {[0, 1].map((k) => { const x = 600 + ((t * (9 + k * 3) + k * 700) % 1900); const y = DRAIN - 30 + (x - 400) * 0.027;
          return <g key={`rat${k}`} transform={`translate(${x} ${y})`} fill="#2a2420"><ellipse cx={0} cy={0} rx={30} ry={14} /><circle cx={30} cy={-4} r={11} /><path d={`M -30 0 q -30 ${Math.sin(t / 2) * 10} -50 6`} stroke="#2a2420" strokeWidth={4} fill="none" /></g>; })}
        {/* far bank of the river */}
        <g>
          <rect x={RIVER_X} y={1180} width={WORLD - RIVER_X} height={120} fill="#8fa24a" />
          {Array.from({ length: 9 }).map((_, i) => <g key={`fb${i}`} transform={`translate(${RIVER_X + 80 + i * 90} 1190)`}><rect x={-4} y={-30} width={8} height={30} fill="#5a4030" /><circle cx={0} cy={-50} r={34} fill="#5f7f34" /><circle cx={-10} cy={-60} r={18} fill="#93a84a" /></g>)}
          {Array.from({ length: 5 }).map((_, i) => <rect key={`fbh${i}`} x={RIVER_X + 120 + i * 150} y={1100} width={90} height={80} fill="#b3a07a" />)}
        </g>
        {/* house pipe down into the drain */}
        <rect x={452} y={940} width={36} height={400} fill="#5d5d5d" /><rect x={446} y={940} width={48} height={10} fill="#444" />
        {/* the brick drain under the street, sloping to the river */}
        <path d={`M 400 ${DRAIN - 50} L 2620 ${DRAIN + 10} L 2620 ${DRAIN + 120} L 400 ${DRAIN + 60} Z`} fill="#2a2016" />
        <path d={`M 400 ${DRAIN - 50} L 2620 ${DRAIN + 10}`} stroke="url(#jbrick)" strokeWidth={30} />
        <path d={`M 400 ${DRAIN + 60} L 2620 ${DRAIN + 120}`} stroke="url(#jbrick)" strokeWidth={30} />
        <path d={`M 420 ${DRAIN + 20} L 2620 ${DRAIN + 80} L 2620 ${DRAIN + 108} L 420 ${DRAIN + 50} Z`} fill="#6b5a24" />
        {Array.from({ length: 30 }).map((_, i) => { const x = 420 + ((i * 90 + flow) % 2200); return <path key={i} d={`M ${x} ${DRAIN + 30 + (x - 420) * 0.027} q 20 -8 40 0`} stroke="#a89a50" strokeWidth={4} fill="none" />; })}
        {/* street gutter and grate: rain and street muck drop into the drain */}
        <rect x={1260} y={STREET - 44} width={90} height={14} fill="#2a2a2a" />{Array.from({ length: 5 }).map((_, i) => <rect key={i} x={1266 + i * 17} y={STREET - 44} width={6} height={14} fill="#777" />)}
        <rect x={1290} y={STREET - 30} width={30} height={DRAIN - STREET + 10} fill="#2a2016" />
        {Array.from({ length: 8 }).map((_, i) => { const yy = STREET - 20 + ((t * 9 + i * 45) % (DRAIN - STREET)); return <ellipse key={i} cx={1305} cy={yy} rx={6} ry={12} fill="#8a7a40" />; })}
        {/* people on the street above, holding their noses */}
        <g fill="#1c2233">
          {[[900, 1], [1700, -1], [2150, 1]].map(([x, f], i) => <g key={i} transform={`translate(${x + (t * 1.2 * f) % 120} ${STREET - 40}) scale(${f * 0.42} 0.42)`}>
            <rect x={-20} y={-330} width={40} height={180} rx={14} /><circle cx={0} cy={-370} r={34} /><rect x={-28} y={-450} width={56} height={60} /><rect x={-44} y={-396} width={88} height={10} />
            <rect x={-18} y={-160} width={16} height={160} transform={`rotate(${Math.sin(t / 3 + i) * 18} -10 -160)`} /><rect x={2} y={-160} width={16} height={160} transform={`rotate(${-Math.sin(t / 3 + i) * 18} 10 -160)`} />
          </g>)}
        </g>
        <g transform={`translate(1000 ${STREET - 40})`}><rect x={-6} y={-300} width={12} height={300} fill="#1c2233" /><rect x={-22} y={-330} width={44} height={40} fill="#1c2233" /><circle cx={0} cy={-310} r={50} fill="#ffd98a" opacity={0.25} /></g>
        {/* embankment wall and the Thames */}
        <rect x={RIVER_X - 40} y={STREET - 40} width={80} height={WATER - STREET + 60} fill="#b89a6a" />
        <rect x={RIVER_X - 40} y={STREET - 40} width={80} height={WATER - STREET + 60} fill="url(#jbrick)" opacity={0.3} />
        <circle cx={RIVER_X + 10} cy={DRAIN + 70} r={60} fill="#2a2016" stroke="#7a5a3a" strokeWidth={14} />
        <rect x={RIVER_X} y={WATER} width={WORLD - RIVER_X} height={700} fill="url(#jriver)" />
        <rect x={RIVER_X + 40} y={0} width={WORLD - RIVER_X} height={WATER} fill="url(#jsky)" opacity={0.0} />
        {/* the outfall spills */}
        {Array.from({ length: 10 }).map((_, i) => { const ph = (t * 4 + i * 16) % 160; return <ellipse key={i} cx={RIVER_X + 40 + ph * 0.6} cy={DRAIN + 80 + ph * 1.3} rx={14 + ph * 0.08} ry={8} fill={i % 2 ? "#5a4a1c" : "#8a7a34"} />; })}
        {Array.from({ length: 16 }).map((_, i) => { const x = RIVER_X + 60 + ((i * 97 + t * 1.5) % 760); return <ellipse key={`r${i}`} cx={x} cy={WATER + 40 + ((i * 61) % 500)} rx={20 + (i % 4) * 8} ry={8} fill={i % 3 ? "#3e3016" : "#6b5a26"} />; })}
        {Array.from({ length: 12 }).map((_, i) => { const x = RIVER_X + 80 + ((i * 131 + t * 2) % 760); return <path key={`w${i}`} d={`M ${x} ${WATER + 20 + i * 45} q 25 -8 50 0 t 50 0`} stroke="#d9c98a" strokeWidth={4} fill="none" opacity={0.6} />; })}
        {/* stink rising off the river */}
        {Array.from({ length: 6 }).map((_, i) => { const ph = (t + i * 30) % 180; return <path key={`s${i}`} d={`M ${RIVER_X + 120 + i * 120} ${WATER - ph * 2.4} q 30 -50 0 -100 q -30 -50 0 -100`} stroke="#7d8f3a" strokeWidth={22} fill="none" opacity={0.5 * Math.sin((ph / 180) * Math.PI)} style={{ filter: "blur(5px)" }} />; })}
        {/* the traveller and the stream behind it */}
        {[6, 5, 4, 3, 2, 1].map((k) => { const [x, y] = at(d - k * 70); return d - k * 70 > 0 ? <Poo key={k} x={x} y={y} s={0.55} rot={(k * 37) % 30 - 15} /> : null; })}
        <Poo x={bx} y={by} s={1.1} rot={Math.sin(t / 4) * 8} />
      </g>
    </svg>
  );
};
