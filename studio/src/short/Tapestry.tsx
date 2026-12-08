// "Tapestry" look for InkShort (owner, Dec 8: use the medieval tapestry / illuminated manuscript styles from a
// "Claude animation styles" reel as a style reference). Same sets, actors and timing as v7; this file only changes
// how the frame is dressed: the world is graded into flat dyed-wool colours with stitched edges, a linen weave sits
// over everything, Bayeux-style friezes run along the top and bottom and unroll with the camera, and the type is set
// like a manuscript (blackletter title, Fell serif captions, red rubric key words, illuminated initial).
// Fonts: UnifrakturMaguntia and IM Fell English, both OFL-1.1 (via @fontsource).
import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, Easing } from "remotion";
import { loadFont } from "@remotion/fonts";
import type { IWord } from "./InkShort";

loadFont({ family: "Unifraktur", url: staticFile("fonts/unifrakturmaguntia-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: "Fell", url: staticFile("fonts/im-fell-english-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: "Fell", url: staticFile("fonts/im-fell-english-latin-400-italic.woff2"), weight: "400", style: "italic" });

// natural-dye palette: madder, woad, weld, walnut, linen
export const T = { madder: "#9c2f24", woad: "#2f4a6b", weld: "#c9a03c", sage: "#5d6b3a", walnut: "#3b2618", linen: "#eadfc4", linen2: "#d9c9a3" };
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

// SVG filter applied to the world layer: soften, posterize into flat dyed areas, warm/desaturate toward wool,
// then wobble the edges a little so outlines read as stitches rather than vector lines.
export const TapestryDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="tapestry" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feGaussianBlur stdDeviation="1.2" result="soft" />
      <feColorMatrix in="soft" type="matrix" values="1.12 -0.06 -0.02 0 0.01  -0.04 1.04 -0.04 0 0.0  -0.04 -0.02 0.96 0 0.0  0 0 0 1 0" result="warm0" />
      <feColorMatrix in="warm0" type="saturate" values="1.35" result="warm" />
      <feComponentTransfer in="warm" result="post">
        <feFuncR type="discrete" tableValues="0.13 0.26 0.4 0.53 0.65 0.76 0.86 0.94" />
        <feFuncG type="discrete" tableValues="0.1 0.22 0.35 0.48 0.6 0.72 0.82 0.9" />
        <feFuncB type="discrete" tableValues="0.08 0.18 0.3 0.42 0.54 0.66 0.76 0.84" />
      </feComponentTransfer>
      <feTurbulence type="fractalNoise" baseFrequency="0.09 0.35" numOctaves={1} seed={7} result="n" />
      <feDisplacementMap in="post" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
);

// woven linen over the whole frame: warp + weft threads and slub noise
export const Weave: React.FC = () => (
  <>
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity: 0.55,
      backgroundImage: "repeating-linear-gradient(0deg, rgba(60,40,20,0.22) 0 1px, rgba(0,0,0,0) 1px 4px), repeating-linear-gradient(90deg, rgba(60,40,20,0.16) 0 1px, rgba(0,0,0,0) 1px 5px)" }} />
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: 0.14,
      backgroundImage: "repeating-linear-gradient(45deg, rgba(255,240,210,0.6) 0 2px, rgba(0,0,0,0) 2px 7px)" }} />
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity: 0.4 }}>
      <svg width={1080} height={1920}><filter id="slub"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.12" numOctaves={2} seed={11} />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.42  0 0 0 0 0.26  0 0 0 0.7 0" /></filter><rect width="100%" height="100%" filter="url(#slub)" /></svg>
    </AbsoluteFill>
  </>
);

