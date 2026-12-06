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

## Visual pass: Claude Code, Dec 6 2026 06:20Z (render a835e89, PR #23)

Watched `preview.mp4` at 1 frame/s (70 frames) against `storyboard.md`. Format is a 70 s 9:16 Short, so the bar is 7/10.

**Score: 4/10, FAIL.** This is a big step up from the 2/10 Strasbourg render: it is Boston now, with a tank, a flood, an elevated railway, a rescue, a courtroom and Langone Park. But a third of the runtime is close-ups of a blank tank wall, and the molasses doesn't read as a deadly wave.

### Hard fails
1. **Shots of nothing:** 0:18 to 0:22 is about 5 s of plain brown wall with rivets (the "brown paint" line). 0:12 to 0:13 and 0:24 to 0:26 are a rivet and a blob on a grey wall. 0:56 is brown ground with a post (the harbour boat doesn't read as a boat or as water). 0:44 to 0:46 is a grey void behind the tabletop.
2. **Glitch:** a tank rivet renders through the middle of the "8,700,000 L" plate (0:09 to 0:11) and through the "WATER TEST?" plate (1:00 to 1:01).

### By line
| # | Line | Verdict |
|---|---|---|
| 1 | Syrup killed 21 | OK-ish: worker in front of the molasses. No "21" on screen, and the molasses looks like a soft loaf, not a threat. |
| 2 | January 1919, warm, lunch | Weak: two small toys on an empty street. No lunch, no crowd, nothing says warm or winter. |
| 3 | 50 ft tank, 8.7 M litres | Tank wide shot is good. The litres beat is a wall close-up with the plate and the glitch. |
| 4 | Kids with pails | Good idea (child with pail at the tank), but it's preceded by 2 s of a rivet macro. |
| 5 | Painted it brown | FAIL: the company man appears for 2 s, then 5 s of brown wall. Show him painting, with the leak still dripping beside the brush. |
| 6 | 12:40, machine-gun rivets | Clock is good. Rivets popping are invisible: three static spheres on grey. |
| 7 | Steel split open | Unreadable: two dark slabs at the frame edges. The tank tearing needs a wide shot. |
| 8 | 8 m wall at 56 km/h | Weak: the same worker shot is reused 4 times (0:00, 0:29, 0:33 to 0:35). The wave never towers over buildings or people. "56 KM/H" holds 5 s. |
| 9 | Crushed buildings, twisted railway | Partly: a carriage on one straight pole with a few bricks. Nothing is twisted or crushed. |
| 10 | "You see" cooling demo | Readable: jug, pan, thermometer, spoon. But it's on a grey void, and the cut back to the street is the same flood shot again. |
| 11 | Rescuers, 150 injured | Best section: people waist-deep. The close-up at 0:49 to 0:50 crops the hat. "150 injured" is two tiny figures. |
| 12 | Cleanup, salt water, brown harbour | Worker with hose is OK. The harbour doesn't read. |
| 13 | Court, anarchists, water test | Static: same man and HEARING card for 6 of 8 s. Anarchists aren't shown. |
| 14 | Park, smelled sweet | Nice ending set. The last 2 s are an empty sign and bench. |

### Scorecard
Lines literally illustrated 1.5/3 · characters 0.5/2 · sets and light 0.5/1 (5 sets, but one light mood: the "golden" shots read the same as day) · picture change 0.5/1 (5 s holds at 0:18 and in court) · camera 0.5/1 · captions 1/1 (readable and in sync) · stop the scroll 0.5/1 → **4/10**.

Characters: round toy bodies with mitten hands. Consistent, and most of them hold something, but nobody has a signature item, and they don't meet the owner's "more realistic people" ask (Dec 4).

### Fix list (priority order)
1. Cut every macro wall shot (0:09 to 0:13, 0:18 to 0:26, 1:00 to 1:01). Replace them with medium shots that have a person and an action in them: plate on the tank with the street below, the company man painting, rivets visibly shooting out with the tank wall bulging.
2. Fix the rivet poking through the plates: move the plates off the rivet rows, or put them in front (z-offset).
3. Build a real wave: a tall front edge, higher than the first floor, sweeping *over* people, carts and a building front, filmed from a low angle. Show it in 3 different shots and don't reuse the same worker shot.
4. Show the tank tearing in a wide shot: shell halves peeling out and molasses flooding from the base.
5. Railway: bend the supports and tilt the track, and push a building front over.
6. Line 2: put a street crowd at lunch (sandwiches, a cart, coats open in the sun) and add a "January 15, 1919" card.
7. Court: an anarchist pamphlet or headline insert, a judge, and 2+ setups. Harbour: water that reads as water, with a boat.
8. Put a wall or room behind the tabletop demo, not a grey void.
9. Add a golden or overcast grade for the rescue and park, so there are 2 light moods.
10. Characters: give the worker, company man, child and rescuer one signature item each (cap and lunch tin, top hat and paint brush, pail, helmet and rope).

## Fix pass: Claude Code, Dec 6 2026 15:40Z (on top of a835e89 / c8a8059)

Codex hadn't picked up the 06:17Z fix list after 9 h, so I did it in `studio/src/town/Boston.tsx` and the `shot3d` keys in `scenes.json`. Lines and voice are unchanged. Local stills (one per camera key, before the last tweaks) are in `fix_stills_v2.jpg`.

| Fix | Done |
|---|---|
| 1. Macro wall shots | Gone. The litres, paint, crack, rivet and water-test beats are now wide or medium shots with people and an action in them: the boss painting the tank brown from the ground up, then walking away while the crack grows, and rivets shooting out with puffs and syrup jets while two people look up. |
| 2. Rivet through plates | Rivets moved onto two side seams, so the plates sit clear of them. |
| 3. Real wave | New `Wall`: a street-wide front with a rolling toe, a curling foam lip, lumps, flung spray and debris (a tossed cart, a barrel, planks). It has 4 different set-ups: a low shot of the worker fleeing, the aerial crest at roof height, three people running, and a horse-cart caught in the open. The worker shot isn't reused any more. |
| 4. Tank tearing | The halves hinge at the foot and peel outward in a new low `vast` lens, with the molasses slumping out of the split and two people running. |
| 5. Railway | Supports bent at the knee and kicked over, track dropped and tilted, nearest building fronts lean over the street, rubble and a syrup blanket. |
| 6. Lunch | Six people with sandwiches and a lunch tin, a pushcart with an umbrella, and a "JAN 15, 1919" board. |
| 7. Court and harbour | Raised bench with a wigged judge, an "ANARCHISTS?" easel for the blame beat, a "COMPANY LIABLE" verdict with a gavel, and 3 set-ups. The harbour has glossy water, ripple bands and a bobbing tug. |
| 8. Tabletop | Now in a 1919 kitchen: papered wall, wainscot, window and shelf. |
| 9. Two light moods | The golden key is a low amber sun with warm fog, clearly different from the blue winter noon. |
| 10. Signatures | Worker: cap and lunch tin. Boss: top hat and brush. Kid: pail. Rescuer: red helmet and rope coil. New lady (skirt and bun) and judge (robe and wig). |
| Extra | The pop-up word (e.g. "56 KM/H") now leaves after 2.5 s. Line 1's pop-up is "21 DEAD". The rescue wide shows 6 people stuck, with rescuers. |

**Self-score: about 6/10, still under the 7/10 Shorts bar** (I built it, so this needs a fresh QC pass on the CI render). What's left:
1. Characters are still round toys. The owner's "more realistic people" ask (Dec 4) needs a new body model, not just props.
2. The wave reads as a wave now but is blocky from the aerial angle (the body is a box).
3. The harbour water is still close in colour to the wharf in the amber light.
4. Some medium park shots frame the people very large. The sweet-smell wisps are faint.
5. There's no SFX yet (rivet pops, roar).
