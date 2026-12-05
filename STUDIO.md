# Rebounded Studio rulebook

Every AI tool that works in this repo follows these rules. Read this file before you do anything.

## 1. What we make

Faceless, code-animated story videos for YouTube Shorts (and long-form later), reposted to Instagram Reels and X.

- **Shorts:** 1080x1920, 30 fps, **61 to 75 seconds**, about 240 to 270 words of narration. Every viral Short we studied was 61 s or longer; 30 s ones flopped.
- **Topics:** "true but unbelievable" history, science "what if", how everyday things work, psychology and money ideas. Evergreen, education category. True stories beat made-up ones.
- **Look:** flat 2D characters with thick ink outlines (ball head, bean body, stick limbs, white face) inside a colourful 2.5D world. Optional `clay` look adds a plasticine texture. Everything is drawn by code in `studio/` (Remotion). Images from Adobe Firefly or Google Flow are used **only** for props, costumes or backgrounds that code can't draw well, and are made once and reused.
- **No paid video generation.** Higgsfield is off the plan until the owner says otherwise.

## 2. The board

One GitHub Issue = one video. The stage label says where it is:

`stage:idea` → `stage:researched` → `stage:scripted` → `stage:storyboarded` → `stage:rendering` → `stage:qc` → `stage:ready` → `stage:posted`

A `needs:<role>` label says who must act next: `needs:research`, `needs:script`, `needs:storyboard`, `needs:animation`, `needs:voice`, `needs:qc`, `needs:fix`, `needs:owner`.

### Owner-only labels (no bot may add these)

- `approved:topic` — the owner liked an idea; work can start.
- `approved:spend` — any paid credit may be used (images, voices, anything).
- `approved:post` — the video may be published.

## 3. Roles

| Role | Who | Picks up | Produces |
|---|---|---|---|
| Producer | GitHub Actions + Llama (`scout`, `router`, `report` workflows) | always on | idea issues at 8:00 AM IST, nudges, 9:30 PM IST report |
| Front desk | Hermes (WhatsApp), Grokbot, ChatGPT Dots | owner messages | opens `stage:idea` issues, relays the nightly report. Light work only |
| Writer (auto) | Llama, inside the Producer workflow | `approved:topic` + `needs:research` | first draft of brief.md, script.md and scenes.json on branch `ep/<slug>`, opens a PR and starts the render. Falls back to `needs:script` if it fails |
| Researcher | Claude (project chat) | `needs:research` without the Llama key, or a fact check | `episodes/<id>/brief.md`: facts with sources, what's dramatized |
| Scriptwriter / reviewer | Codex | `needs:script`, and every PR (auto code review) | `script.md` + `scenes.json` (see section 5); reviews the Llama draft for facts and schema |
| Storyboard / art director | Claude Code or Antigravity | `needs:storyboard` | camera, cast, expressions, props in `scenes.json`; image prompts in `prompts.md` if code can't draw something |
| Animator | Codex, Claude Code or Antigravity | `needs:animation` | changes in `studio/src` (new backgrounds, props, moves) |
| Renderer | GitHub Actions (`render` workflow) | push to `episodes/**` | MP4 as a workflow artifact + QC report comment |
| QC | `scripts/qc.py` (auto) then Claude Code (visual pass on `frames/`) | `needs:qc` | pass/fail in `qc.md` and on the issue |
| Publisher | the owner, with vidIQ for title/thumbnail | `stage:ready` + `approved:post` | the post |

## Who is connected (and how each bot gets work without the owner)

See `ONBOARDING.md` for the prompt each tool was given.

| Bot | How it gets work | Runs when the Mac is off? |
|---|---|---|
| Producer, Writer, Renderer, auto QC, Jev | GitHub Actions: schedules, labels and pushes | yes |
| Codex | The Producer's hourly `dispatch` posts `@codex <task>` on the episode's PR for `needs:script`, `needs:animation` and `needs:fix`, using the owner's `CODEX_PAT` secret. Codex auto-reviews every PR | yes (Codex cloud) |
| Claude Code | Its own scheduled cloud task, every 3 hours: takes `needs:storyboard`, `needs:qc`, `needs:research` (fact check) and any Codex job untouched for 6 hours, opens a PR, posts the handoff | yes (Claude cloud) |
| Hermes | Its own cron on the Mac mini: reads the open issues and the nightly report, messages the owner, opens `stage:idea` issues | no |
| Grokbot, ChatGPT Dots, Instinct AI | Prompted by hand, or their app's own scheduled task reading the public "Producer report" issue. They can't write to GitHub | n/a |
| Antigravity | Prompted by hand on the Mac mini (no remote trigger) | no |

Claiming: before starting a ticket, a bot comments `Claimed by <bot>`. Others skip a ticket claimed in the last 6 hours.

## 4. Handoff protocol (how bots talk to each other)

When you finish your part, comment on the episode's issue in exactly this shape, then swap the labels:

```
### Handoff: <your role> → <next role>
**Done:** what you changed (files, PR link)
**Next:** what the next role must do
**Watch out:** anything risky or unsure
```

- Remove your `needs:` label, add the next one, and move the `stage:` label forward.
- If you are stuck, add `needs:owner` and say what you need in one line.
- Never delete another bot's work. Open a PR or a comment instead.
- Keep all work in the episode folder `episodes/<NNN-slug>/` or in `studio/`.

## 5. Episode files

```
episodes/001-molasses-flood/
  brief.md      research and sources
  script.md     narration, one line per scene, with the emotion for the voice
  scenes.json   machine-readable storyboard the renderer reads
  prompts.md    (optional) Firefly/Flow prompts for assets code can't draw
  qc.md         latest QC result (written by the Render workflow)
  contact_sheet.jpg  one frame every 3 s from the latest render, for the visual pass
```

