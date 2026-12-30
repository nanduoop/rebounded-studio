# 152-camel-corps: The Year the US Army Bought Camels

Idea issue: #141 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- Congress approved $30,000 in 1855. USS Supply, a Navy ship, bought camels in Turkey, Egypt and Tunisia. [1][2]
- They landed at Indianola, Texas, in May 1856. The sources give 33 or 34 animals, so the script says "more than thirty". [1][2]
- The US had acquired large desert areas after the war with Mexico ended in 1848. [2] Camels needed less water and forage than mules. [1]
- At a demonstration, bystanders swore a camel could not get to its feet under four bales of hay. It rose and walked off. [3][4]
- Camels carried heavier loads than mules and ate desert plants that horses and mules would not. [1]
- Enlisted men found them "loathsome", they spat and smelled, and horses and mules bolted, dragging buggies behind them. [3]
- Jefferson Davis, who had got the project funded, sided with the Confederacy. The herds were sold during and after the Civil War. [1]
- Many camels were abandoned or escaped. Alleged sightings were recorded until the 1940s. [1]

## Keep these hedges
- "Almost everybody" (scene 7): Wayne, Beale and Robert E. Lee rated the camels highly.
- "people swore they saw" (scene 9): most later sightings are unproven.
- Leave out the "Red Ghost" of Arizona: that legend involves a death and a corpse.
- "Outrank you" is a joke. Camels held no rank.

## Sources (read through WebFetch extracts)
1. US Army: https://www.army.mil/article-amp/166054/the_history_of_the_army_camel_corps
2. History Today: https://www.historytoday.com/archive/history-matters/rise-and-fall-us-army-camel-corps
3. Sports Illustrated Vault: https://vault.si.com/vault/1979/12/24/yesterday-the-us-armys-camel-corps-might-have-succeeded-but-for-mulish-men
4. HistoryNet: https://www.historynet.com/?p=13741891

## Visual notes / engine additions
- New set `desert` (`studio/src/short/Desert.tsx`): `place` "open", "coast" (Navy ship and gangway), "market" (Mediterranean port) or "fort" (Camp Verde), with `time` day, heat, dusk or night. The usual `fx` work on it.
- New figures in `CamelFigs.ts`: fig-camel (poses "kneel", "hay", "pack", "spit", "graze", "cap", "wild"), fig-mule ("pack", "tired", "drink", "bolt"), fig-bluecoat ("salute", "nose", "laugh", "lead", "point"), fig-officer, fig-texan, fig-handler, fig-davis, fig-hatched-sign (the "camels for sale" board), fig-thornbush, fig-trough, fig-buggy.
- New actor motion `"rise"`: a kneeling camel stands up in about a second. In scene 5 it rises, then walks off.
- Davis is a simplified figure in a grey suit, not a portrait. The fort, ship and port are plain period designs, not copies of real buildings.
- Laugh beat: scenes 4 and 5, the hay bet. The last line returns to the "recruits" in the hook.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
