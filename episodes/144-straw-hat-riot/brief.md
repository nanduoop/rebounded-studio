# 144-straw-hat-riot: New York Rioted Over Straw Hats

Idea issue: #126 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- Straw hats were for summer. The season customarily ended on September 15, and boys would snatch and stomp hats worn after that. [1][3]
- In 1922 it started early, on September 13. Boys took hats from factory workers, many of them leaving work on the Lower East Side. [2][4]
- They then tried dock workers, who fought back. The brawl stopped traffic on the Manhattan Bridge. [4][5]
- On September 14, gangs carried long sticks, some with nails in the end. [1][4]
- A crowd on Amsterdam Avenue was put at about 1,000. [2][4] Several men needed hospital treatment. [5]
- Hat shops stayed open late to sell replacements. [2][4][5]
- The New-York Tribune reported a dozen or more arrests. Seven boys were spanked by their parents at the East 104th Street station, on the lieutenant's orders. [1][4]
- Magistrate Peter A. Hatting heard cases. He said a man could wear a straw hat in a January snowstorm if he wished. This was reported on September 14, early in the riot. [1][7]
- Hat snatching came back in later Septembers, on a smaller scale. [2][6]

## Where sources disagree (keep these in mind when editing)
- Length: "eight days" [1], "three days" [5], or calm by about September 16 [6]. The script says "for days".
- The 1,000 figure comes from one man's account in the press [4], so keep "said to be".
- A man was reportedly killed over a straw hat in 1924. [3][4][5] Left out of the script on purpose. Nobody is reported killed in 1922.

## Sources
1. New York Public Library: https://www.nypl.org/blog/2022/09/23/straw-hat-riots-nyc
2. FEE: https://fee.org/articles/hat-havoc-in-the-big-apple/
3. Mental Floss: https://www.mentalfloss.com/history/straw-hat-riots-1922
4. Ripley's: https://www.ripleys.com/stories/straw-hat-riot
5. Amusing Planet: https://amusingplanet.com/2021/12/the-straw-hat-riot-of-1922.html
6. Slate: https://www.slate.com/blogs/crime/2013/04/03/straw_hat_riot_remembering_one_of_the_weirdest_crime_sprees_in_american.html
7. New York State Library: https://nyslibrary.libguides.com/blogs/system/um-historically-not-straw-hat-riots-of-1922

## Visual notes / engine gaps
- Men in straw hats are `fig-mp` plus a gold `skimmer-hat` with the same path, timing, count and spread, lifted to the head. If you change one of a pair, change the other. A drawn 1920s man in a boater (`fig-boater`) would be better.
- The hats sit slightly tilted, because the icon is drawn that way. Check scenes 1 and 3 on a still while the men are walking.
- The boys are `run` and `walk` silhouettes. The parents in scene 8 are Victorian (`fig-lady`, `fig-mp`), because there are no 1920s figures.
- Scene 4: the bridge is the `suspension-bridge` icon standing behind the river set.
- Scene 8: the spanking is only a `slap` icon. Do not show a child being hit.
- Scene 9: Magistrate Hatting is a real person, and the owner's rule asks for a coded portrait. No photo of him has been found.
- Scene 10: there is no snow effect in the engine, so the snowstorm is floating `snowflake-1` icons and a `snowman`.
- Scenes 1 and 10 share a set, seed and light, so the loop matches.
- Laugh beat: scene 9, the magistrate's name.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
