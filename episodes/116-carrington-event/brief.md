# 116 Carrington Event: The Night the Sky Powered the Telegraphs

Idea issue: #42. Auto-picked by Claude Showrunner (owner delegated topic choice).

## Hook
In 1859, telegraph operators unplugged their batteries and kept sending messages anyway. The power came from the sky.

## Facts used in the script
- 1 September 1859: astronomer Richard Carrington, at his observatory in Redhill near London, was projecting and drawing sunspots when "two patches of intensely bright and white light" broke out; within about a minute they had weakened and soon vanished. It is the first recorded observation of a solar flare. (NOAA Research; History.com)
- The geomagnetic storm began within about 18 hours; compass needles swung erratically. (NOAA Research)
- Auroras were seen as far south as the Caribbean (Cuba and Jamaica per History.com; NOAA NESDIS says as far as Panama). (NOAA Research; History.com)
- In Boston people read newspapers by the auroral light. (History.com; NOAA NESDIS)
- Gold miners in the Rocky Mountains woke around 1 AM and made coffee, bacon and eggs, thinking it was a cloudy dawn. (NOAA NESDIS)
- Telegraph machines threw sparks, shocked operators and set paper alight. (History.com; NOAA Research)
- 2 September 1859: Boston and Portland, Maine operators of the American Telegraph Company disconnected their batteries and worked the line on the auroral current alone ("Please cut off your battery entirely from the line for fifteen minutes"). Batteries were reconnected by about 10 AM. (NOAA Research; History.com)

## Accuracy notes for review
- The script does not give a duration for the battery-free working (sources disagree; History.com implies under two hours).
- Scene 3 stamp "THE FIRST SOLAR FLARE EVER SEEN" means first recorded observation (Carrington and Hodgson saw it independently).
- Scene 7 says "sure it was dawn" (NESDIS: "thought a cloudy sunrise had arrived"). Bacon and coffee are on screen, matching NESDIS.

## Visual notes / engine gaps
- No aurora sky exists in Sets.tsx. Scenes 1, 5, 6, 7, 9, 10 use `time: night` + `fx: glow` and floating `star-swirl` actors as stand-ins. A coded aurora layer (green/red curtains moving across a night sky) would lift this short a lot; flagged as the main engine gap.
- No telegraph office, telegraph key or telegraph poles in game-icons: scene 8 uses `room` + `desk` + `lightning-arc`; scene 9 shows the Boston to Portland line as an `electric` icon travelling between two houses on a `road` set.
- People are `fig-gent` / `fig-lady` (Victorian, period-correct for 1859). Miners use game-icons `miner`.

## Sources
1. NOAA Research: https://research.noaa.gov/?p=22740
2. History.com: https://www.history.com/articles/a-perfect-solar-superstorm-the-1859-carrington-event
3. NOAA NESDIS: https://www.nesdis.noaa.gov/about/k-12-education/space-weather/what-was-the-carrington-event
