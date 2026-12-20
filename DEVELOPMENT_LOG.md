# Development log

## 2026-12-20 · Baseline at e002d5b

- Created dev/breakers from the imported 0.5.0 build. Keep main unchanged.
- Established Godot 4.8 stable, native OpenGL software rendering on a dedicated X display, Node canvas, Chromium and the official Windows export template.
- Reproduced a five-turn stock Miner victory with 88 HP. The result advances the bracket but carries no opponent equipment into the garage. The ring already animates individual registered sprites, so targeted breakage can reuse the existing rigs.
- The highest priority is the missing fight-to-garage connection. See ROADMAP.md and GAME_DESIGN.md.
