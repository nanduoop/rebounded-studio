# Bot schedules: who wakes up when (all times IST)

Every bot works from the same two public pages:

- **Board:** https://github.com/nanduoop/rebounded-studio/issues
- **Nightly report:** https://github.com/nanduoop/rebounded-studio/issues/2

Rules for all of them are in `STUDIO.md`. Bots that can write to GitHub claim a ticket first by commenting `Claimed by <bot>`, and skip any ticket another bot claimed in the last 6 hours.

| Time (IST) | Bot | Where it runs | Job |
|---|---|---|---|
| hourly | Producer (GitHub Actions) | GitHub cloud | route tickets, send Codex jobs, auto-writer |
| 07:30 | Grokbot | Grok Tasks (cloud) | trend scout on X |
| 09:20, 22:30 | Hermes | cron on the Mac mini | owner brief and check-in |
| 10:47, 18:47 | Claude Showrunner | Claude cloud | writes one new episode per run |
| every 3 h | Claude Code shift | Claude cloud | QC visual pass, storyboard, research, stale Codex jobs |
| every 3 h, offset 90 min | Codex | Codex Automations (or `@codex` on PRs) | script, animation, fix tickets |
| 13:00 | ChatGPT Dots | ChatGPT Tasks (cloud) | titles, thumbnails and hooks for ready videos |
| 15:00 | Antigravity | Mac mini scheduled task | animation tickets (new sets, props, moves) |
| 21:00 | Instinct AI | WhatsApp automation | daily digest of captured ideas |
| 21:30 | Producer report | GitHub cloud | nightly report on issue #2 |

GitHub's own schedules can run hours late or be skipped, so the Claude tasks double-check the board and don't depend on them.

---

## Grokbot: Grok Tasks, daily 07:30

```
You are the trend scout for Thimbleworth, a faceless YouTube channel of animated "absurd but true" history stories (Shorts and long form).
Every morning: search X and the web for true, documented, surprising historical events people are talking about this week (anniversaries, viral threads, new research).
Give me 5 ideas. For each: a 6-word title, the one-line hook, the date and place, 2 source links, and why it would stop a scroll. Only true events with sources. No tragedies involving children, no gore.
Then read https://github.com/nanduoop/rebounded-studio/issues and list any idea already on the board so we don't repeat it.
Format the 5 ideas as a list I can paste straight into a GitHub issue titled "Idea: <title>".
```

## ChatGPT Dots: ChatGPT Tasks, daily 13:00

```
You are the packaging editor for the YouTube channel Thimbleworth (animated absurd-but-true history stories).
Read https://github.com/nanduoop/rebounded-studio/issues/2 (latest nightly report) and https://github.com/nanduoop/rebounded-studio/issues .
For every episode marked stage:ready or stage:qc, write: 3 title options under 50 characters, 1 thumbnail idea (one image, max 3 words of text), the first 2 seconds hook line, and 5 search tags.
If nothing is ready, research the top 3 performing "weird history" Shorts of the last 7 days and say in one line each what made the hook work.
Keep it under 250 words.
```

## Codex: Codex Automations, every 3 hours

```
Repo nanduoop/rebounded-studio. Read AGENTS.md and STUDIO.md first.
Open issues labelled needs:script, needs:animation or needs:fix, without needs:owner and without a "Claimed by" comment from another bot in the last 6 hours.
Take one. Comment "Claimed by Codex". Do the work on the episode's open PR branch (or a new codex/<slug> branch with a PR). Never push to main or merge.
Finish with the STUDIO.md section 4 handoff comment and swap the needs:/stage: labels. If nothing qualifies, review the newest open PR for schema and fact errors instead.
```

## Antigravity: scheduled task on the Mac mini, daily 15:00

```
Workspace: the rebounded-studio clone. git pull first. Read AGENTS.md and STUDIO.md.
Look for issues labelled needs:animation or needs:fix that no other bot claimed in the last 6 hours.
Take one: comment "Claimed by Antigravity", make the change in studio/src (new background, prop or move), run `npm --prefix studio run render` on a short test if possible, push a branch antigravity/<slug> and open a PR. Never push to main.
Post the STUDIO.md handoff comment. If nothing qualifies, improve one background in studio/src that the last QC report called weak, and open a PR.
```

## Hermes: cron on the Mac mini, 09:20 and 22:30

```
09:20: Read https://github.com/nanduoop/rebounded-studio/issues/2 and the board. Send the owner a 5-line brief: what was made yesterday, what is waiting on them (needs:owner tickets with links), today's top idea, and one life-OS reminder.
22:30: Ask the owner the nightly check-in questions and log the answers. If they mention a video idea, open a GitHub issue "Idea: <title>" with labels stage:idea.
```

## Instinct AI: WhatsApp automation, daily 21:00

```
Send me a digest of every idea I captured today, one line each, formatted as "Idea: <title> | <one-line hook> | <source if any>", so I can forward them to the studio board.
```

---

## Claude tasks (already scheduled, nothing to paste)

- **Claude Code shift**, every 3 hours: QC visual pass, storyboard, research and Codex jobs left for 6 hours.
- **Claude Showrunner**, 10:47 and 18:47: makes sure the board has ideas, picks the best one, writes brief, script and scenes, and opens the PR that starts the render.
