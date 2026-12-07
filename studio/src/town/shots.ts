// Shot planning for the 3D town engine: each scene of timeline.json becomes 1-3 camera keys (hard cuts between
// them, so the picture changes every 2-3 s) around the scene's subject point, plus a crowd kind and a light.
// A scene can spell this out in scenes.json under "shot3d"; otherwise it is derived from bg / cast / camera.
import type { TimedScene } from "../types";
import type { Cam } from "../bridge/story";
import { D0, V3 } from "../bridge/story";
import type { BostonBeat } from "./Boston";
import type { CrowdKind } from "./crowd";

export type Frame = "aerial" | "wide" | "medium" | "close" | "low" | "feet" | "spire" | "insert" | "face" | "up" | "vast" | "tower";
export type Move = "push" | "pull" | "pan-left" | "pan-right" | "shake" | "rise";
export type Move2 = Move | "crash";
/** one camera set-up; at / crowd / props / light override the scene's so every shot can show its own literal picture,
 *  on = the word this shot cuts in on (the cut lands 2 frames before the word) */
export type Key = { frame: Frame; dir?: number; move?: Move2; at?: [number, number]; crowd?: CrowdKind; props?: string[]; light?: "day" | "golden"; on?: string; boston?: BostonBeat };
export type Shot3D = { crowd?: CrowdKind; light?: "day" | "golden"; at?: [number, number]; keys?: Key[]; props?: string[] };

export const SQUARE: V3 = [6, D0, 60];
const TOWER: V3 = [24, D0 + 21, 54.3];

/** heading in degrees: 0 = camera looks north (+z, down the street), 90 = east (church), 180 = south (clock tower) */
const LENS: Record<Frame, { d: number; y: number; ly: number; fov: number }> = {
  aerial: { d: 22, y: 15, ly: 0.5, fov: 42 },
  wide: { d: 12, y: 4.0, ly: 1.2, fov: 42 },
  medium: { d: 5.0, y: 1.75, ly: 1.35, fov: 38 },
  close: { d: 2.4, y: 1.75, ly: 1.62, fov: 32 },
  low: { d: 3.4, y: 0.4, ly: 1.25, fov: 46 },
  feet: { d: 2.1, y: 0.3, ly: 0.3, fov: 38 },
  insert: { d: 1.5, y: 1.15, ly: 1.05, fov: 30 },
  face: { d: 1.25, y: 1.62, ly: 1.6, fov: 28 },
  up: { d: 4.4, y: 1.0, ly: 3.1, fov: 46 },
  spire: { d: 5.5, y: 0.9, ly: 1.4, fov: 50 },
  tower: { d: 5, y: 0.5, ly: 3.0, fov: 55 }, // street level, tilted up: something taller than the houses
  vast: { d: 19, y: 3.5, ly: 3.2, fov: 46 }, // low and far back: a whole tank or wave front in a 9:16 frame
};

const glide = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * x * (x * (6 * x - 15) + 10); };

export const camFor = (k: Key, c: V3, u: number, t: number): Cam => {
  const L = LENS[k.frame];
  let h = ((k.dir ?? 0) * Math.PI) / 180, d = L.d, y = L.y, roll = 0;
  const g = glide(u);
  switch (k.move ?? "push") {
    case "push": d *= 1 - 0.14 * g; break;
    case "pull": d *= 0.88 + 0.16 * g; break;
    case "pan-left": h += (-6 + 12 * g) * (Math.PI / 180); break;
    case "pan-right": h += (6 - 12 * g) * (Math.PI / 180); break;
    case "rise": y += 1.6 * g; break;
    case "shake": d *= 1 - 0.08 * g; roll = 0.025 * Math.sin(t * 23) * Math.exp(-3 * u); break;
    case "crash": { const e = Math.min(1, u / 0.18); d *= 1.9 - 0.9 * (1 - (1 - e) ** 3) - 0.06 * g; break; } // fast zoom-in that lands, then creeps
  }
  const fx = Math.sin(h), fz = Math.cos(h);
  const pos: V3 = [c[0] - fx * d, c[1] + y, c[2] - fz * d];
  let look: V3 = [c[0], c[1] + L.ly, c[2]];
  if (k.frame === "spire") look = [c[0] + (TOWER[0] - c[0]) * 0.55, c[1] + 7.5 + 2.5 * g, c[2] + (TOWER[2] - c[2]) * 0.55];
  // a tiny constant drift so the frame is never frozen
  pos[0] += 0.05 * Math.sin(t * 0.7); pos[1] += 0.03 * Math.sin(t * 0.9);
  return { pos, look, fov: L.fov, roll: roll + (k.move === "shake" ? 0 : 0.012 * Math.sin(t * 0.5)) };
};

const derive = (s: TimedScene): Shot3D => {
  const acts = (s.cast ?? []).map((m) => m.action);
  const crowd: CrowdKind = acts.includes("fall") ? "collapse" : (s.cast ?? []).length >= 3 ? "many" : acts.includes("jump") ? "solo" : "still";
  const light = s.bg === "black" || s.bg === "park" ? "golden" : "day";
  const move = (s.camera ?? "push") as Move;
  return { crowd, light, keys: [{ frame: "wide", dir: 20, move }, { frame: "medium", dir: -15, move }] };
};

export type PlannedKey = Key & { a: number; b: number };
export type Planned = { scene: TimedScene; idx: number; shot: Required<Pick<Shot3D, "crowd" | "light" | "keys">> & Shot3D; at: V3; keys: PlannedKey[] };

/** split a scene into its keys: cut points snap to the nearest word start so cuts land on the voice */
export const plan = (scenes: TimedScene[]): Planned[] => scenes.map((scene, idx) => {
  const raw = { ...derive(scene), ...((scene as TimedScene & { shot3d?: Shot3D }).shot3d ?? {}) } as Planned["shot"];
  const at: V3 = raw.at ? [raw.at[0], D0, raw.at[1]] : SQUARE;
  const a0 = scene.from, b0 = scene.from + scene.duration, n = raw.keys.length;
  const starts = scene.words.map((w) => w.start);
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
  const cuts = [a0];
  for (let i = 1; i < n; i++) {
    const on = raw.keys[i].on;
    const w = on ? scene.words.find((x) => x.start > cuts[i - 1] + 12 && norm(x.text).startsWith(norm(on))) : undefined;
    if (w) { cuts.push(Math.max(cuts[i - 1] + 12, w.start - 2)); continue; }
    const ideal = a0 + ((b0 - a0) * i) / n;
    const snap = starts.reduce((best, s) => (Math.abs(s - ideal) < Math.abs(best - ideal) ? s : best), Math.round(ideal));
    cuts.push(Math.abs(snap - ideal) < 20 ? snap : Math.round(ideal));
  }
  cuts.push(b0);
  return { scene, idx, shot: raw, at, keys: raw.keys.map((k, i) => ({ ...k, a: cuts[i], b: cuts[i + 1] })) };
});

export const at = (plans: Planned[], f: number) => {
  const p = plans.find((x) => f >= x.scene.from && f < x.scene.from + x.scene.duration) ?? plans[plans.length - 1];
  const k = p.keys.find((x) => f >= x.a && f < x.b) ?? p.keys[p.keys.length - 1];
  return { p, k, u: (f - k.a) / Math.max(1, k.b - k.a) };
};
