# 149-weevil-trial: The Village That Took Weevils to Court

Idea issue: #139 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- In 1587 the people of Saint-Julien, now in southeastern France, went to the church court over green vine weevils eating their vineyards. The insects were "barely larger than a grain of rice". [1][3]
- They asked the court to give the insects a new defence and to go ahead with excommunication. [4]
- An earlier case ran in 1545 and 1546. That judge ordered prayers and processions, and the weevils soon went away. [1] "Forty years earlier" is rounded (41 to 42 years).
- The insects had an advocate, Pierre Rembaud, and a procurator, Antoine Filliol. [1][3][4]
- The defence argued that animals were created before man and that Genesis gives them "every green herb" to eat. [1][2]
- The villagers offered the insects a permanent plot of land, La Grand Feisse. [3][4]
- On 3 September 1587 Filliol turned it down as barren. [3][4] The court then appointed experts to inspect it. [1][4]
- The case began in April and was still open in September. [4]
- The verdict is unknown, because the end of the record is missing. [1][2][3]

## Keep these hedges
- "The story goes" and "There's no proof" (scene 10). [2] says insects ate the last page. [3] says "rats or bugs of some sort". [1] says there is no evidence for it.
- Scene 8 says "the weevils' side", not Rembaud, because Filliol was the one who refused the land. The picture uses the same lawyer figure.
- Do not say the weevils won or lost.
- The villagers called the land full of trees and shrubs, and the defence called it barren. [4] Scenes 7 and 8 show the two versions on purpose.
- [2] says the second case came two years after the first. The other sources say 1587.

## Sources (read through WebFetch extracts)
1. BBC Wildlife (Discover Wildlife): https://www.discoverwildlife.com/animal-facts/insects-invertebrates/weevil-trial
2. Commonplace Facts: https://commonplacefacts.com/2022/03/08/deliver-us-from-weevils-the-time-a-town-put-a-bunch-of-insects-on-trial/
3. E. P. Evans, The Criminal Prosecution and Capital Punishment of Animals (1906), Project Gutenberg: https://gutenberg.org/files/43286/43286-h/43286-h.htm
4. EsoterX: https://esoterx.com/2016/03/27/the-lesser-of-two-weevils-a-16th-century-insect-trial/

## Voice note
- "Rembaud" is roughly "rom-BOH" (scene 5). "Saint-Julien" is roughly "san zhool-YEN" (scene 2).

## Visual notes / engine additions
- New file `studio/src/short/Weevil.ts`, added to `People.ts`: fig-weevil, fig-weevildock, fig-judgebench (pose "point"), fig-lawyer (poses "argue", "bible", "refuse"), fig-winegrower (poses "fist", "pray", "offer"), fig-winegrowerwoman (poses "fist", "pray"), fig-crossbearer, fig-vinerow (pose "eaten"), fig-leafscale, fig-sheep, fig-hen, fig-firstman, fig-weevilplot (pose "barren"), fig-lastpage (pose "crumbs").
- Actors can take `look` (a number) to choose a different outfit. PR #138 makes the same one-line change.
- The weevils are drawn far larger than life. Scene 2 shows the real scale next to a grain of rice.
- Laugh beat: scene 3, "For beetles." The last line returns to the hook.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
