# 129-cock-lane-ghost: London Queued to Question a Ghost

Idea issue: #76 (auto-picked by Claude Showrunner; owner delegated topic choice).

## Facts used in the script
- January to February 1762, a house in Cock Lane, Smithfield, London (between Smithfield Market and St Paul's). Landlord Richard Parsons and preacher John Moore said a spirit knocked and scratched at night.
- Code agreed with the "spirit": one knock for yes, two for no. London nicknamed it "Scratching Fanny".
- The "ghost" was said to be Fanny Lynes, who had lived with former lodger William Kent (they could not legally marry) and died in 1760, officially of smallpox. Through knocks it accused Kent of poisoning her with arsenic.
- Parsons had borrowed money from Kent and not repaid it; the two had fallen out. Parsons charged visitors a fee to "talk" to the ghost; by mid-January crowds made Cock Lane impassable.
- Horace Walpole came on 30 January with the Duke of York (the "royal duke" in the script), Lady Northumberland, Lady Mary Coke and Lord Hertford.
- A committee including Samuel Johnson met on 1 February 1762. The spirit had promised to knock on its coffin in the vault of St John's, Clerkenwell. Johnson's account: the gentleman the promise was made to went into the vault with another, "The spirit was solemnly required to perform its promise, but nothing more than silence ensued." (Script says "They went down to the vault": strictly two of them went down while the committee waited in the church.)
- Later tests: maids saw Parsons' daughter Elizabeth (described as about 11 or 12) hide a small piece of wood (about 6 by 4 inches) in her clothes; investigators concluded she made the noises. The script says only that the knocks were hers, with no focus on her punishment.
- Trial at the Guildhall, 10 July 1762; sentencing early 1763. Richard Parsons: two years' imprisonment and three times in the pillory. The pillory crowd was sympathetic and "made a handsome subscription for him" (laugh beat / twist).

## Sources
1. Dr Johnson's House, "The Cock Lane Ghost": https://www.drjohnsonshouse.org/post/the-cock-lane-ghost
2. Mental Floss, "When Lexicographer Samuel Johnson Became a Ghostbuster": https://www.mentalfloss.com/language/when-lexicographer-samuel-johnson-became-ghostbuster
3. Wikipedia, "Cock Lane ghost" (Walpole visit, Johnson's vault quote, pillory subscription): https://en.wikipedia.org/wiki/Cock_Lane_ghost

## Visual notes / engine gaps
- Georgian London (1762): every `city` set has `landmark: false` so the Victorian clock tower never appears. A St Paul's dome landmark would be the period-correct skyline.
- People are `fig-gent` / `fig-lady` (Victorian-ish costume, close enough for 1762; no tricorn hats or wigs). Ghost = `floating-ghost`.
- No vault or crypt set: scene 7 is `room` at night with near-black curtains, coffin, tombstones and a candle carried in. No pillory icon: scene 9 uses `wood-beam` with a `fig-gent` behind it and a crowd tossing `coins`.
- Narration 947 characters, 10 scenes, one ElevenLabs tag per line. Hook (blocked street, a ghost) returns in the last line; laugh beat is the polite request met with silence in the vault, twist is the crowd paying the fraudster.
- Not voiced or rendered: no vo.request.json (spends ElevenLabs credits).
