# 137-captain-of-kopenick: The Shoemaker Who Arrested a Mayor

Idea issue: #103 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- Wilhelm Voigt, a cobbler's son who had tried and failed to work as a cobbler, had several prison terms behind him, including 12 years for forgery. [1] He could not get work without papers, or papers without work. [2]
- He pieced together a shabby captain's outfit from several junk shops in Berlin and Potsdam. [1]
- 16 October 1906: a group of 10 soldiers saluted him and he ordered them to follow. [2] They went to Köpenick by train. [1]
- He bought them beer on the way. [3][4]
- He had the town hall entrances sealed [3] and arrested Mayor Georg Langerhans over irregularities in the sewage works fund. [1][2] The mayor was sent to Berlin under escort. [3][4]
- He had wanted a passport, but the passport office was at the opposite end of town. [2]
- He took the town's cash and signed a receipt for it. [4]
- Arrested ten days later, sentenced to four years, pardoned by the Kaiser in August 1908. The Kaiser was reported to be highly amused. [1][2]

## Where sources disagree (keep the hedges when editing)
- Money: 3,557 marks 45 pfennig [1], 4,002 marks 37 pfennig [3], "more than 4,000" [2]. The script says "around four thousand".
- The passport motive is the usual telling and "reportedly" must stay. So must "reportedly" on the Kaiser's reaction.
- Soldiers: 10 [1][2], or "ten or eleven" in two groups [3]. Transport: train [1][4], tramway [3].
- Uniform: junk shops [1] or one second-hand shop [2].
- "Pardoned" follows about 20 months in prison after a four-year sentence; the script does not state the sentence.

## Sources
1. Irish Times, "From cobbler to celebrity - by donning a captain's uniform": https://www.irishtimes.com/news/from-cobbler-to-celebrity-by-donning-a-captain-s-uniform-1.1015108
2. HistoryNet, "Captain of Köpenick": https://historynet.com/captain-of-kopenick/
3. Amusing Planet, "Wilhelm Voigt: The Amiable Scoundrel": https://www.amusingplanet.com/2025/12/wilhelm-voigt-amiable-scoundrel.html
4. Treptow-Köpenick district office (told in Voigt's voice), "Hauptmanngeschichte": https://www.berlin.de/ba-treptow-koepenick/ueber-den-bezirk/historisches/hauptmanngeschichte-1695077.php

## Visual notes / engine gaps
- Voigt is `fig-navvy` as himself and a red `fig-soldier` as the captain, so he stands out from his ink-dark soldiers.
- `fig-soldier` wears a shako and carries a musket; there is no 1906 Prussian figure with a spiked helmet. The Kaiser is `fig-napoleon` with a crown, also a stand-in.
- Town hall = `bank` icon on road / city sets. `landmark: false` everywhere (no clock tower).
- The first and last scenes share the same street and seed, so the loop matches.
- Laugh beat: the passport office was on the other side of town.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