`scenes.json` fields: `title`, `look` (`flat` or `clay`), `voice` (an edge-tts voice name), `scenes[]` with `line`, `bg` (`town`, `sky`, `room`, `black`, `harbor`), `camera` (`push`, `pull`, `pan-left`, `pan-right`, `shake`), `cast[]` (`char`, `x` 0 to 1, `expr`, `action`), `props[]` (`tank`, `wave`, `paper`, `train`, `paint`, `judge`, `park`), and optional `caption` (big on-screen word or number). See `studio/src/types.ts` for the exact schema.

**3D engine (the default: an episode with no `"engine"` renders in 3D; set `"engine": "flat"` only to use the old 2D look on purpose):** set `"engine": "town3d"` and give each scene a `shot3d`: `crowd` (`solo`, `few`, `many`, `doctors`, `band`, `collapse`, `sad`, `vitus`, `still`, `march`, `calm`, `none`), `light` (`day` or `golden`), optional `at` ([x, z] spot in the town square, default [6, 60]) and `keys` (1 to 3 camera shots, each `frame`: `aerial`, `wide`, `medium`, `close`, `low`, `spire`; `dir`: compass degrees, 0 = down the street, 90 = toward the church, 180 = toward the clock tower; `move`: `push`, `pull`, `pan-left`, `pan-right`, `shake`, `rise`). The cloud render splits the 3D video into 12 parallel slices (about 45 to 60 minutes; the cloud runners draw 3D on the CPU, so each video uses roughly 8 runner-hours of Actions minutes). The engine is the MIT-licensed bridge engine from mromidev/claude-animated-shorts, adapted in `studio/src/bridge` and `studio/src/town`. **Limit:** the town, its sets and its crowd are built for 1518 Strasbourg (square, Saint Vitus church, guild hall, shrine). A story set anywhere else needs its own set and cast added in `studio/src/town` first (a `needs:animation` job), or every line will play in the wrong place.

## 6. Story rules

1. Hook is one impossible sentence, spoken in the first 2 seconds.
2. Shape: hook → escalation → a laugh beat → "You see..." explanation → a closing line that flips the opening.
3. Re-hook roughly every 10 seconds (a new surprise, number or question).
4. Facts must be true. Anything dramatized is noted in the description.
5. Title under 50 characters.

## 7. QC: nothing reaches the owner below 8/10

Claude is the QC manager and owns the verdict. Be brutally honest: say what is bad first, give a score, and never send a video that only passed the technical checks.

Gates, in order:
1. **Script:** hook in sentence one, "You see" turn, flip ending, 3.5 to 4 words/s, 61 to 75 s, every fact sourced in brief.md.
2. **Storyboard:** `storyboard.md` splits every line at its key words. Each beat (1.5 to 3 s) says what is literally on screen, who holds what, the set, the light and the camera move. A line without a literal picture fails.
3. **Still frames:** a quarter-size still per shot, checked against the storyboard and the character spec, before the full render.
4. **Technical (automatic, `scripts/qc.py`):** length, 1080x1920, 30 fps, audio, about -14 LUFS, true peak under -1 dB, no silence over 1.5 s, no black frames over 0.5 s, no frozen video over 2 s.
5. **Final viewing:** Claude watches at 2 frames/s and writes the score per line into `qc.md`.

Scorecard (8+ to send): every line literally illustrated 3 · characters meet spec 2 · at least 4 sets and 2 light moods 1 · picture changes every 1.5 to 3 s 1 · camera grammar 1 · captions readable and in sync 1 · would the owner stop scrolling 1.

Hard fails (score 0): a face or subject cut off or blocked; a shot of nothing (empty wall, sky or floor); anything from the wrong era; a wrong fact; a frame that looks like a glitch; broken or silent voice.

Character spec: each named character has one signature item readable in silhouette, 2 to 3 colours and 2+ costume details, legs visible (no bottle-shaped dresses), a deadpan default face with big expressions only on the punch word, something in their hands in every shot, and at most 3 characters in focus (crowds stay in the background).

## 8. Budget

- Llama API: about $100 of credits. Producer jobs use under 5,000 tokens a day.
- GitHub Actions: free minutes from GitHub Pro (Student Pack). A render takes about 5 to 10 minutes.
- Anything else that costs money needs `approved:spend` first.

## 9. Jev decision gates

Jev (TypeSafe) is a cheap decision model that scores and classifies but never writes. Code: `scripts/jev.py`, thresholds: `studio/jev.json`, key: repo secret `JEV_API_KEY`. Every call also gets `studio/jev_context.md` (channel, story rules, the owner's quality bar). Gates are **live** (`JEV_MODE` unset = `on`; set the repo variable to `shadow` to only log, or `off`). Which gates act is set by `live` in `studio/jev.json`.

- **Idea gate** (scout): scores each idea's hook, truth and fit. When `on`, only the top 2 get `needs:owner`.
- **Script gate** (auto-writer): checks the draft against section 6 and flags lines that can't be shown as a literal picture (more than 2 fails). When `on`, a failing draft gets `needs:script` with reasons instead of a render.
- **Triage** (`triage.yml`): new issues without labels get a kind and a `needs:` role. When `on`, confident guesses are labelled, unsure ones get `needs:owner`.

Verdicts are saved as hidden `<!-- jev ... -->` notes on idea issues and PRs, and as `jev-*` workflow artifacts. Jev never replaces `qc.py` or the visual pass.
