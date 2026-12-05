// Code-built sets for beats that do not happen in the square: the famine home, the church of Saint Vitus, a guild
// hall and the hill shrine. Each is an open-front "theatre set" (three walls, no ceiling over the lens) placed far from
// the town, switched on per shot through TownFrame.props. No painted backdrops: every wall, beam and prop is geometry.
import * as THREE from "three";
import { boxGeo, V, lam, quad } from "../bridge/build";
import { planksHD, stoneHD, beamHD, grassHD, roofHD } from "../bridge/paint";
import { D0 } from "../bridge/story";
import type { CrowdKind } from "./crowd";

export const SETS = {
  famine: [0, -200] as [number, number],
  church: [40, -200] as [number, number],
  guild: [80, -200] as [number, number],
  shrine: [-90, -200] as [number, number],
  drum: [6, 60] as [number, number], // the abandoned drum in the silent square (last line)
  cart: [-91.6, -205] as [number, number], // the cart that carried the dancers to the shrine
  shoes: [-90, -199.1] as [number, number], // the red shoes, at Troffea's feet in the shrine feet shot
};
export type SetName = keyof typeof SETS;
/** crowd kinds that live in a set (the set switches on with them) */
export const SET_OF: Partial<Record<CrowdKind, SetName>> = { famine: "famine", church: "church", guild: "guild", shrine: "shrine" } as never;

const box = (g: THREE.Group, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0) => {
  const me = new THREE.Mesh(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), m); g.add(me); return me;
};
const cyl = (g: THREE.Group, x: number, y: number, z: number, r0: number, r1: number, h: number, m: THREE.Material, seg = 16, open = false) => {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg, 1, open), m); me.position.set(x, y + h / 2, z); g.add(me); return me;
};
const glow = (col: string) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false });

/** three walls + floor around (cx, cz); the open side faces -z (cameras look +z) */
const room = (g: THREE.Group, cx: number, cz: number, w: number, d: number, h: number, wall: THREE.Material, floor: THREE.Material) => {
  box(g, cx - w / 2, D0 - 0.2, cz - d / 2, cx + w / 2, D0 + 0.02, cz + d / 2, floor, 2); // 2 cm up: no z-fight with the meadow on other GPUs
  // dark earth apron in front of the open side, so wide shots never see the meadow
  box(g, cx - w / 2 - 8, D0 - 0.2, cz - d / 2 - 16, cx + w / 2 + 8, D0 + 0.015, cz - d / 2, lam("earthDark", () => ({ color: "#3a2a20" })));
  box(g, cx - w / 2, D0, cz + d / 2, cx + w / 2, D0 + h, cz + d / 2 + 0.3, wall, 3);
  box(g, cx - w / 2 - 0.3, D0, cz - d / 2, cx - w / 2, D0 + h, cz + d / 2 + 0.3, wall, 3);
  box(g, cx + w / 2, D0, cz - d / 2, cx + w / 2 + 0.3, D0 + h, cz + d / 2 + 0.3, wall, 3);
  // dark roof space above the walls, so no shot ever sees the town over the top
  const dk = lam("roomDark", () => ({ color: "#241a14" }));
  box(g, cx - w / 2 - 0.3, D0 + h, cz + d / 2, cx + w / 2 + 0.3, D0 + h + 10, cz + d / 2 + 0.3, dk);
  box(g, cx - w / 2 - 0.3, D0 + h, cz - d / 2, cx - w / 2, D0 + h + 10, cz + d / 2 + 0.3, dk);
  box(g, cx + w / 2, D0 + h, cz - d / 2, cx + w / 2 + 0.3, D0 + h + 10, cz + d / 2 + 0.3, dk);
};

