import React, { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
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
    {(beat === "leak" || beat === "bucket" || beat === "paint" || beat === "paint-detail" || beat === "seam") && <>
      {/* a weeping seam with drips that never stop */}
      <Block p={[0.18, 1.7, -3.42]} size={[0.05, 1.6, 0.04]} color="#2a1810" />
      {[0, 0.33, 0.66].map(o => {
        const q = (u * 2.2 + o) % 1;
        return <Blob key={o} p={[0.18, 0.95 - 0.9 * q, -3.5]} size={[0.07, 0.12 + 0.08 * q, 0.07]} color={syrup} />;
      })}
    </>}
    {beat === "seam" && [0, 1, 2, 3, 4].map(i =>
      // the crack keeps growing under the fresh paint
      <group key={i} position={[0.18 + (i % 2 ? 0.14 : -0.06), 2.5 + i * 0.42 * Math.min(1, u * 1.5 + 0.3), -3.44]} rotation={[0, 0, i % 2 ? 0.6 : -0.6]}>
        <Block p={[0, 0, 0]} size={[0.11, 0.6, 0.04]} color="#1b0f0a" />
      </group>,
    )}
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
type Item = "tin" | "pail" | "brush" | "rope" | "sandwich" | "paper" | "gavel" | "none";
/** each regular has one thing you recognise them by */
const SIGNATURE: Record<Role, Item> = { worker: "tin", kid: "pail", boss: "brush", officer: "rope", lady: "sandwich", judge: "gavel" };

function Person({ at, role, stride = 0, alarm = false, shovel = false, hose = false, item, coat: coatOver, turn = 0, wave = 0 }: {
  at: V3; role: Role; stride?: number; alarm?: boolean; shovel?: boolean; hose?: boolean; item?: Item; coat?: string; turn?: number; wave?: number;
}) {
  const { hat, trim, prop } = people[role];
  const coat = coatOver ?? people[role].coat;
  const it = item ?? SIGNATURE[role];
  const long = role === "lady" || role === "judge"; // skirt or robe
  return <group position={at} rotation={[0, turn, 0]} scale={role === "kid" ? 0.78 : 1}>
    {long ? <>
      <Tube p={[0, 0.42, 0]} r={0.36} top={0.24} h={0.84} color={coat} />
      <Block p={[0, 0.03, -0.12]} size={[0.32, 0.08, 0.2]} color="#30232a" />
    </> : [-1, 1].map(side => <group key={side} position={[side * 0.12, 0.64, 0]} rotation={[side * stride, 0, 0]}>
      <Block p={[0, -0.22, 0]} size={[0.15, 0.49, 0.17]} color={ink} />
      <Block p={[0, -0.52, -0.06]} size={[0.19, 0.16, 0.29]} color="#30232a" />
    </group>)}
    <Blob p={[0, 0.92, 0]} size={[0.35, 0.43, 0.21]} color={ink} />
    <Blob p={[0, 0.93, -0.045]} size={[0.31, 0.40, 0.20]} color={coat} />
    <Block p={[0, 1.16, -0.25]} size={[0.12, 0.23, 0.035]} color={trim} />
    {[0.88, 1.01].map(y => <Blob key={y} p={[0, y, -0.25]} size={[0.032, 0.032, 0.02]} color={trim} />)}
    <Blob p={[0, 1.44, 0]} size={[0.28, 0.31, 0.22]} color={ink} />
    <Blob p={[0, 1.43, -0.042]} size={[0.25, 0.28, 0.21]} color="#f1d8b9" />
    {[-0.092, 0.092].map(x => <Blob key={x} p={[x, 1.48, -0.245]} size={[0.027, 0.031, 0.021]} color={ink} />)}
    <Blob p={[0, 1.36, -0.25]} size={[0.051, alarm ? 0.061 : 0.013, 0.018]} color={ink} />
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
      {it === "paper" && <Block p={[0, 0.12, -0.1]} size={[0.36, 0.48, 0.02]} color="#efe7d2" />}
      {it === "gavel" && <group rotation={[0, 0, 0.5]}>
        <Block p={[0, 0.12, -0.06]} size={[0.04, 0.3, 0.04]} color={prop} />
        <Block p={[0, 0.28, -0.06]} size={[0.2, 0.09, 0.09]} color={prop} />
      </group>}
    </group></group>}
  </group>;
}

