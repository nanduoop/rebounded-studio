## QC report: PASS ✅

File: `video.mp4`

| Check | Result | Detail |
|---|---|---|
| Length | ✅ | 91.1s (target 61 to 180s) |
| Resolution | ✅ | 1080x1920 (target 1080x1920) |
| Frame rate | ✅ | 30.00 fps |
| Audio stream | ✅ | aac 48000 Hz |
| Loudness | ✅ | -15.4 LUFS (target -14) |
| True peak | ✅ | -4.7 dBTP (keep under -1) |
| No dead air | ✅ | none |
| No black frames | ✅ | none |
| No frozen video | ✅ | none |

**Next:** AI visual pass on `frames/` (picture changes every 2 to 3 s, captions readable and in sync, characters consistent, nothing cut off, no glitches). See STUDIO.md section 7.

---

## Visual pass (Claude Code, Dec 5 2026): 3/10, FAIL

Render checked: `preview.mp4` + `contact_sheet.jpg` on commit 38126b2 (91.1 s, 1080x1920). Format: Short, bar 7/10.

The technical table above passes, but the picture does not. This was rendered on the old flat 2D stick-figure engine that already failed ep001 (3/10) and that the owner rejected on Dec 4; it is not the Town3D look. The script itself is good: a strong hook, a clear escalation and a real laugh beat (the leg's funeral).

**Hard fails (STUDIO.md section 7)**
1. **About 7 s of a black void** (roughly 0:52 to 0:59, "this was never really about pastries… the perfect excuse"): a stick figure holding a sign on pure black. This is the same hard fail as ep001.
2. **Picture does not change every 2 to 3 s.** There are static holds of 5 to 9 s: the opening "PASTRY WAR" sign (0:00 to 0:05), the bill/"600,000" card (about 6 s), "26 SHIPS" (about 8 s), the "STATE FUNERAL" graveside (about 9 s) and the closing shot (about 5 s).
3. **Glitches and text collisions.** Every newspaper prop reads **"THE BOSTON POST"**, an asset left over from ep001, in a story set in Mexico and France. The "600,000" caption sits on top of the newspaper's masthead, so the two sets of text overlap ("600,000ST"). The "26 SHIPS" title is half faded during the crossfade.
4. **Things cut off at the frame edge.** In the "BOOM" shots the characters are walking out of frame, half cut off; Santa Anna is clipped on the left edge at "a retired general"; and on "two years later" a crowd ghosts over the funeral during the crossfade.

**The script isn't shown on screen** (the owner's rule is that every line gets a picture)
5. "Twenty-six warships": a single tiny boat. "Cannons pounded the sea fortress": no fortress, no cannon, no smoke. All you see is two people standing on a pier.
6. The blast and leg amputation: Santa Anna just lies down on a modern street. There is no cannon shot and no missing leg, and the whole plot turns on that leg.
7. Wrong period: 1838 Mexico City is drawn as a modern high-rise skyline with a tarmac road and lane markings, and the officers wear modern helmets.
8. "Dug it up and gave it a state funeral. With cannons. And poems.": a sign and a frowning man. There are no cannons, no poems and no procession, so the laugh beat doesn't land.
9. "Dragged it through the streets": three people standing still. There is no leg and no dragging.

**Other**
10. It runs 91 s against the script's own target of 61 to 75 s. The pacing drags because the picture is static, not because there are too many words.
11. Characters change between shots: Remontel is a white-shirt stick figure, then the King is a purple figure with grey hair, and Santa Anna's outfit varies.

### Fix list (in priority order)
1. Re-render in **Town3D** (the current house look), not the 2D stick engine.
2. Get rid of the black-void shot: put the "perfect excuse" beat in a French ministry room or on a ledger close-up.
3. Replace the "THE BOSTON POST" prop with an episode-specific prop ("ROYAL DECREE", a bill from the French ministry, a Mexican treaty), and keep big number captions clear of any prop text.
4. Cut every hold to 3 s or less: add camera moves, cutaways and prop close-ups on each line.
5. Show the beats the script describes: a fleet of warships, a cannon barrage on the San Juan de Ulúa fortress, the cannon blast and Santa Anna with one leg (a crutch or peg leg afterwards), and a funeral procession with a coffin, cannons firing and a poet reading.
6. Draw the setting in its period: a low adobe and stone town, cobbles, and 1830s uniforms.
7. Keep every character fully inside the frame, and don't crossfade crowds over other scenes.
8. Trim to about 75 s.

---

## Fix pass (Claude Code, Dec 6 2026 03:30Z): ported to the Shorts ink-scene format, self-score 5/10, still below the 7/10 bar

