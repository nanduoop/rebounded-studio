// Crowds for the 3D town engine: who stands where and how they move, per scene "crowd" kind.
// Everyone is a flat ink-outlined card (bridge/toon.ts) lit by the scene sun, placed in the 3D town square.
import { bodyFront, fxNote, fxStars, Outfit, Expr, FrontOpts, KID, SKINS } from "../bridge/toon";
import { person, blob, lidAt, hh, q, setStageLight, Stage, CamInfo, Who } from "../bridge/cast";
import { D0, V3 } from "../bridge/story";
import { has, drawSprite } from "./sprites";

export type CrowdKind = "solo" | "few" | "many" | "doctors" | "band" | "collapse" | "sad" | "vitus" | "still" | "march" | "calm" | "none"
  | "famine" | "church" | "guild" | "shrine" | "pilgrims" | "doctor" | "council" | "feet" | "empty";

// ---------------- 1518 Strasbourg cast ----------------
const MEN = ["#7a5230", "#5d6b3a", "#3f5f7a", "#8a3b3b", "#6b5a7a", "#4f6b5a"];
const WOMEN = ["#c25a7a", "#5a8fc2", "#d9a441", "#7aa35a", "#b5653f", "#8c6bb5"];
const HAIR = ["#4a3020", "#2a201a", "#7a5030", "#a06a3a"];
export const TROFFEA: Outfit = { jacket: "#8f2a22", dress: "#c0392b", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", skin: SKINS[0] };
export const DOCTOR: Outfit = { jacket: "#2b2b33", pants: "#24242c", boots: "#1a1a1f", hat: "tophat", moustache: "#3a2a20", build: "stout", skin: SKINS[1] };
export const COUNCIL: Outfit = { jacket: "#6a3d9a", pants: "#3b3052", boots: "#3a2a20", hat: "hair", hair: "#d8d4cc", sash: "#e8c45a", build: "stout", skin: SKINS[2], buttons: "#e8c45a" };
export const MUSIC: Outfit = { jacket: "#2f8a4f", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#c9373a", skin: SKINS[3] };
export const folk = (v: number): Outfit => v % 2
  ? { jacket: WOMEN[(v >> 1) % 6], dress: WOMEN[((v >> 1) + 2) % 6], pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", skin: SKINS[v % 4] }
  : { jacket: MEN[(v >> 1) % 6], pants: ["#3b3f52", "#4a3a2a", "#2f3a4a"][v % 3], boots: "#4a3426", hat: v % 4 === 0 ? "cap" : "hair",
      cap: "#7a4e2c", hair: HAIR[(v >> 1) % 4], skin: SKINS[(v + 1) % 4], moustache: v % 6 === 2 ? "#4a3426" : undefined };
const FOLK = Array.from({ length: 12 }, (_, v) => folk(v));

// ---------------- helpers ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** dance phase: each dancer keeps their own tempo (no music: nobody is in time) */
const dancePhase = (t: number, i: number, hz = 1.5) => q(((t * (hz + 0.35 * hh(i, 3)) + hh(i, 4)) % 1 + 1) % 1, 12);
const front = { side: false, mirror: false };

/** which reference cut-out plays this character in this pose (null = draw the code cartoon instead) */
let SCENE_U = 0, SCENE_T = 0;
const spriteFor = (w: Who, fo: FrontOpts, roll?: number): string | null => {
  const k = w.okey, ph = fo.phase ?? 0, lift = fo.lift ?? 60, e = fo.expr ?? "neutral";
  let n: string | null = null;
  if (k === "troffea") {
    if (roll !== undefined) n = "troffea_collapse";
    else if (fo.mode === "dance") n = lift < 30 ? "troffea_pained" : ["troffea_dance_a", "troffea_dance_b", "troffea_dance_c"][Math.floor(ph * 3) % 3];
    else if (e === "relief" || e === "smile_closed" || e === "smile") n = "troffea_sit_calm";
    else n = "troffea_stand";
  } else if (k === "doctor") n = e === "shock" || e === "nervous" ? "doctor_shock" : SCENE_U > 0.45 ? "doctor_point" : "doctor_flask";
  else if (k === "council") n = fo.wave !== undefined ? "council_point" : e === "relief_open" ? "council_decree" : "council_worried";
  else if (k === "music") n = w.i % 2 ? (Math.sin(SCENE_T * 9 + w.i) > 0 ? "piper_a" : "piper_b") : (Math.sin(SCENE_T * 9 + w.i) > 0 ? "drummer_a" : "drummer_b");
  else if (k === "kid") n = fo.mode === "sit" ? "kid_sit_sad" : fo.mode === "dance" ? `folk8_dance_${ph < 0.5 ? "a" : "b"}` : "folk8_watch";
  else if (k.startsWith("f")) {
    const v = w.i % 8;
    n = fo.mode === "dance" || roll !== undefined ? `folk${v + 1}_dance_${ph < 0.5 ? "a" : "b"}` : `folk${(v % 4) + 1}_watch`;
  }
  return n && has(n) ? n : null;
};

/** a reference cut-out with no code-cartoon fallback (props, statues, special poses); height in card units */
const putSprite = (out: Stage, cam: CamInfo, i: number, name: string, x: number, z: number, height = 800, y = D0) => {
  if (!has(name)) return;
  const p = person(cam, who(i, FOLK[0], "f0"), x, y, z, front, { mode: "stand" }, {});
  p.key = `SP|${name}|${height}|${p.size?.[0]}`; p.draw = drawSprite(name, height);
  out.places.push(p); blob(out, x, y, z, 1);
};

const put = (out: Stage, cam: CamInfo, w: Who, x: number, z: number, fo: FrontOpts, scale = 1, y = D0, roll?: number) => {
  const sp = spriteFor(w, fo, roll);
  // dancers hop on their pose changes
  const hop = sp && fo.mode === "dance" ? 0.12 * (fo.lift ?? 60) / 60 * Math.abs(Math.sin(Math.PI * 2 * (fo.phase ?? 0))) : 0;
  const p = person(cam, w, x, y + hop, z, front, fo, {}, scale);
  if (sp) {
    const lying = sp.endsWith("collapse") || roll !== undefined;
    p.key = `SP|${sp}|${p.size?.[0]}`;
    p.draw = drawSprite(sp, sp.includes("_sit") ? 560 : 800);
    p.mirror = hh(w.i, 9) > 0.5 && !w.okey.startsWith("troffea");
    if (sp === "troffea_collapse") roll = undefined; // the picture already lies down
    else if (lying) p.roll = roll;
  } else if (roll !== undefined) p.roll = roll;
  out.places.push(p);
  if (roll === undefined) blob(out, x, D0, z, scale);
};

/** scatter n spots in a disc around c (radius r), min spacing ~1 m, deterministic */
const scatter = (n: number, c: V3, r: number, seed: number, keepOut = 0): [number, number][] => {
  const pts: [number, number][] = [];
  for (let k = 0; pts.length < n && k < n * 40; k++) {
    const a = hh(k, seed) * Math.PI * 2, d = keepOut + Math.sqrt(hh(k, seed + 1)) * (r - keepOut);
    const x = c[0] + Math.cos(a) * d, z = c[2] + Math.sin(a) * d;
    if (c[0] > -20 && c[0] < 30 && (x < -5.4 || x > 18)) continue; // in town: between the house fronts and the church wall
    if (pts.every(([px, pz]) => Math.hypot(px - x, pz - z) > 1.05)) pts.push([x, z]);
  }
  return pts;
};

const dancer = (out: Stage, cam: CamInfo, t: number, i: number, x: number, z: number, energy = 1, o?: Outfit, okey?: string) => {
  const ph = dancePhase(t, i, 1.2 + 0.5 * energy);
  const faces: Expr[] = energy > 0.7 ? ["pained", "dazed", "shock", "nervous"] : ["dazed", "pained", "dazed", "relief"];
  const fo: FrontOpts = { mode: "dance", phase: ph, lift: 60 * energy, expr: faces[i % 4], blink: lidAt(t, i), headTilt: q(6 * Math.sin(t * 2 + i), 2) };
  put(out, cam, who(i, o ?? FOLK[i % 12], okey ?? `f${i % 12}`), x, z, fo, o === KID ? 0.72 : 1);
};

const onlooker = (out: Stage, cam: CamInfo, t: number, i: number, x: number, z: number, expr: Expr, wave = false) => {
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i + 50), wave: wave ? q(Math.sin(t * 8 + i), 20) : undefined, look: i % 3 - 1 };
  put(out, cam, who(i + 100, FOLK[(i + 5) % 12], `f${(i + 5) % 12}`), x, z, fo);
};

const notes = (out: Stage, t: number, x: number, z: number, i: number) => {
  for (let k = 0; k < 2; k++) {
    const age = ((t * 0.8 + k * 0.5 + hh(i, 7)) % 1);
    const kind = (i + k) % 2;
    out.fx.push({ key: `note${kind}`, cw: 220, ch: 260, draw: (p) => fxNote(p, kind), x: x + (k ? 0.5 : -0.4) + 0.2 * Math.sin(age * 6), y: D0 + 2.1 + 1.1 * age, z,
      w: 0.36, h: 0.42, soft: false });
  }
};

// ---------------- stage per crowd kind ----------------
/** c = the scene's subject point (hero position); t = seconds since episode start; u = 0..1 progress through the scene */
export const crowdStage = (kind: CrowdKind, cam: CamInfo, light: "day" | "golden", c: V3, t: number, u: number): Stage => {
  const out: Stage = { places: [], fx: [] };
  setStageLight(light, cam);
  SCENE_U = u; SCENE_T = t;
  const hero = (energy: number, expr?: Expr) => {
    if (expr) put(out, cam, who(0, TROFFEA, "troffea"), c[0], c[2], { mode: "stand", expr, blink: lidAt(t, 0) });
    else dancer(out, cam, t, 0, c[0], c[2], energy, TROFFEA, "troffea");
  };
  switch (kind) {
    case "solo": {
      hero(0.9);
      // townsfolk watching from the edges, unsure
      const ring = scatter(9, c, 7.5, 21, 4.2);
      ring.forEach(([x, z], i) => onlooker(out, cam, t, i, x, z, (["shock", "nervous", "stern", "whistle"] as Expr[])[i % 4]));
      break;
    }
    case "few": {
      hero(0.9);
      scatter(9, c, 4.2, 31, 1.1).forEach(([x, z], i) => dancer(out, cam, t, i + 1, x, z, 0.85));
      scatter(8, c, 9, 33, 5.5).forEach(([x, z], i) => onlooker(out, cam, t, i, x, z, (["shock", "nervous"] as Expr[])[i % 2]));
      break;
    }
    case "many": case "band": {
      hero(1);
      scatter(kind === "band" ? 34 : 60, c, 11, 41, 1.0).forEach(([x, z], i) => dancer(out, cam, t, i + 1, x, z, 1, i % 9 === 4 ? KID : undefined, i % 9 === 4 ? "kid" : undefined));
      if (kind === "band") {
        // musicians on the wooden stage (world prop "stage" at the band spot), playing and bouncing
        BAND.forEach(([x, z], i) => {
          put(out, cam, who(300 + i, MUSIC, "music"), x, z, { mode: "stand", expr: i % 2 ? "grin" : "whistle", wave: q(Math.sin(t * 9 + i * 2), 20), blink: lidAt(t, 300 + i) }, 1, D0 + STAGE_H);
          notes(out, t, x, z, i);
        });
      }
      break;
    }
    case "doctors": {
      // the experts in front, the dancing square behind them
      put(out, cam, who(400, DOCTOR, "doctor"), c[0], c[2], { mode: "stand", expr: u < 0.45 ? "smile_closed" : "grin", wave: u > 0.45 ? q(0.6 + 0.4 * Math.sin(t * 5), 20) : undefined, blink: lidAt(t, 400) });
      put(out, cam, who(401, COUNCIL, "council"), c[0] - 1.3, c[2] + 0.6, { mode: "stand", expr: u < 0.5 ? "nervous" : "relief_open", blink: lidAt(t, 401) });
      scatter(30, [c[0] + 3, c[1], c[2] + 9], 7, 51, 0).forEach(([x, z], i) => dancer(out, cam, t, i + 1, x, z, 0.9));
      break;
    }
    case "collapse": {
      scatter(14, c, 7, 61, 1.2).forEach(([x, z], i) => {
        if (i % 3 === 0) dancer(out, cam, t, i + 1, x, z, 0.35);
        else put(out, cam, who(i + 1, FOLK[(i + 1) % 12], `f${(i + 1) % 12}`), x, z, { mode: "stand", expr: "dazed", blink: lidAt(t, i) }, 1, D0 + 0.18, (i % 2 ? 1 : -1) * 1.45);
      });
      // the hero, swaying on her feet, barely moving
      dancer(out, cam, t, 0, c[0], c[2], 0.3, TROFFEA, "troffea");
      out.fx.push({ key: `stars${q((t * 1.5) % 1, 30)}`, cw: 420, ch: 210, draw: (p) => fxStars(p, q((t * 1.5) % 1, 30)), x: c[0], y: D0 + 2.45, z: c[2], w: 0.75, h: 0.375 });
      break;
    }
    case "sad": {
      put(out, cam, who(500, KID, "kid"), c[0], c[2], { mode: "sit", expr: "pained", blink: lidAt(t, 500) }, 0.72);
      scatter(5, c, 9, 71, 4).forEach(([x, z], i) => put(out, cam, who(i + 510, FOLK[(i + 3) % 12], `f${(i + 3) % 12}`), x, z, { mode: "stand", expr: (["pained", "dazed", "stern"] as Expr[])[i % 3], blink: lidAt(t, i + 510) }));
      break;
    }
    case "vitus": {
      put(out, cam, who(400, DOCTOR, "doctor"), c[0], c[2], { mode: "stand", expr: u < 0.5 ? "nervous" : "shock", blink: lidAt(t, 400), look: -1 });
      put(out, cam, who(401, COUNCIL, "council"), c[0] + 1.2, c[2] + 0.5, { mode: "stand", expr: "shock", blink: lidAt(t, 401), look: -1 });
      break;
    }
    case "still": {
      // everyone frozen, thinking: the whole town believing the same thing
      hero(0, "dazed");
      scatter(16, c, 7, 81, 1.1).forEach(([x, z], i) => put(out, cam, who(i + 1, FOLK[(i + 1) % 12], `f${(i + 1) % 12}`), x, z, { mode: "stand", expr: i % 2 ? "dazed" : "neutral", blink: lidAt(t, i), look: 0 }));
      break;
    }
    case "march": {
      // the council points the way; the dancers shuffle off toward the shrine
      put(out, cam, who(401, COUNCIL, "council"), c[0], c[2], { mode: "stand", expr: "stern", wave: 1, blink: lidAt(t, 401) });
      scatter(16, [c[0] + 2, c[1], c[2] + 5], 6, 91, 0).forEach(([x, z], i) => {
        const zz = z + 1.1 * t % 6;
        put(out, cam, who(i + 1, FOLK[(i + 1) % 12], `f${(i + 1) % 12}`), x, zz, { mode: "stroll", phase: dancePhase(t, i, 1), expr: i % 2 ? "dazed" : "relief", blink: lidAt(t, i) });
      });
      break;
    }
    case "calm": {
      hero(0, u < 0.5 ? "relief" : "smile_closed");
      put(out, cam, who(500, KID, "kid"), c[0] + 1.0, c[2] - 0.4, { mode: "stand", expr: "smile", blink: lidAt(t, 500) }, 0.72);
      scatter(10, c, 9, 101, 2.5).forEach(([x, z], i) => put(out, cam, who(i + 1, FOLK[(i + 1) % 12], `f${(i + 1) % 12}`), x, z, { mode: "stand", expr: (["relief", "smile_closed", "smile"] as Expr[])[i % 3], blink: lidAt(t, i) }));
      break;
    }
    case "famine": { // the starving home: mother at the bare table, the sick child on the cot
      putSprite(out, cam, 510, "mother_sit_sad", c[0], c[2] + 0.95, 560);
      put(out, cam, who(500, KID, "kid"), c[0] - 2.8, c[2] + 2.0, { mode: "sit", expr: "pained", blink: lidAt(t, 500) }, 0.72, D0 + 0.5);
      break;
    }
    case "church": { // frightened townsfolk before Saint Vitus
      putSprite(out, cam, 529, "saint_statue", c[0], c[2] + 4.45, 900, D0 + 1.6);
      [[-2.2, 0.6], [-0.8, 1.1], [0.8, 0.8], [2.3, 0.4], [-1.5, -0.6], [1.6, -0.5]].forEach(([dx, dz], i) =>
        putSprite(out, cam, i + 520, ["folk1_pray", "folk3_pray", "folk4_pray"][i % 3], c[0] + dx, c[2] + dz, 520));
      break;
    }
    case "guild": { // the hall the city opened for dancing, drummer up on a table
      scatter(18, [c[0], c[1], c[2] + 2], 4.5, 111, 0).forEach(([x, z], i) => dancer(out, cam, t, i + 1, x, z, 1));
      put(out, cam, who(301, MUSIC, "music"), c[0] - 6, c[2] + 3, { mode: "stand", expr: "grin", blink: lidAt(t, 301) }, 1, D0 + 0.82);
      break;
    }
    case "shrine": { // September: Troffea at rest on the bench by the chapel
      put(out, cam, who(0, TROFFEA, "troffea"), c[0], c[2] + 1.4, { mode: "stand", expr: "relief", blink: lidAt(t, 0) });
      [[-2.5, 2.5], [2.6, 3.0]].forEach(([dx, dz], i) => put(out, cam, who(i + 530, FOLK[i * 3 + 1], `f${i * 3 + 1}`), c[0] + dx, c[2] + dz, { mode: "stand", expr: "relief", blink: lidAt(t, i + 530) }));
      break;
    }
    case "pilgrims": { // dancers led up the path to the shrine
      for (let i = 0; i < 9; i++) {
        const z = c[2] - 12 + i * 1.6 + ((t * 0.9) % 1.6), x = c[0] + (i % 2 ? 0.6 : -0.6);
        if (i === 4) put(out, cam, who(0, TROFFEA, "troffea"), x, z, { mode: "stand", expr: "dazed", blink: lidAt(t, 0) });
        else dancer(out, cam, t, i + 1, x, z, 0.35);
      }
      break;
    }
    case "doctor": put(out, cam, who(400, DOCTOR, "doctor"), c[0], c[2], { mode: "stand", expr: u < 0.5 ? "smile_closed" : "grin", blink: lidAt(t, 400) }); break;
    case "council": put(out, cam, who(401, COUNCIL, "council"), c[0], c[2], { mode: "stand", expr: "relief_open", blink: lidAt(t, 401) }); break;
    case "feet": dancer(out, cam, t, 0, c[0], c[2], 0.25, TROFFEA, "troffea"); break; // weary, bleeding feet close-up
    case "empty": break;
    case "none": break;
  }
  return out;
};

/** the wooden dance stage the city built (world.ts town prop), and where the band stands on it */
export const STAGE_AT: V3 = [12.5, D0, 74];
export const STAGE_H = 0.9;
const BAND: [number, number][] = [[11.3, 74.4], [12.5, 74.8], [13.7, 74.4]];