/** the molasses front: a tall wall with a curling lip, a rolling toe, bulges and flung spray, moving toward the lens */
function Wall({ u, height = 6, z0 = 6, speed = 4, debris = true }: { u: number; height?: number; z0?: number; speed?: number; debris?: boolean }) {
  const zf = z0 - speed * u, H = height;
  return <group position={[0, 0, zf]}>
    {/* body behind the front, as wide as the street */}
    <Block p={[0, H * 0.42, 4.5]} size={[12.2, H * 0.84, 9]} color={syrup} />
    {/* rolling toe and overhanging lip */}
    <mesh position={[0, H * 0.22, 0.1]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[H * 0.24, H * 0.24, 12.2, 24]} /><meshStandardMaterial color={syrup} /></mesh>
    <mesh position={[0, H * 0.84, -0.55]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[H * 0.13, H * 0.13, 12.4, 24]} /><meshStandardMaterial color={foam} /></mesh>
    <Block p={[0, H * 0.55, 0.15]} size={[12.2, H * 0.5, 0.9]} color="#5e2f1b" />
    {/* lumps riding the face, so it never reads as one smooth loaf */}
    {Array.from({ length: 11 }, (_, i) => {
      const x = -5.5 + i * 1.1, y = H * (0.3 + 0.5 * ((i * 7) % 11) / 11);
      return <Blob key={i} p={[x, y + 0.2 * Math.sin(u * 9 + i), -0.25 - 0.2 * Math.sin(i * 2.3)]} size={[0.7, 0.5, 0.45]} color={i % 3 ? "#5a2c19" : foam} />;
    })}
    {/* spray flung ahead of the lip */}
    {Array.from({ length: 16 }, (_, i) => {
      const q = (u * 3 + i * 0.37) % 1;
      return <Blob key={i} p={[-5.6 + (i * 0.73) % 11.2, H * 0.9 + 1.2 * q - 2.4 * q * q, -0.8 - 2.2 * q]} size={[0.1, 0.13, 0.1]} color={foam} />;
    })}
    {debris && <>
      {/* a cart tossed on the front, a barrel and planks */}
      <group position={[-2.2, H * 0.62 + 0.3 * Math.sin(u * 5), -0.8]} rotation={[0.5 + u, 0.4, 0.9 + u * 1.5]}>
        <Block p={[0, 0, 0]} size={[1.5, 0.45, 0.9]} color="#8c5a33" />
        {[-0.55, 0.55].map(x => <mesh key={x} position={[x, -0.3, 0.5]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.33, 0.33, 0.07, 14]} /><meshStandardMaterial color={ink} /></mesh>)}
      </group>
      <group position={[2.6, H * 0.45, -1.1]} rotation={[u * 4, 0, 0.4]}><Tube p={[0, 0, 0]} r={0.32} top={0.28} h={0.8} color="#7c5131" /></group>
      {[0, 1, 2].map(i => <group key={i} position={[1 - i * 2.3, H * (0.7 + 0.08 * i), -0.9]} rotation={[0.3 * i, i, 1.2 + u * (2 + i)]}>
        <Block p={[0, 0, 0]} size={[1.6, 0.12, 0.3]} color="#a37a52" />
      </group>)}
    </>}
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
  return <>
    {/* glossy water with drifting ripple bands, so it reads as water even when it is brown */}
    <mesh position={[0, -0.14, 13]}><boxGeometry args={[66, 0.18, 28]} />
      <meshStandardMaterial color={dirty ? "#5f4128" : "#466b77"} roughness={0.15} metalness={0.25} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <Block key={i} p={[-6 + ((i * 3.7 + u * 1.5) % 14), -0.03, 3.6 + i * 1.3]}
      size={[1.6 + (i % 3) * 0.6, 0.02, 0.07]} color={dirty ? "#a07a52" : "#9cc1c9"} />)}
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
    <Block p={[1.45, 0.76, 1.7]} size={[0.10, 1.52, 0.15]} color={ink} />
    <Sign p={[1.45, 1.44, 1.59]} width={1.5} height={0.4} text="LANGONE PARK" />
    {/* people still use it: a woman on the bench, a worker strolling past */}
    <Person role="lady" at={[-0.45, 0.06, 0.62]} item="none" />
    <Person role="worker" at={[1.6 - 2.4 * u, 0.04, 2.2]} stride={0.35 * Math.sin(u * 40)} turn={Math.PI / 2} />
  </>;
}

