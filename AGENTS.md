# Instructions for AI agents (Codex, Antigravity, Claude Code and others)

1. Read `STUDIO.md` first. It is the rulebook: roles, labels, handoff format, story rules and QC.
2. Find your work on the GitHub Issues board by the `needs:<role>` label for your role.
3. Work only inside `episodes/<NNN-slug>/` or `studio/`. Open a pull request for your change; never push straight to `main` unless the owner asked.
4. When done, post the handoff comment from `STUDIO.md` section 4 and swap the labels.
5. Never add `approved:topic`, `approved:spend` or `approved:post`. Those belong to the owner.
6. Never spend paid credits (image, video or voice) without `approved:spend` on the issue.

## Commands

- Render locally: `npm --prefix studio ci && python3 scripts/build_episode.py episodes/001-molasses-flood && npm --prefix studio run render`
- QC a video: `python3 scripts/qc.py out/video.mp4 --frames out/frames`
- The render workflow does both on every push to `episodes/**`.
