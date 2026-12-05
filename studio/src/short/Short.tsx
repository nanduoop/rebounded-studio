// "Absurd But True" fast Shorts template. Pure 2D (SVG + CSS), renders in a few minutes on a laptop CPU.
// Reads studio/public/short/timeline.json written by scripts/build_short.py.
import React from "react";
import {
  AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
} from "remotion";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "Anton", url: staticFile("fonts/anton.woff2"), weight: "400" });
loadFont({ family: "Fraunces", url: staticFile("fonts/fraunces-latin-900-normal.woff2"), weight: "900" });
loadFont({ family: "Fraunces", url: staticFile("fonts/fraunces-latin-700-italic.woff2"), weight: "700", style: "italic" });
loadFont({ family: "DM Sans", url: staticFile("fonts/dm-sans-latin-800-normal.woff2"), weight: "800" });

export const C = { ink: "#1c2233", ink2: "#262e44", paper: "#f2e7d0", paper2: "#e4d3b0", red: "#d6492c", gold: "#e4ab3c" };

export interface SWord { text: string; f0: number; f1: number }
export interface SActor { e: string; x: number; y?: number; anim?: string; size?: number; delay?: number; flip?: boolean }
export interface SScene {
  line: string; bg: string; time?: string; actors?: SActor[]; stamp?: string; stampFrame?: number; stampStyle?: string;
  highlight?: string[]; from: number; duration: number; words: SWord[];
}
export interface STimeline { title: string; series: string; fps: number; totalFrames: number; audio: string | null; scenes: SScene[] }

const EMPTY: STimeline = { title: "", series: "", fps: 30, totalFrames: 60, audio: null, scenes: [] };

// ---------------- sky / light ----------------
const SKIES: Record<string, [string, string, string]> = {
  day: ["#8ec5e8", "#cfe6f0", "#f6ead2"],
  dawn: ["#f2a77a", "#f7cf9c", "#f8ead0"],
  dusk: ["#3a3f6b", "#a65e6a", "#e7a77a"],
  night: ["#0f1630", "#1f2a52", "#3b4a7a"],
  indoor: ["#4a3426", "#6e4b33", "#8a6142"],
  black: ["#11141f", "#161b2a", "#1c2233"],
};

const Hills: React.FC<{ y: number; color: string; amp: number; seed: number; shift: number }> = ({ y, color, amp, seed, shift }) => {
  let d = `M -200 1920 L -200 ${y}`;
  for (let x = -200; x <= 1300; x += 50) {
    const h = Math.sin((x + seed * 97) / 210) * amp + Math.sin((x + seed * 31) / 90) * amp * 0.35;
    d += ` L ${x} ${y - h}`;
  }
  d += " L 1300 1920 Z";
  return <path d={d} fill={color} transform={`translate(${shift},0)`} />;
};

const House: React.FC<{ x: number; y: number; s: number; wall: string; roof: string; lit?: boolean }> = ({ x, y, s, wall, roof, lit }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-60} y={-90} width={120} height={90} fill={wall} stroke={C.ink} strokeWidth={5} />
    {/* timber frame */}
    <path d="M -60 -45 H 60 M -20 -90 V 0 M 20 -90 V 0 M -60 -90 L -20 -45 M 60 -90 L 20 -45" stroke={C.ink} strokeWidth={4} opacity={0.75} />
    <path d="M -78 -88 L 0 -160 L 78 -88 Z" fill={roof} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-42} y={-72} width={22} height={22} fill={lit ? C.gold : "#5b6b8a"} stroke={C.ink} strokeWidth={3} />
    <rect x={-10} y={-40} width={22} height={40} fill="#6b4a2f" stroke={C.ink} strokeWidth={3} />
    <rect x={28} y={-72} width={22} height={22} fill={lit ? C.gold : "#5b6b8a"} stroke={C.ink} strokeWidth={3} />
  </g>
);