function Explainer({ beat, u }: { beat: BostonBeat; u: number }) {
  const cold = beat === "cold" || beat === "thick";
  return <>
    <Block p={[0, 0.52, 0]} size={[3.5, 0.16, 1.55]} color="#8f5638" />
    {[-1.3, 1.3].map(x => <Block key={x} p={[x, 0.26, 0]} size={[0.17, 0.53, 1.2]} color="#65402f" />)}
    {cold ? <>
      <Block p={[-0.66, 1.22, 0.23]} size={[0.48, 1.18, 0.11]} color="#eee0bc" />
      <Tube p={[-0.66, 0.82, 0.12]} r={0.097} h={0.16} color="#315b87" />
      <Block p={[-0.66, 0.86 + 0.32 * (1 - u), 0.12]} size={[0.067, 0.12 + 0.65 * (1 - u), 0.03]} color="#315b87" />
      <Sign p={[-0.66, 1.91, 0.12]} width={0.53} height={0.2} text="COLD" />
      <Tube p={[0.46, 0.75, 0]} r={0.59} h={0.24} color="#a7aaa2" />
      <Blob p={[0.46, 0.88, 0]} size={[0.53, 0.22, 0.48]} color={syrup} />
      <group position={[0.47, 1.03, -0.03]} rotation={[0, 0, -0.6 + 0.07 * Math.sin(u * 8)]}>
        <Block p={[0, 0.32, 0]} size={[0.07, 0.64, 0.06]} color="#a7aaa2" />
        <Blob p={[0, 0.06, 0]} size={[0.2, 0.09, 0.13]} color={syrup} />
      </group>
    </> : <>
      <Tube p={[0, 0.66, -0.08]} r={0.50} h={0.09} color="#c4a68c" />
      <group position={[-0.12, 1.52, 0.08]} rotation={[0, 0, -0.95]}>
        <Tube p={[0, 0, 0]} r={0.22} h={0.45} color="#734936" />
        <Tube p={[0, 0.23, 0]} r={0.18} h={0.055} color="#baa08b" />
      </group>
      <Blob p={[0.08, 1.21 - 0.42 * u, 0.04]} size={[0.064, 0.13 + 0.16 * u, 0.067]} color={syrup} />
      <Blob p={[0.08, 0.73, -0.08]} size={[0.11 + 0.16 * u, 0.045, 0.16]} color={syrup} />
    </>}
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
  crest: [0, 1.05, 2.3], rush: [0, 0, -0.5], street: [0, 0, -1.2], wreck: [0, 0.55, 3.4], train: [0.45, 3.0, 2.1],
  drip: [0, -0.04, -0.01], mass: [0, 0.6, 0], cold: [-0.12, 0.04, 0.32], thick: [0.35, -0.17, 0],
  rescue: [0, 0, 0], trapped: [0, -0.2, 0], cleanup: [0, -0.03, 0], wash: [0, -0.14, 0], harbor: [-2.3, 0, 6.6],
  court: [0, 0.3, 0.6], blame: [-0.85, 0, 0.36], test: [0, 0.9, 0.6], verdict: [0, 1.1, 1.6], park: [0, 0, 0.87], heat: [0, 0.1, 1.1],
};

