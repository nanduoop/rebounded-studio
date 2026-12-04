// Character cut-outs designed from image references (episodes/<id>/images.json "sprites", keyed to transparent PNGs by
// scripts/imagegen.py). The world, light and camera stay code-built; only the characters are pictures, posed per beat.
import { continueRender, delayRender, staticFile } from "remotion";
import type { Pen } from "../bridge/toon";

export const SPRITES = new Map<string, HTMLImageElement>();
let started = false;

/** preload every sp_<name>.png listed in public/episode/images.json (silently empty if there are none) */
export const loadSprites = () => {
  if (started) return;
  started = true;
  const h = delayRender("character sprites");
  fetch(staticFile("episode/images.json"))
    .then((r) => r.json())
    .then((spec: { sprites?: { name: string }[] }) => Promise.all((spec.sprites ?? []).map((s) => new Promise<void>((done) => {
      const img = new Image();
      img.onload = () => { SPRITES.set(s.name, img); done(); };
      img.onerror = () => done();
      img.src = staticFile(`episode/img/sp_${s.name}.png`);
    }))))
    .catch(() => undefined)
    .finally(() => continueRender(h));
};

export const has = (name: string) => SPRITES.has(name);

/** draw a cut-out into the 600 x 1000 body card: feet on the card's ground line (y 975), ~1.75 m tall, centred */
export const drawSprite = (name: string, height = 800) => (p: Pen) => {
  const img = SPRITES.get(name);
  if (!img) return;
  let h = height, w = (img.width / img.height) * h;
  if (w > 590) { w = 590; h = (img.height / img.width) * w; }
  p.g.drawImage(img, 300 - w / 2, 975 - h, w, h);
};
