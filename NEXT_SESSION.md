# Resume development

Use `dev/breakers`. Inspect `git status -sb` and the last commits. Read [AGENTS.md](AGENTS.md), [HANDOFF.md](HANDOFF.md) and [KNOWN_ISSUES.md](KNOWN_ISSUES.md). Run `sh scripts/verify.sh --web` first. Use Godot 4.8 and @napi-rs/canvas 0.1.100 for `sh scripts/verify.sh --full`. Keep profiles and packages outside Git.

The break, fit, repair, resale and named roster loops are implemented. Follow [PLAY.md](PLAY.md) on a clean profile. The Fight Room now supports free practice and persistent replays. Next test the rival rematch economy and address first-session guidance. Keep normal bouts deterministic. Test a paint change after recording, invalid replays, reduced motion, reload, withdrawal and zero economic effects. Address first-cup legibility and repeat-contract earnings with the evidence in [PLAYTEST_RESULTS.md](PLAYTEST_RESULTS.md).

See [ROADMAP.md](ROADMAP.md) for the larger sequence. Keep the active branch separate from main. Never publish to a store or change repository visibility as part of development.
