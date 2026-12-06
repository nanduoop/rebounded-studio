import React, { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { V3 } from "../bridge/story";
import { at, camFor, type Planned } from "./shots";

export type BostonBeat =
  | "wave" | "lunch" | "tank" | "volume" | "leak" | "bucket" | "paint" | "paint-detail" | "seam" | "clock" | "rivets" | "rupture"
  | "crest" | "rush" | "wreck" | "train" | "drip" | "mass" | "cold" | "thick"
  | "rescue" | "trapped" | "cleanup" | "wash" | "harbor" | "court" | "test" | "park" | "heat";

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
    <group key={side + ":" + z} position={[side * 6.4, 0, z]}
      rotation={[0, side * Math.PI / 2, wreck && i === 0 ? side * 0.17 : 0]}>
      <Block p={[0, 3.3, 0]} size={[6.2, 6.6, 2.8]} color={brick[i]} />
      <Block p={[0, 6.55, 0]} size={[6.45, 0.3, 3.05]} color={ink} />
      {[1.9, 3.7, 5.45].map(y => [-2, 0, 2].map(x =>
        <group key={x + ":" + y}>
          <Block p={[x, y, -1.42]} size={[0.85, 1.1, 0.1]} color="#273644" />
          <Block p={[x, y + 0.53, -1.51]} size={[1.04, 0.13, 0.15]} color="#cfab86" />
          <Block p={[x, y, -1.51]} size={[0.07, 1, 0.04]} color="#d5baa1" />
        </group>,
      ))}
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
    {[-5, 0, 5].map(x => <Block key={x} p={[x, 2, 0]} size={[0.25, 4, 0.32]} color={metal} />)}
    <group position={[0, 4.1, 0]} rotation={[0, 0, damage ? -0.13 : 0]}>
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

function Tank({ beat, u }: { beat: BostonBeat; u: number }) {
  const burst = beat === "rupture";
  const color = (beat === "paint" || beat === "paint-detail" || beat === "seam") ? "#75422d" : metal;
  return <group position={[0, 0, 4]}>
    {burst ? [-1, 1].map(side =>
      <group key={side} position={[side * (0.8 + 4 * u), 4.1 - 2.8 * u, 0]} rotation={[0, 0, side * u]}>
        <mesh rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
          <cylinderGeometry args={[3.3, 3.3, 8.2, 32, 1, true, 0, Math.PI]} />
          <meshStandardMaterial color={color} side={THREE.DoubleSide} />
        </mesh>
      </group>,
    ) : <>
      <Tube p={[0, 4.1, 0]} r={3.35} h={8.2} color={color} />
      {[0.2, 2.6, 5.1, 7.8].map(y => <Tube key={y} p={[0, y, 0]} r={3.42} h={0.09} color={ink} />)}
      {[0.7, 1.2, 1.7, 2.2, 2.7, 3.2].map((y, i) =>
        <Blob key={y} p={[beat === "rivets" ? (i - 2.5) * 0.14 * u : 0, y, -3.38 - (beat === "rivets" ? u * 0.60 : 0)]}
          size={[0.09, 0.09, 0.07]} color="#c1bfb3" />,
      )}
    </>}
    {beat === "tank" && <Sign p={[0, 3.4, -3.44]} text="50 FEET" width={2.4} height={0.66} />}
    {beat === "volume" && <Sign p={[0, 2.6, -3.44]} text="8,700,000 L" width={1.54} height={0.47} />}
    {(beat === "leak" || beat === "bucket" || beat === "paint" || beat === "paint-detail") && <Blob p={[0.18, 1 - 0.7 * u, -3.46]} size={[0.09, 0.35, 0.08]} color={syrup} />}
    {beat === "test" && <Sign p={[0, 1.8, -3.44]} text="WATER TEST?" width={1.29} height={0.40} />}
  </group>;
}

const people = {
  worker: { coat: "#345976", hat: "#223a50", trim: "#d9a973", prop: "#bda283" },
  kid: { coat: "#b2783a", hat: "#934735", trim: "#ebc688", prop: "#a2adad" },
  officer: { coat: "#27384e", hat: "#152536", trim: "#cfad62", prop: "#a56636" },
  boss: { coat: "#4c4654", hat: "#282432", trim: "#e5cfaa", prop: "#dfc39a" },
};

function Person({ at, role, stride = 0, alarm = false, shovel = false, hose = false }: {
  at: V3; role: keyof typeof people; stride?: number; alarm?: boolean; shovel?: boolean; hose?: boolean;
}) {
  const { coat, hat, trim, prop } = people[role];
  return <group position={at} scale={role === "kid" ? 0.78 : 1}>
    {[-1, 1].map(side => <group key={side} position={[side * 0.12, 0.64, 0]} rotation={[side * stride, 0, 0]}>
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
    <Tube p={[0, 1.65, 0]} r={role === "boss" ? 0.36 : 0.29} h={0.06} color={hat} />
    <Blob p={[0, 1.71, 0]} size={[0.25, role === "boss" ? 0.17 : 0.10, 0.2]} color={hat} />
    <Block p={[0, 1.65, -0.185]} size={[0.27, 0.04, 0.27]} color={hat} />
    <Blob p={[-0.32, 0.93, -0.14]} size={[0.10, 0.24, 0.11]} color={coat} />
    <Blob p={[0.32, 0.93, -0.14]} size={[0.10, 0.24, 0.11]} color={coat} />
    {shovel ? <group position={[0.34, 0.57, -0.3]} rotation={[0, 0, stride + 0.34]}>
      <Block p={[0, 0.16, 0]} size={[0.043, 0.86, 0.043]} color="#a87949" />
      <Blob p={[0, -0.32, 0]} size={[0.13, 0.17, 0.047]} color={metal} />
    </group> : hose ? <group position={[0.33, 0.83, -0.33]} rotation={[Math.PI / 3, 0, -0.2]}>
      <Tube p={[0, 0, 0]} r={0.061} h={0.42} color="#594233" />
      <Tube p={[0, -0.2, 0]} r={0.07} h={0.10} color="#c3a576" />
      {[0.34, 0.58, 0.83, 1].map((d, i) => <Blob key={d} p={[0.04 * Math.sin(i + stride), -d, 0]}
        size={[0.03, 0.14, 0.04]} color="#c5d6cc" />)}
    </group> : role === "kid" ? <Tube p={[0.28, 0.64, -0.24]} r={0.14} top={0.19} h={0.28} color={prop} />
      : <Block p={[0.25, 0.81, -0.28]} size={role === "officer" ? [0.065, 0.69, 0.065] : [0.24, 0.15, 0.14]} color={prop} />}
  </group>;
}

function Surge({ u, height = 2.5, start = 4 }: { u: number; height?: number; start?: number }) {
  const crest = (x: number) => height * (0.7 + 0.19 * Math.cos(x * 1.07 - 0.6 + u * 4.2) + 0.08 * Math.sin(x * 2.12));
  const edge = new THREE.CatmullRomCurve3([-4.2, -3, -2, -1, 0, 1, 2, 3, 4.2].map(x =>
    new THREE.Vector3(x, crest(x) * (Math.abs(x) > 4 ? 0.48 : 0.91), -0.64 + 0.24 * Math.sin(x - u * 4)),
  ));
  return <group position={[0, 0, start - 3.7 * u]}>
    <Blob p={[0, 0.16, 1.5]} size={[4.25, 0.42, 5]} color={syrup} />
    <mesh>
      <tubeGeometry args={[edge, 36, 0.068, 7, false]} /><meshStandardMaterial color={foam} />
    </mesh>
    {[-3, -2, -1, 0, 1, 2, 3].map((x, i) => {
      const lift = crest(x);
      return <group key={x}>
        <Blob p={[x, lift * 0.36, Math.sin(i) * 0.16]} size={[1.45, lift * 0.67, 1.41]} color={syrup} />
        <Blob p={[x * 1.06, lift * (0.53 + 0.27 * Math.sin(i + u * 8) ** 2), -1.25 - i % 3 * 0.14]}
          size={[0.065, 0.078, 0.08]} color={foam} />
      </group>;
    })}
  </group>;
}

function Waterfront({ dirty }: { dirty: boolean }) {
  return <>
    <Block p={[0, -0.14, 13]} size={[66, 0.18, 28]} color={dirty ? "#856042" : "#466b77"} />
    <Block p={[0, -0.26, -7]} size={[50, 0.48, 18]} color="#746254" />
    <Block p={[0, -0.02, 1.8]} size={[13, 0.23, 3]} color="#77513b" />
    {[-5, -3, 3, 5].map(x => <Tube key={x} p={[x, 0.12, 2.6]} r={0.16} h={0.8} color="#53382a" />)}
    <group position={[-2.3, -0.1, 8.9]}>
      <Blob p={[0, 0, 0]} size={[3.7, 0.68, 1.2]} color="#343e46" />
      <Block p={[-0.8, 0.5, 0]} size={[2.1, 0.68, 1.4]} color="#c4a78a" />
      <Tube p={[-0.85, 1.19, 0]} r={0.20} h={1.2} color={ink} />
      <Tube p={[1.2, 1.6, 0]} r={0.05} h={3.0} color="#6e4e39" />
    </group>
  </>;
}

function Park() {
  return <>
    <Waterfront dirty={false} />
    <Block p={[0, 0.01, 0]} size={[13, 0.08, 3.5]} color="#8d9561" />
    {[-2.4, 2.4].map(x => <group key={x} position={[x, 0, 1]}>
      <Tube p={[0, 1.1, 0]} r={0.17} h={2.3} color="#704935" />
      <Blob p={[0, 2.8, 0]} size={[1.1, 1.02, 0.99]} color={x < 0 ? "#566f43" : "#6e844b"} />
    </group>)}
    <Block p={[0, 0.48, 0.7]} size={[1.9, 0.12, 0.45]} color="#774a33" />
    <Block p={[0, 0.78, 0.92]} size={[1.9, 0.32, 0.11]} color="#774a33" />
    <Block p={[0, 0.76, 1.7]} size={[0.10, 1.52, 0.15]} color={ink} />
    <Sign p={[0, 1.44, 1.59]} width={1.9} height={0.47} text="LANGONE PARK" />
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

const focus: Record<BostonBeat, V3> = {
  wave: [0, 0.26, 1], lunch: [0, 0, 0], tank: [0, 1.55, 3.4], volume: [0, 1.32, 0.6],
  leak: [0, -0.40, 0.45], bucket: [0, -0.27, 0.45], paint: [0, 0, 0.25],
  "paint-detail": [0.12, -0.90, 0.5], seam: [0, 0.65, 0.52], clock: [0, -0.11, 0.28], rivets: [0, 0.4, 0.52], rupture: [0, 1.0, 3],
  crest: [0, 1.05, 2.3], rush: [0, 0.1, 0.6], wreck: [0, 0.55, 3.4], train: [0.45, 3.43, 2.1],
  drip: [0, -0.04, -0.01], mass: [0, 0.48, 2], cold: [-0.12, 0.04, 0.32], thick: [0.35, -0.17, 0],
  rescue: [0, 0, 0], trapped: [0, -0.50, 0], cleanup: [0, -0.03, 0], wash: [0, -0.14, 0], harbor: [-2.1, 0, 6.0],
  court: [0, 0, 0], test: [0.12, 0.22, 0.47], park: [0, 0, 0.87], heat: [0, 0.1, 1.1],
};

function Set({ beat, u, frame }: { beat: BostonBeat; u: number; frame: number }) {
  const harbor = beat === "harbor" || beat === "cleanup";
  const park = beat === "park" || beat === "heat";
  const table = beat === "drip" || beat === "cold" || beat === "thick";
  const court = beat === "court";
  const wave = beat === "wave" || beat === "crest" || beat === "rush" || beat === "mass";
  const tank = ["tank", "volume", "leak", "bucket", "paint", "paint-detail", "seam", "rivets", "rupture", "test"].includes(beat);
  const wreck = beat === "wreck" || beat === "train";
  const stranded = beat === "rescue" || beat === "trapped";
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
    {harbor && <Waterfront dirty />}
    {park && <Park />}
    {beat === "heat" && <Person at={[-0.12, 0.06, 0.05]} role="kid" />}
    {tank && <Tank beat={beat} u={u} />}
    {wreck && <Rail damage />}
    {beat === "wreck" && [-1.6, -0.75, 1.1, 1.95].map((x, i) =>
      <group key={x} position={[x, 0.27, 1 + i % 2 * 0.76]} rotation={[0.45, i * 0.52, -0.3]}>
        <Block p={[0, 0, 0]} size={[0.94, 0.62, 0.83]} color={brick[i % 3]} />
      </group>,
    )}
    {wave && <Surge u={u} height={beat === "crest" ? 4 : 2.45} />}
    {beat === "rupture" && <Surge u={u} height={0.55 + 2.7 * u} start={5.0} />}
    {(beat === "wave" || beat === "rush") && <Person role="worker" at={[0.35 + u * 0.42, 0, -0.85 - 0.7 * u]}
      alarm stride={0.48 * Math.sin(frame * 0.48)} />}
    {beat === "lunch" && <>
      <Person role="worker" at={[-0.54, 0, 0.15]} />
      <Person role="kid" at={[0.54, 0, 0.28]} />
    </>}
    {beat === "test" && <group position={[0.62, 0.56, 0.23]}>
      <Tube p={[0, 0, 0]} r={0.09} h={1.05} color="#807465" />
      <Block p={[-0.14, 0.48, 0]} size={[0.37, 0.13, 0.13]} color={metal} />
      <Tube p={[0.08, 0.64, 0]} r={0.17} h={0.052} color="#965238" />
    </group>}
    {beat === "bucket" && <Person role="kid" at={[-0.45, 0, 0.32]} />}
    {beat === "paint" && <>
      <Person role="boss" at={[-0.43, 0, 0.45]} />
      <Tube p={[0.62, 0.19, 0.28]} r={0.24} h={0.38} color={syrup} />
    </>}
    {beat === "clock" && <Clock />}
    {table && <>
      <Block p={[0, 2, 2.75]} size={[9, 4, 0.25]} color="#898d91" />
      <Block p={[0, 0.68, 2.61]} size={[9, 1.35, 0.13]} color="#b4977d" />
      <Block p={[0, 1.4, 2.53]} size={[9, 0.13, 0.18]} color="#624f44" />
      <Explainer beat={beat} u={u} />
    </>}
    {stranded && <>
      <Blob p={[0, 0.13, 1.6]} size={[5.6, 0.48, 6]} color={syrup} />
      <Person role="worker" at={[beat === "trapped" ? 0 : 0.47, -0.19, 0.24]} alarm />
      {beat === "rescue" && <Person role="officer" at={[-0.5, -0.12, -0.1]} stride={0.22 * Math.sin(frame * 0.11)} />}
    </>}
    {beat === "wash" && <>
      <Blob p={[0.44, 0.02, -0.78]} size={[0.63, 0.03, 0.72]} color="#777773" />
      <Person role="worker" at={[-0.18, 0, 0.2]} hose stride={0.10 * Math.sin(frame * 0.18)} />
    </>}
    {beat === "cleanup" && <Person role="worker" at={[0, 0, 0.2]} shovel stride={0.25 * Math.sin(frame * 0.14)} />}
    {court && <>
      <Block p={[0, 2.7, 3]} size={[12, 5.4, 0.5]} color="#ad8a66" />
      <Block p={[0, 0.56, 1.25]} size={[2.75, 1.12, 0.65]} color="#5a382e" />
      {[-2.4, -1.2, 0, 1.2, 2.4].map(x => <Block key={x} p={[x, 1.9, 2.71]}
        size={[0.14, 3.8, 0.15]} color="#86674e" />)}
      <Sign p={[0.42, 0.87, 0.915]} width={0.98} height={0.3} text="HEARING" />
      <Person role="boss" at={[-0.5, 0, 0.36]} />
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
    <color attach="background" args={[golden ? "#cfad95" : "#a3bec8"]} />
    <fog attach="fog" args={[golden ? "#cfad95" : "#a3bec8", 15, 40]} />
    <hemisphereLight args={["#fff2db", "#686071", 2.1]} />
    <directionalLight position={[-4, 9, -6]} color={golden ? "#ffb571" : "#fff1d3"} intensity={2.8}
      castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-9} shadow-camera-right={9}
      shadow-camera-top={11} shadow-camera-bottom={-10} shadow-normalBias={0.04} />
    <Set beat={beat} u={u} frame={frame} />
  </>;
}
