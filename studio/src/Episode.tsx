import React from "react";
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import type { CastMember, Timeline, TimedScene, Word } from "./types";
import { Background, Foreground, GROUND_Y } from "./world/Backgrounds";
import { Character } from "./world/Character";
import { Prop } from "./world/Props";

const fontFamily = "Anton";
loadFont({ family: "Anton", url: staticFile("fonts/anton.woff2"), weight: "400" });
const XFADE = 8; // frames of cross-fade between scenes

// ---------- camera: never fully still ----------
function cameraFor(scene: TimedScene, t: number) {
  const p = t / Math.max(1, scene.duration);
  let zoom = 1.06, x = 0, y = 0, rot = 0;
  switch (scene.camera ?? "push") {
    case "push": zoom = interpolate(p, [0, 1], [1.02, 1.16]); break;
    case "pull": zoom = interpolate(p, [0, 1], [1.18, 1.03]); break;
    case "pan-left": x = interpolate(p, [0, 1], [90, -90]); zoom = 1.12; break;
    case "pan-right": x = interpolate(p, [0, 1], [-90, 90]); zoom = 1.12; break;
    case "shake": zoom = interpolate(p, [0, 1], [1.08, 1.14]); x = Math.sin(t * 1.9) * 10; y = Math.cos(t * 2.3) * 8; rot = Math.sin(t * 1.3) * 0.6; break;
  }
  // slow handheld drift on top of every move
  x += Math.sin(t / 40) * 8; y += Math.cos(t / 53) * 6;
  return { zoom, x, y, rot };
}

// ---------- clay look: plasticine grain + stop-motion "boil" ----------
// Pre-made textures (public/textures) keep this cheap to render; the whole set
// jitters 1 to 2 px every 4 frames like hand-moved clay.
const ClayOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const k = Math.floor(frame / 4) % 3;
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.32, pointerEvents: "none" }}>
      <Img src={staticFile(`textures/clay${k}.png`)} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};

function boil(frame: number): string {
  const k = Math.floor(frame / 4);
  const r = (n: number) => (Math.sin(k * 12.9898 + n * 78.233) * 43758.5453) % 1;
  return `translate(${r(1) * 1.8}px, ${r(2) * 1.8}px) rotate(${r(3) * 0.15}deg)`;
}

