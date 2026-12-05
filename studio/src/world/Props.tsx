import React from "react";
import { interpolate } from "remotion";
import type { PropSpec } from "../types";
import { GROUND_Y } from "./Backgrounds";

const INK = "#1b1b1f";
const MOLASSES = "#4a2410";
const MOLASSES_HI = "#8a4a22";

const Tank: React.FC<{ state?: string; t: number; dur: number }> = ({ state, t, dur }) => {
  const painted = state === "painted" ? interpolate(t, [0, dur * 0.7], [0, 1], { extrapolateRight: "clamp" }) : state === "shake" || state === "burst" ? 1 : 0;
  const shake = state === "shake" ? Math.sin(t * 3.1) * interpolate(t, [0, dur], [2, 12]) : 0;
  const body = painted > 0 ? mix("#9aa6b2", "#6b3a1c", painted) : "#9aa6b2";
  const w = 420, h = 620;
  return (
    <g transform={`translate(${shake} 0)`}>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={body} stroke={INK} strokeWidth={10} />
      <ellipse cx={0} cy={-h} rx={w / 2} ry={40} fill={mix(body, "#ffffff", 0.2)} stroke={INK} strokeWidth={10} />
      <rect x={-w / 2 + 30} y={-h + 40} width={40} height={h - 60} fill="rgba(255,255,255,0.25)" />
      {[0.2, 0.4, 0.6, 0.8].map((r) => (
        <g key={r}>
          <line x1={-w / 2} y1={-h * r} x2={w / 2} y2={-h * r} stroke={INK} strokeWidth={5} />
          {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={-w / 2 + 25 + i * 46} cy={-h * r} r={6}
            fill={state === "shake" && (i + Math.floor(t / 4)) % 5 === 0 ? "#ffdd55" : INK} />)}
        </g>
      ))}
      {(state === "leak" || state === "painted") && [-120, 30, 140].map((x, i) => {
        const drip = ((t * 2 + i * 40) % 120);
        return <g key={x}>
          <path d={`M${x} ${-h * 0.5 + i * 60} q-8 ${40} 0 ${60 + drip / 3} q8 -${20} 0 -${60 + drip / 3}`} fill={MOLASSES} stroke={INK} strokeWidth={4} />
          <circle cx={x} cy={-h * 0.5 + i * 60 + 70 + drip * 2} r={9} fill={MOLASSES} opacity={drip < 100 ? 1 : 0} />
        </g>;
      })}
      {state === "burst" && (
        <g>
          <path d={`M-30 ${-h} L10 ${-h * 0.6} L-40 ${-h * 0.4} L20 0`} stroke={INK} strokeWidth={12} fill="none" />
          <path d={`M-200 0 Q0 ${-h * 0.5 - t * 6} 200 0 Z`} fill={MOLASSES} stroke={INK} strokeWidth={8} />
        </g>
      )}
      <text x={0} y={-h * 0.62} textAnchor="middle" fontSize={44} fontWeight={900} fill={painted > 0.6 ? "#e8c9a0" : INK} fontFamily="Anton, sans-serif">MOLASSES</text>
    </g>
  );
};

// A wall of molasses rolling across the frame left to right over the scene.
const Wave: React.FC<{ t: number; dur: number }> = ({ t, dur }) => {
  const front = interpolate(t, [0, dur], [150, 1150]);
  const crest = (k: number) => Array.from({ length: 12 }).map((_, i) => {
    const x = -1500 + i * 120;
    const y = -720 + Math.sin(i * 0.9 + t / 5 + k) * 40;
    return `${i === 0 ? "M" : "L"}${x} ${y}`;
  }).join(" ");
  return (
    <g transform={`translate(${front} 0)`}>
      <path d={`${crest(0)} Q${-60} -760 ${40} -420 Q${120} -150 ${60} 0 L-1500 0 Z`} fill={MOLASSES} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d={`${crest(1.3).replace(/-7(\d\d)/g, (_m, d) => `-6${d}`)}`} fill="none" stroke={MOLASSES_HI} strokeWidth={14} strokeLinecap="round" opacity={0.8} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={20 + i * 30} cy={-400 + ((t * 9 + i * 70) % 380)} r={14 - i * 2} fill={MOLASSES} stroke={INK} strokeWidth={4} />)}
    </g>
  );
};

