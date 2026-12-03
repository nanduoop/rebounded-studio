import React from "react";
import type { Bg } from "../types";

// 2.5D sets drawn in code. Each set has a sky, a blurred far layer (lens blur),
// a mid layer and a ground plane. `cam` is the camera x offset in px; far layers
// move less than near ones (parallax).

export const GROUND_Y = 1300;
const INK = "#1b1b1f";

const SKIES: Record<Bg, [string, string]> = {
  town: ["#7cc7ff", "#d9f1ff"],
  harbor: ["#ffb978", "#ffe3c0"],
  sky: ["#4aa3ff", "#bfe4ff"],
  room: ["#e9d8b8", "#f4e9d2"],
  black: ["#000000", "#0b0b10"],
  park: ["#8fd8ff", "#e6f8ff"],
};

const Clouds: React.FC<{ t: number; cam: number }> = ({ t, cam }) => (
  <g fill="#fff" opacity={0.92}>
    {[0, 1, 2, 3].map((i) => {
      const x = ((i * 420 + t * (0.4 + i * 0.1) - cam * 0.1) % 1700) - 300;
      const y = 220 + i * 140;
      return <g key={i} transform={`translate(${x} ${y}) scale(${1 + (i % 2) * 0.4})`}>
        <ellipse cx={0} cy={0} rx={90} ry={40} /><ellipse cx={60} cy={-20} rx={70} ry={44} /><ellipse cx={120} cy={4} rx={80} ry={34} />
      </g>;
    })}
  </g>
);

