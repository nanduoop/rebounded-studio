# 136-berners-street-hoax: Half of London Came to Her Doorstep

Idea issue: #101 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- Late November 1810, 54 Berners Street, off Oxford Street, London, home of a Mrs Tottenham (also spelled Tottingham). [1][2]
- A chimney sweep came at 5 a.m., then about two dozen more over the next half hour. [2]
- Then coal wagons, wedding cakes, wigs, shoes, a dozen pianos and an organ. [2] An undertaker brought a coffin "made to measure". [1]
- Letters in her name summoned people and ordered goods. [1][2] Not every arrival carried a letter, so the script does not say so.
- The Lord Mayor came by carriage; his letter said she was too sick to call on him. [1][2]
- The street jammed, fights broke out and goods were destroyed. [2] Police blocked both ends of the street. [1]
- Theodore Hook, a young comic writer, is said to have watched from a rented room and to have bet a friend one guinea that the house would be the most famous in London within a week. [1][2]
- No charges were ever filed and his guilt was never proven. [1][2]

## Where sources disagree (keep the hedges when editing)
- Date: 26 November 1810 [1] or 27 November, with Mental Floss giving the year as 1809 [2]. The script says only "1810".
- Letters: about 1,000 in most accounts, up to 4,000 in others. The script says "Some say four thousand".
- The bet and the rented room come from accounts written decades later, so "the story goes" and "reportedly" must stay.
- "Half of London" is a figure of speech. "Doorstep" is deliberate: one account puts the first sweep at the servants' area door, not the front door.

## Sources
1. Museum of Hoaxes, "The Berners Street Hoax": https://hoaxes.org/archive/permalink/the_berners_street_hoax/
2. Mental Floss, "How a Practical Joke Brought 19th Century London to a Standstill": https://www.mentalfloss.com/history/how-practical-joke-brought-19th-century-london-standstill

## Visual notes / engine gaps
- One continuous street: the same house stands at the same spot in every `road` scene, and the crowd builds from one sweep to gridlock. `landmark: false` everywhere (no clock tower in 1810).
- Sweeps = `fig-navvy` + `broom`; Lord Mayor, undertaker and police = `fig-mp`; carriage = `old-wagon`. No sweep, Regency carriage or watchman figure exists yet.
- 10 scenes, 939 characters. Laugh beat: the made-to-measure coffin. The last line loops to the hook.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
