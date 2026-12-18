# 128-dagen-h: The Morning Sweden Switched Sides

Idea issue: #74 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- Dagen H ("H Day", for högertrafik, right-hand traffic) was Sunday 3 September 1967.
- Sweden had driven on the left (law since 1916). Neighbours Norway and Finland drove on the right, and most cars in Sweden were left-hand-drive (built for driving on the right).
- A 1955 referendum rejected the switch: about 83% (82.9%) voted to keep left. Parliament (the Riksdag) set the date anyway in 1963.
- New traffic signals were covered in black plastic until the switch; bus stops were moved across streets; reminder signs read "3.9 1967".
- A Stockholm department store sold men's shorts with a big "H" on the seat (laugh beat).
- Non-essential traffic was banned from 1 a.m. (from 10 a.m. the day before in Stockholm and other big cities). At 4:50 a.m. all traffic stopped, crossed to the right, and resumed at 5:00 a.m.
- Crowds gathered at intersections; fireworks and an impromptu choir were reported.
- Accidents: 157 on the Sunday and 125 on the Monday, both below a normal day. Levels returned to normal after about six weeks, so the script says "for a while the roads were safer".

## Sources
1. Mental Floss, "The Day Everyone in Sweden Had to Start Driving on the Other Side of the Road": https://www.mentalfloss.com/history/day-everyone-sweden-had-start-driving-other-side-road
2. Hagerty, "Dagen H: the day Sweden's drivers crossed a line": https://www.hagerty.co.uk/articles/automotive-history/dagen-h-the-day-swedens-drivers-crossed-a-line/

## Visual notes / engine gaps
- No 1960s saloon-car icon in game-icons: cars are `jeep` and `surfer-van` (VW-style bus fits 1967), plus `bus`, `truck`, `police-car`, `ambulance`.
- People are game-icons `person` / `walk` (the `fig-*` figures are Victorian and wrong for 1967). Parliament scene uses the `palace` set with `person` crowd, not fig-mp.
- The key move (scene 8 and 10) is a diagonal `path` from the far lane (y 0.7) to the near lane (y 0.86) on the `road` set. A proper two-lane road with a centre line swapping sides would sell it better.
- Narration 947 characters, 10 scenes. Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).

## Review fixes (Dec 18, Codex review on PR 77)
- Title shortened to 33 characters.
- Scene 7 now says nonessential traffic was banned (not all private cars); scenes 1 and 8 talk about vehicles still on the road, since some city restrictions ran into the afternoon.
- Length (about 180 words vs the STUDIO.md 240-270 target) left as the routine's 800-950 characters until the owner picks a target.
