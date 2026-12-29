// The Bank of England bullion vault, 1836 (short 150). kind "vault" is the room: brick barrel arches, shelves of gold,
// an iron door, plank floor. `cutaway: true` slices the same room open so the drain under the floor shows too:
// stand people in the vault at y 0.2 and people in the drain at y 0.89 (size about 0.5).
import React from "react";

const W = 1400, X0 = -160, INK = "#1c2233";
const VAULT_FLOOR = 1360, DRAIN_TOP = 1452, DRAIN_FLOOR = 1742;
export const SHAFT_X = 756; // where the loose boards are, in screen px, before drift

const Bars: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g>{Array.from({ length: n }).map((_, row) => Array.from({ length: n - row }).map((__, i) => {
    const bx = x + (i - (n - row) / 2) * 50 + 3, by = y - (row + 1) * 24;
    return <g key={`${row}-${i}`}><path d={`M ${bx} ${by + 24} L ${bx + 6} ${by} H ${bx + 38} L ${bx + 44} ${by + 24} Z`} fill={row % 2 ? "#eebb45" : "#e0a52e"} stroke={INK} strokeWidth={3} /><path d={`M ${bx + 11} ${by + 6} h 20`} stroke="#fff0b0" strokeWidth={4} /></g>;
  }))}</g>
);

const Bay: React.FC<{ x: number; floor: number; door?: boolean }> = ({ x, floor, door }) => (
  <g>
    <path d={`M ${x} ${floor} V 720 a 150 150 0 0 1 300 0 V ${floor} Z`} fill="#33241f" stroke="#8d6248" strokeWidth={22} />
    {Array.from({ length: 9 }).map((_, i) => { const a = Math.PI * (1 + (i + 0.5) / 9); return <line key={i} x1={x + 150 + Math.cos(a) * 140} y1={720 + Math.sin(a) * 140} x2={x + 150 + Math.cos(a) * 162} y2={720 + Math.sin(a) * 162} stroke="#5c3a2c" strokeWidth={5} />; })}
    {door ? <g>
      <path d={`M ${x + 24} ${floor} V 730 a 126 126 0 0 1 252 0 V ${floor} Z`} fill="#4b5866" stroke={INK} strokeWidth={8} />
      {[820, 960, 1100].map((y) => <rect key={y} x={x + 24} y={y} width={252} height={26} fill="#36414d" />)}
      {[820, 960, 1100].map((y) => [44, 100, 156, 212, 256].map((d) => <circle key={`${y}${d}`} cx={x + d} cy={y + 13} r={6} fill="#9aa8b5" />))}
      <circle cx={x + 214} cy={1040} r={30} fill="none" stroke="#c8d2da" strokeWidth={10} /><rect x={x + 120} y={1026} width={62} height={44} rx={6} fill="#b98a3a" stroke={INK} strokeWidth={5} />
    </g> : <g>
      {[930, 1050, 1170].map((y, k) => <g key={y}><Bars x={x + 150} y={y} n={k === 0 ? 3 : 4} /><rect x={x + 14} y={y} width={272} height={16} fill="#7a4e30" stroke={INK} strokeWidth={4} /></g>)}
    </g>}
  </g>
);

const Lamp: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g><circle cx={x} cy={y} r={190 + Math.sin(t / 5) * 6} fill="#ffc860" opacity={0.13} /><circle cx={x} cy={y} r={90 + Math.sin(t / 4) * 5} fill="#ffd680" opacity={0.22} />
    <rect x={x - 4} y={y + 20} width={8} height={50} fill={INK} /><path d={`M ${x - 20} ${y + 24} L ${x - 14} ${y - 26} H ${x + 14} L ${x + 20} ${y + 24} Z`} fill="#ffe3a0" stroke={INK} strokeWidth={6} /></g>
);

