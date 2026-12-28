# 148-potato-guards: He Guarded His Potatoes So People Would Steal Them

Idea issue: #137 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- Potatoes were linked to leprosy, and the Parlement of Paris banned growing them in 1748. [1][2]
- Antoine Parmentier, a French pharmacist, was a prisoner in Prussia during the Seven Years' War. He lived mostly on potatoes and "did not complain of the menu". [1][2][3]
- He gave dinner parties with twenty potato dishes. [1]
- On 24 August 1786 he gave the king and queen potato flowers, which they wore. [1][2] Ordinary people were still not won over. [1]
- Louis XVI gave him land near Paris, 54 acres, in 1785. [1][2] The script says "had given" because this came before the flowers.
- The field was guarded by day and left open at night, so that locals would steal the crop. [2][4][5]
- Guards were there to make the crop look worth stealing. [3]
- Admirers leave potatoes on his tomb in Père Lachaise, and potato plants grow round it. [3][4]

## Keep these hedges
- "Reportedly" (scene 6) and "the story goes" (scene 9). The Cambridge article [5] treats the guard trick as a story that is told in several countries, "supposedly" devised by Parmentier. It quotes an account by Virey. The same trick is also credited to Frederick the Great.
- [1] says reports differ on whether the idea was the king's or Parmentier's. It also says the guards "occasionally had the night off", where [2], [4] and [5] say every night. The script says "At night, the guards went home".
- Sources disagree on where the queen wore the flowers (hat or wig), so the script does not say.
- Do not say that he introduced the potato to France or invented French fries.

## Sources (all read)
1. Damn Interesting: https://www.damninteresting.com/cry-havoc-and-let-slip-the-spuds-of-war/
2. National Geographic: https://www.nationalgeographic.com/history/article/potato-history-france-western-europe
3. Atlas Obscura: https://www.atlasobscura.com/places/grave-of-antoine-augustin-parmentier
4. Vice: https://broadly.vice.com/en/article/bjem5z/why-french-people-leave-potatoes-on-this-19th-century-agronomists-grave
5. Cambridge University Press article: https://www.cambridge.org/core/product/2469660530148990247DA2DA543F8989/core-reader

## Voice note
- "Parmentier" is roughly "par-mon-TYAY". It is said once, in scene 3.

## Visual notes / engine additions
- New file `studio/src/short/Potato.ts`, added to `People.ts`: fig-guard, fig-parmentier (poses "dish", "posy", "prison"), fig-louis, fig-antoinette, fig-villager (poses "recoil", "sack"), fig-villagewoman (poses "recoil", "basket"), fig-visitor, fig-potatorow (pose "dug"), fig-spudbasket, fig-bannotice, fig-cell, fig-cellbars, fig-feast, fig-spudtomb (pose "gifts").
- Actors can now take `look` (a number) to choose a different outfit for a single figure.
- The tomb is a simplified stone chest, not a copy of the real one. The jailer in scene 3 wears the same uniform as the French guards.
- Laugh beat: scene 9, "Exactly as planned." The last line repeats the hook.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
