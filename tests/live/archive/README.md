# Test the Linux release ZIP

This opt-in check plays a **trusted** Linux x86-64 release through its X11 window. It needs no Godot editor, hardware input device or player save. Run from the repository root.

```sh
python3 tests/live/archive/check.py /path/to/Pit-Kings-0.12.0-Linux-x64.zip build/release-qa --shots
python3 tests/live/archive/check.py /path/to/previous.zip build/menu-qa --case menus --rounds 4
python3 tests/live/archive/check.py /path/to/current.zip build/line-qa --case workshop --size 960x540
python3 tests/live/archive/check.py /path/to/current.zip build/first-light --case tutorial --size 1360x800 --shots
```

Use Linux x86-64, Python 3.9+ with python-xlib in the system or virtual environment, Xvfb with XTEST, xvfb-run, xauth, xfwm4, dbus-run-session and Mesa software OpenGL. PNGs require ImageMagick's `import` and `--shots`. The temporary directory must allow executable files. A missing optional tool skips with exit 77. Bad arguments or an existing report directory exit 2. Archive or gameplay failures exit 1.

Each case gets a fresh temporary X server, session bus, HOME, Downloads and XDG directories. The launcher checks ZIP paths, CRCs and executable permission before starting the packaged binary. This isolates game data. Only run software you trust. The test keeps logs and JSON reports in the directory you specify. All temporary saves, exported JSON and unpacked files are removed when the launcher finishes.

## Coverage

The default run covers menus, workshop and overlays. Use `--case tutorial` separately for 0.12.1 or later.

- **tutorial** starts with an empty yard and uses only pointer clicks. Cut the motor, pause and restart. Click the gold CUT 4 tag, pause for two seconds, resume and pull left using the button on the machine. Cut joint 1 and then joint 3. Double-click Install. The result must stay open with $260 and a restored Powerhouse. The complete yard must survive restart. Try both `--size 960x540` and `--size 1360x800`.
- **menus** starts with a new yard. It checks Journal, Options, radio, garage and builds with keys, resizes through 960 × 540 and 1024 × 768, clicks Journal after each resize, then tries four rapid I → O sequences. The final yard must survive a restart unchanged. The default size is 1190 × 700. Use `--rounds` for 1–30 menu repetitions.
- **workshop** targets 0.12. It generates a minimal legacy yard with one cup and $1,460. The game migrates the profile. The test presses F, clicks the conveyor purchase, adjusts both gates, replays First Light five times with 4 → A → 1 → 3 and sells the duplicate coils. The first unclaimed receipt must survive a restart. Pressing S twice or reopening the line must never grant a second reward.
- With 2 plates, 8 windings and $2,710, the workshop test exports through the file picker. It selects the Viper motor, changes a gate, reverses it with Space and presses Enter to fabricate. Fitting the motor should leave 0 plates, 1 winding and $2,560. The script then imports, restarts and uses Undo. The test compares the complete yard before and after these operations and checks that the export and legacy file stay intact.
- **overlays** starts with the final Foreman repair affordable. Double-clicking a priority or blueprint over the press or a gate must leave the wallet, materials and manual routes alone. An explicit repair still spends once and survives restart.

## Reading the reports

Each case writes `build.json` with ZIP and binary hashes, `report.json` with timings and process samples, and `events.log` with ordered transitions. Startup measures process launch to both a mapped window and visible gameplay. Input timings include a 32 ms hold (18 ms in the rapid check), XTEST dispatch and display polling at about 17 ms. Save checks observe the first matching disk state. The app uses a 30 fps cap, one Mesa worker and dummy audio. These figures depend on machine load. Compare repeated runs with matching options, alternate the build order and check cgroup load before interpreting a change.

Screen checks sample solid fills in 1360 × 800 design units. If artwork shifts, inspect the optional failure PNG and update `Game.see` in `session.py` and the pointer positions in `workshop.py`. Keep the scripted route aligned with the game's economy when prices change.
