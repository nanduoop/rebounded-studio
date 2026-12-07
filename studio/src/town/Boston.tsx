import React, { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { V3 } from "../bridge/story";
import { at, camFor, type Planned } from "./shots";

export type BostonBeat =
  | "wave" | "lunch" | "tank" | "volume" | "leak" | "bucket" | "paint" | "paint-detail" | "seam" | "clock" | "rivets" | "rupture"
  | "crest" | "rush" | "wreck" | "train" | "drip" | "mass" | "cold" | "thick"
  | "rescue" | "trapped" | "cleanup" | "wash" | "harbor" | "court" | "test" | "park" | "heat"
  | "street" | "blame" | "verdict";

const ink = "#282739";
const syrup = "#69351f";
const foam = "#b76c35";
const metal = "#465567";
const brick = ["#ac6450", "#995044", "#ba745b"];

function Block({ p, size, color }: { p: V3; size: V3; color: string }) {
  return <mesh position={p} castShadow receiveShadow>
    <boxGeometry args={size} /><meshStandardMaterial color={color} />
  </mesh>;
}

function Tube({ p, r, h, color, top = r }: { p: V3; r: number; h: number; color: string; top?: number }) {
  return <mesh position={p} castShadow receiveShadow>
    <cylinderGeometry args={[top, r, h, 24]} /><meshStandardMaterial color={color} />
  </mesh>;
}

function Blob({ p, size, color }: { p: V3; size: V3; color: string }) {
  return <mesh position={p} scale={size} castShadow>
    <sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color={color} />
  </mesh>;
}

function Sign({ p, text, width, height }: { p: V3; text: string; width: number; height: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#281f23";
    ctx.fillRect(0, 0, 768, 256);
    ctx.strokeStyle = "#daad70";
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 744, 232);
    ctx.fillStyle = "#fff1cc";
    ctx.font = "bold 112px Georgia";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 384, 130, 698);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [text]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={p} rotation={[0, Math.PI, 0]}>
    <planeGeometry args={[width, height]} /><meshBasicMaterial map={texture} />
  </mesh>;
}

function Facades({ wreck = false }: { wreck?: boolean }) {
  return <>{[-1, 1].map(side => [1, 8, 15].map((z, i) =>
    <group key={side + ":" + z} position={[side * 6.4, 0, z]} rotation={[0, side * Math.PI / 2, 0]}>
     {/* wrecked: the nearest fronts are shoved off their footings and lean out over the street */}
     <group position={[0, 0, wreck && i === 0 ? -0.6 : 0]} rotation={[wreck && i === 0 ? -0.3 + side * 0.04 : 0, 0, wreck && i === 0 ? side * 0.06 : 0]}>
      <Block p={[0, 3.3, 0]} size={[6.2, 6.6, 2.8]} color={brick[i]} />
      <Block p={[0, 6.55, 0]} size={[6.45, 0.3, 3.05]} color={ink} />
      {[1.9, 3.7, 5.45].map(y => [-2, 0, 2].map(x =>
        <group key={x + ":" + y}>
          <Block p={[x, y, -1.42]} size={[0.85, 1.1, 0.1]} color="#273644" />
          <Block p={[x, y + 0.53, -1.51]} size={[1.04, 0.13, 0.15]} color="#cfab86" />
          <Block p={[x, y, -1.51]} size={[0.07, 1, 0.04]} color="#d5baa1" />
        </group>,
      ))}
     </group>
    </group>,
  ))}</>;
}

function Clock() {
  return <group position={[0, 1.48, 0.32]}>
    <group rotation={[Math.PI / 2, 0, 0]}>
      <Tube p={[0, 0, 0]} r={0.56} h={0.15} color={ink} />
      <Tube p={[0, -0.09, 0]} r={0.49} h={0.04} color="#e7d5ad" />
    </group>
    {Array.from({ length: 12 }, (_, i) => {
      const angle = i * Math.PI / 6;
      return <group rotation={[0, 0, -angle]} key={i}>
        <Block p={[0, 0.41, -0.12]} size={[0.036, i % 3 === 0 ? 0.098 : 0.058, 0.02]} color={ink} />
      </group>;
    })}
    <group rotation={[0, 0, Math.PI / 9]}>
      <Block p={[0, 0.14, -0.14]} size={[0.034, 0.32, 0.03]} color={ink} />
    </group>
    <group rotation={[0, 0, 4 * Math.PI / 3]}>
      <Block p={[0, 0.18, -0.16]} size={[0.025, 0.42, 0.025]} color={ink} />
    </group>
    <Sign p={[0, -0.74, -0.12]} width={0.75} height={0.23} text="12:40" />
  </group>;
}

function Rail({ damage = false }: { damage?: boolean }) {
  return <group position={[0, 0, 4.2]}>
    {/* steel supports: straight, or bent at the knee and kicked over by the flood */}
    {[-5, 0, 5].map((x, i) => damage ? <group key={x} position={[x, 0, 0]}>
      <group rotation={[0.18 * (i - 1), 0, [0.22, -0.42, 0.3][i]]}>
        <Block p={[0, 1.0, 0]} size={[0.25, 2, 0.32]} color={metal} />
        <group position={[0, 2, 0]} rotation={[0, 0, [-0.5, 0.65, -0.35][i]]}>
          <Block p={[0, 1.0, 0]} size={[0.25, 2, 0.32]} color={metal} />
        </group>
      </group>
    </group> : <Block key={x} p={[x, 2, 0]} size={[0.25, 4, 0.32]} color={metal} />)}
    <group position={[0, damage ? 3.4 : 4.1, 0]} rotation={[damage ? 0.12 : 0, 0, damage ? -0.24 : 0]}>
      {[-0.75, 0.75].map(z => <Block key={z} p={[0, 0, z]} size={[13, 0.24, 0.18]} color={metal} />)}
      {Array.from({ length: 17 }, (_, i) => <Block key={i} p={[0.75 * (i - 8), 0.12, 0]} size={[0.15, 0.16, 1.9]} color="#60473d" />)}
      <group position={[0.45, 0.72, damage ? -0.52 : 0]} rotation={[damage ? -0.42 : 0, 0, damage ? 0.25 : 0]}>
        <Block p={[0, 0, 0]} size={[4.8, 1.15, 1.45]} color="#8d392d" />
        <Block p={[0, 0.62, 0]} size={[4.95, 0.2, 1.55]} color={ink} />
        {[-1.7, -0.85, 0, 0.85, 1.7].map(x =>
          <Block key={x} p={[x, 0.13, -0.74]} size={[0.57, 0.48, 0.07]} color="#efd5a2" />,
        )}
      </group>
    </group>
  </group>;
}

/** the leak: a thin glossy ribbon of molasses running down the plate seam, pooling at the foot,
 *  and drops falling off the bottom lip into a pail that slowly fills (tank-local, front face is z = -3.35) */
const TRICKLE: [number, number][] = [[0.18, 2.6], [0.2, 2.2], [0.17, 1.8], [0.21, 1.4], [0.19, 1.0], [0.2, 0.62]];
function Trickle({ u }: { u: number }) {
  const t = u * 4;
  const wet = useSyrupMat("#5a2a10", 0.08);
  const zf = (x: number) => -Math.sqrt(3.42 ** 2 - x * x) - 0.02;
  return <>
    {/* the split in the seam it weeps from */}
    <Block p={[0.18, 2.75, zf(0.18) + 0.01]} size={[0.035, 0.35, 0.02]} color="#1b0f0a" />
    {TRICKLE.slice(0, -1).map(([x, y], i) => {
      const [x2, y2] = TRICKLE[i + 1];
      const len = Math.hypot(x2 - x, y2 - y), w = 0.035 + 0.012 * i + 0.006 * Math.sin(t * 6 + i);
      return <mesh key={i} position={[(x + x2) / 2, (y + y2) / 2, zf((x + x2) / 2) - w * 0.4]} rotation={[0, 0, Math.atan2(x2 - x, y - y2)]} material={wet}>
        <cylinderGeometry args={[w, w * 1.05, len + 0.04, 10]} />
      </mesh>;
    })}
    {/* a bead swelling at the lip of the bottom ring, then falling */}
    <mesh position={[0.2, 0.56, zf(0.2) - 0.1]} scale={[0.07, 0.09 + 0.05 * ((t * 1.5) % 1), 0.07]} material={wet}><sphereGeometry args={[1, 14, 10]} /></mesh>
    {[0, 0.5].map(o => {
      const q = (t * 1.5 + o) % 1;
      return <mesh key={o} position={[0.2, 0.5 - 0.3 * q * q, zf(0.2) - 0.12 - 0.05 * q]} scale={[0.045, 0.07 + 0.05 * q, 0.045]} material={wet}><sphereGeometry args={[1, 12, 8]} /></mesh>;
    })}
    {/* a tin pail under the drip, filling up */}
    <group position={[0.2, 0, zf(0.2) - 0.32]}>
      <Tube p={[0, 0.13, 0]} r={0.16} top={0.21} h={0.26} color="#a2adad" />
      <mesh position={[0, 0.26, 0]}><torusGeometry args={[0.21, 0.014, 6, 24]} /><meshStandardMaterial color="#6f7a7a" /></mesh>
      <mesh position={[0, 0.09 + 0.12 * u, 0]} rotation={[-Math.PI / 2, 0, 0]} material={wet}><circleGeometry args={[0.165 + 0.04 * u, 24]} /></mesh>
    </group>
    {/* a sticky puddle spreading at the foot of the tank */}
    <mesh position={[0.45, 0.012, zf(0.4) - 0.25]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 0.7, 1]} material={wet}><circleGeometry args={[0.32, 28]} /></mesh>
  </>;
}

/** the crack under the fresh paint: one jagged split that zig-zags up the plate and opens as it climbs,
 *  a pale scraped edge along it, and a rivet at its top end popping out */
