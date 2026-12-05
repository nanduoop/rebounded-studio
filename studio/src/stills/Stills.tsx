// "Stills": AI-image episode engine. One generated picture per beat (episodes/<id>/images.json -> img/*.png,
// copied to public/episode/img by build_episode.py), brought to life with camera moves and fast viral-style
// transitions, cut on the narration's words. Captions come from the 2D engine.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, Easing, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "../Episode";
import type { Timeline } from "../types";

type Shot = { name: string; line: number; move?: Move; tr?: Tr };
type Spec = { shots: Shot[] };
export type Move = "push" | "pull" | "panL" | "panR" | "rise" | "drop" | "orbit";
export type Tr = "cut" | "whipL" | "whipR" | "whipU" | "zoom" | "flash" | "dissolve" | "punch";
type Beat = { src: string; from: number; dur: number; move: Move; tr: Tr };

const MOVES: Move[] = ["push", "panR", "pull", "panL", "rise", "push", "drop", "orbit"];
const TR_LEN: Record<Tr, number> = { cut: 0, punch: 0, whipL: 8, whipR: 8, whipU: 8, zoom: 9, flash: 6, dissolve: 14 };

/** split each scene among its shots, cutting on the word start nearest an even split */
const plan = (tl: Timeline, spec: Spec): Beat[] => {
  const out: Beat[] = [];
  let k = 0;
  tl.scenes.forEach((sc, si) => {
    const shots = spec.shots.filter((s) => s.line === si + 1);
    if (!shots.length) return;
    const cuts = [sc.from];
    for (let i = 1; i < shots.length; i++) {
      const goal = sc.from + (sc.duration * i) / shots.length;
      const w = sc.words.reduce((b, w) => (Math.abs(w.start - goal) < Math.abs(b - goal) ? w.start : b), goal);
      cuts.push(Math.round(Math.max(cuts[i - 1] + 20, w)));
    }
    cuts.push(sc.from + sc.duration);
    shots.forEach((s, i) => {
      // new line = bigger transition; within a line = punch-in cut
      const tr: Tr = s.tr ?? (k === 0 ? "cut" : i === 0 ? (["whipL", "zoom", "whipR", "flash", "whipU", "dissolve"] as Tr[])[si % 6] : "punch");
      out.push({ src: staticFile(`episode/img/${s.name}.png`), from: cuts[i], dur: cuts[i + 1] - cuts[i], move: s.move ?? MOVES[k % MOVES.length], tr });
      k++;
    });
  });
  return out;
};

const ease = Easing.bezier(0.33, 0, 0.2, 1);

/** camera move over the beat: scale + translate (percent of frame), plus a tiny handheld drift */
const camera = (m: Move, u: number, f: number) => {
  const e = ease(Math.min(1, Math.max(0, u)));
  let s = 1.12, x = 0, y = 0, r = 0;
  if (m === "push") s = 1.08 + 0.16 * e;
  if (m === "pull") s = 1.26 - 0.16 * e;
  if (m === "panL") { s = 1.2; x = 5 - 10 * e; }
  if (m === "panR") { s = 1.2; x = -5 + 10 * e; }
  if (m === "rise") { s = 1.18; y = 5 - 10 * e; }
  if (m === "drop") { s = 1.18; y = -5 + 10 * e; }
  if (m === "orbit") { s = 1.16 + 0.06 * e; x = -3 + 6 * e; r = -1.2 + 2.4 * e; }
  x += 0.25 * Math.sin(f / 23); y += 0.2 * Math.sin(f / 31 + 1);
  return { s, x, y, r };
};

