# 154-postal-cats: The Mail Cats That Fooled the World

Idea issue: #146 (auto-picked by Claude Showrunner; owner delegated topic choice).

The idea was filed as a true story. It is not: the 1876 article was satire. This Short tells how the joke fooled people instead.

## Facts used in the script
- "Postal Cats" ran in The New York Times on 4 March 1876, page 4. It described 37 cats taken from Liège and released in the countryside at 2 p.m. The first was home at 6:48 p.m., the rest within 24 hours. [1][2][5]
- It proposed tying messages around their necks in waterproof bags, and named the "criminal class of dogs" as the risk. [5][6]
- It was written by William L. Alden, a humorist at the paper. He reprinted it in his 1877 book of humour pieces. No historical source confirms that the cat society existed. [1][2][3]
- A children's book about the Liège mail cats came out in 2007, and a cat food maker used the story in an advert. [1][2]
- RTBF, the French-language Belgian public broadcaster, told it as history in late January 2023, then published a fact check on 24 March 2023. [1][2]
- In September 1868 the London Money Order Office took on three cats to deal with mice. Their food was capped at a shilling a week for all three. [4]

## Keep these choices
- Scenes 1 to 4 say "described" and "it said". Keep those words: they stop the script stating the joke as fact.
- "131 YEARS LATER" (1876 to 2007) dates the children's book only. The date of the advert was not in the sources.
- Do not say RTBF corrected or withdrew its January item. The sources only show that it published the fact check.
- The shilling was a food allowance for all three cats together, not a wage and not each. Keep "sharing" and "for food" in scene 9.
- The bandit masks, the TV studio and the last scene are illustration. Alden is a simplified figure, not a portrait.

## Sources (read through WebFetch extracts; the 1876 page itself was not opened)
1. RTBF fact check: https://www.rtbf.be/article/une-histoire-satirique-de-chats-qui-distribuent-le-courrier-a-liege-est-devenue-virale-dans-le-monde-entier-11172147
2. VRT fact check: https://www.vrt.be/vrtnws/nl/2023/03/22/check-neen-katten-bezorgden-geen-post-in-de-jaren-70/
3. The Irish Times: https://www.irishtimes.com/opinion/an-irish-diary/2025/07/07/never-employ-a-cat-they-are-unreliable-capricious-and-liable-to-absenteeism/
4. The Postal Museum: https://www.postalmuseum.org/?p=30156
5. Futility Closet (release and arrival times): https://futilitycloset.com/2024/07/28/postal-cats
6. Boing Boing (the dogs quote): https://boingboing.net/2013/03/18/proposal-cats-could-deliver-m.html

## Visual notes / engine additions
- New set `catpost` (`studio/src/short/CatPost.tsx`): `place` "newyork", "liege", "country", "newsroom", "shop", "studio" or "postroom". In "studio", `flipAt` 0..1 is when the big screen changes from the story to the fact check: retime it to the word "fact" once the voice is recorded.
- New figures in `CatFigs.ts`: fig-cat (`look` 0-4 for the fur; poses "bag", "sit", "sleep", "smug", "ghost"), fig-cat-on-post, fig-cat-wagon, fig-robber-dog, fig-reader, fig-townswoman ("wave"), fig-carter, fig-alden ("write", "laugh"), fig-newsdesk, fig-bookchild, fig-tins, fig-presenter, fig-porter, fig-mouse, fig-hopeful.
- Scenes 5 and 6 use the same cats in the same places. In scene 6 they are only dashed outlines, so keep the positions matched.
- Laugh beat: scene 4, the masked dogs. The last line returns to sending a letter by cat, from the hook.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
