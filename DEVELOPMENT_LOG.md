# Development log

## 2026-12-20 · Baseline at e002d5b

- Created dev/breakers from the imported 0.5.0 build. Keep main unchanged.
- Established Godot 4.8 stable, native OpenGL software rendering on a dedicated X display, Node canvas, Chromium and the official Windows export template.
- Reproduced a five-turn stock Miner victory with 88 HP. The result advances the bracket but carries no opponent equipment into the garage. The ring already animates individual registered sprites, so targeted breakage can reuse the existing rigs.
- The highest priority is the missing fight-to-garage connection. See ROADMAP.md and GAME_DESIGN.md.

## 2026-12-20 · 0.6.0 · Breakers

- Added body, arm and claw targeting, independent durability, conditional damage, exposed sockets, falling parts, smoke, sparks, KO motion and a reduced-motion route. Kept body combat compatible. The browser and Godot share joint data.
- Added permanent unlocks, a 24-place serialised stock, prices by model and condition, repair, resale and buyer portraits. Moved settlement ahead of the victory animation. Fixed a reusable finished-shift receipt and a hidden native trade screen.
- Added a v6 read-through profile with previous-snapshot recovery, failure messaging, old save migration and stale-writer detection. Kept the prior version as a migration source.
- Exported offline HTML plus unsigned Windows and Linux playtests at `0ca98c2`. Additional browser framing correction at `c05a9e8`. Verified the desktop builds, including an active v5 tournament under Wine. Created a timing lab and retained untimed fights by default. Added a reproducible 1080p native recording at `8f86398`.

## 2026-12-20 · 0.7.0 · Garage

- `3379177` adds three named presets. A bay stores a four-part reference, a name and paint. Every load rechecks all four unlocks. `aa4c0f5` adds defensive profile tests for malformed optional fields.
- `b1aad75` fixes repeat endings, queued fuse focus and reduced-motion jackpot effects. Browser job lists, shop and expansion work from the keyboard.
- `eda90a9` replaces the original concept backdrop with an original procedural transfer hall. It was generated twice and compared byte for byte.
- `b239bf0` adds the native paint booth, six finishes, an on-screen keyboard, previews and safe overwrite. Godot's normal SVG import discards the source text. An editor export plugin includes the 35 original pieces. The packed roster test now explicitly exercises them.
- `d7dcd61` is the shipped-to-playtest snapshot for the garage. The offline file and unsigned desktop builds have been verified. `c5e9c33` adds the 41.6 second edit and still capture mode.

## 2026-12-20 · 0.8.0 · Ringside

- `267198d` reconstructs each recorded bout from the original fit, paint, name, target and move. A version and an outcome stamp let the game discard corrupt or stale recordings while retaining the rest of the save. The stamp is a consistency check. The yard ledger remains the authority for payouts.
- `465bab4` adds an offline build calculator for three candidate championship challenges. Merely increasing every opponent's HP, power and guard failed to reduce the pool of winning builds in the first two cups and removed every ordinary build in the third under the tested policies.
- `92f0b86` opens the native Fight Room. Practice is available during a tournament but always spawns a separate opponent and cannot settle a bout. Players can replay a finish or the entire match and keep a favorite. Fixed still-frame motion and an inconsistent turn indicator after reviewing captures.