const Abbey: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`} stroke={C.ink} strokeWidth={6} strokeLinejoin="round">
    <rect x={-330} y={-300} width={660} height={300} fill="#cbbd9e" />
    <rect x={-330} y={-560} width={150} height={560} fill="#bfae8b" />
    <rect x={180} y={-560} width={150} height={560} fill="#bfae8b" />
    <path d="M -345 -560 L -255 -660 L -165 -560 Z M 165 -560 L 255 -660 L 345 -560 Z" fill="#8a6f55" />
    <circle cx={0} cy={-190} r={70} fill="#e9c46a" />
    <path d="M 0 -260 V -120 M -70 -190 H 70" strokeWidth={5} />
    <path d="M -60 0 V -80 Q 0 -150 60 -80 V 0 Z" fill="#5c3d28" />
    {[-290, -240, 220, 270].map((xx) => <path key={xx} d={`M ${xx} -380 v -70 q 20 -30 40 0 v 70 z`} fill="#3d4a6b" strokeWidth={4} />)}
  </g>
);

const Ship: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" opacity={0.9}>
    <path d="M -120 0 L 120 0 L 90 40 L -90 40 Z" fill="#6b4a2f" />
    <path d="M 0 0 V -170 M -60 -40 V -130" />
    <path d="M 4 -165 Q 70 -110 4 -50 Z M -56 -125 Q -10 -90 -56 -45 Z" fill={C.paper} />
  </g>
);

const Background: React.FC<{ bg: string; time?: string; t: number }> = ({ bg, time, t }) => {
  const key = bg === "black" ? "black" : bg === "kitchen" ? "indoor" : time ?? "day";
  const [a, b, c] = SKIES[key] ?? SKIES.day;
  const drift = -t * 0.35;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${a} 0%, ${b} 45%, ${c} 75%)` }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        {key !== "black" && key !== "indoor" && (
          <>
            <circle cx={key === "night" ? 820 : 800} cy={key === "dawn" ? 760 : 420} r={key === "dawn" ? 150 : 95}
              fill={key === "night" ? "#f4ecd2" : key === "dusk" ? "#f2b37a" : "#fff3c4"} opacity={0.95} />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${((i * 420 + t * (0.6 + i * 0.2)) % 1500) - 250}, ${280 + i * 140})`} opacity={0.8}>
                <ellipse cx={0} cy={0} rx={110} ry={34} fill="#fffaf0" />
                <ellipse cx={-50} cy={-20} rx={60} ry={34} fill="#fffaf0" />
                <ellipse cx={40} cy={-26} rx={70} ry={40} fill="#fffaf0" />
              </g>
            ))}
          </>
        )}
        {bg === "village" && (
          <>
            <Hills y={1080} color="#9cb98a" amp={50} seed={1} shift={drift * 0.4} />
            <g transform={`translate(${drift * 0.7},0)`}>
              <House x={140} y={1160} s={1.1} wall="#f0dfba" roof={C.red} lit={key === "dusk"} />
              <House x={420} y={1130} s={0.9} wall="#e9d3a8" roof="#7c5a3c" />
              <House x={760} y={1170} s={1.25} wall="#f4e4c4" roof="#a8452b" />
              <House x={1040} y={1140} s={0.95} wall="#e2c99a" roof="#6d4a33" />
            </g>
            <Hills y={1250} color="#7ea16a" amp={25} seed={4} shift={drift} />
          </>
        )}
        {bg === "fields" && (
          <>
            <Hills y={1050} color="#a9c08a" amp={60} seed={2} shift={drift * 0.3} />
            <Hills y={1180} color="#e2c25e" amp={30} seed={6} shift={drift * 0.7} />
            {Array.from({ length: 14 }).map((_, i) => (
              <path key={i} d={`M ${i * 90 - 40 + (drift % 90)} 1300 q 10 -60 0 -120`} stroke="#b8902e" strokeWidth={6} fill="none" />
            ))}
            <Hills y={1300} color="#cfa84a" amp={18} seed={9} shift={drift} />
          </>
        )}
        {bg === "abbey" && (
          <>
            <Hills y={1150} color="#93ab83" amp={30} seed={3} shift={drift * 0.3} />
            <g transform={`translate(${540 + drift * 0.5},1200)`}><Abbey x={0} y={0} /></g>
            <Hills y={1260} color="#748f64" amp={15} seed={5} shift={drift} />
          </>
        )}
        {(bg === "sea" || bg === "river") && (
          <>
            {bg === "river" && <Hills y={1000} color="#7f9a72" amp={45} seed={7} shift={drift * 0.3} />}
            {bg === "sea" && <g transform="translate(0,0) scale(1)"><Ship x={(250 + t * 0.8) % 1300 - 100} y={1010} /><Ship x={(900 + t * 0.5) % 1300 - 100} y={990} /></g>}
            {[0, 1, 2, 3].map((i) => {
              const y = 1060 + i * 70;
              let d = `M -100 1920 L -100 ${y}`;
              for (let x = -100; x <= 1200; x += 40) d += ` L ${x} ${y + Math.sin((x + t * (4 + i * 2)) / 60) * (10 + i * 3)}`;
              d += " L 1200 1920 Z";
              const col = bg === "river" ? ["#6f8f8a", "#5f7f7a", "#556f62", "#4b6250"][i] : ["#4f86b5", "#3e72a0", "#2f5f8a", "#244d73"][i];
              return <path key={i} d={d} fill={col} stroke={C.ink} strokeWidth={3} strokeOpacity={0.35} />;
            })}
          </>
        )}
        {bg === "kitchen" && (
          <>
            <rect x={0} y={1180} width={1080} height={740} fill="#5a3b26" />
            {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={i * 140} y={1180} width={6} height={740} fill="#3f2818" />)}
            <rect x={-20} y={1150} width={1120} height={50} fill="#8a5b36" stroke={C.ink} strokeWidth={5} />
            <g transform="translate(860,700)" stroke={C.ink} strokeWidth={5}>
              <rect x={-110} y={-150} width={220} height={260} fill="#9fc3df" />
              <path d="M 0 -150 V 110 M -110 -20 H 110" />
            </g>
            <g opacity={0.6}>{[150, 260, 370].map((x, i) => <path key={i} d={`M ${x} 600 v 60`} stroke={C.ink} strokeWidth={4} />)}</g>
            {[150, 260, 370].map((x, i) => <ellipse key={i} cx={x} cy={690} rx={40} ry={28} fill={["#b87333", "#8a8f98", "#a0522d"][i]} stroke={C.ink} strokeWidth={4} />)}
          </>
        )}
        {bg === "black" && (
          <g opacity={0.25}>
            {Array.from({ length: 24 }).map((_, i) => (
              <circle key={i} cx={(i * 197) % 1080} cy={(i * 331) % 1920} r={2 + (i % 3)} fill={C.paper} />
            ))}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- actors ----------------
const Actor: React.FC<{ a: SActor; t: number; fps: number; i: number; n: number }> = ({ a, t, fps, i, n }) => {
  const lt = t - (a.delay ?? 0);
  const size = 430 * (a.size ?? 1) * (n >= 3 ? 0.72 : n == 2 ? 0.9 : 1);
  const enter = spring({ frame: lt, fps, config: { damping: 11, stiffness: 140 } });
  let x = a.x * 1080, y = (a.y ?? 0.555) * 1920, sc = enter, rot = 0;
  switch (a.anim) {
    case "bob": y += Math.sin(lt / 7) * 14; rot = Math.sin(lt / 11) * 4; break;
    case "grow": sc = interpolate(lt, [0, 40], [0.3, 1.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) }) * (1 + Math.sin(lt / 9) * 0.02); break;
    case "slide": x += interpolate(enter, [0, 1], [500, 0]); sc = 1; rot = interpolate(enter, [0, 1], [25, 0]); break;
    case "shake": x += Math.sin(lt * 1.7) * 10 * enter; rot = Math.sin(lt * 1.3) * 6; break;
    case "rock": rot = Math.sin(lt / 12) * 7; y += Math.sin(lt / 9) * 10; break;
    case "sway": rot = Math.sin(lt / 10) * 9; break;
    case "walk": x += interpolate(lt, [0, 120], [-120, 160], { extrapolateRight: "clamp" }); y -= Math.abs(Math.sin(lt / 4)) * 22; sc = 1; break;
    default: y += Math.sin(lt / 9) * 6;
  }
  if (lt < 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc}) scaleX(${a.flip ? -1 : 1})` }}>
      <div style={{ position: "absolute", left: "50%", top: size * 0.5, width: size * 0.7, height: size * 0.12, transform: "translateX(-50%)",
        background: "rgba(20,24,40,0.28)", borderRadius: "50%", filter: "blur(6px)" }} />
      <div style={{ fontSize: size, lineHeight: 1, fontFamily: "Noto Color Emoji",
        filter: `drop-shadow(0 12px 0 rgba(28,34,51,0.85)) drop-shadow(0 0 3px ${C.ink})` }}>{a.e}</div>
    </div>
  );
};