// A simple visual explainer for how molasses behaves at different scales and
// temperatures. It uses moving paths and solid shapes only, keeping renders
// cheap while matching the world's bold, inked construction.
const Syrup: React.FC<{ state?: string; t: number; dur: number }> = ({ state = "slow", t, dur }) => {
  const progress = interpolate(t, [0, Math.max(1, dur)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (state === "rush") {
    const surge = interpolate(progress, [0, 1], [-180, 170]);
    const foam = Array.from({ length: 7 }).map((_, i) => {
      const x = -310 + i * 105;
      const y = -390 + Math.sin(t / 3 + i * 1.4) * 30;
      return <circle key={i} cx={x} cy={y} r={30 + (i % 3) * 9} fill={MOLASSES_HI} stroke={INK} strokeWidth={9} />;
    });
    return (
      <g transform={`translate(${surge} 0)`}>
        <path
          d="M-760 0 L-760 -350 Q-650 -440 -545 -365 Q-430 -505 -300 -385 Q-155 -550 -20 -405 Q135 -590 260 -420 Q390 -300 430 0 Z"
          fill={MOLASSES}
          stroke={INK}
          strokeWidth={14}
          strokeLinejoin="round"
        />
        <path d="M-670 -250 Q-500 -335 -340 -250 T-10 -275" fill="none" stroke={MOLASSES_HI} strokeWidth={22} strokeLinecap="round" />
        {foam}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${-520 + i * 155} ${-180 + i * 15} l85 0 l-28 -28 m28 28 l-28 28`} fill="none" stroke="#f2bd74" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
    );
  }

  if (state === "cold") {
    const mercury = interpolate(progress, [0, 1], [0, 210]);
    const slump = interpolate(progress, [0, 1], [1, 0.45]);
    const ridges = interpolate(progress, [0, 1], [0, 1]);
    return (
      <g>
        <g transform="translate(-250 -225)">
          <rect x={-42} y={-310} width={84} height={300} rx={42} fill="#f4ead6" stroke={INK} strokeWidth={12} />
          <circle cx={0} cy={0} r={75} fill="#f4ead6" stroke={INK} strokeWidth={12} />
          <rect x={-15} y={-270 + mercury} width={30} height={285 - mercury} rx={15} fill="#4aa7d8" />
          <circle cx={0} cy={0} r={45} fill="#4aa7d8" stroke={INK} strokeWidth={8} />
          {[-240, -170, -100].map((y) => <line key={y} x1={48} y1={y} x2={82} y2={y} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
          <path d="M110 -250 l0 155 m0 0 l-38 -42 m38 42 l38 -42" fill="none" stroke="#9ee5ff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g transform={`translate(145 0) scale(1 ${slump})`}>
          <path d="M-260 0 Q-300 -130 -215 -230 Q-120 -330 0 -270 Q120 -335 225 -225 Q305 -125 260 0 Z" fill={mix(MOLASSES, "#77736b", progress * 0.7)} stroke={INK} strokeWidth={14} />
          <path d="M-180 -115 Q-80 -180 20 -120 T205 -135" fill="none" stroke={mix(MOLASSES_HI, "#b1aa99", progress)} strokeWidth={18} strokeLinecap="round" opacity={0.35 + ridges * 0.65} />
          <path d="M-125 -55 Q-45 -100 40 -60 T175 -70" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={ridges} />
        </g>
      </g>
    );
  }

  const dropCycle = (t * 0.32) % 1;
  const dropY = interpolate(dropCycle, [0, 1], [-255, -20]);
  const streamW = 22 + Math.sin(t / 5) * 5;
  return (
    <g>
      <path d="M-260 -455 Q-80 -525 105 -430 L70 -300 Q-80 -345 -225 -300 Z" fill="#d9893d" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
      <path d="M-225 -410 Q-75 -460 70 -385" fill="none" stroke="#ffc66f" strokeWidth={20} strokeLinecap="round" />
      <path d={`M55 -315 Q90 -285 72 -220 L${72 + streamW} -20 L${55 - streamW} -20 Q60 -175 55 -315 Z`} fill={MOLASSES_HI} stroke={INK} strokeWidth={10} />
      <ellipse cx={72} cy={0} rx={185 + progress * 35} ry={55 + progress * 12} fill={MOLASSES} stroke={INK} strokeWidth={14} />
      <path d="M-50 -8 Q55 -55 160 -5" fill="none" stroke="#bc6d32" strokeWidth={18} strokeLinecap="round" />
      <circle cx={82} cy={dropY} r={20} fill={MOLASSES_HI} stroke={INK} strokeWidth={7} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${-170 + i * 115} -500 q-28 -45 0 -90 q28 45 0 90`} fill="none" stroke="#ffcf7a" strokeWidth={11} strokeLinecap="round" opacity={0.7} />
      ))}
    </g>
  );
};

const Paper: React.FC<{ text?: string; t: number }> = ({ text, t }) => {
  const s = interpolate(t, [0, 12], [0.2, 1], { extrapolateRight: "clamp" });
  const r = interpolate(t, [0, 12], [-200, -6], { extrapolateRight: "clamp" });
  return (
    <g transform={`translate(0 -520) rotate(${r}) scale(${s})`}>
      <rect x={-330} y={-220} width={660} height={440} fill="#f3eee2" stroke={INK} strokeWidth={10} />
      <text x={0} y={-130} textAnchor="middle" fontSize={44} fontFamily="Anton, sans-serif" fill={INK}>THE BOSTON POST</text>
      <line x1={-290} y1={-105} x2={290} y2={-105} stroke={INK} strokeWidth={5} />
      {wrap(text ?? "", 18).map((ln, i) => <text key={i} x={0} y={-30 + i * 70} textAnchor="middle" fontSize={62} fontFamily="Anton, sans-serif" fill="#a11d1d">{ln}</text>)}
      {[0, 1, 2].map((i) => <rect key={i} x={-290} y={140 + i * 22} width={580} height={10} fill="#bdb6a6" />)}
    </g>
  );
};

