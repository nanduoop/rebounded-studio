// "Town3D": the 3D episode engine. Reads public/episode/timeline.json (voice, word timings, scenes) and films each
// scene in one shared 3D town (bridge/world.ts in town mode) with flat ink-outlined characters, real light and
// shadows, lens blur, ink lines and a colour grade. Captions and big pop-up words come from the 2D engine.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, loadKit } from "../bridge/world";
import { InkPass, noInkFallback } from "../bridge/ink";
import { LensBlur } from "../bridge/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../bridge/grade";
import { Kit } from "../bridge/build";
import { Captions, BigCaption } from "../Episode";
import type { Timeline } from "../types";
import { plan, at, camFor, Planned } from "./shots";
import { crowdStage } from "./crowd";
import { loadSprites } from "./sprites";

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
const BLUR = { aerial: 0, wide: 0, medium: 10, close: 15, low: 8, feet: 13, spire: 4 } as const;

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
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const { p, k, u } = at(plans, f);
  const t = f / FPS;
  const c = camFor(k, p.at, u, t);
  const c0 = camFor(k, p.at, 0, k.a / FPS); // sun frozen per key
  const light = p.shot.light;
  const sceneU = (f - p.scene.from) / Math.max(1, p.scene.duration);
  const target = world.updateTown(f, cam, scene, {
    cam: c, light, sunFwd: [c0.look[0] - c0.pos[0], c0.look[2] - c0.pos[2]],
    // golden hour lit from behind the lens so faces stay readable
    ...(light === "golden" ? { sunAz: 140, sunEl: 12 } : {}),
    props: p.shot.props ?? (p.shot.crowd === "band" ? ["stage"] : []),
    stage: (ci) => crowdStage(p.shot.crowd, ci, light, p.at, t, sceneU),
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

export const TownEpisode: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const f = useCurrentFrame();
  const kit = useKit();
  const plans = useMemo(() => plan(timeline.scenes), [timeline]);
  if (!kit) return null;
  const { p } = at(plans, f);
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.2, far: 1500 }}>
          <Inner kit={kit} plans={plans} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* soft vignette keeps captions readable on bright skies */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,20,0.38) 100%)" }} />
      {p.scene.caption && (
        <Sequence from={p.scene.from} durationInFrames={p.scene.duration} layout="none">
          <BigCaption text={p.scene.caption} t={f - p.scene.from} />
        </Sequence>
      )}
      <Captions timeline={timeline} />
      {timeline.audio && <Audio src={staticFile(timeline.audio)} />}
      {timeline.music && <Audio src={staticFile(timeline.music)} volume={0.12} loop />}
    </AbsoluteFill>
  );
};