const table = (g: THREE.Group, x: number, z: number, w: number, d: number, m: THREE.Material) => {
  box(g, x - w / 2, D0 + 0.74, z - d / 2, x + w / 2, D0 + 0.82, z + d / 2, m);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, x + sx * (w / 2 - 0.1) - 0.05, D0, z + sz * (d / 2 - 0.1) - 0.05, x + sx * (w / 2 - 0.1) + 0.05, D0 + 0.74, z + sz * (d / 2 - 0.1) + 0.05, m);
};
const candle = (g: THREE.Group, x: number, y: number, z: number, s = 1) => {
  cyl(g, x, y, z, 0.03 * s, 0.035 * s, 0.22 * s, lam("wax", () => ({ color: "#f3e6c4" })), 10);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.035 * s, 10, 8), glow("#ffcf6a")); f.scale.set(1, 1.8, 1); f.position.set(x, y + 0.27 * s, z); g.add(f);
};
const windowLight = (g: THREE.Group, x0: number, y0: number, x1: number, y1: number, z: number, col: string) => {
  g.add(new THREE.Mesh(quad(V(x1, y0, z), V(x0, y0, z), V(x0, y1, z), V(x1, y1, z)), glow(col)));
  const bars = lam("winbar", () => ({ color: "#3a2618" }));
  box(g, (x0 + x1) / 2 - 0.04, y0, z - 0.06, (x0 + x1) / 2 + 0.04, y1, z - 0.02, bars);
  box(g, x0, (y0 + y1) / 2 - 0.04, z - 0.06, x1, (y0 + y1) / 2 + 0.04, z - 0.02, bars);
};
const light = (g: THREE.Group, col: string, k: number, x: number, y: number, z: number, dist = 14) => {
  const l = new THREE.PointLight(col, k, dist, 1.6); l.position.set(x, y, z); g.add(l); return l;
};