// ---------------- stamp + captions ----------------
const Stamp: React.FC<{ text: string; t: number; fps: number; big?: boolean }> = ({ text, t, fps, big }) => {
  if (t < 0) return null;
  const s = spring({ frame: t, fps, config: { damping: 9, stiffness: 220 } });
  const scale = interpolate(s, [0, 1], [2.4, 1]);
  const op = interpolate(t, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: big ? 560 : 330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: op }}>
      <div style={{ transform: `rotate(-4deg) scale(${scale})`, background: C.red, color: C.paper, padding: big ? "30px 70px" : "18px 40px",
        border: `8px solid ${C.ink}`, boxShadow: `12px 12px 0 ${C.ink}`, fontFamily: "Fraunces", fontWeight: 900,
        fontSize: big ? 230 : text.length > 16 ? 76 : 96, letterSpacing: 2, lineHeight: 1, textAlign: "center", maxWidth: 940 }}>{text}</div>
    </div>
  );
};

const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const Captions: React.FC<{ words: SWord[]; t: number; hl: string[] }> = ({ words, t, hl }) => {
  if (!words.length) return null;
  // groups of up to 3 words, broken at punctuation
  const groups: SWord[][] = []; let cur: SWord[] = [];
  words.forEach((w) => { cur.push(w); if (cur.length >= 3 || /[.,?!:;]$/.test(w.text)) { groups.push(cur); cur = []; } });
  if (cur.length) groups.push(cur);
  let g = groups.findIndex((gr) => t < gr[gr.length - 1].f1 + 4);
  if (g < 0) g = groups.length - 1;
  const gr = groups[g];
  const hls = hl.map(clean);
  return (
    <div style={{ position: "absolute", top: 1330, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px" }}>
      {gr.map((w, k) => {
        const on = t >= w.f0;
        const key = hls.includes(clean(w.text));
        const pop = on ? interpolate(t - w.f0, [0, 4], [1.25, 1], { extrapolateRight: "clamp" }) : 1;
        return (
          <span key={k} style={{ fontFamily: "Anton", fontSize: key ? 150 : 128, lineHeight: 1.12, textTransform: "uppercase",
            color: key ? C.gold : "#fffaf0", opacity: on ? 1 : 0.0, transform: `scale(${pop})`, display: "inline-block",
            WebkitTextStroke: `14px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 10px 0 ${C.ink}` }}>{w.text.replace(/[,;:]$/, "")}</span>
        );
      })}
    </div>
  );
};

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity: 0.22 }}>
    <svg width={1080} height={1920}>
      <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(frame / 3) % 5} />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.25  0 0 0 0.9 0" /></filter>
      <rect width="100%" height="100%" filter="url(#g)" />
    </svg>
  </AbsoluteFill>
);

