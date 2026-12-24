# 141-ghost-army: The Army Whose Tanks Were Full of Air

Idea issue: #112 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- The 23rd Headquarters Special Troops, the "Ghost Army", had 82 officers and 1,023 enlisted men, so about 1,100. Many were artists. [1][2][3]
- Its dummy vehicles were inflated rubber, filled by compressors. [1] An inflatable tank weighed 93 pounds. [2] A real Sherman weighed about 40 tons. [3]
- Shortly after D-Day in 1944, two Frenchmen on bicycles saw four American soldiers lift a "Sherman" and turn it in place. Arthur Shilstone told them: "The Americans are very strong." [3]
- 500-pound speakers on half-tracks played recorded sounds, audible up to 15 miles away. [1][3]
- The men wore counterfeit patches and leaked false information in bars. [1]
- March 1945, Operation Viersen, near the Rhine: they posed as the 30th and 79th Infantry Divisions with about 600 dummy vehicles. The real crossing met little resistance. [1][2][3]
- Official files were kept secret until 1996. [1][2]

## Where sources disagree (keep these in mind when editing)
- Size of the force they imitated: "more than 30,000" [3] or "around 40,000" [2]. The script uses the lower figure.
- The story was not fully unknown before 1996: Smithsonian magazine first told it about 40 years after the war, and files were briefly declassified, then reclassified. [2][3] So the line says the official *files* stayed secret, not the story.
- Lives-saved figures (15,000 to 30,000) are estimates, so they are left out.

## Sources
1. National WWII Museum: https://www.nationalww2museum.org/war/articles/ghost-army-canvas-and-camouflage
2. Smithsonian (2022): https://www.smithsonianmag.com/history/how-the-ghost-army-of-wwii-used-art-to-deceive-the-nazis-180980336/
3. Smithsonian (earlier feature): https://www.smithsonianmag.com/history/when-an-army-of-artists-fooled-hitler-71563360/

## Visual notes / engine gaps
- Inflating is shown with `motion: "grow"` on the `tank` icon, in sepia.
- Scene 4: the tank rises behind a row of four people. Check on a still that it reads as lifted, not floating. Scene 5 keeps the same field and seed, with the tank still up.
- No 1940s soldier figure (`fig-soldier` wears a shako), so soldiers are `person` and `walk`. No half-track icon, so the speaker sits on a `truck`: check that the two line up.
- The `river` set has a town skyline. It stands in for the Rhine; there is no pontoon bridge, so the crossing uses a `raft`.
- Scenes 1 and 10 share the set and seed, so the loop matches.
- Laugh beat: scene 5, "The Americans are very strong."
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
