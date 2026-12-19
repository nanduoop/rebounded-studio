# 130-barnum-bridge-elephants: The Bridge Safety Test Was 21 Elephants

Idea issue: #84 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- The Brooklyn Bridge opened in May 1883 (designed by John Roebling, finished by his son Washington). It was then the longest suspension bridge in the world.
- May 30, 1883 (Memorial Day, six days after the May 24 opening): on a narrow staircase near the New York approach, a woman fell and a crowd of about 20,000 panicked. A rumor that the bridge was collapsing spread. 12 people died in the crush (1883 New York Times, cited by History.com). The bridge itself was not at fault.
- P.T. Barnum had earlier offered to parade Jumbo, his roughly 6-ton African elephant, across the bridge for a $5,000 toll; the offer was declined. After the panic it was accepted with no toll (script: "the bridge said yes, for free").
- Evening of May 17, 1884: 21 elephants and 17 camels (often given as 7 dromedaries and 10 Bactrian camels) crossed while thousands watched. Jumbo brought up the rear.
- The New York Times the next day compared the scene, under the bridge's arch of electric lights, to Noah's ark emptying onto Long Island (Brooklyn is on Long Island).
- No photographs exist: night flash photography was not practical in 1884.
- The parade was also publicity for Barnum's circus (script's closing "free advert").

## Sources
1. History.com, "The Brooklyn Bridge Elephant Procession": https://www.history.com/articles/brooklyn-bridge-elephant-procession-p-t-barnum-jumbo-1884
2. CBC The Nature of Things, "Jumbo's stroll over New York's Brooklyn Bridge": https://www.cbc.ca/natureofthings/features/jumbos-stroll-over-new-yorks-brooklyn-bridge

## Fact cautions
- "Twelve died" is the standard figure. The deaths are one short, soft line with no detail; nothing about children.
- Some secondary sources say "Jumbo led"; History.com and most accounts put him last. The script says last.
- "Six tons" is History.com's figure for Jumbo ("about six tons" in the script).

## Visual notes / engine gaps
- 1884 New York: every `river`/`city` set has `landmark: false` (no Westminster clock tower). The bridge is the game-icons `suspension-bridge` in sepia standing behind the river; there is no real bridge deck set, so elephants walk the near bank in front of it. A Brooklyn Bridge set (Gothic towers, cables, a deck lane for actors) would make this much stronger.
- Barnum = game-icons `ringmaster` (plus a `top-hat` drop on "king"); New Yorkers = `fig-gent` / `fig-lady`. Elephants and camels are game-icons `elephant` / `camel` crowds walking left to right; Jumbo is a single larger `elephant` arriving last.
- Night parade scenes use `time: night` + `glow`, with `light-bulb` icons floating for the electric lights.
- Narration 950 characters, 10 scenes, one ElevenLabs tag per line. Hook (21 elephants prove the bridge is safe) returns in the last line; laugh beats are "the sensible way", "like a full stop" and "no photos exist. Too dark."
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