const CRACK: [number, number][] = [[0.15, 1.0], [0.32, 1.45], [0.08, 1.9], [0.36, 2.4], [0.1, 2.85], [0.4, 3.35], [0.16, 3.8], [0.44, 4.3], [0.22, 4.8], [0.5, 5.3], [0.3, 5.8]];
function Crack({ u }: { u: number }) {
  const grow = Math.min(1, 0.25 + u * 1.3), open = Math.min(1, u * 1.6);
  const zf = (x: number) => -Math.sqrt(3.37 ** 2 - x * x) - 0.025;
  const n = CRACK.length - 1, upto = grow * n;
  const top = CRACK[Math.min(n, Math.ceil(upto))];
  const pop = Math.max(0, (u - 0.55) / 0.45);
  return <>
    {CRACK.slice(0, -1).map(([x, y], i) => {
      if (i >= upto) return null;
      const part = Math.min(1, upto - i);
      const [x2b, y2b] = CRACK[i + 1];
      const x2 = x + (x2b - x) * part, y2 = y + (y2b - y) * part;
      const len = Math.hypot(x2 - x, y2 - y);
      const w = (0.03 + 0.07 * open) * (1 - 0.5 * i / n);
      return <group key={i} position={[(x + x2) / 2, (y + y2) / 2, zf((x + x2) / 2)]} rotation={[0, 0, -Math.atan2(x2 - x, y2 - y)]}>
        <Block p={[0, 0, -0.005]} size={[w + 0.03, len + 0.04, 0.012]} color="#8e6a52" />
        <Block p={[0, 0, -0.012]} size={[w, len + 0.03, 0.014]} color="#120905" />
      </group>;
    })}
    {/* the rivet at the crack's tip shears off */}
    <group position={[top[0] + 0.05 + 1.4 * pop, top[1] + 0.15 + 0.6 * pop - 2.5 * pop * pop, zf(top[0]) - 0.04 - 1.2 * pop]} rotation={[pop * 9, 0, pop * 6]}>
      <Blob p={[0, 0, 0]} size={[0.07, 0.07, 0.06]} color="#c1bfb3" />
    </group>
    {pop > 0 && pop < 0.3 && <Blob p={[top[0] + 0.05, top[1] + 0.15, zf(top[0]) - 0.06]} size={[0.22 - 0.5 * pop, 0.22 - 0.5 * pop, 0.08]} color="#f4efe2" />}
  </>;
}

/** rivets sit on two vertical seams off to the sides, so no plate is ever pierced by one */
const SEAM_X = 1.95, SEAM_Z = -Math.sqrt(3.38 ** 2 - SEAM_X ** 2);
const RIVET_Y = [0.6, 1.25, 1.9, 2.55, 3.2, 3.85, 4.5, 5.15, 5.8, 6.45, 7.1];

function Tank({ beat, u }: { beat: BostonBeat; u: number }) {
  const burst = beat === "rupture";
  const painted = beat === "paint" || beat === "paint-detail" || beat === "seam";
  const popping = beat === "rivets";
  // the wall bulges and shivers while the rivets give way
  const bulge = popping ? 1 + 0.035 * u + 0.012 * Math.sin(u * 90) : 1;
  return <group position={[0, 0, 4]}>
    {burst ? <>
      {[-1, 1].map(side =>
        // each half hinges at its foot and peels outward
        <group key={side} position={[side * 0.25, 0, 0]} rotation={[0, 0, -side * 0.42 * Math.min(1, u * 1.6)]}>
          <mesh position={[0, 4.1, 0]} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
            <cylinderGeometry args={[3.3, 3.3, 8.2, 32, 1, true, 0.12, Math.PI - 0.24]} />
            <meshStandardMaterial color={metal} side={THREE.DoubleSide} />
          </mesh>
          {[0.2, 2.6, 5.1, 7.8].map(y => <mesh key={y} position={[0, y, 0]} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
            <cylinderGeometry args={[3.38, 3.38, 0.09, 32, 1, true, 0.12, Math.PI - 0.24]} />
            <meshStandardMaterial color={ink} side={THREE.DoubleSide} />
          </mesh>)}
        </group>,
      )}
      {/* the column of molasses slumping out of the split */}
      <Blob p={[0, 3.6 * (1 - 0.55 * u), 0.2 - 1.5 * u]} size={[2.6 + 1.6 * u, 3.6 * (1 - 0.5 * u), 2.8]} color={syrup} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = i * 0.7, r = 1.2 + 4.5 * u * (0.6 + 0.4 * Math.sin(i * 3.1));
        return <Blob key={i} p={[Math.sin(a) * r * 0.8, 4 + 2.5 * Math.sin(u * 3 + i) * (1 - u), -1 - r * 0.5]} size={[0.25, 0.32, 0.25]} color={foam} />;
      })}
    </> : <group scale={[bulge, 1, bulge]}>
      <Tube p={[0, 4.1, 0]} r={3.35} h={8.2} color={metal} />
      {/* brown paint goes on from the ground up while the man works */}
      {painted && <Tube p={[0, (beat === "paint" ? 0.9 + 3.2 * u : 4.1) / 2 + 0.0, 0]} r={3.37}
        h={beat === "paint" ? 0.9 + 3.2 * u : 8.2} color="#75422d" />}
      {[0.2, 2.6, 5.1, 7.8].map(y => <Tube key={y} p={[0, y, 0]} r={3.42} h={0.09} color={ink} />)}
      {[-1, 1].map(side => RIVET_Y.map((y, i) => {
        const t0 = ((i * 5 + (side > 0 ? 2 : 0)) % 11) / 11 * 0.7;
        const fly = popping ? Math.max(0, u - t0) : 0;
        const out = fly * 9, drop = 14 * fly * fly;
        return <group key={side + ":" + y}>
          <Blob p={[side * (SEAM_X + out * 0.55), y + out * 0.35 - drop, SEAM_Z - out]} size={[0.13, 0.13, 0.11]} color="#c1bfb3" />
          {/* a white puff and a syrup jet where the rivet left */}
          {fly > 0 && fly < 0.18 && <Blob p={[side * SEAM_X, y, SEAM_Z - 0.2]} size={[0.32 - fly, 0.32 - fly, 0.2]} color="#f4efe2" />}
          {fly > 0 && <Blob p={[side * (SEAM_X + 0.15), y - 0.25, SEAM_Z - 0.3 - 0.4 * Math.min(1, fly * 4)]}
            size={[0.07, 0.3 + 0.3 * Math.min(1, fly * 4), 0.07]} color={syrup} />}
        </group>;
      }))}
    </group>}
    {beat === "tank" && <Sign p={[0, 4.4, -3.44]} text="50 FEET" width={2.6} height={0.72} />}
    {beat === "volume" && <Sign p={[0, 4.4, -3.44]} text="8,700,000 L" width={3.0} height={0.82} />}
    {(beat === "leak" || beat === "bucket") && <Trickle u={u} />}
    {beat === "seam" && <Crack u={u} />}
    {beat === "test" && <Sign p={[0, 4.4, -3.44]} text="WATER TEST?" width={2.8} height={0.8} />}
  </group>;
}

const people = {
  worker: { coat: "#345976", hat: "#223a50", trim: "#d9a973", prop: "#bda283" },
  kid: { coat: "#b2783a", hat: "#934735", trim: "#ebc688", prop: "#a2adad" },
  officer: { coat: "#27384e", hat: "#b3392c", trim: "#cfad62", prop: "#c9a46a" },
  boss: { coat: "#4c4654", hat: "#1d1a24", trim: "#e5cfaa", prop: "#dfc39a" },
  lady: { coat: "#8b3a48", hat: "#4a2a1e", trim: "#f0d9b8", prop: "#e8d6a8" },
  judge: { coat: "#1c1b22", hat: "#e9e6de", trim: "#f2efe6", prop: "#7a4a2a" },
};
type Role = keyof typeof people;
type Item = "tin" | "pail" | "brush" | "rope" | "sandwich" | "paper" | "gavel" | "bag" | "none";
/** each regular has one thing you recognise them by */
const SIGNATURE: Record<Role, Item> = { worker: "tin", kid: "pail", boss: "brush", officer: "rope", lady: "sandwich", judge: "gavel" };

/** each regular gets their own face, so they aren't one doll in different jackets:
 *  the worker a dark moustache and heavy brows, the company man grey mutton-chops and a curled moustache,
 *  the kid a ginger fringe, freckles and red cheeks, the lady rouge and a red mouth, the judge white brows and spectacles */
const FACE: Record<Role, { skin: string; brow: string; browW: number; tilt: number }> = {
  worker: { skin: "#e6bf98", brow: "#3a2414", browW: 0.03, tilt: 0 },
  kid: { skin: "#f7dcc0", brow: "#b5602a", browW: 0.018, tilt: -0.15 },
  officer: { skin: "#d6a57c", brow: "#2a1c14", browW: 0.024, tilt: 0.05 },
  boss: { skin: "#f2d6bf", brow: "#9a958c", browW: 0.026, tilt: 0.3 },
  lady: { skin: "#f3d9bc", brow: "#4a2a1e", browW: 0.014, tilt: -0.1 },
  judge: { skin: "#ecd2b8", brow: "#f4f1ea", browW: 0.03, tilt: 0.2 },
};

