// Schema shared by scenes.json (written by bots) and timeline.json (written by scripts/build_episode.py).

export type Bg = "town" | "harbor" | "sky" | "room" | "black" | "park";
export type Camera = "push" | "pull" | "pan-left" | "pan-right" | "shake";
export type Expr =
  | "neutral" | "happy" | "laugh" | "surprised" | "scared"
  | "angry" | "sad" | "thinking" | "smug";
export type Action =
  | "idle" | "walk" | "run" | "jump" | "shake" | "point"
  | "wave" | "panic" | "fall" | "talk";

export interface CharacterStyle {
  color: string;               // body colour
  hat?: "none" | "cap" | "bowler" | "hair" | "helmet" | "wig";
  hatColor?: string;
  size?: number;               // 1 = normal adult
}

export interface CastMember {
  char: string;                // key into characters
  x: number;                   // 0..1 across the frame
  expr?: Expr;
  action?: Action;
  toX?: number;                // walk/run target
}

export interface PropSpec {
  type: "tank" | "wave" | "paper" | "train" | "bucket" | "judge" | "tree" | "bench" | "sign";
  x?: number;                  // 0..1
  state?: string;              // e.g. tank: leak | painted | shake | burst ; train: tipped
  text?: string;               // paper headline, sign text
  scale?: number;
}

export interface Scene {
  line: string;                // narration for this scene
  emotion?: string;            // for the voice actor / TTS style notes
  bg: Bg;
  camera?: Camera;
  cast?: CastMember[];
  props?: PropSpec[];
  caption?: string;            // big pop-up word or number
  highlight?: string[];        // key words of the line: own caption beat, big, accent colour
  shot3d?: import("./town/shots").Shot3D; // 3D engine only: crowd, light, subject spot, camera keys
}

export interface Episode {
  title: string;
  look?: "flat" | "clay";
  voice?: string;
  townSet?: "boston";
  engine?: "town3d" | "flat" | "stills";  // town3d = 3D town engine, stills = AI images (images.json), flat = old 2D; default (unset) is town3d
  characters: Record<string, CharacterStyle>;
  scenes: Scene[];
}

export interface Word { text: string; start: number; end: number } // frames, episode-relative

export interface TimedScene extends Scene { from: number; duration: number; words: Word[] }

export interface Timeline extends Omit<Episode, "scenes"> {
  fps: number;
  totalFrames: number;
  audio: string | null;        // path under public/
  music?: string | null;
  scenes: TimedScene[];
}
