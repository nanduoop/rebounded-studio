# 153-man-who-posted-himself: The Man Who Posted Himself Home

Idea issue: #142 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- W. Reginald Bray (1879 to 1939) was an accountant in Forest Hill, London. In 1898 he got a copy of the Post Office Guide and studied its regulations. [2][3]
- The smallest thing you could post was a bee and the largest an elephant. [3][4][5]
- He posted unwrapped objects, including a bowler hat, a bicycle pump and seaweed, and a turnip with the address carved into it. [2][3][4]
- He posted his Irish terrier to a friend nearby. It took six minutes and was charged by the mile. [5]
- The rules let a person be taken to an address by express messenger for a mileage charge. [6]
- In 1900 he was delivered to his father's house, with his bicycle. [1][2][5]
- He did it again in 1903 and for the last time in 1932. He became known as "The Human Letter". [3][4]

## Keep these choices
- Do not say he was the first person ever posted. Only The Marginalian claims it.
- Source 6 dates his first trip to November 1903. Four others say 1900, and Ladywell Live lists 1900, 1903 and 1932, so the script uses those.
- One source (AccountingWEB) says giraffe instead of elephant. Three say elephant.
- The clerk's shock, the father's surprise and the 1903 staging are illustration, not sourced. The last scene is a joke.

## Sources (read through WebFetch extracts)
1. The Marginalian: https://www.themarginalian.org/2010/12/01/the-englishman-who-posted-himself-and-other-curious-objects/
2. Fine Books Magazine: https://subscribe.finebooksmagazine.com/issue/201011/reginald_bray-1.phtml
3. Postcrossing: https://postcrossing.com/blog/2010/09/19/the-englishman-who-posted-himself-and-other-curious-objects
4. Ladywell Live: https://ladywell-live.org/2021/04/19/reginald-bray-the-human-letter-and-postal-prankster-who-amassed-the-worlds-largest-collection-of-autographs/
5. Northern Times: https://northern-times.co.uk/news/column-a-bonkers-london-accountant-claimed-to-be-the-firs-273184
6. Interesly: http://www.interesly.com/peculiar-englishman-mailed-himself/

## Visual notes / engine additions
- New set `post` (`studio/src/short/Postal.tsx`): `place` "street" (brick villas with a front door), "office" (post office) or "study" (Bray's room). On the street, `door: "open"` or `doorAt` 0..1 opens the door, and people stand in it at x 0.78, y 0.04. In the study, `route: true` draws the delivery route on the wall map, mile by mile.
- New figures in `PostalFigs.ts`: fig-bray (look 0 = 1900, 1 = 1932; poses "tag", "bike", "read", "turnip", "point", "wave"), fig-postman ("knock", "dog", "shock", "salute", "scratch", "modern"; looks 2 and 3 = 1932 cap), fig-father ("shock"; looks 1 and 2 = friend, householder today), fig-clerk, fig-counter, fig-scales, fig-post-hat, fig-post-pump, fig-post-seaweed, fig-elephant, fig-bee, fig-pillarbox, fig-terrier ("tag"), fig-desk.
- The things on the counter share its x, y and size, so move them together.
- Bray is a simplified figure, not a portrait.
- Laugh beat: scene 5, the turnip. The last line returns to the knock at the door in the hook.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