const SceneView: React.FC<{ scene: TimedScene; timeline: Timeline; index: number }> = ({ scene, timeline, index }) => {
  const t = useCurrentFrame();
  const absFrame = scene.from + t;
  const cam = cameraFor(scene, t);
  const camX = cam.x * 2;
  const clay = timeline.look === "clay";
  const fadeIn = index === 0 ? 1 : interpolate(t, [0, XFADE], [0, 1], { extrapolateRight: "clamp" });

  const castX = (c: CastMember) => {
    if ((c.action === "walk" || c.action === "run") && c.toX !== undefined) {
      return interpolate(t, [0, scene.duration], [c.x, c.toX], { extrapolateRight: "clamp" });
    }
    return c.x;
  };

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <AbsoluteFill style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.zoom}) rotate(${cam.rot}deg) ${clay ? boil(absFrame) : ""}` }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <g>
            <Background bg={scene.bg} t={absFrame} cam={camX} />
            {(scene.props ?? []).filter((p) => p.type !== "wave" && p.type !== "paper").map((p, i) => (
              <g key={`p${i}`} transform={`translate(${-camX * 0.8} 0)`}><Prop spec={p} t={t} dur={scene.duration} /></g>
            ))}
            {(scene.cast ?? []).map((c, i) => {
              const style = timeline.characters[c.char] ?? { color: "#f2b134" };
              const x = castX(c) * 1080 - camX * 0.9;
              const y = GROUND_Y + 40 + (i % 2) * 30;
              return (
                <g key={`c${i}`} transform={`translate(${x} ${y - 250}) scale(1.75)`}>
                  <Character style={style} expr={c.expr ?? "neutral"} action={c.action ?? "idle"} t={t} seed={i * 1.7 + index} />
                </g>
              );
            })}
            {(scene.props ?? []).filter((p) => p.type === "wave" || p.type === "paper").map((p, i) => (
              <g key={`f${i}`}><Prop spec={p} t={t} dur={scene.duration} /></g>
            ))}
            <Foreground bg={scene.bg} cam={camX} />
          </g>
        </svg>
      </AbsoluteFill>
      {clay && <ClayOverlay frame={absFrame} />}
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)" }} />
      {scene.caption && <BigCaption text={scene.caption} t={t} />}
    </AbsoluteFill>
  );
};

export const BigCaption: React.FC<{ text: string; t: number }> = ({ text, t }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: t - 4, fps, config: { damping: 11, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 260 }}>
      <div style={{
        fontFamily, fontSize: 150, color: "#ffd23f", transform: `scale(${s}) rotate(-3deg)`,
        WebkitTextStroke: "14px #1b1b1f", paintOrder: "stroke fill", letterSpacing: 2,
        textShadow: "0 10px 0 rgba(0,0,0,0.35)", textAlign: "center", lineHeight: 1.0, padding: "0 60px",
      }}>{text}</div>
    </AbsoluteFill>
  );
};

// ---------- word-synced captions (1 to 3 words at a time) ----------
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9']/g, "");
/** key words of a line (scenes.json "highlight") get their own caption beat, bigger and in the accent colour */
function chunkWords(words: Word[], hi: Set<string> = new Set()): Word[][] {
  const out: Word[][] = []; let cur: Word[] = [];
  for (const w of words) {
    if (hi.has(norm(w.text))) {
      const last = out[out.length - 1];
      if (!cur.length && last && last.every((x) => hi.has(norm(x.text))) && last.length < 3) last.push(w);
      else { if (cur.length) out.push(cur); out.push([w]); }
      cur = []; continue;
    }
    cur.push(w);
    const long = cur.map((x) => x.text).join(" ").length > 14;
    if (cur.length >= 3 || long || /[.,!?;:]$/.test(w.text)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
}

export const Captions: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // chunk per scene so a caption never runs across a scene cut
  const hi = React.useMemo(() => new Set(timeline.scenes.flatMap((s) => (s.highlight ?? []).flatMap((h) => h.split(" ").map(norm)))), [timeline]);
  const chunks = React.useMemo(() => timeline.scenes.flatMap((s) => chunkWords(s.words, new Set((s.highlight ?? []).flatMap((h) => h.split(" ").map(norm))))
    .map((c) => Object.assign(c, { cut: s.from + s.duration }))), [timeline]);
  // a caption leaves at the next caption or at its scene's cut, whichever is first
  const idx = chunks.findIndex((c, i) => frame >= c[0].start && frame < Math.min(chunks[i + 1]?.[0].start ?? c[c.length - 1].end + 10, c.cut));
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const pop = spring({ frame: frame - chunk[0].start, fps, config: { damping: 12, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}>
      <div style={{ fontFamily, fontSize: 104, textAlign: "center", lineHeight: 1.05, padding: "0 70px", transform: `scale(${0.85 + pop * 0.15})` }}>
        {chunk.map((w, i) => {
          const active = frame >= w.start && frame < w.end + 2, key = chunk.every((x) => hi.has(norm(x.text)));
          const kick = key ? spring({ frame: frame - chunk[0].start, fps, config: { damping: 7, stiffness: 260 } }) : 1;
          const len = chunk.reduce((n, x) => n + x.text.length, 0) + chunk.length - 1;
          const big = Math.min(150, Math.floor(1700 / Math.max(1, len))); // long key phrases shrink to fit one line
          return (
            <span key={i} style={{
              display: "inline-block", fontSize: key ? big : undefined, lineHeight: key ? 1.1 : undefined, whiteSpace: "nowrap", transform: key ? `scale(${0.6 + 0.4 * kick}) rotate(${-4 + 4 * kick}deg)` : undefined,
              color: key ? "#ff5a3c" : active ? "#ffd23f" : "#ffffff", WebkitTextStroke: key ? "16px #111" : "12px #111", paintOrder: "stroke fill",
              textShadow: "0 8px 0 rgba(0,0,0,0.4)", marginRight: key ? "0.5em" : 22, textTransform: "uppercase",
            }}>{w.text.replace(/[.,;:]$/, "")}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Shorts look rule (owner, Dec 5-6): captions sit mid-frame, smaller, each word springs in, key words get a gold underline.
// Same feel as InkShort's SoftCaptions; used by the 3D town engine.
export const MidCaptions: React.FC<{ timeline: Timeline; top?: number; fs?: number }> = ({ timeline, top = 700, fs = 76 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunks = React.useMemo(() => timeline.scenes.flatMap((s) => {
    const hi = new Set((s.highlight ?? []).flatMap((h) => h.split(" ").map(norm)));
    const out: Word[][] = []; let cur: Word[] = [];
    for (const w of s.words) { cur.push(w); if (cur.length >= 4 || /[.,!?;:]$/.test(w.text)) { out.push(cur); cur = []; } }
    if (cur.length) out.push(cur);
    return out.map((c) => Object.assign(c, { cut: s.from + s.duration, hi }));
  }), [timeline]);
  const idx = chunks.findIndex((c, i) => frame >= c[0].start - 1 && frame < Math.min(chunks[i + 1]?.[0].start ?? c[c.length - 1].end + 10, c.cut));
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const end = Math.min(chunks[idx + 1]?.[0].start ?? chunk[chunk.length - 1].end + 10, chunk.cut);
  const out = interpolate(frame, [end - 3, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, left: 100, right: 100, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px", opacity: out }}>
      {chunk.map((w, k) => {
        const lt = frame - w.start, on = lt >= 0, key = chunk.hi.has(norm(w.text));
        const sp = on ? spring({ frame: lt, fps, config: { damping: 12, stiffness: 180, mass: 0.6 } }) : 0;
        const ul = key && on ? interpolate(lt, [2, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
        return <span key={k} style={{ position: "relative", fontFamily, fontSize: fs, textTransform: "uppercase", lineHeight: 1.12, display: "inline-block",
          color: key ? "#ffd23f" : "#fffaf0", opacity: on ? Math.min(1, sp * 1.4) : 0, transform: `translateY(${(1 - sp) * 26}px) scale(${0.82 + 0.18 * sp})`, transformOrigin: "50% 80%",
          WebkitTextStroke: "7px #1b1b1f", paintOrder: "stroke fill", textShadow: "0 5px 14px rgba(20,14,8,0.4)" }}>
          {w.text.replace(/[,;:.]$/, "")}
          {key && <span style={{ position: "absolute", left: 0, bottom: 2, height: 9, width: `${ul * 100}%`, background: "#ffd23f", borderRadius: 5, boxShadow: "0 0 0 4px #1b1b1f" }} />}
        </span>;
      })}
    </div>
  );
};

export const EpisodeVideo: React.FC<{ timeline: Timeline }> = ({ timeline }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {timeline.scenes.map((scene, i) => (
      <Sequence key={i} from={scene.from} durationInFrames={scene.duration + (i < timeline.scenes.length - 1 ? XFADE : 0)}>
        <SceneView scene={scene} timeline={timeline} index={i} />
      </Sequence>
    ))}
    <Captions timeline={timeline} />
    {timeline.audio && <Audio src={staticFile(timeline.audio)} />}
    {timeline.music && <Audio src={staticFile(timeline.music)} volume={0.12} loop />}
  </AbsoluteFill>
);