// one small stitched beast/bird for the frieze panels (Bayeux margins are full of them)
const beast = (k: number, col: string) => {
  switch (k % 4) {
    case 0: return <path d="M -34 8 q 14 -26 40 -16 q 10 -14 22 -6 l -8 6 q 4 10 -10 18 l -6 14 -4 -12 -18 0 -6 14 -4 -14 q -8 -2 -6 -4 z" fill={col} />; // lion-ish
    case 1: return <path d="M -30 0 q 20 -24 44 -10 l 16 -8 -6 12 q -10 16 -34 14 l 4 12 -8 -10 -8 10 2 -12 q -10 -4 -10 -8 z" fill={col} />;     // bird
    case 2: return <path d="M -32 10 q 0 -20 26 -22 q 18 -12 32 2 l 6 -10 2 14 q -6 14 -28 14 l -6 14 -4 -14 -14 2 -6 12 -2 -12 z" fill={col} />;  // hound
    default: return <path d="M -26 14 q -6 -22 18 -30 q 18 -6 28 10 q 10 -2 12 6 q -10 0 -14 8 l 4 18 -10 -14 -18 4 z" fill={col} />;           // griffin-ish
  }
};

// a horizontal Bayeux frieze: linen band, stitched rules, diagonal couched bars, beasts in the panels
const Frieze: React.FC<{ y: number; h: number; shift: number; flip?: boolean }> = ({ y, h, shift, flip }) => {
  const P = 180, n = 9;
  const off = ((shift % P) + P) % P;
  const cols = [T.madder, T.woad, T.sage, T.weld];
  return (
    <svg width={1080} height={h} style={{ position: "absolute", left: 0, top: y }}>
      <rect width={1080} height={h} fill={T.linen} />
      <rect width={1080} height={h} fill={T.linen2} opacity={0.35} />
      <g transform={`translate(${-off} 0)`}>
        {Array.from({ length: n }).map((_, i) => {
          const gi = i + Math.floor(shift / P);
          const x = i * P;
          const c1 = cols[((gi % 4) + 4) % 4], c2 = cols[((gi + 2) % 4 + 4) % 4];
          return (
            <g key={i}>
              {/* paired diagonal bars between panels */}
              <path d={`M ${x - 18} ${h - 16} L ${x + 8} 16 L ${x + 22} 16 L ${x - 4} ${h - 16} Z`} fill={c1} />
              <path d={`M ${x + 14} ${h - 16} L ${x + 40} 16 L ${x + 52} 16 L ${x + 26} ${h - 16} Z`} fill={c2} opacity={0.9} />
              <g transform={`translate(${x + 112} ${h / 2 + 6}) scale(${(h / 150) * (flip ? -1 : 1)} ${h / 150})`}>{beast(((gi % 4) + 4) % 4, cols[((gi + 1) % 4 + 4) % 4])}</g>
            </g>
          );
        })}
      </g>
      {/* stitched rules: a solid woad line and a running stitch in madder */}
      <rect y={flip ? 0 : h - 7} width={1080} height={7} fill={T.woad} />
      <line x1={0} x2={1080} y1={flip ? 14 : h - 16} y2={flip ? 14 : h - 16} stroke={T.madder} strokeWidth={4} strokeDasharray="14 8" />
      <line x1={0} x2={1080} y1={flip ? h - 6 : 6} y2={flip ? h - 6 : 6} stroke={T.walnut} strokeWidth={3} strokeDasharray="6 6" opacity={0.7} />
    </svg>
  );
};

// top and bottom friezes + thin stitched side rules; they unroll with the camera (parallax)
export const TapestryFrame: React.FC<{ camX: number; series: string; progress: number }> = ({ camX, series, progress }) => (
  <>
    <Frieze y={0} h={250} shift={camX * 0.35} flip />
    <Frieze y={1790} h={130} shift={camX * 0.5} />
    {[18, 1052].map((x) => <div key={x} style={{ position: "absolute", top: 250, bottom: 130, left: x, width: 10, background: T.woad, boxShadow: `0 0 0 3px ${T.linen}` }} />)}
    {/* title cartouche in the top frieze */}
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ background: T.linen, border: `5px solid ${T.walnut}`, outline: `3px dashed ${T.madder}`, outlineOffset: 6, padding: "6px 34px 2px",
        fontFamily: "Unifraktur", fontSize: 76, color: T.walnut, lineHeight: 1.1, letterSpacing: 1 }}>
        <span style={{ color: T.madder }}>{series.slice(0, 1)}</span>{series.slice(1).toLowerCase()}
      </div>
    </div>
    {/* progress as a thread being stitched along the bottom frieze */}
    <div style={{ position: "absolute", top: 1786, left: 0, height: 8, width: `${progress * 100}%`, background: T.madder }} />
  </>
);