function Face({ role, alarm }: { role: Role; alarm: boolean }) {
  const f = FACE[role];
  const big = role === "kid" ? 1.2 : 1; // the kid's eyes are bigger
  const browY = alarm ? 1.565 : 1.545;
  return <>
    {[-0.092, 0.092].map(x => <Blob key={x} p={[x, 1.48, -0.245]} size={[0.027 * big, 0.031 * big, 0.021]} color={ink} />)}
    {/* brows: angled in for the smug company man, raised when frightened */}
    {[-1, 1].map(s => <group key={s} position={[s * 0.095, browY, -0.236]} rotation={[0, 0, (alarm ? -0.25 : f.tilt) * -s]}>
      <Block p={[0, 0, 0]} size={[0.085, f.browW, 0.02]} color={f.brow} />
    </group>)}
    <Blob p={[0, 1.42, -0.262]} size={[0.034, 0.042, 0.03]} color={new THREE.Color(f.skin).multiplyScalar(0.88).getStyle()} />
    {/* the big O only when frightened; otherwise a short mouth line */}
    <Blob p={[0, 1.345, -0.25]} size={[alarm ? 0.051 : 0.045, alarm ? 0.061 : 0.012, 0.018]} color={role === "lady" ? "#9e2b2b" : ink} />
    {role === "worker" && <Blob p={[0, 1.385, -0.256]} size={[0.085, 0.024, 0.022]} color="#3a2414" />}
    {role === "boss" && <>
      {/* curled grey moustache and mutton-chop whiskers */}
      {[-1, 1].map(s => <group key={s}>
        <group position={[s * 0.05, 1.385, -0.256]} rotation={[0, 0, s * -0.35]}><Blob p={[0, 0, 0]} size={[0.06, 0.02, 0.02]} color="#bdb8ae" /></group>
        <Blob p={[s * 0.205, 1.4, -0.12]} size={[0.06, 0.12, 0.09]} color="#bdb8ae" />
      </group>)}
    </>}
    {role === "kid" && <>
      {/* ginger fringe under the cap, freckles, red cheeks */}
      {[-0.11, -0.04, 0.04, 0.11].map((x, i) => <Blob key={x} p={[x, 1.6, -0.21]} size={[0.06, 0.05 + 0.012 * (i % 2), 0.04]} color="#c2652c" />)}
      {[-1, 1].map(s => <Blob key={s} p={[s * 0.14, 1.4, -0.205]} size={[0.045, 0.03, 0.015]} color="#e8857a" />)}
      {[[-0.12, 1.44], [-0.155, 1.425], [0.12, 1.44], [0.155, 1.425]].map(([x, y]) => <Blob key={x + ":" + y} p={[x, y, -0.218]} size={[0.008, 0.008, 0.006]} color="#a8562c" />)}
    </>}
    {role === "lady" && [-1, 1].map(s => <Blob key={s} p={[s * 0.14, 1.4, -0.205]} size={[0.045, 0.028, 0.015]} color="#e79a8a" />)}
    {role === "judge" && [-1, 1].map(s => <mesh key={s} position={[s * 0.092, 1.48, -0.262]}>
      <torusGeometry args={[0.045, 0.007, 6, 18]} /><meshStandardMaterial color="#c9a64a" />
    </mesh>)}
  </>;
}

function Person({ at, role, stride = 0, alarm = false, shovel = false, hose = false, item, coat: coatOver, turn = 0, wave = 0 }: {
  at: V3; role: Role; stride?: number; alarm?: boolean; shovel?: boolean; hose?: boolean; item?: Item; coat?: string; turn?: number; wave?: number;
}) {
  const { hat, trim, prop } = people[role];
  const coat = coatOver ?? people[role].coat;
  const it = item ?? SIGNATURE[role];
  const long = role === "judge"; // robe to the floor
  const skirt = role === "lady"; // a calf-length 1919 skirt with stockings and button boots showing
  return <group position={at} rotation={[0, turn, 0]} scale={role === "kid" ? 0.78 : 1}>
    {long ? <>
      <Tube p={[0, 0.42, 0]} r={0.36} top={0.24} h={0.84} color={coat} />
      <Block p={[0, 0.03, -0.12]} size={[0.32, 0.08, 0.2]} color="#30232a" />
    </> : skirt ? <>
      <Tube p={[0, 0.66, 0]} r={0.3} top={0.22} h={0.5} color={coat} />
      <Tube p={[0, 0.43, 0]} r={0.31} h={0.04} color={trim} />
      {[-1, 1].map(side => <group key={side} position={[side * 0.1, 0.42, 0]} rotation={[side * stride, 0, 0]}>
        <Block p={[0, -0.18, 0]} size={[0.1, 0.38, 0.11]} color="#2f2a30" />
        <Block p={[0, -0.37, -0.05]} size={[0.13, 0.1, 0.24]} color="#1e1a1f" />
      </group>)}
    </> : [-1, 1].map(side => <group key={side} position={[side * 0.12, 0.64, 0]} rotation={[side * stride, 0, 0]}>
      <Block p={[0, -0.22, 0]} size={[0.15, 0.49, 0.17]} color={ink} />
      <Block p={[0, -0.52, -0.06]} size={[0.19, 0.16, 0.29]} color="#30232a" />
    </group>)}
    <Blob p={[0, 0.92, 0]} size={[0.35, 0.43, 0.21]} color={ink} />
    <Blob p={[0, 0.93, -0.045]} size={[0.31, 0.40, 0.20]} color={coat} />
    <Block p={[0, 1.16, -0.25]} size={[0.12, 0.23, 0.035]} color={trim} />
    {[0.88, 1.01].map(y => <Blob key={y} p={[0, y, -0.25]} size={[0.032, 0.032, 0.02]} color={trim} />)}
    <Blob p={[0, 1.44, 0]} size={[0.28, 0.31, 0.22]} color={ink} />
    <Blob p={[0, 1.43, -0.042]} size={[0.25, 0.28, 0.21]} color={FACE[role].skin} />
    <Face role={role} alarm={alarm} />
    {role === "boss" ? <>
      {/* top hat */}
      <Tube p={[0, 1.66, 0]} r={0.33} h={0.05} color={hat} />
      <Tube p={[0, 1.88, 0]} r={0.2} top={0.21} h={0.42} color={hat} />
      <Tube p={[0, 1.73, 0]} r={0.205} h={0.06} color="#7a2a2a" />
    </> : role === "officer" ? <>
      {/* rescuer's helmet with a wide back brim */}
      <Blob p={[0, 1.62, 0]} size={[0.27, 0.2, 0.25]} color={hat} />
      <Tube p={[0, 1.58, 0.04]} r={0.36} h={0.04} color={hat} />
      <Block p={[0, 1.7, -0.25]} size={[0.12, 0.12, 0.03]} color="#e8c55a" />
    </> : role === "lady" ? <>
      <Blob p={[0, 1.6, 0.04]} size={[0.27, 0.18, 0.24]} color={hat} />
      <Blob p={[0, 1.66, 0.2]} size={[0.13, 0.12, 0.12]} color={hat} />
    </> : role === "judge" ? <>
      {/* white wig */}
      <Blob p={[0, 1.58, 0.04]} size={[0.31, 0.2, 0.26]} color={hat} />
      {[-1, 1].map(s => <Blob key={s} p={[s * 0.27, 1.36, 0.02]} size={[0.08, 0.17, 0.12]} color={hat} />)}
    </> : <>
      <Tube p={[0, 1.65, 0]} r={0.29} h={0.06} color={hat} />
      <Blob p={[0, 1.71, 0]} size={[0.25, 0.10, 0.2]} color={hat} />
      <Block p={[0, 1.65, -0.185]} size={[0.27, 0.04, 0.27]} color={hat} />
    </>}
    <Blob p={[-0.32, 0.93, -0.14]} size={[0.10, 0.24, 0.11]} color={coat} />
    <group position={[0.32, 1.12, -0.14]} rotation={[-wave, 0, 0]}>
      <Blob p={[0, -0.19, 0]} size={[0.10, 0.24, 0.11]} color={coat} />
    </group>
    {role === "officer" && it === "rope" && <mesh position={[-0.05, 1.0, -0.12]} rotation={[0.3, 0, 0.7]}>
      <torusGeometry args={[0.24, 0.045, 8, 20]} /><meshStandardMaterial color={prop} />
    </mesh>}
    {shovel ? <group position={[0.34, 0.57, -0.3]} rotation={[0, 0, stride + 0.34]}>
      <Block p={[0, 0.16, 0]} size={[0.043, 0.86, 0.043]} color="#a87949" />
      <Blob p={[0, -0.32, 0]} size={[0.13, 0.17, 0.047]} color={metal} />
    </group> : hose ? <group position={[0.33, 0.83, -0.33]} rotation={[Math.PI / 3, 0, -0.2]}>
      <Tube p={[0, 0, 0]} r={0.061} h={0.42} color="#594233" />
      <Tube p={[0, -0.2, 0]} r={0.07} h={0.10} color="#c3a576" />
      {[0.34, 0.58, 0.83, 1].map((d, i) => <Blob key={d} p={[0.04 * Math.sin(i + stride), -d, 0]}
        size={[0.03, 0.14, 0.04]} color="#c5d6cc" />)}
    </group> : <group position={[0.32, 1.12, -0.14]} rotation={[-wave, 0, 0]}><group position={[0, -0.42, -0.08]}>
      {it === "pail" && <>
        <Tube p={[0, -0.12, -0.06]} r={0.14} top={0.19} h={0.28} color={prop} />
        <mesh position={[0, 0.04, -0.06]}><torusGeometry args={[0.16, 0.015, 6, 16, Math.PI]} /><meshStandardMaterial color={ink} /></mesh>
      </>}
      {it === "tin" && <>
        <Block p={[0, -0.08, -0.06]} size={[0.26, 0.16, 0.16]} color="#7d8a8f" />
        <Block p={[0, 0.01, -0.06]} size={[0.27, 0.03, 0.17]} color="#5d686d" />
      </>}
      {it === "brush" && <group rotation={[-0.4, 0, 0]}>
        <Block p={[0, 0.2, -0.06]} size={[0.04, 0.42, 0.04]} color="#a87949" />
        <Block p={[0, 0.46, -0.06]} size={[0.13, 0.13, 0.05]} color="#75422d" />
      </group>}
      {it === "sandwich" && <>
        <Block p={[0, 0.06, -0.08]} size={[0.2, 0.06, 0.14]} color="#e6c48a" />
        <Block p={[0, 0.1, -0.08]} size={[0.21, 0.025, 0.15]} color="#7ba150" />
      </>}
      {it === "bag" && <>
        {/* a paper bag of sweets, top folded over */}
        <Block p={[0, -0.06, -0.08]} size={[0.2, 0.26, 0.13]} color="#d8b98a" />
        <Block p={[0, 0.08, -0.08]} size={[0.21, 0.04, 0.14]} color="#bf9c6c" />
        <Blob p={[0.05, 0.12, -0.08]} size={[0.035, 0.035, 0.035]} color="#d2463a" />
      </>}
      {it === "paper" && <Block p={[0, 0.12, -0.1]} size={[0.36, 0.48, 0.02]} color="#efe7d2" />}
      {it === "gavel" && <group rotation={[0, 0, 0.5]}>
        <Block p={[0, 0.12, -0.06]} size={[0.04, 0.3, 0.04]} color={prop} />
        <Block p={[0, 0.28, -0.06]} size={[0.2, 0.09, 0.09]} color={prop} />
      </group>}
    </group></group>}
  </group>;
}

