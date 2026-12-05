## QC report: PASS ✅

File: `video.mp4`

| Check | Result | Detail |
|---|---|---|
| Length | ✅ | 75.5s (target 61 to 180s) |
| Resolution | ✅ | 1080x1920 (target 1080x1920) |
| Frame rate | ✅ | 30.00 fps |
| Audio stream | ✅ | aac 48000 Hz |
| Loudness | ✅ | -15.6 LUFS (target -14) |
| True peak | ✅ | -4.7 dBTP (keep under -1) |
| No dead air | ✅ | none |
| No black frames | ✅ | none |
| No frozen video | ✅ | none |

**Next:** AI visual pass on `frames/` (picture changes every 2 to 3 s, captions readable and in sync, characters consistent, nothing cut off, no glitches). See STUDIO.md section 7.

---

## Visual pass (Claude Code, QC manager): 3/10, FAIL ❌

Render checked: `contact_sheet.jpg` + `preview.mp4` on branch `claude/project-thread-29bsd7` (75.5 s, old 2D "clay"/flat engine, no `engine: town3d`). Bar for a Short: 7/10.

**What's bad, first:**
1. **Hard fail: subject cut off at the edge.** "IN 1919 A WAVE" and "THE STREET AT" both crop the main character at the right frame edge, with the wave covering half the shot.
2. **Hard fail: shot of nothing.** "GIANT MASS OF / COOLED IN THE / WET CEMENT" is about 9 s of one stick figure on a black void. The most visual line in the story (molasses setting like cement around people and horses) shows nothing.
3. **Wrong look.** This is the flat stick-figure engine the owner rejected on Dec 4 (backgrounds, walking, characters). Every shot is the same flat street with the same skyline. It does not meet the character spec (no signature items, no hands holding props, bottle-shaped bodies).
4. **Lines not illustrated literally.** "IT CRUSHED BUILDINGS" shows a bus tipping into a harbour; "ITS TRACKS" shows only the brown blob; "THE CLEANUP TOOK / WEEKS / SUMMER" is one sad man on a dock for ~6 s.
5. **Few sets, one light mood:** street, harbour, black, office, park. Light is flat noon everywhere except the harbour.
6. Captions are readable and in sync, and the picture does change every 2 to 3 s in the first half. That is the only part that passes.

**Scorecard:** lines illustrated 0.5/3 · characters 0/2 · sets/light 0.5/1 · pace 0.5/1 · camera 0.5/1 · captions 1/1 · stop-scroll 0/1 → **3/10** (hard fails present).

**Fix list (numbered):**
1. Remake in the Town3D engine (`"engine": "town3d"`, per-scene `shot3d`) with the same character pipeline as 002. Do not patch the 2D version.
2. Write `storyboard.md` splitting every line at its key words, one literal picture per beat (tank looming over the North End, rivets popping, wave height against a 3-storey building, elevated railway girders bending, rescuers stuck waist-deep, harbour turning brown).
3. Replace the black-void "You see" section with a real explainer: cold January air, warm molasses, it thickens as it cools (thermometer + viscosity close-ups, the syrup prop from PR #4 is a start).
4. Keep every face inside the safe area (10% margins); no character half-hidden behind the wave.
5. Add at least 4 sets and 2 light moods (cold winter morning, harbour, night cleanup, courtroom, modern park).
6. Send quarter-size stills for scoring before the full render (STUDIO.md 7, gate 3).

---

## Visual pass #2 (Claude Code, Dec 5 18:30Z): 2/10, FAIL ❌

Render checked: the 16:30Z Town3D render of 001 from `claude/town3d-default-1796485790` (PR #21, run 47538781091). That run's frames artifact can't be downloaded from the QC bot's sandbox and its contact sheet was not pushed, so I re-rendered 8 stills of the same branch and `scenes.json` on Town3D at 1/3 size: [qc_town3d_stills.jpg](qc_town3d_stills.jpg). Timings are estimated (no TTS), which shifts captions slightly but not what is on screen.

This is not a remake of 001. It is the unchanged 001 script played on the Town3D default from PR #21, and the 3D town is hard-built for 1518 Strasbourg.

**What's bad, first:**
1. **Hard fail: no line is illustrated.** "A STEEL TANK", "BURST", "ITS TRACKS", "LIKE WET CEMENT", "THE COMPANY BLAMED": every one shows the same timber-framed German square and the dancing-plague cast standing still. There is no tank, no molasses, no wave, no train, no harbour, no court, no park.
2. **Hard fail: wrong place and era.** Boston 1919 is shown as a medieval European square with gables and shutters.
3. **Hard fail: the same shot repeats.** 0:02, 0:10, 0:20 and 1:00 are almost the same frame (wide square, green figure foreground, red figure behind). The other four are the same red-figure close-up with a pink/orange grade change. That is 2 setups for 72 s.
4. Big number titles ("1919", "8,700,000 L", "BROWN PAINT") sit on the building facades with no object to anchor them.
5. Faces: the foreground yellow figure is blurred and cut off at the left edge in 4 of 8 frames. As depth-of-field it is fine once; here it repeats.
6. What passes: captions readable, characters consistent, lighting and depth of field are a real step up from the 2D look.

**Scorecard:** lines illustrated 0/3 · characters 0.5/2 · sets/light 0.5/1 · pace 0/1 · camera 0.5/1 · captions 0.5/1 · stop-scroll 0/1 → **2/10** (hard fails present). Bar for a Short: 7/10.

**Fix list (numbered), on top of pass #1's list:**
1. Do not ship any non-Strasbourg episode on Town3D until it has its own set. 001 needs a Boston 1919 set in `studio/src/town`: brick North End street, the 50-ft steel tank, the elevated railway (Atlantic Avenue), harbour edge.
2. Add molasses as a real 3D prop: brown wave volume, flooded street surface, stuck people waist-deep.
3. Recast for 1919 (flat caps, long coats, winter clothes, workers, a policeman, a horse cart), not the 1518 cast.
4. Write `storyboard.md` with one shot per key word and a distinct camera setup at least every 3 s, then send quarter-size stills for scoring before the full render.
5. Put number titles on objects (the tank with "8.7 M L", a thermometer, a clock at 12:40), not on blank facades.
