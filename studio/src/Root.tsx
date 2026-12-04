import React from "react";
import { Composition, staticFile } from "remotion";
import { EpisodeVideo } from "./Episode";
import type { Timeline } from "./types";
import { BridgeShort, BRIDGE_FRAMES } from "./bridge/Bridge";
import { TownEpisode } from "./town/Town";
import { StillsEpisode } from "./stills/Stills";

const FALLBACK: Timeline = {
  title: "Empty", fps: 30, totalFrames: 90, audio: null, characters: {},
  scenes: [{ line: "Run scripts/build_episode.py first.", bg: "black", from: 0, duration: 90, words: [] }],
};

const loadTimeline = async () => {
  try {
    const res = await fetch(staticFile("episode/timeline.json"));
    const timeline = (await res.json()) as Timeline;
    return { durationInFrames: timeline.totalFrames, fps: timeline.fps, props: { timeline } };
  } catch {
    return { props: { timeline: FALLBACK } };
  }
};

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition
    id="Town3D"
    component={TownEpisode}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={90}
    defaultProps={{ timeline: FALLBACK }}
    calculateMetadata={loadTimeline}
  />
  <Composition
    id="Stills"
    component={StillsEpisode}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={90}
    defaultProps={{ timeline: FALLBACK }}
    calculateMetadata={loadTimeline}
  />
  <Composition
    id="Episode"
    component={EpisodeVideo}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={90}
    defaultProps={{ timeline: FALLBACK }}
    calculateMetadata={loadTimeline}
  />

  </>
);
