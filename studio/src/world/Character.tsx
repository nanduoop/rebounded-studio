import React from "react";
import type { Action, CharacterStyle, Expr } from "../types";

// Flat, always-facing-camera character: ball head with a white face, bean body,
// stick limbs, thick ink outline. Everything is code so any bot can tweak it.

const INK = "#1b1b1f";
const STROKE = 9;

interface Props {
  style: CharacterStyle;
  expr: Expr;
  action: Action;
  t: number;          // frames since scene start
  seed: number;       // per-character offset so crowds don't move in sync
}

const Face: React.FC<{ expr: Expr; t: number; seed: number }> = ({ expr, t, seed }) => {
  const blink = (t + seed * 37) % 96 < 4;
  const eyeY = -6;
  const eye = (cx: number) => {
    if (blink) return <line x1={cx - 9} y1={eyeY} x2={cx + 9} y2={eyeY} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    switch (expr) {
      case "happy":
      case "laugh":
        return <path d={`M${cx - 11} ${eyeY + 4} Q${cx} ${eyeY - 10} ${cx + 11} ${eyeY + 4}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      case "surprised":
      case "scared":
        return <g><circle cx={cx} cy={eyeY} r={13} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={cx} cy={eyeY} r={5} fill={INK} /></g>;
      case "angry":
        return <g><circle cx={cx} cy={eyeY + 2} r={6} fill={INK} /><line x1={cx - 13} y1={eyeY - 16 + (cx < 0 ? -4 : 4)} x2={cx + 13} y2={eyeY - 16 + (cx < 0 ? 4 : -4)} stroke={INK} strokeWidth={6} strokeLinecap="round" /></g>;
      case "sad":
        return <g><circle cx={cx} cy={eyeY + 2} r={6} fill={INK} /><line x1={cx - 12} y1={eyeY - 14 + (cx < 0 ? 4 : -4)} x2={cx + 12} y2={eyeY - 14 + (cx < 0 ? -4 : 4)} stroke={INK} strokeWidth={5} strokeLinecap="round" /></g>;
      case "smug":
        return <line x1={cx - 11} y1={eyeY} x2={cx + 11} y2={eyeY} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      case "thinking":
        return <circle cx={cx + 3} cy={eyeY - 4} r={6} fill={INK} />;
      default:
        return <circle cx={cx} cy={eyeY} r={7} fill={INK} />;
    }
  };
  const talkOpen = Math.abs(Math.sin(t / 2.3)) * 10;
  let mouth: React.ReactNode;
  switch (expr) {
    case "happy":
      mouth = <path d="M-16 18 Q0 34 16 18" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />; break;
    case "laugh":
      mouth = <path d={`M-20 14 Q0 ${40 + talkOpen} 20 14 Z`} fill={INK} />; break;
    case "surprised":
      mouth = <ellipse cx={0} cy={24} rx={9} ry={13} fill={INK} />; break;
    case "scared":
      mouth = <path d={`M-18 26 Q-9 ${16 + talkOpen / 2} 0 26 Q9 ${16 + talkOpen / 2} 18 26`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />; break;
    case "angry":
      mouth = <path d="M-15 28 Q0 18 15 28" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />; break;
    case "sad":
      mouth = <path d="M-14 30 Q0 20 14 30" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />; break;
    case "smug":
      mouth = <path d="M-12 22 Q6 30 18 16" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />; break;
    case "thinking":
      mouth = <line x1={-8} y1={24} x2={12} y2={22} stroke={INK} strokeWidth={6} strokeLinecap="round" />; break;
    default:
      mouth = <line x1={-10} y1={22} x2={10} y2={22} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  }
  return <g>{eye(-18)}{eye(18)}{mouth}</g>;
};

const Hat: React.FC<{ style: CharacterStyle }> = ({ style }) => {
  const c = style.hatColor ?? "#333";
  switch (style.hat) {
    case "cap":
      return <g><path d="M-52 -40 Q0 -100 52 -40 Z" fill={c} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" /><path d="M20 -44 L80 -40" stroke={INK} strokeWidth={14} strokeLinecap="round" /></g>;
    case "bowler":
      return <g><ellipse cx={0} cy={-44} rx={66} ry={12} fill={c} stroke={INK} strokeWidth={STROKE} /><path d="M-38 -46 Q-38 -104 0 -104 Q38 -104 38 -46 Z" fill={c} stroke={INK} strokeWidth={STROKE} /></g>;
    case "helmet":
      return <path d="M-60 -30 Q-60 -100 0 -100 Q60 -100 60 -30 L74 -26 L-74 -26 Z" fill={c} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />;
    case "hair":
      return <path d="M-56 -22 Q-60 -86 0 -84 Q58 -86 56 -22 Q40 -56 0 -54 Q-40 -56 -56 -22 Z" fill={c} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />;
    case "wig":
      return <g fill="#f1f1f1" stroke={INK} strokeWidth={6}>{[-48, -24, 0, 24, 48].map((x) => <circle key={x} cx={x} cy={-58 + Math.abs(x) / 3} r={20} />)}<circle cx={-62} cy={-10} r={18} /><circle cx={62} cy={-10} r={18} /></g>;
    default:
      return null;
  }
};

export const Character: React.FC<Props> = ({ style, expr, action, t, seed }) => {
  const s = style.size ?? 1;
  const phase = t / 4 + seed;
  const moving = action === "walk" || action === "run";
  const speed = action === "run" ? 1.8 : 1;
  const swing = moving ? Math.sin(phase * speed) * 28 : 0;
  const bob = moving ? Math.abs(Math.sin(phase * speed)) * -14 : Math.sin(t / 18 + seed) * 3;
  const jump = action === "jump" ? -Math.abs(Math.sin(t / 9)) * 120 : 0;
  const tremble = action === "shake" || action === "panic" ? Math.sin(t * 2.7 + seed) * 6 : 0;
  const fall = action === "fall" ? Math.min(90, t * 4) : 0;

  // arm angles in degrees from straight down (positive = outward)
  let armL = 18 + swing * 0.8, armR = 18 - swing * 0.8;
  if (action === "panic") { armL = 160 + Math.sin(t / 2) * 15; armR = 160 + Math.cos(t / 2) * 15; }
  if (action === "point") { armR = 95; }
  if (action === "wave") { armR = 150 + Math.sin(t / 3) * 25; }
  if (action === "talk") { armR = 40 + Math.sin(t / 5) * 20; armL = 25 + Math.cos(t / 6) * 10; }
  if (expr === "laugh") { armL = 30 + Math.sin(t / 2) * 10; armR = 30 + Math.cos(t / 2) * 10; }

  const arm = (side: -1 | 1, angle: number) => {
    const rad = (angle * Math.PI) / 180;
    const sx = side * 36, sy = 40;
    const ex = sx + side * Math.sin(rad) * 78, ey = sy + Math.cos(rad) * 78;
    return <g key={side}><line x1={sx} y1={sy} x2={ex} y2={ey} stroke={INK} strokeWidth={STROKE + 1} strokeLinecap="round" /><circle cx={ex} cy={ey} r={11} fill="#fff" stroke={INK} strokeWidth={6} /></g>;
  };
  const leg = (side: -1 | 1) => {
    const a = side === -1 ? swing : -swing;
    const rad = (a * Math.PI) / 180;
    const hx = side * 18, hy = 128;
    const fx = hx + Math.sin(rad) * 80, fy = hy + Math.cos(rad) * 80;
    return <g key={`l${side}`}><line x1={hx} y1={hy} x2={fx} y2={fy} stroke={INK} strokeWidth={STROKE + 1} strokeLinecap="round" /><ellipse cx={fx + side * 8} cy={fy + 2} rx={18} ry={9} fill={INK} /></g>;
  };

  return (
    <g transform={`translate(${tremble} ${bob + jump}) scale(${s}) rotate(${fall} 0 210)`}>
      {/* soft contact shadow */}
      <ellipse cx={0} cy={214 - (bob + jump) / s} rx={64 + jump / 6} ry={14} fill="rgba(0,0,0,0.22)" />
      {leg(-1)}{leg(1)}
      {arm(-1, armL)}{arm(1, armR)}
      {/* bean body */}
      <path d="M-44 30 Q-52 140 -26 140 L26 140 Q52 140 44 30 Q0 4 -44 30 Z" fill={style.color} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      {/* head */}
      <g transform={`translate(0 -34) rotate(${action === "talk" ? Math.sin(t / 7) * 4 : 0})`}>
        <circle cx={0} cy={0} r={58} fill="#fff" stroke={INK} strokeWidth={STROKE} />
        <Face expr={expr} t={t} seed={seed} />
        <Hat style={style} />
      </g>
      {(action === "shake" || action === "panic" || expr === "scared") && (
        <g stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.8}>
          <line x1={-86} y1={-60} x2={-104} y2={-80} /><line x1={86} y1={-60} x2={104} y2={-80} />
          <path d="M70 -100 q8 14 0 22" fill="#8fd3ff" stroke="none" />
        </g>
      )}
    </g>
  );
};