// place/date card: a small rubric under the frieze, like a manuscript heading
export const TapCard: React.FC<{ text: string; t: number }> = ({ text, t }) => {
  if (t < 0) return null;
  const o = interpolate(t, [0, 8], [0, 1], clamp), y = interpolate(t, [0, 10], [16, 0], { ...clamp, easing: OUT });
  return <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${y}px)` }}>
    <span style={{ fontFamily: "Fell", fontStyle: "italic", fontSize: 58, letterSpacing: 4, color: T.linen, background: T.madder,
      padding: "6px 28px 10px", border: `4px solid ${T.weld}`, boxShadow: `0 0 0 4px ${T.walnut}` }}>{text}</span>
  </div>;
};

const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

// manuscript captions: Fell serif in linen with a walnut stroke, key words in madder rubric with a gold rule,
// and the first letter of each scene set as an illuminated initial
export const TapCaptions: React.FC<{ words: IWord[]; t: number; hl: string[]; top?: number; fs?: number }> = ({ words, t, hl, top = 680, fs = 84 }) => {
  if (!words.length) return null;
  const groups: IWord[][] = []; let cur: IWord[] = [];
  words.forEach((w) => { cur.push(w); if (cur.length >= 4 || /[.,?!:;]$/.test(w.text)) { groups.push(cur); cur = []; } });
  if (cur.length) groups.push(cur);
  let g = groups.findIndex((gr) => t < gr[gr.length - 1].f1 + 4);
  if (g < 0) g = groups.length - 1;
  if (t < groups[0][0].f0 - 2) return null;
  const gr = groups[g];
  const end = gr[gr.length - 1].f1 + 4, next = groups[g + 1];
  const out = next ? interpolate(t, [end - 3, end], [1, 0], clamp) : 1;
  const hls = hl.map(clean);
  return (
    <div style={{ position: "absolute", top, left: 90, right: 90, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "flex-end", gap: "2px 20px", opacity: out }}>
      {gr.map((w, k) => {
        const lt = t - w.f0; const on = lt >= 0; const key = hls.includes(clean(w.text));
        const sp = on ? spring({ frame: lt, fps: 30, config: { damping: 14, stiffness: 160, mass: 0.7 } }) : 0;
        const ul = key && on ? interpolate(lt, [2, 10], [0, 1], { ...clamp, easing: OUT }) : 0;
        const txt = w.text.replace(/[,;:]$/, "");
        const initial = g === 0 && k === 0 && /^[A-Za-z]{2,}/.test(txt);
        const base: React.CSSProperties = { fontFamily: "Fell", fontSize: fs, lineHeight: 1.08, color: key ? "#f2c14e" : T.linen,
          WebkitTextStroke: `8px ${T.walnut}`, paintOrder: "stroke fill", textShadow: "0 5px 12px rgba(30,18,8,0.45)" };
        return <span key={k} style={{ position: "relative", display: "inline-flex", alignItems: "flex-end", opacity: on ? Math.min(1, sp * 1.4) : 0,
          transform: `translateY(${(1 - sp) * 22}px)`, transformOrigin: "50% 80%" }}>
          {initial && <span style={{ fontFamily: "Fell", fontSize: fs * 1.5, lineHeight: 1, color: T.weld, background: T.woad, padding: "4px 14px 0",
            marginRight: 6, border: `5px solid ${T.weld}`, boxShadow: `0 0 0 4px ${T.walnut}`, transform: `rotate(${(1 - sp) * -8}deg)` }}>{txt[0].toUpperCase()}</span>}
          <span style={base}>{initial ? txt.slice(1) : txt}</span>
          {key && <span style={{ position: "absolute", left: 0, bottom: -4, height: 8, width: `${ul * 100}%`, background: T.madder, boxShadow: `0 0 0 3px ${T.walnut}` }} />}
        </span>;
      })}
    </div>
  );
};