const Buildings: React.FC<{ seed: number; colors: string[]; tall: number }> = ({ seed, colors, tall }) => (
  <g>
    {Array.from({ length: 9 }).map((_, i) => {
      const w = 150 + ((i * 53 + seed) % 70);
      const h = tall + ((i * 97 + seed) % 260);
      const x = -300 + i * 200;
      const c = colors[i % colors.length];
      return <g key={i}>
        <rect x={x} y={GROUND_Y - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={7} />
        <rect x={x - 8} y={GROUND_Y - h - 18} width={w + 16} height={22} fill={c} stroke={INK} strokeWidth={6} />
        {Array.from({ length: Math.floor(h / 90) }).map((__, r) =>
          [0, 1].map((cIdx) => <rect key={`${r}-${cIdx}`} x={x + 22 + cIdx * (w / 2)} y={GROUND_Y - h + 30 + r * 90} width={w / 2 - 44} height={50} rx={6} fill="#ffe9a8" stroke={INK} strokeWidth={4} />)
        )}
      </g>;
    })}
  </g>
);

export const Background: React.FC<{ bg: Bg; t: number; cam: number }> = ({ bg, t, cam }) => {
  const [top, bottom] = SKIES[bg];
  const far = cam * 0.25, mid = cam * 0.55;
  return (
    <g>
      <defs>
        <linearGradient id={`sky-${bg}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} />
        </linearGradient>
        <filter id="lensblur"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id="lensblur-strong"><feGaussianBlur stdDeviation="9" /></filter>
        <radialGradient id="spot" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-400} y={-200} width={1880} height={2400} fill={`url(#sky-${bg})`} />

      {bg === "black" && (
        <g>
          <ellipse cx={540 + mid} cy={GROUND_Y + 100} rx={520} ry={130} fill="url(#spot)" />
          <line x1={-400} y1={GROUND_Y + 40} x2={1480} y2={GROUND_Y + 40} stroke="#2a2a33" strokeWidth={3} />
        </g>
      )}

      {(bg === "town" || bg === "sky" || bg === "park" || bg === "harbor") && <Clouds t={t} cam={cam} />}

      {bg === "harbor" && (
        <g>
          <circle cx={780 - far} cy={560} r={110} fill="#fff4d6" opacity={0.9} />
          <g transform={`translate(${-far} 0)`} filter="url(#lensblur)">
            <rect x={-400} y={GROUND_Y - 260} width={1880} height={260} fill="#3f86b8" />
            {Array.from({ length: 14 }).map((_, i) => (
              <path key={i} d={`M${-400 + i * 140 + ((t * 2) % 140)} ${GROUND_Y - 180 + (i % 3) * 50} q35 -18 70 0`} stroke="#bfe6ff" strokeWidth={6} fill="none" />
            ))}
            <path d={`M${200} ${GROUND_Y - 300} l140 0 l-20 40 l-100 0 Z`} fill="#c0392b" stroke={INK} strokeWidth={6} />
            <line x1={270} y1={GROUND_Y - 300} x2={270} y2={GROUND_Y - 420} stroke={INK} strokeWidth={6} />
          </g>
        </g>
      )}

      {(bg === "town") && (
        <>
          <g transform={`translate(${-far} 40)`} filter="url(#lensblur-strong)" opacity={0.85}>
            <Buildings seed={11} colors={["#b9c6d6", "#a7b6c9", "#c9d2de"]} tall={520} />
          </g>
          <g transform={`translate(${-mid} 0)`} filter="url(#lensblur)">
            <Buildings seed={3} colors={["#d9785b", "#c4614a", "#e6a06a", "#b8574a"]} tall={330} />
          </g>
        </>
      )}

      {bg === "park" && (
        <g transform={`translate(${-far} 0)`} filter="url(#lensblur)">
          <path d={`M-400 ${GROUND_Y - 120} Q200 ${GROUND_Y - 330} 700 ${GROUND_Y - 160} T1500 ${GROUND_Y - 200} L1500 ${GROUND_Y} L-400 ${GROUND_Y} Z`} fill="#7cc36b" stroke={INK} strokeWidth={6} />
        </g>
      )}

      {bg === "room" && (
        <g transform={`translate(${-far} 0)`}>
          <rect x={-400} y={GROUND_Y - 40} width={1880} height={40} fill="#8a5a35" stroke={INK} strokeWidth={6} />
          <g filter="url(#lensblur)">
            <rect x={140} y={420} width={300} height={380} fill="#9fd4ff" stroke={INK} strokeWidth={8} />
            <line x1={290} y1={420} x2={290} y2={800} stroke={INK} strokeWidth={6} />
            <line x1={140} y1={610} x2={440} y2={610} stroke={INK} strokeWidth={6} />
            <rect x={640} y={460} width={240} height={180} fill="#f4c26b" stroke={INK} strokeWidth={8} />
            <circle cx={760} cy={550} r={50} fill="#fff" stroke={INK} strokeWidth={5} />
          </g>
        </g>
      )}

      {/* ground plane */}
      {bg !== "black" && bg !== "sky" && (
        <g>
          <rect x={-400} y={GROUND_Y} width={1880} height={1000}
            fill={bg === "town" ? "#8b8f99" : bg === "room" ? "#b88454" : bg === "harbor" ? "#a87b50" : "#66b85a"} stroke={INK} strokeWidth={8} />
          {bg === "town" && <rect x={-400} y={GROUND_Y} width={1880} height={60} fill="#c4c7cf" stroke={INK} strokeWidth={6} />}
          {bg === "harbor" && Array.from({ length: 16 }).map((_, i) => <line key={i} x1={-400 + i * 120 - (mid % 120)} y1={GROUND_Y} x2={-460 + i * 120 - (mid % 120)} y2={GROUND_Y + 600} stroke="#7a5535" strokeWidth={5} />)}
          {bg === "town" && Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-400 + i * 200 - (cam % 200)} y={GROUND_Y + 260} width={110} height={16} fill="#e9e9e9" />)}
        </g>
      )}
    </g>
  );
};

// Near-camera foreground blur elements for depth (drawn after characters).
export const Foreground: React.FC<{ bg: Bg; cam: number }> = ({ bg, cam }) => {
  if (bg === "black" || bg === "sky") return null;
  const x = 1030 - cam * 0.6;
  return (
    <g filter="url(#lensblur-strong)" opacity={0.95}>
      {bg === "town" && <g><rect x={x} y={500} width={34} height={1500} fill="#2d3540" /><ellipse cx={x + 17} cy={500} rx={60} ry={26} fill="#2d3540" /></g>}
      {bg === "park" && <g><circle cx={x} cy={1750} r={220} fill="#3f8f3a" /></g>}
      {bg === "harbor" && <g><rect x={x - 30} y={1500} width={70} height={600} fill="#5b3b22" /><rect x={x - 50} y={1480} width={110} height={40} fill="#5b3b22" /></g>}
      {bg === "room" && <g><rect x={x - 80} y={1560} width={300} height={400} fill="#6d4426" /></g>}
    </g>
  );
};
