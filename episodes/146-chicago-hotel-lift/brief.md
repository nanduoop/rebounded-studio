# 146-chicago-hotel-lift: Chicago Lifted a Hotel With the Guests Inside

Idea issue: #131 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- Chicago sat barely above Lake Michigan and could not drain. Its streets turned to swamps and standing water fed epidemics. [1][2]
- After the 1855 sewer plan, streets were raised by 4 to 14 feet. [2][3]
- In 1860, 600 men with 6,000 jackscrews lifted half a block of Lake Street, 320 feet long, while business carried on inside. [1] [4] also has the year and the 6,000 screws.
- Crews usually worked to a shrill whistle from a superintendent. [4]
- In 1861 ("the following year"), the six-story Tremont House was lifted. [1][4] It stayed occupied throughout. [3][4] 500 men worked 5,000 jackscrews. [1]
- Some guests did not know. One was puzzled that the front steps got steeper every day. [1]
- It was done "without disturbing a guest or breaking a pane of glass". [4]

## Where sources disagree (keep these in mind when editing)
- Height of the Tremont lift: about 6 feet [1][4] or 4.5 feet [5]. The script gives no figure.
- Height of the Lake Street lift: 4 feet 8 inches [1] or 6 feet [4]. Left out.
- The puzzled guest and the unbroken glass are anecdotes. Keep "reportedly" on both.
- George Pullman is credited with the Tremont, but it was a team job (Ely, Smith and Pullman [1]). Left out.

## Sources
1. Digital Research Library of Illinois History: https://drloihjournal.blogspot.com/2017/08/raising-chicago-streets-out-of-mud-in.html
2. Gizmodo: https://gizmodo.com/chicago-was-raised-more-than-4-feet-in-the-1800s-to-bui-1646409024
3. Gapers Block: https://gapersblock.com/airbags/archives/how_chicago_raised_itself_out_of_the_mud_and_astonished_the_world/
4. Cooter's History Thing: https://cootershistorything.blogspot.com/2016/03/raising-chicago-out-of-mud-part-4-how.html
5. WTTW: https://www.wttw.com/node/107

## Visual notes / engine gaps
- New drawn figures in `People.ts`: `fig-hotel`, `fig-shoprow`, `fig-jackscrews`, `fig-mud`, `fig-roadfill`, plus a "whistle" pose for `fig-mp`.
- New actor motion `"lift"` in `InkShort.tsx`: jacks a building straight up over the line. Put `fig-jackscrews` first at the same x, y and size, so the screws appear underneath.
- The hotel front is a plain period design, not a copy of a photo of the Tremont House.
- Scene 5 is the laugh beat: the new street level already covers the shop doors.
- Scenes 1 and 10 share the layout, and the last line repeats the hook.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
