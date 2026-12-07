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

## Visual pass #6 (Claude, Dec 7 12:30 UTC) on render 43f3d6f (fix 5fb146a): **7.0/10, PASS** (Shorts bar 7)

Watched preview.mp4 at 1 fps (three 8x3 sheets) plus full frames at 0:28, 0:44, 0:57, 1:03, 1:07. Pass #5 findings are in git history (b073981).

**Conflict note:** Claude Code also did the 5fb146a fix pass, so this is a self-review. The score is kept deliberately strict; the owner should still watch it before upload.

**Pass #5 fix list, checked**
1. Leak: fixed. A glossy brown trickle runs down the tank into the kid's pail (0:12-0:15), pail above the caption.
2. Steel crack: fixed. Jagged dark splits with a rivet popping (0:21-0:23).
3. Salt-water wash: mostly fixed. Hose with a water jet and a drain (0:54-0:55). The jet reads a bit like a ribbed white tube rather than water, but the line is shown.
4. "Moves fast": fixed at 0:42-0:43 (street level, lamp posts, wave front). 0:44 still cuts to a blurry macro smear for half a second.
5. Faces: partly. Hats, hair and brows differ now (kid, company man, judge, firemen), but it's still one peg-doll face shape.
6. Court framing: half fixed. Verdict shot (1:02-1:04) has the man, judge and COMPANY LIABLE in frame, but see #2 below.
7. Second-half light: fixed. Harbour, court, park are in clear light; orange kept for the rescue.
8. Captions: fixed. Mid-frame, smaller, word-by-word.

**Still wrong, worst first (polish list, not blocking a Shorts pass)**
1. **0:27-0:28 "then the steel split open in seconds":** the burst is a lumpy cushion-shaped mound with orange balls floating above it. It reads as a sofa, not a tank ripping open. The weakest beat left.
2. **0:57-0:59 court "the company blamed anarchists":** the top hat covers the judge's face, and at 1:02-1:04 a placard ending in "NG" is cut off at the left edge.
3. **1:06-1:08 Langone Park:** pale cream ellipses float in the air with no clear meaning, and both locals are cut at the knees.
4. **0:56 "the harbour stayed brown":** there is no water in the shot; the ship sits on brown ground, so "harbour" doesn't read.
5. **Faces:** same peg-doll face shape for everyone; fine for a Short, not for the long-form 9/10 bar.
6. **Captions:** the dimmed not-yet-spoken words are hard to read on mid-brown backgrounds (0:16, 0:20, 0:25).

**Scorecard:** lines illustrated 2.5/3 · characters 1/2 · sets + light moods 1/1 · picture change 1/1 · camera grammar 0.5/1 · captions 0.5/1 · stop-scrolling 0.5/1 = 7.0

**Verdict:** ready to upload as a Short (7.0 meets the 7/10 Shorts bar). Owner review on the Review Room first; the polish list above is for a v2 or if the owner wants it at 8.