Nobody had picked up the needs:fix for 12 h, so I rebuilt 003 as `short.json` in the owner-approved Shorts look (InkShort v7, the 104 Great Stink format) instead of the rejected 2D stick engine. The voice is free local Kokoro (`bm_george`, speed 1.3) and no credits were spent. Render: 80.3 s, technical QC all green (-14.6 LUFS). The contact sheet is `ink_contact_sheet.jpg`, one frame every 5 s. To render it you need the InkShort engine on `claude/project-thread-29bsd7` (PR #13): `scripts/render_short.sh episodes/003-pastry-war`. No SFX were used; add the owner's SFX library on the Mac.

**Fixed from the 3/10 list:** the black void is gone (#2). The leftover "THE BOSTON POST" prop is gone (#3). The modern skyline and tarmac are replaced with a period town and 1830s figures (#6). The runtime is cut from 91 to 80 s and the script tightened (#8). Every scene now has camera drift plus walkers, ships or crowds, so nothing holds still for 5 to 9 s (#4). The script beats now have on-screen objects: a fleet of 6 ships, a fort under fire, a cannon blast plus the leg, a coffin procession plus a cannon plus poems, and the crowd dragging the leg (#5).

**Why it is still 5/10 (honest):**
1. Too many scenes are thin: two or three icons on an empty ground (the bill, "Mexico said no", "perfect excuse", Britain). That breaks the owner's "full staged world" rule.
2. The settings read as Europe, not Mexico. The skyline is a church-spire town, and Britain and the French King share the same generic palace. There is no adobe or Veracruz harbour set, and no San Juan de Ulúa fortress (it is a small fort icon).
3. There is no Santa Anna character. He is a cavalry icon, then a leg icon. His one leg (crutch or peg leg) never appears on him, and the whole story turns on that leg.
4. Remontel is the generic top-hat gent with a gold chef-hat icon, not a pastry chef.
5. The ships and soldiers are dark silhouettes next to the full-colour gent, so the styles mix.
6. There are no SFX yet: no cannon booms, crowd or funeral drums.

### Fix list for the next pass (engine work, belongs on the Shorts engine branch)
1. Add Mexico sets to Sets.tsx: an adobe and stone 1830s town square with a bakery storefront (sign "PÂTISSERIE REMONTEL"), and a Veracruz sea set with the San Juan de Ulúa fortress walls plus a ship line, cannon flashes and splash.
2. Add People/Figures: `fig-chef` (whites + toque), `fig-santaanna` (general's uniform, then a version with a peg leg or crutch), `fig-mexsoldier` and `fig-french-sailor` in colour.
3. Restage the thin scenes as rooms with people: a French ministry with clerks stacking the bill, a Mexican cabinet saying no, and a treaty table with a British envoy.
4. Add cannon and funeral SFX from the HDD library when rendering on the Mac.

---

## Fix pass 2 (Claude Code, Dec 6 2026 13:00Z): Mexico worlds + period cast, self-score 6.5/10, still just under the 7/10 bar

Nobody picked up the 03:28Z fix list for 9 h, so I did it. Engine additions (Shorts engine, merged into this branch from `claude/project-thread-29bsd7`):
- `studio/src/short/Mexico.tsx`: four new staged worlds. `plaza` (1830s adobe square, twin-tower cathedral, volcano, fountain, the **PÂTISSERIE REMONTEL** storefront; variants `shop`, `looted` with a smashed window, hanging door and scattered cakes, `wide`, and `mob` with torches at night), `veracruz` (the French fleet on the horizon, the San Juan de Ulúa bastions with a Mexican flag; `fire` adds broadside flashes, wall hits, splashes and smoke), `office` (`nation` france / mexico / britain: different wall colour, portrait or flag, city through the window; `papers` stacks the bill on the desk), and `cemetery` (wall, cypresses, the leg's column monument; `salute` fires cannons, `dug` opens the grave).
- `studio/src/short/PeopleMx.ts`: full-colour `fig-chef` (Remontel, toque; pose cake / angry / shout), `fig-santaanna` (general's uniform and plumed bicorne; pose `peg` = wooden leg + crutch, `point`), `fig-mexsoldier` (pose loot), `fig-sailor`, `fig-king` (Louis-Philippe), `fig-peasant` (sombrero + serape; pose drag / shout), `fig-senora` (rebozo; pose mourn), plus colour props `fig-cannon`, `fig-leg` (pose bone), `fig-coffin` (flag-draped on a gun carriage), `fig-cake`, `fig-bill` (60,000 / 600,000 pesos).

Render: 80.3 s, 1080x1920, technical QC all green (-14.6 LUFS, no black or frozen frames). Free local Kokoro voice, no credits spent. Sheet: `ink_contact_sheet.jpg` (one frame every 2.5 s); `preview.mp4` is the 540x960 copy.

**Fixed from the pass-1 list:** #1 Mexico sets exist (adobe square + bakery storefront, Veracruz + the fortress). #2 Santa Anna is a real character and loses the leg on screen (peg leg + crutch from the blast onwards, and at the funeral and the grave). Remontel is a pastry chef. #3 the thin scenes are now rooms: the Mexican cabinet for "60,000" / "Mexico said no", the Paris ministry with the bill stacking up, and the British treaty table. #5 the ships, soldiers and props are in colour, so the styles no longer mix. Every line now has its picture: the looting, the bill, 26 ships, the bombardment, the leg, the funeral with cannons firing and a poet, and the crowd dragging the leg at night.

**Why it is 6.5, not 7 (honest):**
1. Five of the sixteen shots are the same office layout, and three of those are the blue Paris room with the same King pose. It reads as repetitive in the middle third (0:22 to 0:40 and 0:58 to 1:06).
2. The Veracruz shots are wide, so the people on the rampart are small. The hook (0:00 to 0:05) needs a closer, punchier frame: a ship firing in the foreground, with the cake big.
3. There are no SFX yet: cannon booms, breaking glass, crowd and funeral drums are missing. This is the biggest gap for retention.
4. In the 1844 mob shot the leg enters about 1 s before the crowd, so the first second shows a lone leg sliding across the cobbles.
5. Minor: the dug-up column in the last shot is drawn tipping over, which reads a bit like a glitch; the "poems" beat is only a gent with a gold scroll.

### Fix list (to reach 7)
1. Vary the room beats: make "Mexico ignored him" a Mexican desk with the letter thrown away, and the "real reason" a counting-house close-up (coins + ledger) instead of the Paris room again.
2. Add a close `veracruz` framing (`shot: "close"`, one ship big in the foreground firing) for the hook and "cannons pounded".
3. Add SFX when rendering on the Mac (`SFX_DIR`): cannon `bighit` on every broadside and the salute, glass on "looted", crowd ambience in the mob shot, drum under the funeral.
4. Delay the leg in scene 15 by ~20 frames, or start the crowd path earlier.

---

## Fix pass 3 (Claude Code, Dec 6 2026 21:25Z): self-score 6.8/10, still just under the 7/10 bar

The 12:58Z list sat for 8 h with no Codex commit, so I did it. No credits spent (free Kokoro voice again; ElevenLabs VO has not been made for 003). Render: 80.3 s, 1080x1920, technical QC all green (-14.6 LUFS, no black or frozen frames). Sheet: `ink_contact_sheet.jpg` (one frame every 2.5 s), `preview.mp4` is 540x960.

**Fixed from the pass-2 list:**
1. Room variety: the run of identical offices is broken up. "Worth less than a thousand / demanded sixty thousand" now plays outside the smashed bakery, with the chef shouting next to the 60,000 bill. "Mexico ignored him" is the Mexican cabinet, with the letter dropped on the floor and the chef storming in. "The real reason" is a new **counting house** (`office` nation `bank`: ledger shelves, a strongbox with a spinning dial, coin stacks growing on the desk, franc sacks), not the Paris room again. There are now 4 different rooms (Mexico, Paris, counting house, London) and the Paris room appears once.
2. Close ship: `veracruz` now takes `near: true`, which adds one French warship big in the foreground, firing broadsides with cannonballs arcing at the fort. It's used on the hook and on "cannons pounded".
3. Not done: SFX still need the Mac render with `SFX_DIR`.
4. 1844 mob: the crowd now leads and the leg is dragged behind them, so there's no lone leg sliding in first. The first ~1 s is the empty torch-lit plaza on "Two years later", which works as an establishing beat.

**Why it is 6.8, not 7 (honest):**
1. Still no SFX: no cannon booms, glass, crowd or drums. This is the biggest retention gap, and it only needs the Mac render.
2. The same `fig-mp` official stands in for the Mexican minister, the Paris clerk, the banker and the British envoy, so characters blur across rooms. They need distinct figures (Mexican minister in a sash, a French banker in a waistcoat).
3. The big foreground ship's sails are plain cream boxes. They need shading or curve to look like canvas.
4. Minor, carried over: the tipped column in the last shot, and "poems" is only a gent with a scroll.

### Fix list (to reach 7)
1. Render on the Mac with `SFX_DIR`: cannon `bighit` on every broadside (hook, 0:33-0:37, 0:46) and the funeral salute, glass on "looted", crowd under the mob, drum under the funeral.
2. Add `fig-minister` (Mexican sash) and `fig-banker` to PeopleMx.ts, and use them in scenes 5, 7 and 12.
3. Shade the sails on the `near` ship.