/** wave cross-section (z forward = toward the lens is negative, y up), as fractions of the height:
 *  the long body behind, rising to a crest, a lip that curls out over the face, a hollow face and a rolling toe */
const PROFILE: [number, number][] = [
  [9.0, 0.62], [5.0, 0.7], [2.4, 0.8], [1.1, 0.92], [0.35, 1.0], [-0.25, 0.98], [-0.62, 0.9], [-0.8, 0.8],
  [-0.66, 0.72], [-0.32, 0.7], [-0.05, 0.6], [0.0, 0.45], [-0.12, 0.3], [-0.42, 0.17], [-0.78, 0.07], [-1.05, 0.0],
];

const ENV = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
/** a soft studio reflection map so the syrup gets real wet highlights (built once) */
function useSyrupEnv() {
  const { gl } = useThree();
  return useMemo(() => {
    const hit = ENV.get(gl);
    if (hit) return hit;
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    ENV.set(gl, tex);
    return tex;
  }, [gl]);
}

function useSyrupMat(color = "#5a2a10", rough = 0.16, painted = false) {
  const env = useSyrupEnv();
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({
    // painted: the colour comes from the sheet's own vertex colours (amber lip, near-black body)
    color: painted ? "#ffffff" : color, vertexColors: painted, roughness: rough, clearcoat: 0.8, clearcoatRoughness: 0.1, metalness: 0,
    envMap: env, envMapIntensity: 0.35, side: THREE.DoubleSide,
  }), [env, color, rough, painted]);
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

/** the molasses front: one glossy, rippling sheet as wide as the street, with a curling lip that drips,
 *  a toe sliding forward over the cobbles, and things being overtaken. Moves toward the lens. */
function Wall({ u, height = 6, z0 = 6, speed = 4, debris = true, t = 0 }: { u: number; height?: number; z0?: number; speed?: number; debris?: boolean; t?: number }) {
  const zf = z0 - speed * u, H = height;
  const mat = useSyrupMat("#ffffff", 0.18, true);
  const dropMat = useSyrupMat("#6a3214", 0.12);
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(PROFILE.map(([z, y]) => new THREE.Vector3(0, y, z)), false, "centripetal");
    const NP = 90, NX = 64, W = 13;
    const pts = curve.getSpacedPoints(NP);
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const dark = new THREE.Color("#3b1a0b"), mid = new THREE.Color("#7a3b17"), amber = new THREE.Color("#c8742f");
    for (let j = 0; j <= NX; j++) {
      const x = -W / 2 + (W * j) / NX;
      for (let i = 0; i <= NP; i++) {
        const p = pts[i], y = p.y * H;
        // the front surges unevenly across the street; the ripples travel up the face
        const lead = 0.35 * Math.sin(x * 0.9 + t * 2.2) + 0.18 * Math.sin(x * 2.3 - t * 3.7);
        const ripple = 0.06 * H * Math.sin(p.y * 14 - t * 9 + x * 0.6) * Math.sin(Math.PI * Math.min(1, p.y * 1.2));
        const face = p.z < 1.2 ? 1 : Math.max(0, 1 - (p.z - 1.2) / 4);
        pos.push(x, y + 0.04 * H * Math.sin(x * 1.7 + t * 4) * p.y, p.z * H * 0.55 + (lead * face + ripple * face) - (p.z < 0 ? 0.0 : 0));
        // amber where the sheet is thin and lit (lip and toe), near black in the deep body
        const c = p.y > 0.86 && p.z < 0.6 ? amber.clone().lerp(mid, (1 - p.y) * 3) : p.z > 2 ? dark : mid.clone().lerp(dark, Math.min(1, Math.abs(p.y - 0.5) * 1.2));
        col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < NX; j++) for (let i = 0; i < NP; i++) {
      const a = j * (NP + 1) + i, b = a + NP + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [H, Math.round(t * 30)]);
  useEffect(() => () => geo.dispose(), [geo]);
  const lipZ = -0.8 * H * 0.55, lipY = 0.78 * H;
  return <group position={[0, 0, zf]}>
    <mesh geometry={geo} material={mat} castShadow receiveShadow />
    {/* a thin wet sheet sliding out ahead of the toe */}
    <mesh position={[0, 0.02, -1.05 * H * 0.55 - 0.6]} rotation={[-Math.PI / 2, 0, 0]} material={mat}>
      <circleGeometry args={[6.4, 40, 0, Math.PI]} />
    </mesh>
    {/* long drips stretching off the lip and falling onto the face */}
    {Array.from({ length: 22 }, (_, i) => {
      const q = (t * 0.9 + i * 0.437) % 1, x = -6 + ((i * 2.71) % 12);
      const len = 0.1 + 0.3 * q;
      return <mesh key={i} position={[x, lipY - 0.2 - 0.55 * H * q * q, lipZ + 0.05 + 0.25 * q]} scale={[0.05 + 0.015 * (i % 3), len, 0.05]} material={dropMat}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>;
    })}
    {/* heavy gobs thrown off the crest ahead of the wave */}
    {Array.from({ length: 12 }, (_, i) => {
      const q = (t * 0.7 + i * 0.29) % 1;
      return <mesh key={i} position={[-5.4 + ((i * 1.93) % 10.8), H * 0.98 + 1.4 * q - 3.2 * q * q, -0.4 * H - 2.6 * q]} scale={[0.1, 0.14, 0.1]} material={dropMat}>
        <sphereGeometry args={[1, 12, 8]} />
      </mesh>;
    })}
    {debris && <>
      {/* a cart rolled up the face, a barrel tumbling at the lip, planks swallowed */}
      <group position={[-2.4, H * 0.55 + 0.3 * Math.sin(u * 5), -0.25 * H]} rotation={[0.5 + u, 0.4, 0.9 + u * 1.5]}>
        <Block p={[0, 0, 0]} size={[1.5, 0.45, 0.9]} color="#8c5a33" />
        {[-0.55, 0.55].map(x => <mesh key={x} position={[x, -0.3, 0.5]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.33, 0.33, 0.07, 14]} /><meshStandardMaterial color={ink} /></mesh>)}
      </group>
      <group position={[2.7, H * 0.86, -0.45 * H]} rotation={[u * 5, 0, 0.4]}><Tube p={[0, 0, 0]} r={0.32} top={0.28} h={0.8} color="#7c5131" /></group>
      {[0, 1, 2].map(i => <group key={i} position={[1 - i * 2.3, H * (0.35 + 0.1 * i), -0.05 * H]} rotation={[0.3 * i, i, 1.2 + u * (2 + i)]}>
        <Block p={[0, 0, 0]} size={[1.6, 0.12, 0.3]} color="#a37a52" />
      </group>)}
    </>}
  </group>;
}

/** an 8 m surveyor's pole: ticks every metre, the number at the top */
function Marker({ p, h = 8 }: { p: V3; h?: number }) {
  return <group position={p}>
    <Block p={[0, h / 2, 0]} size={[0.16, h, 0.16]} color="#efe6cf" />
    {Array.from({ length: h + 1 }, (_, i) => <Block key={i} p={[0.18, i, 0]} size={[i % 2 ? 0.3 : 0.5, 0.07, 0.06]} color="#b3392c" />)}
    {/* the label hangs off the pole's top, toward the middle of the street, clear of the pop-up word */}
    <Block p={[0.55, h - 0.25, 0]} size={[1.1, 0.06, 0.06]} color="#efe6cf" />
    <Sign p={[1.05, h - 0.75, -0.1]} width={1.3} height={0.62} text="8 M" />
  </group>;
}

/** a two-storey shop front standing in the wave's path, for scale */
function Shop({ p }: { p: V3 }) {
  return <group position={p}>
    <Block p={[0, 2.5, 0]} size={[3.4, 5, 2]} color={brick[1]} />
    <Block p={[0, 5.1, 0]} size={[3.6, 0.25, 2.2]} color={ink} />
    <Block p={[0, 1.0, -1.02]} size={[2.6, 1.6, 0.06]} color="#2d3c48" />
    <Block p={[0, 2.05, -1.06]} size={[3.0, 0.4, 0.08]} color="#2b4a3a" />
    {[-0.8, 0.8].map(x => <Block key={x} p={[x, 3.6, -1.02]} size={[0.8, 1.0, 0.06]} color="#273644" />)}
  </group>;
}

function Surge({ u, height = 2.5, start = 4 }: { u: number; height?: number; start?: number }) {
  // low spreading flood (used where the tank lets go)
  return <group position={[0, 0, start - 3.7 * u]}>
    <Blob p={[0, 0.16, 1.5]} size={[4.25, 0.42, 5]} color={syrup} />
    {[-3, -2, -1, 0, 1, 2, 3].map((x, i) => <Blob key={x} p={[x, height * 0.3, Math.sin(i) * 0.16 - 0.3]} size={[1.45, height * 0.55, 1.41]} color={i % 2 ? syrup : "#5e2f1b"} />)}
  </group>;
}

