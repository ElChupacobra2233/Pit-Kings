# Live Linux save dialog test

This optional check drives the standalone game through X11. Run it from the repository root after exporting a trusted Linux build.

```sh
python3 tests/live/linux_dialog.py
python3 tests/live/linux_dialog.py --game /path/to/CutForParts.x86_64 --mode fullscreen --shots build/dialog-captures
```

The default executable is `build/CutForParts.x86_64`. The default mode runs both `windowed` (1190 × 700, Downloads available) and `fullscreen` (1280 × 800, home folder fallback). Each case uses a fresh Xvfb display, session bus, HOME and XDG directories. Temporary profiles, exports and logs are removed afterward. Only `--shots` retains PNGs and it requires a new directory.

Use Python 3.9+, python-xlib, Xvfb, xvfb-run, xauth, xdotool, xprop, xfwm4, dbus-run-session and Mesa software OpenGL. Captures also need ImageMagick's `import`. A non-Linux host, absent default build or missing optional tools skips the check with exit 77. An invalid explicit path or existing capture directory exits 2. Gameplay and startup failures exit 1.

The test clicks Journal, Options and Export, checks the portable file, and cancels Import with Esc. It mutes audio and reduces motion. In the garage it uses G, B, N, Delete, RIVET, Enter, Right and S to rename, repaint and save Bay 1. It returns with Esc and L, then opens Journal and Options with I and O. Enter keeps the local profile unchanged. A second import uses a double-click and Replace Save. Undo must recover Bay 1 after restarting the executable while both preferences stay local.

If the layout changes, update the 1360 × 800 hit positions in `BUTTONS` and the solid-color checks in `Game.visible()`. This test uses keyboard and pointer input under software rendering. Physical controller and hardware GPU testing remain separate.
