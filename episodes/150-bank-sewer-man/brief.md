# 150-bank-sewer-man: The Man Who Came Up Through the Bank of England's Floor

Idea issue: #136 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- The story is told of 1836. The directors got an anonymous letter from a man who said he had access to the bullion room. [1][2][3]
- They treated it as a hoax. He wrote again and offered to meet them there at any hour they chose. [2]
- They chose midnight, took a lantern, locked themselves in, and heard a noise below, punctual to the hour. [2]
- The floorboards lifted and he came up. He was a working man who had been repairing sewers, and he had found an old drain under the room. [2][3]
- Nothing had been taken. The directors gave him £800. [1][2][3]
- Soldiers have guarded the Bank at night since the Gordon Riots of 1780. [4]
- The Bank's archives have no record confirming the story. [3]
- On record: the Bank's architect, C. R. Cockerell, wrote in February 1839 that in May 1836 "an open and unobstructed sewer" was found leading "directly from the gold vaults down to Dowgate". [2][3]

## Keep these hedges
- "The story goes" (scene 1) and "The Bank has no record of him" (scene 9). The man is a legend. The sewer is documented.
- Don't name him. [3] reprints a letter signed "Jon Smiff" from an 1894 newspaper column, which reads like a joke.
- Don't say the open sewer proves the story.

## Sources (read through WebFetch extracts)
1. The Spectator: https://spectator.com/article/how-safe-is-the-bank-of-england/
2. London history blog quoting the Banffshire Reporter, 10 May 1899, and Cockerell's 1839 letter: https://www.jack-the-ripper-tour.com/generalnews/the-bank-of-england-bullion-room/
3. Commonplace Facts: https://commonplacefacts.com/2024/11/13/bank-of-england-sewer-heist/
4. Bank of England archive, "The Bank Picquet": https://www.bankofengland.co.uk/-/media/boe/files/archive/publications/bank-picquet

## Visual notes / engine additions
- New set `vault` (`studio/src/short/Vault.tsx`). `"cutaway": true` slices the room open to show the drain below: people in the vault stand at y 0.2, people in the drain at y 0.893 with size about 0.5. The loose boards are at x 0.7, and `pan` must be "in" for them to line up.
- New file `studio/src/short/Bank.ts`, added to `People.ts`: fig-director (poses "lantern", "listen", "read", "laugh", "shock", "pay", "down"), fig-sewerman (poses "lantern", "knock", "push", "cap"), fig-hatch, fig-hatchman, fig-knock, fig-goldstack, fig-bankdesk, fig-bigletter (pose "second"), fig-sentry, fig-bankfront, fig-archivist, fig-ledgers, fig-sewerplan.
- Actors can take `look` (a number) to choose a different outfit. PRs #138 and #140 make the same one-line change.
- The Bank's front, the vault and the sewer plan are simplified drawings, not copies of real plans.
- Laugh beat: scene 6, "Very punctual, for a burglar." The last line returns to the hook.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