function Waterfront({ dirty, u = 0 }: { dirty: boolean; u?: number }) {
  const clear = dirty ? Math.max(0, (u - 0.55) / 0.45) : 1; // "until summer": the brown lifts in the last beat
  const water = new THREE.Color("#5f4128").lerp(new THREE.Color("#466b77"), clear).getStyle();
  const band = new THREE.Color("#a07a52").lerp(new THREE.Color("#9cc1c9"), clear).getStyle();
  return <>
    {dirty && <>
      {/* moored schooners and a second tug: the whole harbour, not one boat */}
      {[[4.2, 11, -0.3], [-6.5, 14, 0.2], [1.2, 17, 0.1]].map(([x, z, r], i) => <group key={i} position={[x, 0.05 + 0.05 * Math.sin(u * 5 + i), z]} rotation={[0, r, 0]}>
        <Block p={[0, 0.3, 0]} size={[1.6, 0.8, 5.2]} color={["#3a2f2a", "#4b3a2c", "#2d3238"][i]} />
        <Block p={[0, 0.72, 0]} size={[1.65, 0.08, 5.25]} color="#e8dfc8" />
        <Tube p={[0, 3.2, 0.8]} r={0.07} h={5.2} color="#5b3a26" />
        <Tube p={[0, 2.8, -1.2]} r={0.06} h={4.2} color="#5b3a26" />
      </group>)}
      {[[-3.6, 4.6], [1.8, 5.4], [-0.6, 9.0], [3.4, 7.2]].map(([x, z], i) => <group key={i} position={[x, 0.05 + 0.04 * Math.sin(u * 6 + i * 2), z]} rotation={[Math.PI / 2, 0, i]}>
        <Tube p={[0, 0, 0]} r={0.3} top={0.27} h={0.75} color="#7c5131" />
      </group>)}
      {/* brown scum ringing the pilings */}
      {[-5, -3, 3, 5].map(x => <Blob key={x} p={[x, -0.04, 2.6]} size={[0.4, 0.06, 0.4]} color={new THREE.Color("#3e2414").lerp(new THREE.Color("#466b77"), clear).getStyle()} />)}
    </>}
    {/* glossy water with drifting ripple bands, so it reads as water even when it is brown */}
    <mesh position={[0, -0.14, 13]}><boxGeometry args={[66, 0.18, 28]} />
      <meshStandardMaterial color={water} roughness={0.15} metalness={0.25} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <Block key={i} p={[-6 + ((i * 3.7 + u * 1.5) % 14), -0.03, 3.6 + i * 1.3]}
      size={[1.6 + (i % 3) * 0.6, 0.02, 0.07]} color={band} />)}
    <Block p={[0, -0.26, -7]} size={[50, 0.48, 18]} color="#746254" />
    <Block p={[0, -0.02, 1.8]} size={[13, 0.23, 3]} color="#77513b" />
    {[-5, -3, 3, 5].map(x => <Tube key={x} p={[x, 0.12, 2.6]} r={0.16} h={0.8} color="#53382a" />)}
    {/* a harbour tug, side on, bobbing */}
    <group position={[-2.3, 0.05 + 0.06 * Math.sin(u * 6), 7.4]} rotation={[0, 0.5, 0.03 * Math.sin(u * 5)]}>
      <Block p={[0, 0.15, 0]} size={[4.2, 0.75, 1.4]} color="#2d3238" />
      <Block p={[0, 0.5, -0.71]} size={[4.2, 0.12, 0.02]} color="#e8dfc8" />
      <Block p={[-2.15, 0.4, 0]} size={[0.5, 0.4, 1.0]} color="#2d3238" />
      <Block p={[0.3, 0.95, 0]} size={[1.9, 0.75, 1.1]} color="#e8dfc8" />
      {[-0.4, 0.3, 1.0].map(x => <Block key={x} p={[x, 1.0, -0.56]} size={[0.3, 0.26, 0.02]} color="#273644" />)}
      <Tube p={[0.6, 1.75, 0]} r={0.2} h={0.9} color="#b3392c" />
      <Tube p={[0.6, 2.22, 0]} r={0.21} h={0.08} color={ink} />
    </group>
  </>;
}

function Park({ u }: { u: number }) {
  return <>
    <Waterfront dirty={false} u={u} />
    <Block p={[0, 0.01, 0]} size={[13, 0.08, 3.5]} color="#8d9561" />
    {[-2.4, 2.4].map(x => <group key={x} position={[x, 0, 1]}>
      <Tube p={[0, 1.1, 0]} r={0.17} h={2.3} color="#704935" />
      <Blob p={[0, 2.8, 0]} size={[1.1, 1.02, 0.99]} color={x < 0 ? "#566f43" : "#6e844b"} />
    </group>)}
    <Block p={[0, 0.48, 0.7]} size={[1.9, 0.12, 0.45]} color="#774a33" />
    <Block p={[0, 0.78, 0.92]} size={[1.9, 0.32, 0.11]} color="#774a33" />
    {/* the park sign on two posts behind the bench, centred so it always reads whole */}
    {[-0.25, 0.85].map(x => <Block key={x} p={[x, 1.15, 1.75]} size={[0.08, 2.3, 0.1]} color={ink} />)}
    <Sign p={[0.3, 2.22, 1.68]} width={1.25} height={0.34} text="LANGONE PARK" />
    {/* people still use it: a couple sharing a bag of sweets by the bench, a worker strolling past */}
    <Person role="lady" at={[-0.45, 0.06, 0.62]} item="bag" wave={0.6} turn={0.35} />
    <Person role="boss" at={[-1.15, 0.06, 0.75]} item="none" turn={-0.4} wave={0.5 + 0.15 * Math.sin(u * 8)} coat="#5b4a3a" />
    <Person role="worker" at={[1.6 - 2.4 * u, 0.04, 2.2]} stride={0.35 * Math.sin(u * 40)} turn={Math.PI / 2} />
  </>;
}

/** the kitchen-table demo for line 10: a jug pours a thin, slow ribbon into a bowl (we think syrup is slow);
 *  then the cold sets in, the thermometer frosts over and the pool stiffens until a spoon stands up in it */
function Explainer({ beat, u, t }: { beat: BostonBeat; u: number; t: number }) {
  const cold = beat === "cold" || beat === "thick";
  const wet = useSyrupMat("#4a2210", beat === "thick" ? 0.45 : cold ? 0.3 : 0.12);
  const env = useSyrupEnv();
  const bowl = useMemo(() => new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(0.17, 0), new THREE.Vector2(0.2, 0.02), new THREE.Vector2(0.34, 0.12),
    new THREE.Vector2(0.43, 0.28), new THREE.Vector2(0.45, 0.3), new THREE.Vector2(0.42, 0.29), new THREE.Vector2(0.32, 0.13), new THREE.Vector2(0.18, 0.04), new THREE.Vector2(0, 0.04),
  ], 40), []);
  useEffect(() => () => bowl.dispose(), [bowl]);
  const T = 0.6; // table top
  // the pool fills slowly while pouring, and is full once it is cold
  const level = beat === "drip" ? 0.08 + 0.1 * u : 0.2;
  const poolR = 0.2 + level * 0.95;
  const frost = beat === "cold" ? u : beat === "thick" ? 1 : 0;
  return <>
    <Block p={[0, T - 0.08, 0]} size={[3.5, 0.16, 1.55]} color="#8f5638" />
    {[-1.3, 1.3].map(x => <Block key={x} p={[x, (T - 0.16) / 2, 0]} size={[0.17, T - 0.16, 1.2]} color="#65402f" />)}
    <mesh geometry={bowl} position={[0, T, 0]} castShadow receiveShadow>
      <meshPhysicalMaterial color="#eae2cf" roughness={0.3} clearcoat={0.6} envMap={env} envMapIntensity={0.6} side={THREE.DoubleSide} />
    </mesh>
    <Block p={[0, T + 0.2, -0.43]} size={[0.5, 0.03, 0.01]} color="#3f6a8a" />
    {/* the syrup in the bowl */}
    <mesh position={[0, T + 0.04 + level, 0]} rotation={[-Math.PI / 2, 0, 0]} material={wet}>
      <circleGeometry args={[poolR, 40]} />
    </mesh>
    {beat === "drip" && <>
      {/* the slow coil piling up where the ribbon lands */}
      {[0, 1, 2].map(i => <mesh key={i} position={[0.02, T + 0.05 + level + 0.025 * i, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.6]} material={wet}>
        <torusGeometry args={[0.06 - 0.015 * i, 0.022, 10, 24]} />
      </mesh>)}
      {/* a hand tipping a stoneware jug */}
      <group position={[-0.32, T + 0.95, 0]} rotation={[0, 0, -1.15 - 0.08 * u]}>
        <Tube p={[0, 0, 0]} r={0.16} top={0.12} h={0.42} color="#7a4e36" />
        <Tube p={[0, 0.22, 0]} r={0.13} h={0.04} color="#c9b092" />
        <mesh position={[-0.17, 0.02, 0]}><torusGeometry args={[0.09, 0.025, 8, 16]} /><meshStandardMaterial color="#7a4e36" /></mesh>
        <Blob p={[-0.24, 0.0, 0.0]} size={[0.07, 0.09, 0.08]} color="#f1d8b9" />
        <group position={[-0.32, -0.08, 0]} rotation={[0, 0, 0.9]}><Block p={[0, -0.25, 0]} size={[0.16, 0.5, 0.16]} color="#345976" /></group>
      </group>
      {/* the ribbon: thin, steady, slightly wavering, from the lip to the pool */}
      {(() => {
        const top: V3 = [-0.11, T + 1.13, 0], bot: V3 = [0.02, T + 0.06 + level, 0];
        const len = top[1] - bot[1];
        return Array.from({ length: 14 }, (_, i) => {
          const q = (i + 0.5) / 14, w = 0.012 * Math.sin(q * 9 - t * 3) * q;
          return <mesh key={i} position={[top[0] + (bot[0] - top[0]) * q * q + w, top[1] - len * q, 0]} material={wet}>
            <cylinderGeometry args={[0.016 - 0.006 * q, 0.016 - 0.006 * q, len / 14 + 0.04, 8]} />
          </mesh>;
        });
      })()}
    </>}
    {cold && <>
      {/* a big thermometer, its column sinking and frost creeping over it */}
      <group position={[-0.78, T, 0.15]}>
        <Block p={[0, 0.55, 0.03]} size={[0.3, 1.1, 0.05]} color="#eee0bc" />
        <Tube p={[0, 0.1, -0.02]} r={0.07} h={0.12} color="#b3392c" />
        <Block p={[0, 0.16 + 0.38 * (beat === "cold" ? 1 - 0.75 * u : 0.25) / 2, -0.02]} size={[0.04, 0.38 * (beat === "cold" ? 1 - 0.75 * u : 0.25), 0.02]} color="#b3392c" />
        {Array.from({ length: 9 }, (_, i) => <Block key={i} p={[0.09, 0.22 + i * 0.1, -0.01]} size={[0.06, 0.012, 0.01]} color={ink} />)}
        <Sign p={[0, 1.22, 0]} width={0.5} height={0.18} text="COLD" />
        {Array.from({ length: 16 }, (_, i) => i / 16 < frost && <Blob key={i} p={[-0.13 + ((i * 0.37) % 0.26), 0.15 + ((i * 0.61) % 1) * 0.9, -0.03]} size={[0.035, 0.035, 0.012]} color="#f6fbff" />)}
      </group>
      {/* frost on the bowl's rim */}
      {Array.from({ length: 14 }, (_, i) => i / 14 < frost && <Blob key={i} p={[0.45 * Math.sin(i * 0.45 + 2.2), T + 0.3, -0.45 * Math.abs(Math.cos(i * 0.45 + 2.2))]} size={[0.035, 0.022, 0.03]} color="#f6fbff" />)}
      {/* the surface wrinkles as it stiffens */}
      {[0, 1, 2, 3].map(i => <mesh key={i} position={[0.05 * (i - 1.5), T + 0.25, 0.04 * (i % 2)]} rotation={[-Math.PI / 2, 0, i]} scale={[1, 1, 0.4]} material={wet}>
        <torusGeometry args={[0.1 + 0.07 * i, 0.012 * frost, 6, 24]} />
      </mesh>)}
    </>}
    {beat === "thick" && <group position={[0.04, T + 0.24, 0]} rotation={[0.02 * Math.sin(t * 6) * (1 - u), 0, 0.06]}>
      {/* the spoon stands up on its own */}
      <Block p={[0, 0.3, 0]} size={[0.035, 0.6, 0.02]} color="#c8c9c2" />
      <Blob p={[0, 0.0, 0]} size={[0.07, 0.1, 0.03]} color="#c8c9c2" />
      <mesh position={[0, 0.03, 0]} material={wet}><cylinderGeometry args={[0.05, 0.08, 0.06, 16]} /></mesh>
    </group>}
  </>;
}

