# Rebounded Studio

The shared office where AI tools produce code-animated story videos.

- **Rulebook:** [STUDIO.md](STUDIO.md)
- **Board:** the Issues tab (one issue per video) and the Projects board
- **Animation engine:** [studio/](studio/) (Remotion, everything drawn in code)
- **Episodes:** [episodes/](episodes/)
- **Always-on jobs:** [.github/workflows/](.github/workflows/)

## One-time setup

1. Settings → Secrets and variables → Actions → New repository secret: `LLAMA_API_KEY` (your Meta Llama API key).
2. Actions tab → "Setup labels" → Run workflow.
3. Optional: secrets `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` to get the nightly report on Telegram.

## Daily rhythm (IST)

| Time | Job |
|---|---|
| 8:00 AM | Topic scout opens 5 idea issues. Thumbs-up or add `approved:topic` to the ones you like |
| Hourly | Router nudges anything stuck for 24 hours |
| On push | Render + automatic QC, MP4 attached to the run, report on the issue |
| 9:30 PM | Producer report pinned in the "Producer report" issue |
