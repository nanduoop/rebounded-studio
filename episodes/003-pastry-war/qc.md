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