/** "crews washed the streets with salt water": a fireman's hose from a hydrant throws a real jet onto the brown street,
 *  the cobbles come up clean and wet behind it, a second man broom-sweeps the brown wash into a drain */
function Wash({ u, t }: { u: number; t: number }) {
  // matte materials: a glossy env-mapped sheet goes white at this grazing angle
  const muck = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a2c12", roughness: 0.55 }), []);
  const clean = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6f6d68", roughness: 0.35 }), []);
  useEffect(() => () => { muck.dispose(); clean.dispose(); }, [muck, clean]);
  const N: V3 = [-0.2, 0.92, 0.55];
  // the jet sweeps slowly across the street
  const I: V3 = [0.15 + 0.35 * Math.sin(u * 2.4), 0, -0.45];
  const jet = (s: number): V3 => [N[0] + (I[0] - N[0]) * s, N[1] + (I[1] - N[1]) * s + 0.35 * 4 * s * (1 - s), N[2] + (I[2] - N[2]) * s];
  const drain: V3 = [0.8, 0, -0.7];
  return <>
    {/* the street still under brown syrup, and the strip already washed */}
    <mesh position={[0, 0.012, 1]} rotation={[-Math.PI / 2, 0, 0]} material={muck}><planeGeometry args={[7, 7]} /></mesh>
    <mesh position={[-0.35, 0.02, -0.6]} rotation={[-Math.PI / 2, 0, 0.25]} scale={[1, 0.55 + 0.35 * u, 1]} material={clean}><circleGeometry args={[1.05, 32]} /></mesh>
    {Array.from({ length: 10 }, (_, i) => <Block key={i} p={[-1.2 + (i % 5) * 0.32, 0.024, -0.95 + Math.floor(i / 5) * 0.32]} size={[0.28, 0.01, 0.28]} color="#76746e" />)}
    {/* hydrant and the hose snaking to the man */}
    <group position={[-0.95, 0, 2.3]}>
      <Tube p={[0, 0.35, 0]} r={0.14} h={0.7} color="#b3392c" />
      <Blob p={[0, 0.72, 0]} size={[0.15, 0.1, 0.15]} color="#b3392c" />
      <Tube p={[0.15, 0.45, 0]} r={0.05} h={0.12} color="#8a2a20" />
    </group>
    {[[-0.85, 2.25], [-0.55, 1.8], [-0.75, 1.3], [-0.45, 0.9], [-0.3, 0.7]].slice(0, -1).map(([x, z], i) => {
      const [x2, z2] = [[-0.55, 1.8], [-0.75, 1.3], [-0.45, 0.9], [-0.3, 0.7]][i];
      return <mesh key={i} position={[(x + x2) / 2, 0.05 + (i === 3 ? 0.25 : 0), (z + z2) / 2]} rotation={[Math.PI / 2, 0, -Math.atan2(x2 - x, z2 - z)]}>
        <cylinderGeometry args={[0.05, 0.05, Math.hypot(x2 - x, z2 - z) + 0.05, 8]} /><meshStandardMaterial color="#3f3a2b" />
      </mesh>;
    })}
    {/* the hoseman braced, holding the brass nozzle with both hands */}
    <Person role="officer" at={[-0.42, 0, 0.78]} turn={-0.55} item="none" wave={1.0} stride={0.12} />
    <group position={N} rotation={[0, 0, 0]}>
      <mesh rotation={[0, 0, 0]} position={[0, 0, 0]}><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#c9a14a" metalness={0.6} roughness={0.3} /></mesh>
    </group>
    {/* the jet: a solid white-blue arc that breaks into spray, and the splash where it hits */}
    {Array.from({ length: 44 }, (_, i) => {
      const s = ((i + (t * 8) % 1) / 44);
      const p = jet(s);
      return <mesh key={i} position={p} scale={[0.045 + 0.03 * s, 0.045 + 0.03 * s, 0.045 + 0.03 * s]}>
        <sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#e3f3fa" transparent opacity={0.85} roughness={0.1} />
      </mesh>;
    })}
    {Array.from({ length: 14 }, (_, i) => {
      const q = (t * 2.2 + i * 0.37) % 1, a = i * 2.4;
      return <mesh key={i} position={[I[0] + Math.cos(a) * 0.5 * q, 0.04 + 0.5 * q - 0.7 * q * q, I[2] + Math.sin(a) * 0.35 * q]} scale={[0.03, 0.03, 0.03]}>
        <sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#f2fbff" transparent opacity={1 - q} />
      </mesh>;
    })}
    <mesh position={[I[0], 0.03, I[2]]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.28, 24]} /><meshStandardMaterial color="#e7f3f5" transparent opacity={0.7} /></mesh>
    {/* brown wash running toward the drain */}
    {Array.from({ length: 12 }, (_, i) => {
      const q = (t * 0.8 + i / 12) % 1;
      return <mesh key={i} position={[I[0] + (drain[0] - I[0]) * q, 0.03, I[2] + (drain[2] - I[2]) * q + 0.05 * Math.sin(i * 3)]} rotation={[-Math.PI / 2, 0, 0.6]} scale={[0.14, 0.06, 1]}>
        <circleGeometry args={[1, 14]} /><meshStandardMaterial color={i % 3 ? "#7a4a26" : "#d9c7a6"} roughness={0.2} />
      </mesh>;
    })}
    <group position={drain}>
      <Block p={[0, 0.02, 0]} size={[0.5, 0.03, 0.32]} color="#1c1c20" />
      {[-0.16, -0.08, 0, 0.08, 0.16].map(x => <Block key={x} p={[x, 0.04, 0]} size={[0.025, 0.02, 0.3]} color="#5a5a60" />)}
    </group>
    {/* the sweeper, broom down, pushing it all to the drain */}
    <Person role="worker" at={[0.62, 0, 0.55]} turn={0.6} item="none" wave={0.7} coat="#5a6f3a" />
    <group position={[0.62, 0, 0.55]} rotation={[0, 0.6, 0]}>
      <group position={[0.22, 0.95, -0.28]} rotation={[-0.75, 0, 0.25 * Math.sin(t * 5)]}>
        <Block p={[0, -0.5, 0]} size={[0.035, 1.1, 0.035]} color="#a87949" />
        <Block p={[0, -1.06, 0]} size={[0.42, 0.1, 0.12]} color="#5b3a26" />
        {Array.from({ length: 8 }, (_, i) => <Block key={i} p={[-0.18 + i * 0.05, -1.15, 0]} size={[0.02, 0.1, 0.06]} color="#d2b779" />)}
      </group>
    </group>
  </>;
}

/** a 1919 kitchen behind the tabletop demo: papered wall, wainscot, a frosty window, a shelf */
function Kitchen() {
  return <>
    <Block p={[0, 3, 2.8]} size={[16, 7, 0.25]} color="#d9c39a" />
    {Array.from({ length: 12 }, (_, i) => <Block key={i} p={[-7.15 + i * 1.3, 3.6, 2.66]} size={[0.06, 5.6, 0.02]} color="#c4a97c" />)}
    <Block p={[0, 0.68, 2.62]} size={[16, 1.35, 0.13]} color="#7d5a3f" />
    <Block p={[0, 1.4, 2.54]} size={[16, 0.13, 0.18]} color="#4f3a2c" />
    <group position={[1.9, 2.5, 2.6]}>
      <Block p={[0, 0, 0]} size={[1.5, 1.6, 0.06]} color="#cfe0ea" />
      <Block p={[0, 0, -0.04]} size={[1.66, 0.1, 0.06]} color="#f2ece0" />
      <Block p={[0, 0, -0.04]} size={[0.1, 1.76, 0.06]} color="#f2ece0" />
      <Block p={[0, -0.85, -0.12]} size={[1.8, 0.1, 0.25]} color="#f2ece0" />
    </group>
    <Block p={[-1.9, 2.4, 2.5]} size={[1.6, 0.08, 0.35]} color="#6b4a33" />
    {[-2.4, -1.9, -1.4].map((x, i) => <Tube key={x} p={[x, 2.62, 2.5]} r={0.11} h={0.36 - i * 0.05} color={["#9c4a3a", "#3f6a5a", "#c8a24a"][i]} />)}
  </>;
}