export const buildSets = (): Record<SetName, THREE.Group> => {
  const wood = lam("planksHD", () => ({ map: planksHD() })), beam = lam("beamHD", () => ({ map: beamHD() }));
  const plaster = lam("plasterRoom", () => ({ color: "#8f7d68" })), dark = lam("darkwood", () => ({ color: "#5a3a26" }));
  const out = {} as Record<SetName, THREE.Group>;

  // ---- famine home: bare table, one crust, empty baskets, a sick child's cot, grey rain at the window ----
  {
    const g = new THREE.Group(), [cx, cz] = SETS.famine;
    room(g, cx, cz - 5, 9, 18, 4.2, plaster, wood); // deep toward the camera so wide shots stay inside
    for (let i = -1; i <= 1; i++) box(g, cx - 4.5, D0 + 3.6, cz + i * 2.4 - 0.12, cx + 4.5, D0 + 3.85, cz + i * 2.4 + 0.12, beam);
    windowLight(g, cx + 1.2, D0 + 1.6, cx + 2.8, D0 + 3.0, cz + 3.98, "#a9b8c8");
    table(g, cx - 0.6, cz + 1.6, 1.8, 0.9, dark);
    box(g, cx - 1.4, D0, cz + 0.9, cx + 0.2, D0 + 0.45, cz + 1.1, dark); // bench
    const crust = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), lam("bread", () => ({ color: "#b07a3c" }))); crust.scale.set(1.4, 0.6, 1); crust.position.set(cx - 0.5, D0 + 0.86, cz + 1.6); g.add(crust);
    const basket = lam("basket", () => ({ color: "#a87a44", side: THREE.DoubleSide }));
    cyl(g, cx + 1.6, D0, cz + 2.6, 0.38, 0.3, 0.42, basket, 18, true); cyl(g, cx + 2.4, D0, cz + 2.2, 0.32, 0.26, 0.36, basket, 18, true);
    box(g, cx - 3.6, D0, cz + 1.0, cx - 2.0, D0 + 0.4, cz + 3.6, dark); // cot
    box(g, cx - 3.55, D0 + 0.4, cz + 1.05, cx - 2.05, D0 + 0.55, cz + 3.4, lam("blanket", () => ({ color: "#7d7a6a" })));
    candle(g, cx - 1.1, D0 + 0.82, cz + 1.75);
    light(g, "#ffb46a", 6, cx - 1.1, D0 + 1.3, cz + 1.6, 6);
    light(g, "#9fb3cc", 10, cx + 2, D0 + 2.4, cz + 2.8, 10);
    // lived-in clutter: a shelf of empty jars, hanging pots, a wooden cross, a broom, straw and a stool
    box(g, cx - 4.2, D0 + 2.0, cz + 3.55, cx - 1.6, D0 + 2.06, cz + 3.95, dark);
    const jar = lam("jar", () => ({ color: "#9a7f62" }));
    [-3.9, -3.4, -2.9, -2.3, -1.9].forEach((dx, i) => cyl(g, cx + dx, D0 + 2.06, cz + 3.75, 0.09, 0.11, 0.18 + (i % 2) * 0.08, jar, 12));
    const pot = lam("pot", () => ({ color: "#3a3430" }));
    [0.4, 1.0].forEach((dx) => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), pot); p.position.set(cx + dx, D0 + 3.1, cz + 3.7); g.add(p);
      box(g, cx + dx - 0.01, D0 + 3.1, cz + 3.69, cx + dx + 0.01, D0 + 3.6, cz + 3.71, dark); });
    box(g, cx - 0.62, D0 + 2.2, cz + 3.93, cx - 0.54, D0 + 2.9, cz + 3.97, dark); box(g, cx - 0.82, D0 + 2.62, cz + 3.93, cx - 0.34, D0 + 2.7, cz + 3.97, dark);
    const broom = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), dark); broom.position.set(cx + 3.9, D0 + 0.7, cz + 3.4); broom.rotation.z = 0.25; g.add(broom);
    cyl(g, cx + 3.75, D0, cz + 3.4, 0.05, 0.16, 0.3, lam("straw", () => ({ color: "#b89a58" })), 10);
    const straw = lam("strawFloor", () => ({ color: "#a68a4e" }));
    for (let i = 0; i < 26; i++) { const a = (i * 2.399) % (Math.PI * 2), r = 0.6 + (i % 7) * 0.45; const st = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.006, 0.02), straw); st.position.set(cx + Math.cos(a) * r, D0 + 0.026, cz + 0.5 + Math.sin(a) * r * 0.6); st.rotation.y = i * 1.3; g.add(st); }
    cyl(g, cx + 1.4, D0, cz + 0.6, 0.2, 0.2, 0.45, dark, 10); // stool
    out.famine = g;
  }
  // ---- church: stone nave, two columns, altar with candles, Saint Vitus on a pedestal, red glow ----
  {
    const g = new THREE.Group(), [cx, cz] = SETS.church;
    const st = lam("churchStone", () => ({ map: stoneHD("churchHD", ["#9a8f86", "#8d8279", "#a69a90", "#857a72"], "#5e554f") }));
    room(g, cx, cz, 12, 10, 7, st, st);
    for (const sx of [-1, 1]) { cyl(g, cx + sx * 3.4, D0, cz + 1.5, 0.45, 0.5, 7, st, 20); cyl(g, cx + sx * 3.4, D0 + 6.6, cz + 1.5, 0.75, 0.55, 0.4, st, 20); }
    // arched window glow behind the statue
    g.add(new THREE.Mesh(quad(V(cx + 1, D0 + 3.4, cz + 4.98), V(cx - 1, D0 + 3.4, cz + 4.98), V(cx - 1, D0 + 6, cz + 4.98), V(cx + 1, D0 + 6, cz + 4.98)), glow("#e46a4a")));
    box(g, cx - 1.6, D0, cz + 2.6, cx + 1.6, D0 + 1.0, cz + 3.6, st); // altar
    box(g, cx - 1.65, D0 + 0.55, cz + 2.55, cx + 1.65, D0 + 1.02, cz + 3.65, lam("altarCloth", () => ({ color: "#8a1c24" })));
    for (let i = -3; i <= 3; i++) candle(g, cx + i * 0.4, D0 + 1.02, cz + 2.8, 1.3);
    // Saint Vitus: stone plinth; the painted statue itself is a reference cut-out (crowd "church")
        box(g, cx - 0.6, D0, cz + 4.0, cx + 0.6, D0 + 1.6, cz + 4.9, st);
    light(g, "#ff5a3a", 14, cx, D0 + 4.5, cz + 2.5, 12);
    light(g, "#ffc070", 8, cx, D0 + 1.6, cz + 2.2, 6);
    out.church = g;
  }
  // ---- guild hall: timber walls, big beams, long tables pushed aside, banners, light shafts ----
  {
    const g = new THREE.Group(), [cx, cz] = SETS.guild;
    room(g, cx, cz, 16, 12, 7, wood, wood);
    for (let i = -2; i <= 2; i++) box(g, cx - 8, D0 + 6.2, cz + i * 2.6 - 0.18, cx + 8, D0 + 6.6, cz + i * 2.6 + 0.18, beam);
    for (const sx of [-1, 1]) box(g, cx + sx * 7.5 - 0.2, D0, cz + 5.7, cx + sx * 7.5 + 0.2, D0 + 7, cz + 6.1, beam);
    table(g, cx - 6, cz + 3, 1.0, 5, dark); table(g, cx + 6, cz + 3, 1.0, 5, dark);
    const cols = ["#b0302a", "#2f5a8a", "#d8a43a"];
    cols.forEach((c, i) => g.add(Object.assign(new THREE.Mesh(quad(V(cx - 3 + i * 3 + 0.7, D0 + 3.6, cz + 5.95), V(cx - 3 + i * 3 - 0.7, D0 + 3.6, cz + 5.95), V(cx - 3 + i * 3 - 0.7, D0 + 6, cz + 5.95), V(cx - 3 + i * 3 + 0.7, D0 + 6, cz + 5.95)),
      lam("banner" + c, () => ({ color: c, side: THREE.DoubleSide }))))));
    for (const sx of [-4, 4]) windowLight(g, cx + sx - 0.7, D0 + 3.8, cx + sx + 0.7, D0 + 5.6, cz + 5.97, "#fff1c8");
    const shaft = new THREE.MeshBasicMaterial({ color: "#fff3d0", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
    for (const sx of [-4, 4]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 8), shaft); p.position.set(cx + sx, D0 + 3, cz + 3.5); p.rotation.x = -0.6; g.add(p); }
    light(g, "#ffe2a8", 16, cx, D0 + 5, cz + 2, 16);
    out.guild = g;
  }
  // ---- hill shrine: grass, a small stone chapel with a bell cote, a bench, a path ----
  {
    const g = new THREE.Group(), [cx, cz] = SETS.shrine;
    const gr = new THREE.Mesh(new THREE.CircleGeometry(24, 48), lam("grassHD", () => ({ map: grassHD() }))); gr.rotation.x = -Math.PI / 2; gr.position.set(cx, D0 + 0.01, cz + 10); g.add(gr);
    const st = lam("shrineStone", () => ({ map: stoneHD("shrineHD", ["#d8cdb8", "#cfc3ad", "#e0d6c2", "#c6baa4"], "#9a8e7c") }));
    box(g, cx - 2.5, D0, cz + 4, cx + 2.5, D0 + 3.6, cz + 9, st, 2);
    const rf = lam("roofHD#a8483a", () => ({ map: roofHD("#a8483a"), side: THREE.DoubleSide }));
    g.add(new THREE.Mesh(quad(V(cx - 2.8, D0 + 3.5, cz + 3.7), V(cx, D0 + 5.6, cz + 3.7), V(cx, D0 + 5.6, cz + 9.3), V(cx - 2.8, D0 + 3.5, cz + 9.3), 2, 2), rf));
    g.add(new THREE.Mesh(quad(V(cx, D0 + 5.6, cz + 3.7), V(cx + 2.8, D0 + 3.5, cz + 3.7), V(cx + 2.8, D0 + 3.5, cz + 9.3), V(cx, D0 + 5.6, cz + 9.3), 2, 2), rf));
    box(g, cx - 0.4, D0 + 5.2, cz + 3.8, cx + 0.4, D0 + 6.6, cz + 4.4, st); // bell cote
    box(g, cx - 0.7, D0, cz + 3.95, cx + 0.7, D0 + 2.2, cz + 4.0, dark); // door
    box(g, cx - 1.2, D0, cz + 1.2, cx + 1.2, D0 + 0.45, cz + 1.7, st); // stone bench
    box(g, cx - 0.8, D0 + 0.005, cz - 30, cx + 0.8, D0 + 0.02, cz + 4, lam("path", () => ({ color: "#c9b48a" }))); // path
    // rolling hills behind the chapel (the shrine stood in the hills above Saverne)
    [[-26, 38, 22, 0.32], [8, 48, 30, 0.28], [34, 36, 20, 0.36], [-6, 70, 40, 0.3]].forEach(([dx, dz, r, sy], i) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), lam("hill" + i, () => ({ color: ["#5f8a3c", "#4f7a34", "#6a9444", "#47703a"][i] })));
      h.scale.set(1, sy, 1); h.position.set(cx + dx, D0 - 0.5, cz + dz); g.add(h);
    });
    out.shrine = g;
  }
  // ---- the dancers' cart: plank bed, rails, two spoked wheels, shafts ----
  {
    const g = new THREE.Group(), [cx, cz] = SETS.cart;
    const wd = lam("cartWood", () => ({ map: planksHD() }));
    const dk = lam("cartDark", () => ({ color: "#5a3a22" }));
    box(g, cx - 0.8, D0 + 0.7, cz - 1.6, cx + 0.8, D0 + 0.82, cz + 1.6, wd);
    for (const sx of [-1, 1]) box(g, cx + sx * 0.8 - 0.05, D0 + 0.82, cz - 1.6, cx + sx * 0.8 + 0.05, D0 + 1.25, cz + 1.6, dk);
    box(g, cx - 0.8, D0 + 0.82, cz + 1.55, cx + 0.8, D0 + 1.25, cz + 1.6, dk);
    for (const sx of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 24), dk); w.rotation.y = Math.PI / 2; w.position.set(cx + sx * 0.92, D0 + 0.55, cz); g.add(w);
      for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.0, 0.05), dk); sp.position.set(cx + sx * 0.92, D0 + 0.55, cz); sp.rotation.x = (k * Math.PI) / 4; g.add(sp); }
      box(g, cx + sx * 0.5 - 0.04, D0 + 0.62, cz - 3.4, cx + sx * 0.5 + 0.04, D0 + 0.7, cz - 1.6, dk); // shafts
    }
    // sacks and a slumped blanket in the bed
    const sack = lam("sack", () => ({ color: "#b89a6a" }));
    for (const [dx, dz] of [[-0.4, 0.9], [0.35, 1.1], [0.1, 0.5]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), sack); b.scale.set(1, 0.7, 1.2); b.position.set(cx + dx, D0 + 1.0, cz + dz); g.add(b); }
    out.cart = g;
  }
  // ---- the red shoes, set at the dancer's feet ----
  {
    const g = new THREE.Group(), [cx, cz] = SETS.shoes;
    const red = lam("redShoe", () => ({ color: "#c41e1e" }));
    for (const sx of [-1, 1]) {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10), red); sh.scale.set(0.75, 0.55, 1.5); sh.position.set(cx + sx * 0.14, D0 + 0.06, cz - 0.04); g.add(sh);
    }
    out.shoes = g;
  }
  // ---- the drum left on the cobbles ----
  {
    const g = new THREE.Group(), [cx, cz] = SETS.drum;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 24), lam("drumBody", () => ({ color: "#a8322a" })));
    body.rotation.z = Math.PI / 2; body.rotation.y = 0.5; body.position.set(cx, D0 + 0.28, cz); g.add(body);
    for (const sd of [-1, 1]) {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.03, 24), lam("drumHead", () => ({ color: "#efe0c2" })));
      head.rotation.copy(body.rotation); head.position.set(cx + sd * 0.18 * Math.cos(0.5), D0 + 0.28, cz - sd * 0.18 * Math.sin(0.5)); g.add(head);
    }
    for (const [dx, dz, a] of [[0.5, -0.25, 0.3], [0.62, 0.05, -0.4]]) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.4, 8), lam("stick", () => ({ color: "#d8b27a" })));
      st.rotation.z = Math.PI / 2; st.rotation.y = a; st.position.set(cx + dx, D0 + 0.015, cz + dz); g.add(st);
    }
    out.drum = g;
  }
  for (const g of Object.values(out)) g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return out;
};
