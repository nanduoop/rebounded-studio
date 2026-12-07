## QC report: PASS ✅

File: `video.mp4`

| Check | Result | Detail |
|---|---|---|
| Length | ✅ | 70.4s (target 61 to 180s) |
| Resolution | ✅ | 1080x1920 (target 1080x1920) |
| Frame rate | ✅ | 30.00 fps |
| Audio stream | ✅ | aac 48000 Hz |
| Loudness | ✅ | -15.7 LUFS (target -14) |
| True peak | ✅ | -1.6 dBTP (keep under -1) |
| No dead air | ✅ | none |
| No black frames | ✅ | none |
| No frozen video | ✅ | none |

**Next:** AI visual pass on `frames/` (picture changes every 2 to 3 s, captions readable and in sync, characters consistent, nothing cut off, no glitches). See STUDIO.md section 7.

---

## Visual pass #5 (Claude, Dec 7 03:25 UTC) on render d8f52ba (fix 018e050): **6.5/10, FAIL** (Shorts bar 7)

Watched preview.mp4 at 1 fps (three 8x3 sheets) plus full frames at 0:13, 0:22, 0:42, 0:55.

**What's bad, worst first**
1. **0:12-0:15 "it leaked so badly":** the leak is a stack of brown sausage blobs on a dark rod. Nobody would read it as syrup dripping. The kid's pail sits under the caption, so the catch is hidden.
2. **0:21-0:23 "it could do nothing for the steel":** the cracks are drawn as black chevrons, so the tank looks like it has a pine-tree logo on it, not split steel.
3. **0:54-0:56 "crews washed the streets with salt water":** the worker holds a white beaded stick. There's no hose, no water and no street being washed. The line isn't illustrated.
4. **0:41-0:44 "a giant mass of it moves fast":** a macro close-up of a glossy brown surface with seed-shaped drops and planks. No street, no people, no sense of speed. It reads as chocolate.
5. **Characters:** everyone is the same peg doll with the same face and the same O-mouth. The kid, the worker and the bystanders only differ by jacket colour. Legs are fine, but the owner's "more realistic people" note is still open.
6. **0:57-1:00 "company held responsible":** the top-hat man fills the bottom of the frame and his body is cut by the frame and the caption. The judge is pushed to the top edge.
7. **0:48-1:10 colour:** the whole second half is one orange-brown haze (rescue, harbour, court, park). The second light mood is there but it's flat, and the fogged wide at 0:51 is mostly empty.
8. **Captions** sit in the lower third. The owner's Dec 5 rule for Shorts is mid-frame, smaller, animated.

**What's better than pass #4 (5.5)**
- The wave is finally liquid: the glossy sheet over the rooftops with the 8 M pole (0:31-0:33) reads at a glance.
- Kitchen demo (0:39-0:47): the jug pour, cold gauge and standing spoon are clear.
- Elevated railway buckling (0:36-0:38), people buried to the chest (0:47-0:50), the "WATER TEST?" tank and the "ANARCHISTS?" court beat are clear.
- The hook ("21 DEAD" in the brown) and the tank scale shots work.

**Scorecard:** lines illustrated 2/3 · characters 1/2 · sets + light moods 1/1 · picture change 1/1 · camera grammar 0.5/1 · captions 0.5/1 · stop-scrolling 0.5/1 = 6.5

**Fix list (numbered, for the next pass)**
1. Leak (0:12-0:15): replace the blob stack with a thin glossy molasses trickle down the tank seam (the same liquid material as the wave) dripping into the kid's pail, framed so the pail sits above the caption line.
2. Steel (0:21-0:23): draw the cracks as jagged dark splits that open slightly with a hairline gap, or show a rivet popping out; get rid of the chevron shape.
3. Salt water (0:54-0:56): give the worker a fire hose with a visible water jet hitting a brown street, plus a second worker scrubbing with a broom and the brown washing toward a drain.
4. "Moves fast" (0:41-0:44): pull back to street level. Show the wave front passing the camera with a wagon or a lamp post getting swept, plus motion streaks or a fast dolly, so it reads as speed and not as a texture.
5. Faces: at least give the kid, the company man and the worker their own face (brows, hair, age) so they aren't one doll in three jackets; keep the big O-mouth only on punch words.
6. Court (0:57-1:00): frame the company man waist-up from the side with the judge and "COMPANY LIABLE" both inside the frame, above the caption.
7. Second half colour: lift the haze for the harbour and park (clear late-afternoon sun and blue water turning brown), keep the orange only for the rescue.
8. Captions: move to mid-frame, smaller, per the Shorts look rule (studio/src/short SoftCaptions style).