const Frame: React.FC<{ b: Beat; f: number; extra?: { x?: number; y?: number; s?: number; blur?: number; o?: number; dir?: [number, number] } }> = ({ b, f, extra = {} }) => {
  const c = camera(b.move, (f - b.from) / b.dur, f);
  const s = c.s * (extra.s ?? 1), x = c.x + (extra.x ?? 0), y = c.y + (extra.y ?? 0);
  const img = (dx: number, dy: number, o: number, key: string) => (
    <Img key={key} src={b.src} style={{
      position: "absolute", width: "100%", height: "100%", objectFit: "cover", opacity: o,
      transform: `translate(${x + dx}%, ${y + dy}%) scale(${s}) rotate(${c.r}deg)`,
      filter: extra.blur ? `blur(${extra.blur * 0.25}px)` : undefined,
    }} />
  );
  // directional motion blur for whips: smear copies along the move
  const smear = extra.blur && extra.dir ? [-2, -1, 1, 2].map((k) => img(extra.dir![0] * k * extra.blur! * 0.08, extra.dir![1] * k * extra.blur! * 0.08, 0.28, `m${k}`)) : [];
  return <AbsoluteFill style={{ opacity: extra.o ?? 1 }}>{img(0, 0, 1, "main")}{smear}</AbsoluteFill>;
};

/** render the beat at frame f, including the incoming transition from the previous beat */
const Beats: React.FC<{ beats: Beat[] }> = ({ beats }) => {
  const f = useCurrentFrame();
  const i = Math.max(0, beats.findIndex((b, j) => f >= b.from && f < (beats[j + 1]?.from ?? Infinity)));
  const b = beats[i], prev = beats[i - 1];
  const t = f - b.from, L = TR_LEN[b.tr];
  if (!prev || L === 0 || t >= L) {
    // punch: a quick 6-frame scale kick on hard cuts inside a line
    const kick = b.tr === "punch" && t < 6 ? 1 + 0.06 * (1 - t / 6) : 1;
    return <Frame b={b} f={f} extra={{ s: kick }} />;
  }
  const u = t / L, e = ease(u);
  const dir: [number, number] = b.tr === "whipL" ? [-1, 0] : b.tr === "whipR" ? [1, 0] : [0, -1];
  switch (b.tr) {
    case "whipL": case "whipR": case "whipU": {
      // old frame flies out, new one flies in from the other side, both heavily smeared mid-move
      const blur = 60 * Math.sin(Math.PI * u), d = 100 * e;
      return (
        <>
          <Frame b={prev} f={f} extra={{ x: dir[0] * d, y: dir[1] * d, blur, dir }} />
          <Frame b={b} f={f} extra={{ x: dir[0] * (d - 100), y: dir[1] * (d - 100), blur, dir }} />
        </>
      );
    }
    case "zoom": // zoom through the old frame into the new one
      return (
        <>
          <Frame b={prev} f={f} extra={{ s: 1 + 1.6 * e * e, blur: 40 * u, o: 1 - interpolate(u, [0.4, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
          {u > 0.4 && <Frame b={b} f={f} extra={{ s: 0.75 + 0.25 * ease((u - 0.4) / 0.6), blur: 30 * (1 - u), o: interpolate(u, [0.4, 0.8], [0, 1], { extrapolateRight: "clamp" }) }} />}
        </>
      );
    case "flash":
      return (
        <>
          <Frame b={u < 0.5 ? prev : b} f={f} />
          <AbsoluteFill style={{ background: "#fff", opacity: 1 - Math.abs(2 * u - 1) }} />
        </>
      );
    case "dissolve":
      return (<><Frame b={prev} f={f} /><Frame b={b} f={f} extra={{ o: e }} /></>);
    default:
      return <Frame b={b} f={f} />;
  }
};

export const StillsEpisode: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const [spec, setSpec] = useState<Spec | null>(null);
  const [h] = useState(() => delayRender("images.json"));
  useEffect(() => {
    fetch(staticFile("episode/images.json")).then((r) => r.json()).then((s) => { setSpec(s); continueRender(h); })
      .catch(() => { setSpec({ shots: [] }); continueRender(h); });
  }, [h]);
  if (!spec) return null;
  const beats = plan(timeline, spec);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {beats.length > 0 && <Beats beats={beats} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%)" }} />
      <Captions timeline={timeline} />
      {timeline.audio && <Audio src={staticFile(timeline.audio)} />}
      {timeline.music && <Audio src={staticFile(timeline.music)} volume={0.12} loop />}
    </AbsoluteFill>
  );
};