const SceneView: React.FC<{ s: SScene }> = ({ s }) => {
  const t = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(t, [0, 7], [1.12, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })
    * interpolate(t, [0, s.duration], [1, 1.06])
    * (s.stamp ? interpolate(t - (s.stampFrame ?? 15), [0, 4], [1, 1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 1);
  const shakeX = s.stamp ? Math.max(0, 1 - Math.abs(t - (s.stampFrame ?? 15)) / 6) * Math.sin(t * 3) * 14 : 0;
  const flash = interpolate(t, [0, 5], [0.55, 0], { extrapolateRight: "clamp" });
  const actors = s.actors ?? [];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${shakeX}px) scale(${zoom})`, transformOrigin: "50% 45%" }}>
        <Background bg={s.bg} time={s.time} t={t} />
        {actors.map((a, i) => <Actor key={i} a={a} t={t} fps={fps} i={i} n={actors.length} />)}
      </AbsoluteFill>
      {s.stamp && <Stamp text={s.stamp} t={t - (s.stampFrame ?? 15)} fps={fps} big={s.stampStyle === "big"} />}
      <Captions words={s.words} t={t} hl={s.highlight ?? []} />
      <AbsoluteFill style={{ background: "#fffaf0", opacity: flash }} />
    </AbsoluteFill>
  );
};

const Chrome: React.FC<{ tl: STimeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const p = f / Math.max(1, tl.totalFrames);
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, height: 14, width: `${p * 100}%`, background: C.gold, borderRight: `4px solid ${C.ink}` }} />
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.ink, color: C.paper, fontFamily: "DM Sans", fontWeight: 800, fontSize: 40, letterSpacing: 6,
          padding: "12px 30px", borderRadius: 14, border: `4px solid ${C.paper}` }}>
          <span style={{ color: C.gold }}>●</span> {tl.series}
        </div>
      </div>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(16,18,30,0.45) 100%)" }} />
    </>
  );
};

export const AbsurdShort: React.FC<{ timeline: STimeline }> = ({ timeline }) => (
  <AbsoluteFill style={{ background: C.ink }}>
    {timeline.scenes.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.duration}><SceneView s={s} /></Sequence>
    ))}
    <Grain frame={useCurrentFrame()} />
    <Chrome tl={timeline} />
    {timeline.audio && <Audio src={staticFile(timeline.audio)} />}
  </AbsoluteFill>
);

export const loadShortTimeline = async () => {
  try {
    const res = await fetch(staticFile("short/timeline.json"));
    const timeline = (await res.json()) as STimeline;
    return { durationInFrames: timeline.totalFrames, fps: timeline.fps, props: { timeline } };
  } catch {
    return { props: { timeline: EMPTY } };
  }
};
export const SHORT_EMPTY = EMPTY;
