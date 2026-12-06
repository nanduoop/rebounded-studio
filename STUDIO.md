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

## 6. Story rules

1. Hook is one impossible sentence, spoken in the first 2 seconds.
2. Shape: hook → escalation → a laugh beat → "You see..." explanation → a closing line that flips the opening.
3. Re-hook roughly every 10 seconds (a new surprise, number or question).
4. Facts must be true. Anything dramatized is noted in the description.
5. Title under 50 characters.

## 7. QC checklist (every render)

Automatic (`scripts/qc.py`): length 61 to 180 s, 1080x1920, 30 fps, audio present, loudness about -14 LUFS, true peak under -1 dB, no silence over 1.5 s, no black frames over 0.5 s, no frozen video over 2 s.

Visual pass (Claude Code reading `frames/`): picture changes every 2 to 3 s, captions readable and in sync, characters consistent, nothing cut off at the edges, no glitches.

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

## 8. Fast Shorts lane: "Absurd But True"

For volume (3 to 5 Shorts a day) we use a light 2D template instead of the 3D engine.

- Script: `episodes/<NNN-slug>/short.json`, style `ink`. **v3 "full scene" format (Dec 5, owner feedback: show every line literally, continuous video, captions big in the middle).** Model files: `episodes/104-great-stink/short.json`, `103-byron-bear`, `105-napoleon-rabbits`.
  - Every scene has a `set`: `kind` (city, river, road, college, palace, field, battle, outback, room), `time` (day, dusk, night, heat, smog), optional `water` (clean, sewage), `fx` list (stink, fumes, heat, smoke, rain, dust, glow), `pan` (left, right, in, up), `seed`, and extras `outfall` (river sewer pipe), `curtains` (room, a color), `london` (road skyline gets the clock tower).
  - Pick the set that shows what the line SAYS. If the line says sewage goes into the Thames, the set is the river with sewage water and an outfall.
  - `actors` are game-icons silhouettes standing in the set: `icon`, `x` 0..1, `y` 0..1 (ground depth: 0 far, 1 near), `size` ~0.5-1.1, `path` [[x,y],[x,y]] to walk/run across during the line, `count` + `spread` for crowds and swarms, `motion` (drop, grow, shake, tilt, float), `at` = word they appear on. Use people icons (walk, run, person, farmer, miner, vomiting), full-body animals (polar-bear, rabbit, sitting-dog), vehicles (old-wagon, sailboat). Something should be moving in every scene.
  - **Owner rules (Dec 5, apply to every story):**
    1. Show the process as a continuous physical journey, never text or 2-3 icons standing in for it. Sewage example: house privy, down the pipe, along the drain under the street (gutter joins), out of the embankment, into the Thames (`set.kind: "journey"`).
    2. Every scene is a full staged world: setting, crowd or extras, props and light all support the line (like Faith vs Fact's war scenes: hero, villain, armies, city behind). Never two figures on an empty ground.
    3. Camera: smooth and stable, drifting in ONE direction most of the time; cuts are fine, jitter is not.
    4. Colour: rich flat-vector palette chosen per scene (owner's Thames reference: curving river, painted water, layered round trees, soft skyline); `set.kind: "thames"`.
    5. Period-correct landmarks (no Tower Bridge or Shard in 1858 London).
  - `stamp` is now a small place/date/chapter card at the top (e.g. "LONDON, 1858"); captions are big, centered, karaoke style with `highlight` words in gold.
- Build + render: `KOKORO_DIR=~/tts SFX_DIR=/path/to/sfx scripts/render_short.sh episodes/<id>` (about 2.5 min on 4 cores). Voice is local Kokoro (`bm_george`); audio is loudness-normalised to -14 LUFS.
- SFX come from the owner's licensed library. **Never commit SFX files**: the repo is public.
- Bars: Shorts ship at 7/10 as experiments; long form needs 9/10.
