## QC report: PASS ✅

File: `video.mp4`

| Check | Result | Detail |
|---|---|---|
| Length | ✅ | 103.8s (target 61 to 180s) |
| Resolution | ✅ | 1080x1920 (target 1080x1920) |
| Frame rate | ✅ | 30.00 fps |
| Audio stream | ✅ | aac 48000 Hz |
| Loudness | ✅ | -15.2 LUFS (target -14) |
| True peak | ✅ | -1.6 dBTP (keep under -1) |
| No dead air | ✅ | none |
| No black frames | ✅ | none |
| No frozen video | ✅ | none |

**Next:** AI visual pass on `frames/` (picture changes every 2 to 3 s, captions readable and in sync, characters consistent, nothing cut off, no glitches). See STUDIO.md section 7.

---

## Visual pass (Claude Code, QC manager): 6.5/10 by the scorecard, with 2 hard-fail glitches

Render checked: `final.mp4` (commit 25dc27e, 1080x1920, 103.9 s) + `contact_sheet.jpg` on `feat/ai-images`, extra frames pulled at 3.5 s steps. Bar for a Short: 7/10.

**Note:** the owner has already reviewed and approved this upload on issue #5 (Dec 5). This pass is for the record and for the next video. It does not block that decision.

**What's bad, first:**
1. **Hard fail (glitch): orange placeholder rectangle** behind the Saint Vitus statue ("ST VITUS / OF / HE PUNISHED SINNERS", about 7 s). It reads as a missing texture. Also a flat blue square on the wooden wall at "HALLS".
2. **Hard fail (glitch): untextured / wireframe buildings** at the frame edge: grey grid building at "FRAU TROFFEA STEPPED" and "OUT OF HER", sketch-line pink wall at "6 DAYS / STRAIGHT" and "IN THE BURNING", same at the "SILENCE / MORE MUSIC" end shot. A small grey square floats in the sky at "DANCERS COLLAPSED".
3. **Headless held shot:** "BEGAN TO TAP / THEN SPIN" is the same waist-down frame of Troffea for ~6 s with no movement in the stills. An insert is fine for 1.5 s, not two beats.
4. **Out-of-style last set:** the shrine shot has neon-green grass and a plain white box house, much flatter than the rest.
5. **Small subjects in wide crowd shots** ("A", "PEOPLE WERE DANCING", "SO WHEN TROFFEA"): the crowd is tiny figures on a big empty square; on a phone it reads as ants.
6. **Length:** 104 s is long for a cold Short; the middle (council / halls / musicians) repeats the same "more dancing" beat.

**What works:** the AI-ref characters (Troffea, the girl, the physician, the councillor) are the best this studio has made: consistent, expressive, props in hands (flask, proclamation). Warm golden light, the dark famine interior, and the close-ups on faces give real mood. Captions readable and in sync. Picture changes every 2 to 3 s.

**Scorecard:** lines illustrated 2/3 · characters 1.5/2 · sets/light 1/1 · pace 0.5/1 · camera 0.5/1 · captions 1/1 · stop-scroll 0/1 (no single "what am I looking at" frame in second one) → **6.5/10**. Under the rulebook the two glitch items are hard fails, so strictly this would not pass QC without fixes 1 and 2.

**Fix list (for a v2, or for the next episode in this engine):**
1. Replace the orange and blue placeholder rectangles with a real texture (stained-glass window / tapestry) or remove them.
2. Push the town set dressing past the camera frustum, or tighten framing, so no untextured or wireframe building is ever in shot; remove the floating grey square.
3. Cut "BEGAN TO TAP / THEN SPIN" to one 1.5 s feet insert, then a full-body spin.
4. Re-light/re-texture the shrine set to match the town (muted grass, timber house).
5. In wide crowd shots, put 1 to 3 hero dancers in the foreground at readable size.
6. Trim to about 75 to 85 s by merging the council/halls/musicians beats.
7. Open on a stop-scroll frame: Troffea's exhausted face mid-spin with "1518" rather than a wide of tiny figures.