export const VaultSet: React.FC<{ t: number; layer: "back" | "front"; dx: (d: number) => number; cutaway?: boolean }> = ({ t, layer, dx, cutaway }) => {
  const floor = cutaway ? VAULT_FLOOR : 1210;
  if (layer === "front") {
    if (!cutaway) return <g style={{ filter: "blur(6px)" }}><path d="M -400 -50 H -60 Q -20 900 -70 1980 H -400 Z" fill="#150f0e" /></g>;
    return null;
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="vwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#241a1c" /><stop offset="0.6" stopColor="#5c3d30" /><stop offset="1" stopColor="#7a5038" /></linearGradient>
        <linearGradient id="vfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a5232" /><stop offset="1" stopColor="#4a2f1e" /></linearGradient>
        <linearGradient id="vearth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a4230" /><stop offset="1" stopColor="#33251c" /></linearGradient>
      </defs>
      <g transform={`translate(${dx(0.5)} 0)`}>
        <rect x={X0} y={0} width={W} height={floor + 20} fill="url(#vwall)" />
        {Array.from({ length: 26 }).map((_, r) => <g key={r} opacity={0.22}><line x1={X0} y1={r * 52} x2={X0 + W} y2={r * 52} stroke="#1a1110" strokeWidth={4} />{Array.from({ length: 13 }).map((__, i) => <line key={i} x1={X0 + i * 112 + (r % 2) * 56} y1={r * 52} x2={X0 + i * 112 + (r % 2) * 56} y2={r * 52 + 52} stroke="#1a1110" strokeWidth={4} />)}</g>)}
        <path d={`M ${X0} 0 H ${X0 + W} V 430 Q 540 200 ${X0} 430 Z`} fill="#1a1213" /><path d={`M ${X0} 430 Q 540 200 ${X0 + W} 430`} stroke="#8d6248" strokeWidth={24} fill="none" />
        <Bay x={-90} floor={floor} /><Bay x={390} floor={floor} door /><Bay x={870} floor={floor} />
        <Lamp x={300} y={860} t={t} /><Lamp x={780} y={860} t={t + 30} />
      </g>
      {!cutaway ? <g transform={`translate(${dx(1)} 0)`}>
        <rect x={X0} y={floor} width={W} height={800} fill="url(#vfloor)" />
        {Array.from({ length: 15 }).map((_, i) => <line key={i} x1={540 + (i - 7) * 90} y1={floor} x2={540 + (i - 7) * 210} y2={1960} stroke="#35200f" strokeWidth={6} />)}
        {[1290, 1410, 1590, 1800].map((y, k) => Array.from({ length: 7 }).map((_, i) => { const u = (i - 3.5) * 2 + (k % 2), s = 90 + ((y - floor) / 750) * 120; return <line key={`${y}${i}`} x1={540 + u * s} y1={y} x2={540 + (u + 1) * s} y2={y} stroke="#35200f" strokeWidth={5} />; }))}
        <ellipse cx={540} cy={1560} rx={520} ry={250} fill="#ffcf7a" opacity={0.12} />
      </g> : <g transform={`translate(${dx(1)} 0)`}>
        <rect x={X0} y={VAULT_FLOOR} width={W} height={700} fill="url(#vearth)" />
        {Array.from({ length: 34 }).map((_, i) => <ellipse key={i} cx={X0 + ((i * 197) % W)} cy={i % 3 ? 1800 + ((i * 41) % 110) : 1412 + ((i * 17) % 26)} rx={12 + (i % 4) * 7} ry={8 + (i % 3) * 4} fill={i % 2 ? "#7a614a" : "#45342a"} />)}
        {/* the drain: one brick tube, open end to end */}
        <rect x={X0} y={DRAIN_TOP - 26} width={W} height={DRAIN_FLOOR - DRAIN_TOP + 62} fill="#8a5238" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 28 }).map((_, i) => <g key={i}><line x1={X0 + i * 52} y1={DRAIN_TOP - 26} x2={X0 + i * 52} y2={DRAIN_TOP} stroke={INK} strokeWidth={4} /><line x1={X0 + i * 52 + 26} y1={DRAIN_FLOOR + 10} x2={X0 + i * 52 + 26} y2={DRAIN_FLOOR + 36} stroke={INK} strokeWidth={4} /></g>)}
        <rect x={X0} y={DRAIN_TOP} width={W} height={DRAIN_FLOOR - DRAIN_TOP + 10} fill="#2b221e" />
        {Array.from({ length: 5 }).map((_, r) => <line key={r} x1={X0} y1={DRAIN_TOP + 44 + r * 48} x2={X0 + W} y2={DRAIN_TOP + 44 + r * 48} stroke="#3f312a" strokeWidth={5} />)}
        <rect x={X0} y={DRAIN_FLOOR - 16} width={W} height={26} fill="#4c5a46" />
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${X0 + ((i * 130 + t * 2) % W)} ${DRAIN_FLOOR - 8} q 20 -8 40 0`} stroke="#8fa07c" strokeWidth={4} fill="none" />)}
        {/* the way up, and the loose boards */}
        <rect x={SHAFT_X - 74} y={VAULT_FLOOR + 20} width={148} height={DRAIN_TOP - VAULT_FLOOR - 16} fill="#2b221e" />
        <path d={`M ${SHAFT_X - 74} ${VAULT_FLOOR + 20} V ${DRAIN_TOP} M ${SHAFT_X + 74} ${VAULT_FLOOR + 20} V ${DRAIN_TOP}`} stroke="#8a5238" strokeWidth={16} />
        <rect x={X0} y={VAULT_FLOOR - 8} width={W} height={32} fill="#9a6a40" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 16 }).map((_, i) => <line key={i} x1={X0 + i * 92} y1={VAULT_FLOOR - 8} x2={X0 + i * 92} y2={VAULT_FLOOR + 24} stroke={INK} strokeWidth={4} />)}
      </g>}
    </svg>
  );
};
