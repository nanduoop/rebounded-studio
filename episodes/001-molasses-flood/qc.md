## QC report: PASS ✅

File: `video.mp4`

| Check | Result | Detail |
|---|---|---|
| Length | ✅ | 70.4s (target 61 to 180s) |
| Resolution | ✅ | 1080x1920 (target 1080x1920) |
| Frame rate | ✅ | 30.00 fps |
| Audio stream | ✅ | aac 48000 Hz |
| Loudness | ✅ | -15.7 LUFS (target -14) |
| True peak | ✅ | -1.7 dBTP (keep under -1) |
| No dead air | ✅ | none |
| No black frames | ✅ | none |
| No frozen video | ✅ | none |

**Next:** AI visual pass on `frames/` (picture changes every 2 to 3 s, captions readable and in sync, characters consistent, nothing cut off, no glitches). See STUDIO.md section 7.

---

## Visual pass #4 (Claude Code, Dec 6 2026 18:20Z) on render 2046bdd (fix commit 689e815)

**Score: 5.5/10, FAIL** (Shorts bar 7/10). Big step up from 4/10: the tank macros are gone, the tank now gets painted brown in shot, the rivets pop, the tank tears open wide, the railway really bends, the rescue wade and the court (judge, ANARCHISTS?, WATER TEST?, COMPANY LIABLE) all read. But the money shot, the molasses wave, still does not look like liquid, and line 10 ("You see...") is illustrated with objects nobody can read.

### Hard fails
1. **The wave reads as stacked logs / bread loaves**, not a flood (0:29 to 0:30, reused at 0:41 to 0:43, behind the close-up at 0:33 to 0:35). Rigid cylinders with dots on top and blobs underneath. No wet sheen, no front edge pouring forward, nothing being swallowed.
2. **Shot of nothing, 0:31 to 0:32** ("eight metres high"): the wave is a tiny fogged strip at the far end of an alley; 60% of the frame is a pale empty floor. The biggest number in the script gets the weakest picture.
3. **Shot of nothing, 0:44 to 0:46** ("winter air... thick like wet cement"): an empty kitchen wall, then a giant brown lump with a white stick. Nobody can tell what it is.
4. **Cut off:** the top-hat owner is sliced by the right edge at 1:02 to 1:04 (COMPANY LIABLE), and the LANGONE PARK sign is cropped to "RK" at 1:06 to 1:08.

### Other problems
5. Line 10 pour (0:39 to 0:40) shows a brown cylinder tipping and a pellet falling onto a plate: reads as a block falling, not a slow syrup ribbon. Needs a jug pouring a thin continuous ribbon that piles up slowly.
6. The 0:41 to 0:43 wave is the same set-up as 0:29: a repeat, during "a giant mass of it moves fast" where we need speed (low camera, wave passing over the lens, debris flying past).
7. Caption "UNTIL SUMMER" carries over the cut into the court at 0:57: the caption must change with the shot.
8. Character spec still missed: every face is the same peg doll; the lady's red dress is a bottle shape with no legs; nobody holds anything in the court wide (judge) and the park.
9. 0:56 harbour: a single toy tug on flat brown, no sense of a whole brown harbour or a summer change.

### Scorecard
Lines literally illustrated 2/3 · characters 0.5/2 · sets & light 1/1 · picture change 1/1 · camera 0.5/1 · captions 0.5/1 · scroll-stop 0.5/1 = 6, minus 0.5 for the hard fails = **5.5**.

### Fix list (in order of impact)
1. Rebuild the wave as a liquid surface: one displaced, glossy dark-amber sheet (MeshPhysical, clearcoat ~1, roughness ~0.15) with a curling forward lip, a sliding front edge, drips off the lip, and objects (cart, barrel, a person running ahead) being overtaken. Drop the log cylinders entirely.
2. 0:31 "eight metres": low camera at street level, wave filling the top two thirds of frame and towering over a house front with an 8 m scale marker beside it. No fog wash, no empty floor.
3. 0:41 "moves fast": new set-up, camera tracking backwards ahead of the wave, debris whipping past the lens.
4. Line 10: jug pouring a thin syrup ribbon into a bowl (slow), then a COLD thermometer frosting and the pool stiffening with a spoon standing up in it. Keep the subject large and centred.
5. Reframe 1:02 to 1:04 so the owner is fully in, and the park sign so it reads LANGONE PARK.
6. Split the line 12 caption at the shot cut (0:57).
7. Lady figure: visible legs/shoes under a shorter skirt; give the judge a gavel and the park couple a paper bag of sweets.

Don't re-score until scenes.json or the Boston set changes past 689e815.
