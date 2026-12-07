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

## Claude fix pass 4 (Dec 7 2026, 06:40Z)

Fix items 2 and 3 from the 21:25Z handoff:

- **Distinct officials.** `fig-mp` is gone from the episode. New figures in `studio/src/short/PeopleMx.ts`:
  `fig-minister` (Mexican minister: green tailcoat, green/white/red sash, grey hair, spectacles; pose `refuse` holds a hand up) for scenes 4, 6 and 12;
  `fig-clerk` (Paris ministry clerk: brown coat, ledger, quill behind the ear) for scene 5;
  `fig-banker` (portly, top hat, plum waistcoat, watch chain, money bag) for scene 11;
  `fig-envoy` (British envoy Pakenham: navy diplomatic coat with gold oak leaves, white breeches, plumed bicorne; pose `treaty` holds the treaty) for scene 12.
- **Shaded sails.** Every ship sail now has a lee-side belly shadow, a soft core band, seams and a wooden yard (`Ship` in `Mexico.tsx`), so the near warship no longer reads as flat paper.

Self-score: **6.9/10** (was 6.8). Still under the 7/10 Shorts bar. The one thing left that a cloud bot can't do is **SFX**: cannons, glass, crowd and the funeral drum need a render on the Mac with `SFX_DIR`. Without SFX the bombardment and looting beats feel empty, and that is what holds the score under 7.
