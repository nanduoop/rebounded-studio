// "Ink & Parchment" Shorts style (v2). One continuous camera travels along a long parchment strip;
// every scene is a station on it. Icons (game-icons.net, CC BY 3.0) are inked on (outline draws, then fill),
// key words are set as big kinetic type in the scene, and an ink "carrier" line links the stations.
// Motion rules (from the owner's motion-doctrine skills): one easing family, one direction of travel,
// no idle wobble: things move only when they perform.
import React from "react";
import {
  AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import { SetBackdrop, ISet, groundY, depthScale, easeIO } from "./Sets";
import { figureSvg } from "./Figures";
import { peopleSvg } from "./People";
import { JourneyScene } from "./Journey";
import { WestminsterScene, CommonsScene, PortraitScene, SewerMapScene } from "./Specials";
import { THAMES_TOP } from "./Thames";
import { TapestryDefs, Weave, TapestryFrame, TapCard, TapCaptions } from "./Tapestry";

loadFont({ family: "Anton", url: staticFile("fonts/anton.woff2"), weight: "400" });
loadFont({ family: "Fraunces", url: staticFile("fonts/fraunces-latin-900-normal.woff2"), weight: "900" });
loadFont({ family: "Fraunces", url: staticFile("fonts/fraunces-latin-700-italic.woff2"), weight: "700", style: "italic" });
loadFont({ family: "DM Sans", url: staticFile("fonts/dm-sans-latin-800-normal.woff2"), weight: "800" });

const C = { ink: "#1c2233", paper: "#efe2c6", paper2: "#e2cfa6", red: "#c8412a", gold: "#d99a2b", sepia: "#8a6a45" };
const EASE = Easing.bezier(0.65, 0, 0.25, 1);       // one easing family for every camera move
const OUT = Easing.bezier(0.16, 1, 0.3, 1);         // ...and its out-only twin for entrances
const STATION = 1500;                                 // distance between stations on the strip
const TRAVEL = 14;                                    // frames for the camera to travel to the next station

export interface IWord { text: string; f0: number; f1: number }
export interface IIcon { icon: string; path?: number[][]; travel?: number; count?: number; spread?: number; face?: string; boost?: number; body?: string; x: number; y?: number; size?: number; color?: string; delay?: number; flip?: boolean; motion?: string }
export interface IScene {
  line: string; set?: ISet; actors?: IIcon[]; stamp?: string; stampFrame?: number; stampStyle?: string; highlight?: string[];
  from: number; duration: number; words: IWord[]; mood?: string;
}
export interface ITimeline { look?: string | null; title: string; series: string; fps: number; totalFrames: number; audio: string | null; scenes: IScene[] }

const EMPTY: ITimeline = { title: "", series: "", fps: 30, totalFrames: 60, audio: null, scenes: [] };
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const colorOf = (c?: string) => (c === "red" ? C.red : c === "gold" ? C.gold : c === "sepia" ? C.sepia : C.ink);

// station i sits on a gentle zig-zag so the camera move has a diagonal, not a flat slide
const stationXY = (i: number) => ({ x: i * STATION, y: (i % 2 ? 1 : -1) * 120 });

const Paper: React.FC<{ cam: { x: number; y: number } }> = ({ cam }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${C.paper} 0%, ${C.paper2} 70%, #cdb486 100%)` }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <filter id="fib"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.6" numOctaves={3} seed={4} />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.18  0 0 0 0.35 0" /></filter>
      <rect width="100%" height="100%" filter="url(#fib)" transform={`translate(${-(cam.x * 0.15) % 200},0)`} opacity={0.5} />
      <filter id="spk"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={9} />
        <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.5 0" /></filter>
      <rect width="100%" height="100%" filter="url(#spk)" opacity={0.18} />
    </svg>
  </AbsoluteFill>
);

// ---- an inked icon: outline draws on, then the fill floods in ----
const InkIcon: React.FC<{ a: IIcon; t: number; fps: number }> = ({ a, t, fps }) => {
  const lt = t - (a.delay ?? 0);
  if (lt < 0 || !a.body) return null;
  const size = Math.min(600 * (a.size ?? 1) * (a.boost ?? 1), 620);
  const draw = interpolate(lt, [0, 12], [0, 1], { ...clamp, easing: OUT });
  const fill = interpolate(lt, [8, 16], [0, 1], clamp);
  const pop = spring({ frame: lt, fps, config: { damping: 14, stiffness: 180 } });
  let dx = 0, dy = 0, rot = 0, sc = interpolate(pop, [0, 1], [0.86, 1]);
  // motions that PERFORM once, then hold still
  if (a.motion === "march") dx = interpolate(lt, [0, 40], [-260, 0], { ...clamp, easing: OUT });
  if (a.motion === "drop") dy = interpolate(lt, [0, 10], [-400, 0], { ...clamp, easing: Easing.in(Easing.quad) }) + (lt > 10 && lt < 18 ? Math.sin((lt - 10) / 8 * Math.PI) * -30 : 0);
  if (a.motion === "tilt") rot = interpolate(lt, [0, 14, 24], [0, -14, -8], clamp);
  if (a.motion === "shake") dx = lt < 18 ? Math.sin(lt * 2.2) * (18 - lt) : 0;
  if (a.motion === "grow") sc = interpolate(lt, [0, 30], [0.4, 1.12], { ...clamp, easing: OUT });
  // icons live in the band between headline (ends ~640) and captions (~1340); map scene y into it
  const band = 700 + (Math.min(Math.max(a.y ?? 0.5, 0.2), 0.8) - 0.2) / 0.6 * 560;
  const cy = Math.min(Math.max(band, 650 + size / 2), 1340 - size / 2);
  const cx = size < 1000 ? Math.min(Math.max(a.x * 1080, size / 2 + 40), 1040 - size / 2) : a.x * 1080;
  const col = colorOf(a.color);
  const html = a.body.replace(/currentColor/g, col);
  return (
    <div style={{ position: "absolute", left: cx - size / 2 + dx, top: cy - size / 2 + dy, width: size, height: size,
      transform: `rotate(${rot}deg) scale(${sc}) scaleX(${a.flip ? -1 : 1})` }}>
      {/* soft ink bleed under the icon */}
      <div style={{ position: "absolute", inset: "12%", borderRadius: "50%", background: "rgba(120,80,40,0.16)", filter: "blur(30px)", opacity: fill }} />
      <svg viewBox="0 0 512 512" width={size} height={size} style={{ position: "absolute", overflow: "visible" }}>
        <defs>
          <pattern id={`h-${a.icon}`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <line x1="0" y1="0" x2="0" y2="9" stroke={C.ink} strokeWidth="2.6" />
          </pattern>
        </defs>
        {/* print offset: a dark engraved shadow plate */}
        <g transform="translate(10 12)" opacity={0.22 * fill} dangerouslySetInnerHTML={{ __html: a.body.replace(/currentColor/g, C.ink) }} />
        <g dangerouslySetInnerHTML={{ __html: html.replace(/<path /g, `<path pathLength="1" stroke="${C.ink}" stroke-width="5" stroke-dasharray="1" stroke-dashoffset="${1 - draw}" fill-opacity="${fill}" `) }} />
        {/* engraving hatch over the lower-right half of each shape */}
        <g opacity={0.38 * fill} style={{ mixBlendMode: "multiply", clipPath: "inset(45% 0 0 30%)" }}
          dangerouslySetInnerHTML={{ __html: a.body.replace(/currentColor/g, `url(#h-${a.icon})`).replace(/fill="[^"]*"/g, `fill="url(#h-${a.icon})"`) }} />
      </svg>
    </div>
  );
};

// ---- a subject living inside a set: silhouette on the ground plane, moves along its path ----
const SetActor: React.FC<{ a: IIcon; t: number; dur: number; fps: number }> = ({ a, t, dur, fps }) => {
  const lt = t - (a.delay ?? 0);
  const fig = a.icon.startsWith("fig-");
  if (lt < 0 || (!a.body && !fig)) return null;
  const n = Math.max(1, a.count ?? 1);
  const pts = a.path && a.path.length ? a.path : [[a.x, a.y ?? 0.5]];
  const span = Math.max(1, a.travel ? a.travel * fps : dur - (a.delay ?? 0));
  const col = colorOf(a.color);
  const out: React.ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const kt = lt - k * 3;
    if (kt < 0) continue;
    const pr = pts.length > 1 ? interpolate(kt, [0, span], [0, 1], { ...clamp, easing: easeIO }) : 0;
    const seg = Math.min(pts.length - 2, Math.floor(pr * (pts.length - 1)));
    const lp = pts.length > 1 ? pr * (pts.length - 1) - seg : 0;
    const P0 = pts[Math.max(0, seg)], P1 = pts[Math.min(pts.length - 1, seg + 1)];
    const sp = a.spread ?? 0.22;
    const jx = n > 1 ? (((k * 37) % 11) / 10 - 0.5) * sp * 1.6 : 0, jy = n > 1 ? (((k * 53) % 7) / 6 - 0.5) * sp : 0;
    const x = (P0[0] + (P1[0] - P0[0]) * lp) + jx, y = (P0[1] + (P1[1] - P0[1]) * lp) + jy;
    const moving = pts.length > 1 && pr > 0 && pr < 1;
    const size = 470 * (a.size ?? 1) * depthScale(y) * (n > 1 ? 0.75 : 1);
    const gy = groundY(y);
    const ent = interpolate(kt, [0, 10], [0, 1], { ...clamp, easing: OUT });
    let dy = (1 - ent) * 60, rot = 0, sc = 1;
    if (a.motion === "drop") dy = interpolate(kt, [0, 10], [-700, 0], { ...clamp, easing: Easing.in(Easing.quad) });
    if (a.motion === "grow") sc = interpolate(kt, [0, 30], [0.3, 1], { ...clamp, easing: OUT });
    if (a.motion === "shake") rot = kt < 24 ? Math.sin(kt * 1.6) * 6 : 0;
    if (a.motion === "tilt") rot = interpolate(kt, [0, 14, 24], [0, -14, -8], clamp);
    if (a.motion === "float") dy += Math.sin((kt + k * 9) / 14) * 14;
    const hop = a.motion === "hop" || (a.icon.includes("rabbit") && pts.length > 1);
    const segPx = pts.slice(1).reduce((acc, q, i) => acc + Math.hypot((q[0] - pts[i][0]) * 1080, (q[1] - pts[i][1]) * 560), 0);
    const travelled = pr * segPx;
    const stride = Math.max(40, size * 0.42);
    const phase = moving ? (travelled / stride) * Math.PI : a.motion === "walk" ? (kt + k * 5) / 4 : 0;
    const swing = moving || a.motion === "walk" ? Math.sin(phase) * 24 : 0;
    const bob = hop && (moving || a.motion === "hop") ? Math.abs(Math.sin((kt + k * 7) / 5)) * -70 : moving ? -Math.abs(Math.sin((travelled / Math.max(40, size * 0.42)) * Math.PI)) * (fig ? 7 : 16) : 0;
    const goingLeft = pts.length > 1 && P1[0] < P0[0];
    const flip = (a.flip ? -1 : 1) * (goingLeft && a.face !== "fixed" ? -1 : 1);
    out.push(
      <div key={k} style={{ position: "absolute", left: x * 1080 - size / 2, top: gy - size + dy + bob, width: size, height: size,
        opacity: ent, transform: `rotate(${rot}deg) scale(${sc}) scaleX(${flip})`, transformOrigin: "50% 100%", zIndex: Math.round(y * 100) }}>
        <div style={{ position: "absolute", left: "15%", right: "15%", bottom: -14, height: 28, borderRadius: "50%", background: "rgba(20,15,10,0.35)", filter: "blur(6px)" }} />
        <svg viewBox="0 0 512 512" width={size} height={size} style={{ position: "absolute", overflow: "visible", filter: "drop-shadow(-4px -2px 0 rgba(255,226,160,0.55)) drop-shadow(0 0 1px rgba(255,236,190,0.5))" }}
          dangerouslySetInnerHTML={{ __html: (fig && !a.color ? peopleSvg(a.icon, swing, -swing, (a as any).pose, k) : undefined) ?? (fig ? figureSvg(a.icon, swing, -swing, (a as any).pose) ?? "" : a.body ?? "").replace(/currentColor/g, col) }} />
      </div>);
  }
  return <>{out}</>;
};

// ---- kinetic headline set in the scene: letters cascade in (waterfall), then hold ----
const Headline: React.FC<{ text: string; t: number; big?: boolean }> = ({ text, t, big }) => {
  if (t < 0) return null;
  const words = text.split(" ");
  const longest = Math.max(...words.map((w) => w.length));
  // fit: Fraunces 900 caps are ~0.72em wide; keep the longest word inside 900px
  const fs = Math.min(big ? 260 : text.length > 18 ? 110 : text.length > 11 ? 140 : 170, 900 / (longest * 0.74));
  let k = 0;
  return (
    <div style={{ position: "absolute", top: big ? 700 : 330, left: 60, right: 60, textAlign: "center", lineHeight: 0.95 }}>
      {words.map((w, wi) => (
        <span key={wi} style={{ display: "inline-block", marginRight: 26, whiteSpace: "nowrap" }}>
          {w.split("").map((ch, ci) => {
            const lt = t - (k++) * 1.2;
            const y = interpolate(lt, [0, 9], [80, 0], { ...clamp, easing: OUT });
            const o = interpolate(lt, [0, 5], [0, 1], clamp);
            const accent = wi === words.length - 1 && words.length > 1;
            return <span key={ci} style={{ display: "inline-block", transform: `translateY(${y}px)`, opacity: o, fontFamily: "Fraunces", fontWeight: 900,
              fontSize: fs, color: accent ? C.red : C.ink, textShadow: `0 6px 0 rgba(28,34,51,0.12)` }}>{ch}</span>;
          })}
        </span>
      ))}
      {/* ink underline swipe */}
      <svg width="100%" height={40} style={{ display: "block", marginTop: 6 }}>
        <path d="M 120 20 Q 480 34 840 14" stroke={C.red} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1}
          strokeDasharray={1} strokeDashoffset={1 - interpolate(t, [k * 1.2, k * 1.2 + 10], [0, 1], { ...clamp, easing: OUT })} />
      </svg>
    </div>
  );
};

const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const Captions: React.FC<{ words: IWord[]; t: number; hl: string[]; top?: number; fs?: number }> = ({ words, t, hl, top = 1360, fs = 112 }) => {
  if (!words.length) return null;
  const groups: IWord[][] = []; let cur: IWord[] = [];
  words.forEach((w) => { cur.push(w); if (cur.length >= 3 || /[.,?!:;]$/.test(w.text)) { groups.push(cur); cur = []; } });
  if (cur.length) groups.push(cur);
  let g = groups.findIndex((gr) => t < gr[gr.length - 1].f1 + 3);
  if (g < 0) g = groups.length - 1;
  if (t < groups[0][0].f0 - 2) return null;
  const hls = hl.map(clean);
  return (
    <div style={{ position: "absolute", top, left: 50, right: 50, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px" }}>
      {groups[g].map((w, k) => {
        const on = t >= w.f0; const key = hls.includes(clean(w.text));
        const y = on ? interpolate(t - w.f0, [0, 5], [24, 0], { ...clamp, easing: OUT }) : 24;
        return <span key={k} style={{ fontFamily: "Anton", fontSize: fs, textTransform: "uppercase", lineHeight: 1.1, display: "inline-block",
          color: key ? C.gold : "#fffaf0", opacity: on ? 1 : (top < 1000 ? 0.38 : 0), transform: `translateY(${y}px)`,
          WebkitTextStroke: `12px ${C.ink}`, paintOrder: "stroke fill" }}>{w.text.replace(/[,;:]$/, "")}</span>;
      })}
    </div>
  );
};

// v7 captions (owner note on 104 v6: full-screen type too eye-catching; smaller and better animated).
// Smaller, only spoken words show, each word springs up and settles, key words get a gold underline that draws in.
const SoftCaptions: React.FC<{ words: IWord[]; t: number; hl: string[]; top?: number; fs?: number }> = ({ words, t, hl, top = 700, fs = 74 }) => {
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
    <div style={{ position: "absolute", top, left: 110, right: 110, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px", opacity: out }}>
      {gr.map((w, k) => {
        const lt = t - w.f0; const on = lt >= 0; const key = hls.includes(clean(w.text));
        const sp = on ? spring({ frame: lt, fps: 30, config: { damping: 12, stiffness: 180, mass: 0.6 } }) : 0;
        const y = (1 - sp) * 26, sc = 0.82 + 0.18 * sp;
        const ul = key && on ? interpolate(lt, [2, 9], [0, 1], { ...clamp, easing: OUT }) : 0;
        return <span key={k} style={{ position: "relative", fontFamily: "Anton", fontSize: fs, textTransform: "uppercase", lineHeight: 1.12, display: "inline-block",
          color: key ? C.gold : "#fffaf0", opacity: on ? Math.min(1, sp * 1.4) : 0, transform: `translateY(${y}px) scale(${sc})`, transformOrigin: "50% 80%",
          WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill", textShadow: "0 5px 14px rgba(20,14,8,0.35)" }}>
          {w.text.replace(/[,;:]$/, "")}
          {key && <span style={{ position: "absolute", left: 0, bottom: 2, height: 9, width: `${ul * 100}%`, background: C.gold, borderRadius: 5, boxShadow: `0 0 0 4px ${C.ink}` }} />}
        </span>;
      })}
    </div>
  );
};

// ---- chapter card: small serif place/date line, like a documentary citation ----
const Card: React.FC<{ text: string; t: number }> = ({ text, t }) => {
  if (t < 0) return null;
  const o = interpolate(t, [0, 8], [0, 1], clamp), y = interpolate(t, [0, 10], [20, 0], { ...clamp, easing: OUT });
  return <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${y}px)` }}>
    <span style={{ fontFamily: "Fraunces", fontWeight: 900, fontSize: 64, letterSpacing: 6, color: "#fff6e2", background: "rgba(28,34,51,0.78)", padding: "10px 30px", borderRadius: 6 }}>{text}</span>
  </div>;
};

// whole-scene special worlds (owner notes on 104 v5)
const wordFrame = (sc: IScene, w?: string) => {
  if (!w) return Math.round(sc.duration / 2);
  const hit = sc.words.find((x) => x.text.toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(w.toLowerCase()));
  return hit ? hit.f0 : Math.round(sc.duration / 2);
};
const SPECIAL: Record<string, (sc: IScene, lt: number) => React.ReactNode> = {
  journey: (sc, lt) => <JourneyScene t={lt} dur={sc.duration} />,
  westminster: (sc, lt) => <WestminsterScene t={lt} dur={sc.duration} />,
  commons: (sc, lt) => <CommonsScene t={lt} dur={sc.duration} uproar={(sc.set as any)?.uproar} />,
  portrait: (sc, lt) => <PortraitScene t={lt} dur={sc.duration} />,
  sewermap: (sc, lt) => <SewerMapScene t={lt} dur={sc.duration} />,
  // portrait, then cut to the map on a word ("built")
  bazalgette: (sc, lt) => {
    const sw = wordFrame(sc, (sc.set as any)?.switchWord);
    return lt < sw ? <PortraitScene t={lt} dur={sw} /> : <SewerMapScene t={lt - sw} dur={sc.duration - sw} />;
  },
};

// shot sizes: wide shows the world, medium and close push in on the hero (first actor or set.hero)
const shotStyle = (sc: IScene, lt: number): React.CSSProperties => {
  const shot = sc.set?.shot ?? "wide";
  if (shot === "wide") return { position: "absolute", inset: 0 };
  const z0 = shot === "close" ? 1.5 : 1.3;
  const z = z0 * interpolate(lt, [0, sc.duration], [1, 1.06]);
  const h = (sc.actors ?? [])[(sc.set as any)?.hero ?? 0];
  const pts = h?.path?.length ? h.path[h.path.length - 1] : [h?.x ?? 0.5, h?.y ?? 0.8];
  const fx = pts[0] * 1080, fy = groundY(pts[1]) - 120;
  const tx = Math.min(160 * z - 160, Math.max(1080 - 1240 * z, 540 - z * fx));
  const ty = Math.min(0, Math.max(1920 - 1920 * z, 1700 - z * fy));
  return { position: "absolute", inset: 0, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z})` };
};

// ---- v3: every line inside a full illustrated set; sets sit side by side so cuts are camera pans ----
const SetShort: React.FC<{ timeline: ITimeline }> = ({ timeline }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scenes = timeline.scenes;
  let idx = scenes.findIndex((s) => f < s.from + s.duration);
  if (idx < 0) idx = scenes.length - 1;
  const s = scenes[idx];
  const t = f - s.from;
  const PAN = 20;
  const p = idx === 0 ? 1 : interpolate(t, [0, PAN], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const camX = (idx - 1 + p) * 1080;
  const push = s.set?.pan === "in" ? interpolate(t, [0, s.duration], [1, 1.14]) : interpolate(t, [0, s.duration], [1.02, 1.07]);
  const stampHit = 1;
  const tap = timeline.look === "tapestry";
  return (
    <AbsoluteFill style={{ background: "#1c2233", overflow: "hidden" }}>
      {tap && <TapestryDefs />}
      <AbsoluteFill style={{ filter: tap ? "url(#tapestry)" : undefined }}>
      <AbsoluteFill style={{ transform: `scale(${push * stampHit}) translate(${-camX}px, 0px)`, transformOrigin: "540px 1200px" }}>
        {scenes.map((sc, i) => {
          if (Math.abs(i - idx) > 1) return null;
          const lt = Math.max(0, f - sc.from);
          const set = sc.set ?? { kind: "field" };
          return (
            <div key={i} style={{ position: "absolute", left: i * 1080, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
              {SPECIAL[set.kind] ? <>{SPECIAL[set.kind](sc, lt)}{(sc.actors ?? []).map((a, k) => <SetActor key={k} a={a} t={f - sc.from} dur={sc.duration} fps={fps} />)}</> : <div style={shotStyle(sc, lt)}>
                <div style={{ position: "absolute", inset: 0, filter: set.shot === "close" ? "blur(5px)" : set.shot === "medium" ? "blur(2px)" : undefined }}>
                  <SetBackdrop set={{ seed: i * 13 + 5, ...set }} t={lt} dur={sc.duration} layer="back" />
                </div>
                {(sc.actors ?? []).map((a, k) => <SetActor key={k} a={a} t={f - sc.from} dur={sc.duration} fps={fps} />)}
                <SetBackdrop set={{ seed: i * 13 + 5, ...set }} t={lt} dur={sc.duration} layer="front" />
              </div>}
            </div>
          );
        })}
      </AbsoluteFill>
      </AbsoluteFill>
      {tap ? <>
        <Weave />
        <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 60%, rgba(40,24,10,0.45) 100%)" }} />
        <TapestryFrame camX={camX} series={timeline.series} progress={f / Math.max(1, timeline.totalFrames)} />
        {s.stamp && <TapCard text={s.stamp} t={t - (s.stampFrame ?? 15)} />}
        <TapCaptions words={s.words} t={t} hl={s.highlight ?? []} />
        {timeline.audio && <Audio src={staticFile(timeline.audio)} />}
      </> : <>
      {/* paper grain + warm grade keep the ink-and-parchment identity */}
      <AbsoluteFill style={{ mixBlendMode: "multiply", opacity: 0.32 }}>
        <svg width={1080} height={1920}><filter id="g3"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={3} />
          <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.6 0" /></filter><rect width="100%" height="100%" filter="url(#g3)" /></svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(30,18,8,0.55) 100%)" }} />
      {s.stamp && <Card text={s.stamp} t={t - (s.stampFrame ?? 15)} />}
      <SoftCaptions words={s.words} t={t} hl={s.highlight ?? []} />
      <div style={{ position: "absolute", top: 0, left: 0, height: 12, width: `${(f / Math.max(1, timeline.totalFrames)) * 100}%`, background: C.red }} />
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontFamily: "DM Sans", fontWeight: 800, fontSize: 36,
        letterSpacing: 8, color: "#fff6e2", opacity: 0.8, textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>{timeline.series}</div>
      {timeline.audio && <Audio src={staticFile(timeline.audio)} />}
      </>}
    </AbsoluteFill>
  );
};

export const InkShort: React.FC<{ timeline: ITimeline }> = ({ timeline }) => {
  if (timeline.scenes.some((sc) => sc.set)) return <SetShort timeline={timeline} />;
  return <InkStrip timeline={timeline} />;
};

const InkStrip: React.FC<{ timeline: ITimeline }> = ({ timeline }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scenes = timeline.scenes;
  let idx = scenes.findIndex((s) => f < s.from + s.duration);
  if (idx < 0) idx = scenes.length - 1;
  const s = scenes[idx];
  const t = f - (s?.from ?? 0);
  // continuous camera: travel from the previous station during the first TRAVEL frames of each scene,
  // then a slow push that never stops (the film's current)
  const prev = stationXY(Math.max(0, idx - 1)), here = stationXY(idx);
  const p = idx === 0 ? 1 : interpolate(t, [0, TRAVEL], [0, 1], { ...clamp, easing: EASE });
  const cam = { x: prev.x + (here.x - prev.x) * p, y: prev.y + (here.y - prev.y) * p };
  const push = interpolate(t, [0, s?.duration ?? 1], [1, 1.07]);
  const zoomDip = idx === 0 ? 1 : interpolate(t, [0, TRAVEL / 2, TRAVEL], [1, 0.9, 1], { ...clamp, easing: EASE });
  const stampHit = s?.stamp ? interpolate(t - (s.stampFrame ?? 15), [0, 3, 10], [1, 1.05, 1], clamp) : 1;
  const zoom = push * zoomDip * stampHit;

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <Paper cam={cam} />
      {/* the strip: every station rendered in world space, camera moves the world */}
      <AbsoluteFill style={{ transform: `scale(${zoom}) translate(${-cam.x}px, ${-cam.y}px)`, transformOrigin: "540px 900px" }}>
        {/* carrier: an ink route linking all stations, drawn up to the camera */}
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
          <path d={scenes.map((_, i) => { const q = stationXY(i); return `${i ? "L" : "M"} ${q.x + 540} ${q.y + 1240}`; }).join(" ")}
            stroke={C.sepia} strokeWidth={8} strokeDasharray="4 26" strokeLinecap="round" fill="none" opacity={0.7}
            style={{ clipPath: `inset(0 ${Math.max(0, (scenes.length * STATION) - (cam.x + 900))}px 0 0)` }} />
          {scenes.map((_, i) => { const q = stationXY(i); return <circle key={i} cx={q.x + 540} cy={q.y + 1240} r={i <= idx ? 14 : 8} fill={i <= idx ? C.red : C.sepia} />; })}
        </svg>
        {scenes.map((sc, i) => {
          if (Math.abs(i - idx) > 1) return null;
          const q = stationXY(i);
          const lt = f - sc.from;
          return (
            <div key={i} style={{ position: "absolute", left: q.x, top: q.y, width: 1080, height: 1920 }}>
              {(sc.actors ?? []).map((a, k, all) => <InkIcon key={k} a={{ ...a, boost: a.boost ?? (all.length <= 1 ? 1.35 : all.length === 2 ? 1.3 : 1.15) }} t={lt} fps={fps} />)}
            </div>
          );
        })}
      </AbsoluteFill>
      {s?.stamp && <Headline text={s.stamp} t={t - (s.stampFrame ?? 15)} big={s.stampStyle === "big"} />}
      {s && <Captions words={s.words} t={t} hl={s.highlight ?? []} />}
      {/* chrome */}
      <div style={{ position: "absolute", top: 0, left: 0, height: 12, width: `${(f / Math.max(1, timeline.totalFrames)) * 100}%`, background: C.red }} />
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontFamily: "DM Sans", fontWeight: 800, fontSize: 38,
        letterSpacing: 8, color: C.ink, opacity: 0.75 }}>{timeline.series}</div>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(60,40,20,0.35) 100%)" }} />
      {timeline.audio && <Audio src={staticFile(timeline.audio)} />}
    </AbsoluteFill>
  );
};

export const loadInkTimeline = async () => {
  try {
    const res = await fetch(staticFile("short/timeline.json"));
    const timeline = (await res.json()) as ITimeline;
    return { durationInFrames: timeline.totalFrames, fps: timeline.fps, props: { timeline } };
  } catch {
    return { props: { timeline: EMPTY } };
  }
};
export const INK_EMPTY = EMPTY;