const focus: Record<BostonBeat, V3> = {
  wave: [0, 0, -1.6], lunch: [0, 0, 0], tank: [0, 1.55, 3.4], volume: [0, 0.9, 0.6],
  leak: [-0.2, 0, 0.3], bucket: [-0.1, 0, 0.3], paint: [0, 0, 0.25],
  "paint-detail": [0, 0, 0.25], seam: [-0.4, 0.4, 0.4], clock: [0, -0.11, 0.28], rivets: [0, 0.9, 0.6], rupture: [0, 0.5, 3],
  crest: [0, 0, -1.2], rush: [0, 0, -0.5], street: [0, 0, -1.2], wreck: [0, 0.55, 3.4], train: [0.45, 3.0, 2.1],
  drip: [-0.08, -0.3, 0], mass: [0, 0.3, 0], cold: [-0.28, -0.34, 0], thick: [0, -0.68, 0],
  rescue: [0, 0, 0], trapped: [0, -0.2, 0], cleanup: [0, -0.03, 0], wash: [0, -0.14, 0], harbor: [-2.3, 0, 6.6],
  court: [0, 0.3, 0.6], blame: [-0.85, 0, 0.36], test: [0, 0.9, 0.6], verdict: [-0.3, 0.45, 1.6], park: [0, 0, 0.87], heat: [0, 0.1, 1.1],
};

const MASS = { z0: 17, speed: 19 };
const LAMPS: [number, number][] = [[-3.7, 9], [3.7, 6], [-3.7, 3.5], [3.7, 0.5], [-3.7, -2]];

function Set({ beat, u, frame }: { beat: BostonBeat; u: number; frame: number }) {
  const t = frame / 30;
  const harbor = beat === "harbor" || beat === "cleanup";
  const park = beat === "park" || beat === "heat";
  const table = beat === "drip" || beat === "cold" || beat === "thick";
  const court = beat === "court" || beat === "blame" || beat === "verdict";
  const wave = beat === "wave" || beat === "crest" || beat === "rush" || beat === "street" || beat === "mass";
  const tank = ["tank", "volume", "leak", "bucket", "paint", "paint-detail", "seam", "rivets", "rupture", "test"].includes(beat);
  const wreck = beat === "wreck" || beat === "train";
  const stranded = beat === "rescue" || beat === "trapped";
  const run = (k: number) => 0.5 * Math.sin(frame * 0.5 + k);
  return <>
    {!harbor && !park && <Block p={[0, -0.15, 3]} size={[62, 0.3, 75]} color={court ? "#855d48" : "#9f8b76"} />}
    {!table && !harbor && !park && !court && <>
      <Facades wreck={wreck} />
      {[-6, -2.3, 2.1, 6].map((x, i) => <group key={x}>
        <Block p={[x, 1.9 + i % 2 * 0.7, 18.7]} size={[3.45, 3.8 + i % 2 * 1.4, 2.8]} color={brick[i % 3]} />
        <Block p={[x, 4.04 + i % 2 * 1.4, 18.7]} size={[3.65, 0.44, 3.0]} color={ink} />
        {[-0.9, 0.9].map(offset => <Block key={offset} p={[x + offset, 2.6, 17.27]}
          size={[0.62, 0.85, 0.11]} color={metal} />)}
      </group>)}
    </>}
    {harbor && <Waterfront dirty u={u} />}
    {park && <Park u={u} />}
    {beat === "heat" && <>
      <Person role="kid" at={[-0.12, 0.06, 0.05]} item="none" />
      {/* the sweet smell drifting off the pavement */}
      {[0, 1, 2, 3, 4].map(i => { const q = (u * 1.2 + i * 0.2) % 1; return <Blob key={i} p={[-0.6 + i * 0.3 + 0.1 * Math.sin(q * 6), 0.2 + 1.8 * q, 0.4]} size={[0.035, 0.1, 0.035]} color="#f0d2a0" />; })}
    </>}
    {tank && <Tank beat={beat} u={u} />}
    {wreck && <Rail damage />}
    {wreck && <Blob p={[0, 0.05, 4]} size={[6, 0.35, 12]} color={syrup} />}
    {beat === "wreck" && [-2.2, -1.6, -0.75, 0.4, 1.1, 1.95, 2.6].map((x, i) =>
      <group key={x} position={[x, 0.3, 1 + i % 3 * 0.7]} rotation={[0.45, i * 0.52, -0.3]}>
        <Block p={[0, 0, 0]} size={[0.94, 0.62, 0.83]} color={brick[i % 3]} />
      </group>,
    )}
    {/* the wave in four different set-ups */}
    {beat === "wave" && <>
      <Wall u={u} t={t} height={6.2} z0={4.5} speed={2.6} />
      <Person role="worker" at={[0.15, 0, -0.6 - 1.4 * u]} alarm stride={run(0)} />
    </>}
    {beat === "crest" && <>
      {/* "eight metres high": from the cobbles, the wave towers over a two-storey shop and an 8 m pole */}
      <Wall u={u} t={t} height={8.6} z0={9.5} speed={1.6} />
      <Shop p={[1.9, 0, 4.2]} />
      <Marker p={[-1.7, 0, 4.6]} />
      <Person role="worker" at={[-0.4, 0, 1.6 - 2.2 * u]} alarm stride={run(4)} item="none" coat="#5a6f3a" />
      <Person role="lady" at={[0.7, 0, 2.6 - 2.0 * u]} alarm item="none" />
    </>}
    {beat === "rush" && <>
      <Wall u={u} t={t} height={4.2} z0={5} speed={3.5} />
      <Person role="lady" at={[-0.9, 0, -0.4 - 1.6 * u]} alarm item="none" />
      <Person role="kid" at={[0.5, 0, -0.9 - 1.8 * u]} alarm stride={run(1)} item="none" />
      <Person role="boss" at={[1.6, 0, 0.2 - 1.3 * u]} alarm stride={run(2)} item="none" />
    </>}
    {beat === "street" && <>
      <Wall u={u} t={t} height={5.4} z0={4} speed={4.5} />
      {/* a horse-cart caught in the open */}
      <group position={[-1.4, 0, -0.2 - 1.2 * u]} rotation={[0, 0.3, 0]}>
        <Block p={[0, 0.7, 0]} size={[1.4, 0.4, 2.2]} color="#8c5a33" />
        {[-0.75, 0.75].map(x => <mesh key={x} position={[x, 0.4, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.4, 0.4, 0.07, 14]} /><meshStandardMaterial color={ink} /></mesh>)}
        <Block p={[0, 0.9, -1.8]} size={[0.5, 0.7, 1.4]} color="#5b3a26" />
        <Block p={[0, 1.35, -2.6]} size={[0.3, 0.6, 0.4]} color="#5b3a26" />
      </group>
      <Person role="worker" at={[0.3, 0, -0.6 - 1.2 * u]} alarm stride={run(3)} item="none" coat="#5a6f3a" />
    </>}
    {beat === "mass" && <>
      {/* "moves fast": from the pavement, the front races down the street toward us; lamp posts snap and a wagon is flipped as it arrives */}
      <Wall u={u} t={t} height={5.6} z0={MASS.z0} speed={MASS.speed} debris={false} />
      {LAMPS.map(([x, z], i) => {
        const toe = MASS.z0 - MASS.speed * u - 3.2, hit = Math.max(0, Math.min(1, (z - toe) / 1.6));
        const carry = Math.max(0, z - toe - 1.2) * 0.85;
        return <group key={i} position={[x, -0.6 * hit * hit, z - carry]} rotation={[-1.35 * hit, 0, (i % 2 ? 0.3 : -0.3) * hit]}>
          <Block p={[0, 1.6, 0]} size={[0.1, 3.2, 0.1]} color={ink} />
          <Block p={[0, 3.25, 0]} size={[0.3, 0.38, 0.3]} color="#e8d9a8" />
          <Block p={[0, 3.48, 0]} size={[0.38, 0.08, 0.38]} color={ink} />
        </group>;
      })}
      {(() => {
        const z = 3, toe = MASS.z0 - MASS.speed * u - 3.2, hit = Math.max(0, Math.min(1, (z - toe) / 2.2));
        return <group position={[1.5, 0.1 + 2.6 * hit, z - Math.max(0, z - toe - 0.8) * 0.9]} rotation={[-2.6 * hit, 0.4, 0.8 * hit]}>
          <Block p={[0, 0.7, 0]} size={[1.4, 0.4, 2.2]} color="#8c5a33" />
          {[-0.75, 0.75].map(x => <mesh key={x} position={[x, 0.4, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.4, 0.4, 0.07, 14]} /><meshStandardMaterial color={ink} /></mesh>)}
        </group>;
      })()}
      {/* speed streaks of spray thrown ahead of the lip */}
      {Array.from({ length: 16 }, (_, i) => {
        const zf = MASS.z0 - MASS.speed * u, q = (u * 5 + i * 0.173) % 1;
        return <mesh key={i} position={[-4 + ((i * 2.37) % 8.5), 1.5 + ((i * 1.31) % 4.2), zf - 2.4 - 4 * q]}>
          <boxGeometry args={[0.04, 0.04, 1.6 + (i % 3) * 0.6]} /><meshStandardMaterial color={i % 2 ? "#c8742f" : "#f1e2c4"} transparent opacity={0.65 * (1 - q)} />
        </mesh>;
      })}
    </>}
    {beat === "rupture" && <Surge u={u} height={0.55 + 2.4 * u} start={2.5} />}
    {beat === "rupture" && <>
      <Person role="worker" at={[-1.6, 0, -0.6 - 1.5 * u]} alarm stride={run(0)} />
      <Person role="lady" at={[1.8, 0, -0.2 - 1.3 * u]} alarm item="none" />
    </>}
    {beat === "lunch" && <>
      {/* a warm noon: coats open, sandwiches out, a pushcart, the date on the board */}
      <Person role="worker" at={[-0.54, 0, 0.15]} wave={0.9 + 0.2 * Math.sin(frame * 0.2)} />
      <Person role="kid" at={[0.54, 0, 0.28]} item="none" stride={0.3 * Math.sin(frame * 0.3)} />
      <Person role="lady" at={[1.3, 0, 0.9]} wave={0.8} />
      <Person role="worker" at={[-1.5, 0, 1.3]} coat="#6b4b34" item="sandwich" wave={0.7 + 0.2 * Math.sin(frame * 0.17)} />
      <Person role="boss" at={[2.3, 0, 2.4]} item="none" turn={-0.4} />
      <Person role="worker" at={[-2.6, 0, 3.2]} coat="#3d5d4a" item="sandwich" wave={0.8} turn={0.5} />
      <group position={[-0.6, 0, 2.6]}>
        <Block p={[0, 0.75, 0]} size={[1.8, 0.7, 0.9]} color="#a3503a" />
        {[-0.7, 0.7].map(x => <mesh key={x} position={[x, 0.38, -0.46]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.36, 0.36, 0.06, 14]} /><meshStandardMaterial color={ink} /></mesh>)}
        <Tube p={[0, 1.6, 0]} r={0.04} h={1.4} color={ink} />
        <Tube p={[0, 2.35, 0]} r={1.1} top={0.05} h={0.45} color="#e9d6a6" />
      </group>
      <group position={[1.7, 0, 0.1]}>
        <Block p={[0, 0.7, 0.05]} size={[0.07, 1.4, 0.07]} color={ink} />
        <Sign p={[0, 1.55, 0]} width={1.3} height={0.42} text="JAN 15, 1919" />
      </group>
    </>}
    {beat === "test" && <>
      <group position={[0.62, 0.56, 0.23]}>
        <Tube p={[0, 0, 0]} r={0.09} h={1.05} color="#807465" />
        <Block p={[-0.14, 0.48, 0]} size={[0.37, 0.13, 0.13]} color={metal} />
        <Tube p={[0.08, 0.64, 0]} r={0.17} h={0.052} color="#965238" />
      </group>
      <Person role="boss" at={[-0.6, 0, 0.1]} item="paper" wave={0.6} />
    </>}
    {beat === "leak" && <Person role="kid" at={[-0.9 + 0.6 * u, 0, 0.0]} stride={0.3 * Math.sin(frame * 0.35)} turn={-0.6} />}
    {beat === "bucket" && <>
      <Person role="kid" at={[0.05, 0, 0.32]} wave={0.5} />
      <Person role="kid" at={[-0.85, 0, 0.6]} coat="#4f7a5a" turn={0.4} />
    </>}
    {(beat === "paint" || beat === "paint-detail") && <>
      <Person role="boss" at={[-0.25, 0, 0.3]} wave={1.2 + 0.5 * Math.sin(frame * 0.4)} />
      <Tube p={[0.62, 0.19, 0.28]} r={0.24} h={0.38} color={syrup} />
    </>}
    {beat === "seam" && <Person role="boss" at={[-1.1 - 0.8 * u, 0, -0.1]} turn={Math.PI / 2} stride={0.3 * Math.sin(frame * 0.3)} />}
    {beat === "volume" && <>
      <Person role="worker" at={[-0.9, 0, -0.2]} turn={0.3} />
      <Person role="kid" at={[0.6, 0, -0.5]} />
    </>}
    {beat === "rivets" && <>
      <Person role="worker" at={[-1.2, 0, -0.6]} alarm turn={0.2} />
      <Person role="lady" at={[1.0, 0, -0.9]} alarm item="none" turn={-0.2} />
    </>}
    {beat === "clock" && <Clock />}
    {table && <>
      <Kitchen />
      <Explainer beat={beat} u={u} t={t} />
    </>}
    {stranded && <>
      <Blob p={[0, 0.13, 1.6]} size={[5.6, 0.48, 6]} color={syrup} />
      {/* wreckage poking out of the syrup */}
      {[[-1.6, 1.4, 0.7], [1.5, 2.2, -0.5], [0.4, 3.2, 0.2]].map(([x, z, r], i) =>
        <group key={i} position={[x, 0.4, z]} rotation={[0.6, r, 0.4]}><Block p={[0, 0, 0]} size={[1.8, 0.14, 0.3]} color="#8b6a48" /></group>)}
      <Person role="worker" at={[beat === "trapped" ? 0 : 0.47, -0.42, 0.24]} alarm wave={1.5} />
      {beat === "rescue" && <>
        <Person role="officer" at={[-0.5, -0.12, -0.1]} stride={0.22 * Math.sin(frame * 0.11)} wave={0.9} />
        {/* the rope between rescuer and the man stuck */}
        <Block p={[0, 0.95, 0.05]} size={[0.75, 0.03, 0.03]} color="#c9a46a" />
        {[[-1.6, 2.6], [1.7, 3.4], [-2.6, 4.6], [2.4, 1.6], [0.9, 5.2]].map(([x, z], i) =>
          <Person key={i} role={i % 2 ? "officer" : "worker"} at={[x, -0.45, z]} alarm={i % 2 === 0} wave={i % 2 ? 0.4 : 1.4} coat={i % 2 ? undefined : ["#5a6f3a", "#6b4b34", "#3d5d4a"][i % 3]} item={i % 2 ? "rope" : "none"} />)}
      </>}
      {beat === "trapped" && <Person role="lady" at={[-0.9, -0.5, 0.8]} alarm item="none" wave={1.3} />}
    </>}
    {beat === "wash" && <Wash u={u} t={t} />}
    {beat === "cleanup" && <Person role="worker" at={[0, 0, 0.2]} shovel stride={0.25 * Math.sin(frame * 0.14)} />}
    {court && <>
      {/* panelled courtroom: raised bench with the judge, the company's table, the press */}
      <Block p={[0, 2.7, 3]} size={[12, 5.4, 0.5]} color="#ad8a66" />
      {[-2.4, -1.2, 0, 1.2, 2.4].map(x => <Block key={x} p={[x, 1.9, 2.71]} size={[0.14, 3.8, 0.15]} color="#86674e" />)}
      <Block p={[0, 0.85, 2.0]} size={[3.4, 1.7, 0.8]} color="#5a382e" />
      <Block p={[0, 1.72, 1.62]} size={[3.6, 0.1, 0.4]} color="#3b241d" />
      <Person role="judge" at={[0, 0.9, 2.5]} wave={beat === "verdict" ? 0.8 + 0.6 * Math.max(0, Math.sin(u * 12)) : 0} item="gavel" />
      <Block p={[0, 0.56, 0.9]} size={[2.75, 1.12, 0.65]} color="#6a4434" />
      <Sign p={[1.0, 0.87, 0.565]} width={0.98} height={0.3} text="HEARING" />
      <Person role="boss" at={[-0.55, 0, 0.36]} item={beat === "blame" ? "paper" : "none"} wave={beat === "blame" ? 1.0 : 0}
        turn={beat === "verdict" ? 0.55 : 0} alarm={beat === "verdict" && u > 0.5} />
      {beat === "blame" && <group position={[-1.15, 0, 0.15]}>
        {/* the company's story, pinned up on an easel for the press */}
        <Block p={[0, 0.6, 0.06]} size={[0.06, 1.2, 0.06]} color={ink} />
        <Block p={[0, 1.25, 0.04]} size={[1.0, 0.42, 0.04]} color="#efe7d2" />
        <Sign p={[0, 1.25, 0.01]} width={0.94} height={0.32} text="ANARCHISTS?" />
      </group>}
      {beat === "verdict" && <Sign p={[0, 3.05, 2.6]} width={1.45} height={0.42} text="COMPANY LIABLE" />}
      <Person role="lady" at={[2.1, 0, -0.4]} item="paper" turn={-0.5} />
    </>}
  </>;
}

