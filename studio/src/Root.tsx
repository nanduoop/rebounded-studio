import React from "react";
import { Composition, staticFile } from "remotion";
import { EpisodeVideo } from "./Episode";
import type { Timeline } from "./types";
import { InkShort, loadInkTimeline, INK_EMPTY } from "./short/InkShort";
import { AbsurdShort, loadShortTimeline, SHORT_EMPTY } from "./short/Short";

const FALLBACK: Timeline = {
  title: "Empty", fps: 30, totalFrames: 90, audio: null, characters: {},
  scenes: [{ line: "Run scripts/build_episode.py first.", bg: "black", from: 0, duration: 90, words: [] }],
};

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="InkShort" component={InkShort} width={1080} height={1920} fps={30} durationInFrames={60}
    defaultProps={{ timeline: INK_EMPTY }} calculateMetadata={loadInkTimeline} />
  <Composition id="AbsurdShort" component={AbsurdShort} width={1080} height={1920} fps={30} durationInFrames={60}
    defaultProps={{ timeline: SHORT_EMPTY }} calculateMetadata={loadShortTimeline} />
  <Composition
    id="Episode"
    component={EpisodeVideo}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={90}
    defaultProps={{ timeline: FALLBACK }}
    calculateMetadata={async () => {
      try {
        const res = await fetch(staticFile("episode/timeline.json"));
        const timeline = (await res.json()) as Timeline;
        return { durationInFrames: timeline.totalFrames, fps: timeline.fps, props: { timeline } };
      } catch {
        return { props: { timeline: FALLBACK } };
      }
    }}
  />
  </>
);
