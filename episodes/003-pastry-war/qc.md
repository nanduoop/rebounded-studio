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

## Claude visual pass #5 (Dec 8, ink-mix.mp4 at 9e5a18c): 7.1/10 PASS (Shorts bar 7)

Scored from 1 fps sheets over all 73 s, full frames at 1.5 / 34 / 49 / 70 s, and a short-term loudness trace of the mix.

**What moved it over the bar:** the SFX item from pass 4 is done. Cannon, glass, feet, crowd and drum cues land on the spoken word (`mix_sfx.py` keys them to word frames), and they sit 12 to 16 dB under the voice. Short-term loudness stays between -14 and -16 LUFS for the whole film with no spikes on the cannon beats, so the cues shouldn't mask the narration. Visuals are unchanged from ba301d6 (6.9): every line is shown in a staged set, the cast is distinct (chef, minister, clerk, banker, envoy, Santa Anna), the picture changes every 2 to 3 s, and nothing is cut off.

**Still weak (polish for a v2, not blockers):**
1. Spoken hook ends at about 4.4 s (target 2 s). Tighten line 1 or cut "In 1838," from the voice and keep it on the date card.
2. No music or ambient bed. Between cues the film is voice-only. A low sea/street bed under scenes 1, 8, 9 and the plaza scenes would add a lot.
3. Scene 10: Santa Anna "comes charging back" down the Mexico City bakery street. He defended Veracruz, so this should be the fort/harbour set.
4. Dim unspoken caption words over bright windows (0:49 "AND THE CAKE SHOP" over the counting-house window) are hard to read until they light up.
5. Distant blockade ships are small identical paper stacks. Fine at phone size, but repetitive across scenes 1, 8, 9 and 11.
6. Synthesized SFX were checked by level only, not by ear. Give it one listen on the Review Room before approving.

Verdict: ready for the owner's Review Room. Nothing uploads until it's marked Approved there.
