# 139-hanoi-rat-tails: Hanoi Paid for Rat Tails. So People Farmed Rats.

Idea issue: #102 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- The French colonial government under Paul Doumer laid more than nine miles of sewage pipe under Hanoi. Rats could breed there without predators. [1][3]
- Rats came up out of the toilets in French homes. [2]
- Bubonic plague cases appeared, and rats were suspected of carrying it. [1][2]
- Vietnamese hunters were hired, paid per rat, to go into the sewers. The reported count passed 20,000 on one day in June 1902. [1][2][3]
- The public was then offered one cent per rat, claimed with the tail. Officials did not want thousands of carcasses at city hall. [1][2][3]
- Officials noticed live rats with no tails. Catchers reportedly cut the tail and let the rat go, so it could breed. [1][2]
- Health inspectors reportedly found rat-breeding operations on the outskirts. [1][3]
- The bounty was scrapped and the rats stayed. [1]

## Where sources disagree (keep the hedges when editing)
- Peak day: 20,114 on 12 June [2] or 20,112 on 21 June [1]. The script says "over twenty thousand" on "one June day".
- Rat farms: historian Michael Vann places the discovery about three months into the 1902 hunt [3]. A ScienceBlog article says his 2003 paper takes the farm story from a 1930-31 municipal report, so its exact date is unsettled [4]. "Reportedly" must stay in scenes 1, 8 and 9.
- End of the bounty: no source read gives a date, so the script gives none.
- Vann thinks the usual "Cobra Effect" label misses the point, which for him is colonial arrogance [1]. The joke is on city hall, not on the Vietnamese catchers.
- Plague did not end: an outbreak in 1906 killed at least 263 people [1]. Left out of the script. The house burnings [2] are left out too (tone).

## Sources
1. Atlas Obscura, on the 1902 Hanoi rat massacre: https://www.atlasobscura.com/articles/hanoi-rat-massacre-1902
2. Saigoneer, interview with Michael Vann: https://saigoneer.com/hanoi-heritage/23265-author-michael-vann-on-hanoi-s-infamous-colonial-rat-hunt
3. World History Connected 15.2, interview with Michael Vann (rat numbers, tails, farms): https://worldhistoryconnected.press.uillinois.edu/15.2/vann_interview.html
4. ScienceBlog, on the evidence for the farms: https://scienceblog.com/sewer-crews-in-french-colonial-hanoi-killed-20114-rats-on-12-june-1902-alone-so-the-city-paid-a-bounty-per-tail-and-an-official-later-found-villagers-breeding-rats-outside-town-to-cash-in/

## Visual notes / engine gaps
- **Most important gap: there is no tailless rat.** Scene 7 is the reveal, and the `rat` icon has a clear tail. A version with the tail removed is needed before rendering, for scene 7 and the released rat in scene 8.
- Loose tails = small red `earth-worm`. City hall = sepia `bank`.
- No Hanoi skyline: `city` set with the clock tower off, plus a palm tree. No period Vietnamese figures: `farmer` and `walk` stand in. French officials = `fig-gent`.
- There is no toilet icon: scene 3 uses a `bathtub` and a `warp-pipe` the rats climb out of.
- `desk` in game-icons has a computer monitor on it, so this script uses `table`.
- No `curtains` on the room set: the engine always draws green chemical drips on them (made for the Great Stink).
- Scenes 1, 6 and 10 share the same street and seed, so the loop matches.
- Laugh beat: scenes 7 and 8, the rats with no tails.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
