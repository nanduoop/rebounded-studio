# 151-knocker-upper: The Woman Paid to Shoot Peas at Your Window

Idea issue: #143 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- Mary Smith worked in London's East End in the 1930s. She rose at three every morning but Sunday, charged sixpence a week, and shot dried peas at windows. [1]
- A competitor, "an old man three miles away", used a fishing rod. [1]
- Knocker uppers first knocked on doors or rang bells. That woke neighbours who weren't paying, so they moved to long sticks on bedroom windows. [2]
- Their customers were largely poorly paid shift workers who couldn't afford a clock or watch. Adjustable alarm clocks existed from the mid 19th century but were relatively expensive and unreliable. [1][2]
- They often wouldn't leave until they were sure the customer was awake. [1][3]
- A period rhyme asked who woke the knocker up. [2] In most cases they stayed up all night until the round was finished. [3]

## Keep these hedges
- "often wouldn't leave" (scene 8): one account in [2] describes a knocker who gave three or four taps and left.
- "Often, nobody" (scene 9): Mary herself got up at three, so don't say it of her.
- Don't give an end date (sources differ: 1960s or 1970s), and don't call Mary the first or the last.

## Sources (read through WebFetch extracts)
1. Atlas Obscura: https://atlasobscura.com/articles/what-did-people-use-before-alarm-clocks
2. Snopes: https://www.snopes.com/articles/439163/who-were-the-knocker-uppers/
3. London history blog: https://www.jack-the-ripper-tour.com/generalnews/the-knocker-upper/

## Visual notes / engine additions
- New sets in `studio/src/short/Knocker.tsx`. `terrace` is a brick street whose upstairs windows light up during the line (`wake`), with `peas` in flight and `mill` chimneys. `bedroom` has a `sleeper` who hides under the pillow then sits up ("wake"), or never sleeps ("awake"). Field notes are at the top of the file. Use `pan: "in"` when an actor must line up with a window.
- `wake`, `peas.f` and `wakeAt` are shares of the line (0 to 1), not words. After voicing, check the light in scene 1 comes on near "windows" and adjust `f` if not.
- New figures in `KnockerFigs.ts`: fig-mary (poses "shoot", "load", "pay"), fig-tapper ("bang", "pole", "rod"), fig-worker ("pay", "stare"), fig-clockshop, fig-sixpence, fig-cat, fig-milkcart.
- Mary is a simplified drawing, not a likeness taken from her photo.
- Laugh beat: scene 5, "And the neighbours weren't paying." The last scene returns to the opening shot.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
