# 147-island-warship: The Warship That Pretended to Be an Island

Idea issue: #130 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- HNLMS Abraham Crijnssen was a small Dutch minesweeper based at Surabaya, Java, when Japan invaded. [1]
- In early March 1942 she was ordered to Australia. Japan held the air and her own defences were weak. [1] Her top speed was 15 knots. [3]
- The crew cut trees and branches from nearby islands and covered most of the ship. [2][5] Exposed hull was painted to look like rock. [5][6]
- By day she anchored close to shore and stayed still. She sailed only at night. [2][3][5]
- The foliage was replaced daily. [2]
- Two sister ships, Eland Dubois and Jan van Amstel, also left Surabaya on 6 March, trying to reach Australia. [2][7][8] Eland Dubois was scuttled near the Gili islands on 8 March after boiler trouble and crew shortages. Jan van Amstel was sunk by the destroyer Arashio the same day. [3][7][8]
- A third sister, Pieter de Bitter, was scuttled at Surabaya and never left. [3][7] The script does not count her.
- She left Surabaya at 21:30 on 6 March [2] and reached Geraldton, Western Australia, on 15 March [1][2]. That is the "nine days".

## Where sources disagree (keep these in mind when editing)
- Arrival: some sources give Geraldton on 15 March [1][2], others Fremantle on 20 March [3][5]. [7] explains both: she reached Geraldton first, then went on to Fremantle. The script uses Geraldton.
- Pieter de Bitter was scuttled on 2 March [3] or 6 March [7]. Left out.
- [4] and [6] tell the camouflage story without the daily foliage detail; that detail comes from [1] ("regularly") and [2] ("daily").
- The script does not claim that Japanese planes saw her and were fooled. No source read shows that, so do not add it.
- The loss of life on the sister ship is left out on purpose.

## Sources
1. Australian War Memorial: https://www.awm.gov.au/exhibitions/alliesinadversity/australia/crijnssen
2. Australian Register of Historic Vessels: https://arhv.sea.museum/en/objects/147219/abraham-crijnssen
3. Royal Australian Navy, Sea Power Centre: https://seapower.navy.gov.au/hmas-abraham-crijnssen
4. Amusing Planet: https://www.amusingplanet.com/2025/07/abraham-crijnssen-ship-that-disguised.html
5. HeritageDaily: https://www.heritagedaily.com/2016/06/hnlms-abraham-crijnssen-evaded-japanese-bombers-in-wwii-by-disguising-itself-as-an-island/111788
6. DutchReview: https://dutchreview.com/culture/history/world-war-ii-the-dutch-ship-disguised-as-an-island/
7. Traces of War: https://tracesofwar.com/articles/2728/Escape-of-Hr-Ms-Abraham-Crijnssen.htm
8. Cultural Heritage Agency of the Netherlands: https://mass.cultureelerfgoed.nl/eland-dubois

## Voice note
- "Crijnssen" is Dutch, roughly "KRINE-sen". Check it in the take: it is said in scenes 2 and 10.

## Visual notes / engine additions
- New set `sea` (`studio/src/short/Sea.tsx`): `time` day / dusk / night, `isles` 0 to 2, `coast` "java" or "red", `shore: true` for a beach (stand people at y 0.7 or more), fx `smoke`.
- New figures: `fig-minesweeper`, `fig-ship-foliage`, `fig-ship-rocks`, `fig-island-ship` (pose "night"), `fig-warplanes` (they fly above the captions), `fig-sailor` (poses "carry", "paint", "wave").
- The foliage and rock layers sit on the ship when x, y and size match, so scenes 4 and 5 show the disguise going on.
- The ship and planes are plain period designs, not copies of a photo or an exact aircraft type.
- Scene 6 is the laugh beat: an island sails past the other islands. The last line repeats the hook.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
