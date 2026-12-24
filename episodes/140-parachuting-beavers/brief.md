# 140-parachuting-beavers: Idaho Dropped 76 Beavers Out of Planes

Idea issue: #111 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- In fall 1948 Idaho Fish and Game dropped 76 beavers into the Chamberlain Basin by parachute. [1][2][3]
- A post-war building boom around McCall put homes along streams. Residents complained that beavers chewed trees and clogged irrigation ditches. [4]
- The old method took days by horse or mule. Elmo Heter's report: "Horses and mules become spooky and quarrelsome when loaded with a struggling, odorous pair of live beavers." [2][3]
- Heter, of Idaho Fish and Game, used surplus World War II parachutes. [1][3][4]
- His wooden box stayed shut in the air and opened on landing. [1][2][3]
- Geronimo, an older male, was dropped again and again on a landing field, and crawled back into his box each time people approached. [2][4]
- He got a priority place on the first flight into the wilderness, with three young females. [1][2][4]
- All but one of the 76 survived, so 75. [1][3]
- A year later the transplanted beavers had built dams and houses, bred and stored food. [2]

## Where sources disagree (keep these in mind when editing)
- The one death: it jumped or fell when the lashings broke [2], or chewed its way out in midair [4]. The script gives only the survival number.
- Early test drops used dummy weights before any beaver. [1][3]
- Cost was about $30 for four beavers, but today's equivalent differs by source, so it is left out.
- No source read names the plane type.

## Sources
1. Smithsonian: https://www.smithsonianmag.com/smart-news/time-beavers-parachuted-idahos-backcountry-180953918/
2. Scientific American, quoting Heter's 1950 paper: https://www.scientificamerican.com/blog/running-ponies/why-76-beavers-were-forced-to-skydive-into-the-idaho-wilderness-in-1948/
3. Boise State Public Radio: https://www.boisestatepublicradio.org/environment/2015-01-14/parachuting-beavers-into-idahos-wilderness-yes-it-really-happened
4. Popular Science: https://www.popsci.com/environment/beaver-drop-idaho/

## Visual notes / engine gaps
- **Most important gap: there is no sky lane.** Actors stand on the ground plane, so the plane skims the horizon and parachutes start at the horizon and slide down the field. Letting `y` go below 0 would let them fall from the real sky. Worth fixing before rendering, because the drop is the whole story.
- Each drop is two actors on one path: a red `parachute` with a sepia `wooden-crate` 0.1 lower. Keep the pair in sync if either is moved. Check on a still that the crate meets the parachute lines.
- No mountain lake set: scene 2 uses `river`, which has a town skyline behind it, plus cabins. The beaver dam is a `wood-pile`, because the `dam` icon is a concrete one.
- Only a horse's head exists in game-icons, so the packhorses in scene 4 are `horse-head`.
- 1948 people = `person` and `walk` (the `fig-*` people are Victorian).
- Scenes 7 and 8 share the airfield and seed. Scenes 1 and 10 share the drop field, so the loop matches.
- Laugh beat: scene 8, Geronimo climbing back into the box.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
