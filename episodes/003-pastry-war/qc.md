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

## InkShort sound-mix candidate

The report above is for the legacy renderer. The InkShort export to review is [ink-mix.mp4](ink-mix.mp4), with an [updated contact sheet](ink_mix_contact_sheet.jpg).

- Technical QC passed at 73.0 s, 1080×1920, 30 fps, with 48 kHz AAC, −14.7 LUFS and −1.9 dBTP. No long silence, black frames or freezes were detected.
- Added cannon fire, glass and footsteps in the looting beat, crowd sound for Santa Anna and the mob, and funeral drums. The mix combines synthesized effects with the studio’s external library for cannon, glass and crowd textures.
- Rebuild the voice and timeline with `scripts/build_short.py`, then run `python3 episodes/003-pastry-war/mix_sfx.py studio/public/short --sfx-dir /path/to/sfx` before the InkShort render. The second step can be repeated against the same voice track.
- The narration text is unchanged. Its opening sentence ends at about 4.4 s, beyond the studio’s two-second spoken-hook target. Visual and listening scores are pending.
