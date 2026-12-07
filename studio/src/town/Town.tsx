// "Town3D": the 3D episode engine. Reads public/episode/timeline.json (voice, word timings, scenes) and films each
// scene in one shared 3D town (bridge/world.ts in town mode) with flat ink-outlined characters, real light and
// shadows, lens blur, ink lines and a colour grade. Captions and big pop-up words come from the 2D engine.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, NoiseEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { World, loadKit } from "../bridge/world";
import { InkPass, noInkFallback } from "../bridge/ink";
import { LensBlur } from "../bridge/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../bridge/grade";
import { Kit } from "../bridge/build";
import { MidCaptions, BigCaption } from "../Episode";
import type { Timeline } from "../types";
import { plan, at, camFor, Planned } from "./shots";
import { crowdStage } from "./crowd";
import { loadSprites } from "./sprites";
import { Boston } from "./Boston";
import { SET_OF } from "./sets";

const FPS = 30;
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("town kit"));
  useEffect(() => { Promise.all([loadKit(), loadSprites()]).then(([k]) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

/** lens blur strength by framing (px disc radius at infinity, 1080x1920) */
const BLUR = { aerial: 2, wide: 6, medium: 14, close: 20, low: 12, feet: 18, spire: 6, insert: 24, face: 22, up: 10, vast: 4, tower: 6 } as const; // shallow, filmic depth of field

const Inner: React.FC<{ kit: Kit; plans: Planned[] }> = ({ kit, plans }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(kit, { bridge: false }), [kit]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    // film finish: dark lens vignette and fine grain
    vig: new VignetteEffect({ offset: 0.28, darkness: 0.62 }),
    grain: (() => { const n = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false }); n.blendMode.opacity.value = 0.22; return n; })(),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
      <primitive object={fx.vig} dispose={null} />
      <primitive object={fx.grain} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const { p, k, u } = at(plans, f);
  const t = f / FPS;
  const where: typeof p.at = k.at ? [k.at[0], p.at[1], k.at[1]] : p.at;
  const c = camFor(k, where, u, t);
  const c0 = camFor(k, where, 0, k.a / FPS); // sun frozen per key
  const light = k.light ?? p.shot.light;
  const crowd = k.crowd ?? p.shot.crowd;
  const sceneU = (f - p.scene.from) / Math.max(1, p.scene.duration);
  const target = world.updateTown(f, cam, scene, {
    cam: c, light, sunFwd: [c0.look[0] - c0.pos[0], c0.look[2] - c0.pos[2]],
    // golden hour lit from behind the lens so faces stay readable
    ...(light === "golden" ? { sunAz: 140, sunEl: 24 } : { sunAz: 150, sunEl: 58 }),
    props: k.props ?? p.shot.props ?? (crowd === "band" ? ["stage"] : SET_OF[crowd] ? [SET_OF[crowd]!] : []),
    stage: (ci) => crowdStage(crowd, ci, light, where, t, sceneU),
  });
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = BLUR[k.frame];
  gradeFor(fx.grade, light);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const Strasbourg: React.FC<{ plans: Planned[] }> = ({ plans }) => {
  const kit = useKit();
  return kit ? <Inner kit={kit} plans={plans} /> : null;
};

export const TownEpisode: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const f = useCurrentFrame();
  const boston = timeline.townSet === "boston";
  const plans = useMemo(() => plan(timeline.scenes), [timeline]);
  const { p } = at(plans, f);
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.2, far: 1500 }}>
          {boston ? <Boston plans={plans} /> : <Strasbourg plans={plans} />}
        </ThreeCanvas>
      </AbsoluteFill>
      {/* soft vignette keeps captions readable on bright skies */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,20,0.38) 100%)" }} />
      {/* the pop-up word lands with the line, then gets out of the way (max 2.5 s) */}
      {p.scene.caption && (
        <Sequence from={p.scene.from} durationInFrames={Math.min(p.scene.duration, 75)} layout="none">
          <BigCaption text={p.scene.caption} t={f - p.scene.from} />
        </Sequence>
      )}
      <MidCaptions timeline={timeline} />
      {timeline.audio && <Audio src={staticFile(timeline.audio)} />}
      {timeline.music && <Audio src={staticFile(timeline.music)} volume={0.12} loop />}
    </AbsoluteFill>
  );
};
