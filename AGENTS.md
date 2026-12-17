# Code Video (`xumakha/code-video`) — Agent Guide

Welcome! This repository is an open-source (MIT) pure-code motion graphics & YouTube explainer video studio for AI coding agents (**Google Antigravity**, **Claude Code**, **OpenAI Codex**, **Cursor**, and **Gemini CLI**).

## Local delivery
- Export final MP4s directly to `~/Downloads/video 3d` unless the user requests another destination. On Windows this is `%USERPROFILE%\Downloads\video 3d`. Use `videoPath` from `core/render/video-path.mjs` for new exporters. Keep intermediate files under `out/`.
- Check for FFmpeg on PATH. On this Windows setup it is also available in `%ProgramFiles%\ClipClip\Tools\FFmpeg`.
- Keep voice samples, credentials, local models and full production prompts off GitHub.

## Future episodes of “Ở thị trấn này”
- Keep the finished YouTube Shorts video strictly under 3 minutes. Verify the exported MP4 duration.
- When time is tight, speed up speech or animation as needed before cutting story details. Keep dialogue intelligible, preserve key reactions and a complete ending, and keep subtitles and sound in sync.

## Key Entry Points
- **Main Skill Workflow**: [`skills/explainer-video/SKILL.md`](skills/explainer-video/SKILL.md)
- **Director & Retention Playbook**: [`skills/explainer-video/references/director-playbook.md`](skills/explainer-video/references/director-playbook.md)
- **Engine & CLI Architecture**: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- **100+ YouTube 3D & Animation Styles and Developer Launches** (132 templates): [`styles/INDEX.md`](styles/INDEX.md)
- **Antigravity Interactive Studio MCP Server**: [`core/mcp/server.mjs`](core/mcp/server.mjs)

## Golden Guardrails
1. **Deterministic Frame Function**: Scene visuals must depend strictly on `t` (seconds). Never use `Math.random()` or wall-clock `Date.now()`.
2. **Dual-Aspect Native**: Every scene must adapt cleanly to `16:9` (`1920×1080`) and `9:16` (`1080×1920`) using `st.isPortrait` and `st.safe`.
3. **Mandatory QA**: Always run `node core/render/readcheck.mjs <style-or-html> --aspect both` and `npm test` after modifying core runtime or style demos.