function Set({ beat, u, frame }: { beat: BostonBeat; u: number; frame: number }) {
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
      <Wall u={u} height={6.2} z0={4.5} speed={2.6} />
      <Person role="worker" at={[0.15, 0, -0.6 - 1.4 * u]} alarm stride={run(0)} />
    </>}
    {beat === "crest" && <Wall u={u} height={6.4} z0={10} speed={5} />}
    {beat === "rush" && <>
      <Wall u={u} height={4.2} z0={5} speed={3.5} />
      <Person role="lady" at={[-0.9, 0, -0.4 - 1.6 * u]} alarm item="none" />
      <Person role="kid" at={[0.5, 0, -0.9 - 1.8 * u]} alarm stride={run(1)} item="none" />
      <Person role="boss" at={[1.6, 0, 0.2 - 1.3 * u]} alarm stride={run(2)} item="none" />
    </>}
    {beat === "street" && <>
      <Wall u={u} height={5.4} z0={4} speed={4.5} />
      {/* a horse-cart caught in the open */}
      <group position={[-1.4, 0, -0.2 - 1.2 * u]} rotation={[0, 0.3, 0]}>
        <Block p={[0, 0.7, 0]} size={[1.4, 0.4, 2.2]} color="#8c5a33" />
        {[-0.75, 0.75].map(x => <mesh key={x} position={[x, 0.4, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.4, 0.4, 0.07, 14]} /><meshStandardMaterial color={ink} /></mesh>)}
        <Block p={[0, 0.9, -1.8]} size={[0.5, 0.7, 1.4]} color="#5b3a26" />
        <Block p={[0, 1.35, -2.6]} size={[0.3, 0.6, 0.4]} color="#5b3a26" />
      </group>
      <Person role="worker" at={[0.3, 0, -0.6 - 1.2 * u]} alarm stride={run(3)} item="none" coat="#5a6f3a" />
    </>}
    {beat === "mass" && <Wall u={u} height={5} z0={7} speed={6} />}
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
      <Explainer beat={beat} u={u} />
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
    {beat === "wash" && <>
      <Blob p={[0.44, 0.02, -0.78]} size={[0.63, 0.03, 0.72]} color="#777773" />
      <Person role="worker" at={[-0.18, 0, 0.2]} hose stride={0.10 * Math.sin(frame * 0.18)} />
    </>}
    {beat === "cleanup" && <Person role="worker" at={[0, 0, 0.2]} shovel stride={0.25 * Math.sin(frame * 0.14)} />}
    {court && <>
      {/* panelled courtroom: raised bench with the judge, the company's table, the press */}
      <Block p={[0, 2.7, 3]} size={[12, 5.4, 0.5]} color="#ad8a66" />
      {[-2.4, -1.2, 0, 1.2, 2.4].map(x => <Block key={x} p={[x, 1.9, 2.71]} size={[0.14, 3.8, 0.15]} color="#86674e" />)}
      <Block p={[0, 0.85, 2.0]} size={[3.4, 1.7, 0.8]} color="#5a382e" />
      <Block p={[0, 1.72, 1.62]} size={[3.6, 0.1, 0.4]} color="#3b241d" />
      <Person role="judge" at={[0, 0.9, 2.5]} wave={beat === "verdict" ? 0.8 + 0.6 * Math.max(0, Math.sin(u * 12)) : 0} item={beat === "verdict" ? "gavel" : "none"} />
      <Block p={[0, 0.56, 0.9]} size={[2.75, 1.12, 0.65]} color="#6a4434" />
      <Sign p={[1.0, 0.87, 0.565]} width={0.98} height={0.3} text="HEARING" />
      <Person role="boss" at={[-0.55, 0, 0.36]} item={beat === "blame" ? "paper" : "none"} wave={beat === "blame" ? 1.0 : 0} />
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

export function Boston({ plans }: { plans: Planned[] }) {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const { k, p, u } = at(plans, frame);
  const beat = k.boston ?? "tank";
  const c = camFor(k, focus[beat], u, frame / 30);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...c.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(...c.look);
  cam.rotateZ(c.roll ?? 0);
  cam.fov = c.fov;
  cam.updateProjectionMatrix();
  const golden = (k.light ?? p.shot.light) === "golden";
  return <>
    {/* two light moods: clear winter noon, and a low amber late-afternoon for the aftermath */}
    <color attach="background" args={[golden ? "#e2a77a" : "#a3bec8"]} />
    <fog attach="fog" args={[golden ? "#e2a77a" : "#a3bec8", golden ? 11 : 15, golden ? 32 : 40]} />
    <hemisphereLight args={golden ? ["#ffd9a8", "#5a3d3a", 1.5] : ["#fff2db", "#686071", 2.1]} />
    <directionalLight position={golden ? [-8, 3.5, -6] : [-4, 9, -6]} color={golden ? "#ff9a4a" : "#fff1d3"} intensity={golden ? 3.4 : 2.8}
      castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-9} shadow-camera-right={9}
      shadow-camera-top={11} shadow-camera-bottom={-10} shadow-normalBias={0.04} />
    <Set beat={beat} u={u} frame={frame} />
  </>;
}