const Train: React.FC<{ state?: string; t: number }> = ({ state, t }) => {
  const tip = state === "tipped" ? Math.min(24, t * 1.2) : 0;
  return (
    <g>
      <rect x={-500} y={-12} width={1000} height={12} fill="#555" />
      <g transform={`rotate(${tip} 180 0)`}>
        <rect x={-220} y={-260} width={440} height={220} rx={16} fill="#2f6f4e" stroke={INK} strokeWidth={10} />
        {[0, 1, 2].map((i) => <rect key={i} x={-180 + i * 130} y={-225} width={90} height={80} rx={8} fill="#cdeaff" stroke={INK} strokeWidth={6} />)}
        <circle cx={-130} cy={-30} r={34} fill="#333" stroke={INK} strokeWidth={8} />
        <circle cx={130} cy={-30} r={34} fill="#333" stroke={INK} strokeWidth={8} />
      </g>
    </g>
  );
};

const Bucket: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`rotate(${Math.sin(t / 8) * 4})`}>
    <path d="M-50 -110 L50 -110 L38 0 L-38 0 Z" fill="#c9ccd1" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={0} cy={-110} rx={50} ry={12} fill={MOLASSES} stroke={INK} strokeWidth={6} />
    <path d="M-50 -110 Q0 -190 50 -110" fill="none" stroke={INK} strokeWidth={6} />
  </g>
);

const Judge: React.FC = () => (
  <g>
    <rect x={-300} y={-300} width={600} height={300} fill="#7a4a2a" stroke={INK} strokeWidth={10} />
    <rect x={-330} y={-330} width={660} height={40} fill="#5e3720" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-170} r={60} fill="#e8c46a" stroke={INK} strokeWidth={8} />
    <text x={0} y={-150} textAnchor="middle" fontSize={56} fontFamily="Anton, sans-serif" fill={INK}>⚖</text>
  </g>
);

const Tree: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-22} y={-260} width={44} height={260} fill="#7a4e2c" stroke={INK} strokeWidth={8} />
    <g transform={`rotate(${Math.sin(t / 25) * 2} 0 -260)`}>
      <circle cx={0} cy={-340} r={130} fill="#4caf50" stroke={INK} strokeWidth={8} />
      <circle cx={-90} cy={-280} r={80} fill="#43a047" stroke={INK} strokeWidth={8} />
      <circle cx={90} cy={-280} r={80} fill="#43a047" stroke={INK} strokeWidth={8} />
    </g>
  </g>
);

const Bench: React.FC = () => (
  <g>
    <rect x={-160} y={-110} width={320} height={26} fill="#a0522d" stroke={INK} strokeWidth={7} />
    <rect x={-160} y={-170} width={320} height={22} fill="#a0522d" stroke={INK} strokeWidth={7} />
    <line x1={-130} y1={-84} x2={-130} y2={0} stroke={INK} strokeWidth={10} />
    <line x1={130} y1={-84} x2={130} y2={0} stroke={INK} strokeWidth={10} />
  </g>
);

const Sign: React.FC<{ text?: string }> = ({ text }) => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-260} stroke={INK} strokeWidth={14} />
    <rect x={-200} y={-380} width={400} height={140} rx={10} fill="#2e7d32" stroke={INK} strokeWidth={8} />
    {wrap(text ?? "", 16).slice(0, 2).map((ln, i) => <text key={i} x={0} y={-322 + i * 52} textAnchor="middle" fontSize={44} fontFamily="Anton, sans-serif" fill="#fff">{ln}</text>)}
  </g>
);

export const Prop: React.FC<{ spec: PropSpec; t: number; dur: number }> = ({ spec, t, dur }) => {
  const x = (spec.x ?? 0.5) * 1080;
  const s = spec.scale ?? 1;
  let el: React.ReactNode = null;
  switch (spec.type) {
    case "tank": el = <Tank state={spec.state} t={t} dur={dur} />; break;
    case "wave": return <g transform={`translate(0 ${GROUND_Y + 160})`}><Wave t={t} dur={dur} /></g>;
    case "syrup": el = <Syrup state={spec.state} t={t} dur={dur} />; break;
    case "paper": el = <Paper text={spec.text} t={t} />; break;
    case "train": el = <Train state={spec.state} t={t} />; break;
    case "bucket": el = <Bucket t={t} />; break;
    case "judge": el = <Judge />; break;
    case "tree": el = <Tree t={t} />; break;
    case "bench": el = <Bench />; break;
    case "sign": el = <Sign text={spec.text} />; break;
  }
  return <g transform={`translate(${x} ${GROUND_Y + 60}) scale(${s})`}>{el}</g>;
};

function mix(a: string, b: string, k: number): string {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - k) + ((pb >> sh) & 255) * k);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
}

function wrap(text: string, max: number): string[] {
  const out: string[] = []; let cur = "";
  for (const w of text.split(/\s+/)) {
    if ((cur + " " + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  return out;
}