const WAVE_BEATS = new globalThis.Set<BostonBeat>(["wave", "crest", "rush", "street", "mass"]);
const LATE = new globalThis.Set<BostonBeat>(["cleanup", "wash", "harbor", "park", "heat"]);

export function Boston({ plans }: { plans: Planned[] }) {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const { k, p, u } = at(plans, frame);
  const beat = k.boston ?? "tank";
  // "mass" keeps the lens a few metres ahead of the moving front
  const c = camFor(k, focus[beat], u, frame / 30);
  if (beat === "mass") {
    // a fixed lens on the left pavement, panning to keep the front in frame as it races toward us
    const zf = MASS.z0 - MASS.speed * u;
    c.pos = [-4.4, 1.25 + 0.05 * Math.sin(frame * 1.7) * u, -6.5];
    c.look = [0.4, 2.3, Math.max(-2, zf - 1)];
    c.fov = 64;
    c.roll = 0.03 * Math.sin(frame * 1.3) * u;
  }
  const cam = camera as THREE.PerspectiveCamera;
  if (beat === "verdict") {
    // company man waist-up in the foreground, the judge and the verdict board above him, all in one frame
    c.pos = [-2.3 + 0.12 * u, 1.35, -2.6 + 0.3 * u];
    c.look = [0.05, 1.85, 1.5];
    c.fov = 52;
  }
  cam.position.set(...c.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(...c.look);
  cam.rotateZ(c.roll ?? 0);
  cam.fov = c.fov;
  cam.updateProjectionMatrix();
  // three light moods: clear winter noon; amber dusk only for the rescue; a clear, blue late afternoon for the clean-up,
  // harbour and park, so the second half isn't one orange haze
  const late = LATE.has(beat);
  const golden = !late && (k.light ?? p.shot.light) === "golden";
  const sky = late ? "#9ec8de" : golden ? "#e2a77a" : "#a3bec8";
  return <>
    <color attach="background" args={[sky]} />
    <fog attach="fog" args={[sky, golden ? 20 : late ? 26 : WAVE_BEATS.has(beat) ? 30 : 15, golden ? 55 : late ? 80 : WAVE_BEATS.has(beat) ? 90 : 40]} />
    <hemisphereLight args={late ? ["#fff3df", "#5b6a74", 1.9] : golden ? ["#ffd9a8", "#5a3d3a", 1.5] : ["#fff2db", "#686071", 2.1]} />
    <directionalLight position={late ? [-7, 5, -7] : golden ? [-8, 3.5, -6] : [-4, 9, -6]} color={late ? "#ffe1b5" : golden ? "#ff9a4a" : "#fff1d3"} intensity={late ? 3.0 : golden ? 3.4 : 2.8}
      castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-9} shadow-camera-right={9}
      shadow-camera-top={11} shadow-camera-bottom={-10} shadow-normalBias={0.04} />
    <Set beat={beat} u={u} frame={frame} />
  </>;
}
