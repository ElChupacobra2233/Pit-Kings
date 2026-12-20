"""Exercise the Linux export's Journal, real save dialog, import and Undo.

Each case owns a temporary HOME, XDG folders, X server and session bus.
No game methods are called. See README.md here for prerequisites and exit codes.
"""
import argparse
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess as sp
import sys
import tempfile
import time


HERE = Path(__file__).resolve()
DEFAULT_GAME = HERE.parents[2] / "build/CutForParts.x86_64"
DESKTOPS = {"windowed": "1600x900", "fullscreen": "1280x800"}
TOOLS = ("Xvfb", "xvfb-run", "xauth", "xfwm4", "xprop", "xdotool", "dbus-run-session")
FOLDERS = {"HOME": "home", "XDG_CONFIG_HOME": "config", "XDG_CACHE_HOME": "cache",
           "XDG_DATA_HOME": "data", "XDG_STATE_HOME": "state", "XDG_RUNTIME_DIR": "run", "TMPDIR": "tmp"}
# Godot's embedded FileDialog and the office share the 1360 x 800 canvas.
BUTTONS = {
    "journal": (900, 50), "options": (730, 96), "back": (1000, 96),
    "sound": (462, 192), "motion": (898, 192), "export": (470, 480),
    "import": (884, 480), "undo": (680, 570), "replace": (898, 657),
    "first-file": (455, 148), "save-or-open": (885, 722),
}


def output(*args):
    return sp.check_output([str(arg) for arg in args], text=True, timeout=15).strip()


def wait_for(label, ready, timeout=30):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if ready():
            return
        time.sleep(0.1)
    raise RuntimeError(f"Timed out waiting for {label}")


def check(condition, label):
    if not condition:
        raise RuntimeError(label)
    print("PASS", label)


class Game:
    def __init__(self, args):
        from Xlib import display
        self.args = args
        self.x = display.Display()
        self.x.intern_atom("WM_DELETE_WINDOW")
        self.x.sync()
        self.profile = Path(os.environ["XDG_DATA_HOME"]) / "godot/app_userdata/Cut for Parts/scrapyard7.cfg"
        self.backup = self.profile.with_suffix(".cfg.before-import")
        self.directory = Path.home() / "Downloads" if args.mode == "windowed" else Path.home()
        self.index = 0
        self.window = None
        self.process = None

    def launch(self, log):
        mode = ["--fullscreen"] if self.args.mode == "fullscreen" else ["--windowed", "--resolution", "1190x700"]
        cmd = [self.args.game, "--display-driver", "x11", "--audio-driver", "Dummy", "--max-fps", "20", *mode]
        self.process = sp.Popen(cmd, cwd=Path.home(), stdout=log, stderr=sp.STDOUT)

        def find_window():
            if self.process.poll() is not None:
                raise RuntimeError("Game exited during startup")
            found = sp.run(["xdotool", "search", "--onlyvisible", "--name", "^Cut for Parts"],
                           text=True, capture_output=True, timeout=10)
            if found.returncode == 0:
                self.window = self.x.create_resource_object("window", int(found.stdout.splitlines()[0]))
            return self.window is not None

        wait_for("game window", find_window, 60)
        output("xdotool", "windowfocus", "--sync", self.window.id)
        fullscreen = self.args.mode == "fullscreen"
        size = (1280, 800) if fullscreen else (1190, 700)

        def at_size():
            bounds = self.window.get_geometry()
            return (bounds.width, bounds.height) == size

        wait_for(f"client size {size}", at_size)
        state = output("xprop", "-id", self.window.id, "_NET_WM_STATE")
        check(("_NET_WM_STATE_FULLSCREEN" in state) == fullscreen, f"{self.args.mode} {size}")
        self.scale = min(size[0] / 1360, size[1] / 800)
        self.left = (size[0] - 1360 * self.scale) / 2
        self.top = (size[1] - 800 * self.scale) / 2
        output("xdotool", "mousemove", "--window", self.window.id, 5, 5)
        self.screen("lot", "yard")

    def close(self):
        from Xlib import X, protocol
        if not self.process:
            return
        try:
            if self.process.poll() is not None:
                if sys.exc_info()[0] is None:
                    raise RuntimeError(f"Unexpected game exit {self.process.returncode}")
                return
            if self.window:
                event = protocol.event.ClientMessage(
                    window=self.window, client_type=self.x.intern_atom("WM_PROTOCOLS"),
                    data=(32, [self.x.intern_atom("WM_DELETE_WINDOW"), X.CurrentTime, 0, 0, 0]))
                self.window.send_event(event, event_mask=X.NoEventMask)
                self.x.sync()
                check(self.process.wait(timeout=15) == 0, "clean game exit")
        finally:
            if self.process.poll() is None:
                self.process.kill()
                self.process.wait()
            self.process = self.window = None

    def position(self, x, y):
        return round(self.left + x * self.scale), round(self.top + y * self.scale)

    def visible(self, name):
        # Sample flat fills so a slow software renderer can finish the transition.
        from Xlib import X

        def rgb(x, y):
            px, py = self.position(x, y)
            pixel = self.window.get_image(px, py, 1, 1, X.ZPixmap, 0xffffffff).data
            return pixel[2], pixel[1], pixel[0]

        def aqua(x, y):
            r, g, b = rgb(x, y)
            return r < 160 and g > 210 and b > 190

        def gold(x, y):
            r, g, b = rgb(x, y)
            return r > 210 and g > 150 and b < 135

        if name == "lot":
            return gold(833, 43)
        if name == "journal":
            return aqua(287, 93) and gold(300, 455)
        if name == "options":
            return aqua(616, 92) and gold(300, 455)
        if name == "compare":
            return aqua(320, 640)
        if name == "roster":
            return aqua(287, 93) and aqua(616, 92)
        if name == "saved-build":
            return aqua(1030, 684)  # Load lights up when the save has been drawn.
        if name == "picker":
            color = rgb(970, 352)
            return max(color) - min(color) < 5 and 30 < max(color) < 57
        raise ValueError(name)

    def shot(self, label):
        if self.args.shots:
            path = self.args.shots / f"{self.index:02d}-{label}.png"
            output("import", "-silent", "-window", self.window.id, "-define", "png:compression-level=1", path)
            self.index += 1

    def screen(self, name, label=None):
        wait_for(name, lambda: self.visible(name))
        self.shot(label or name)

    def press(self, control, screen=None, label=None, double=False):
        if control in BUTTONS:
            x, y = self.position(*BUTTONS[control])
            output("xdotool", "mousemove", "--window", self.window.id, x, y)
            time.sleep(0.10)
            output("xdotool", "click", "--repeat", 2 if double else 1, "--delay", 75, 1)
        else:
            output("xdotool", "key", "--delay", 70, control)
        time.sleep(0.22)
        if screen:
            self.screen(screen, label or control)

    def yard(self):
        # The v7 ConfigFile stores a JSON-compatible yard dictionary.
        return json.JSONDecoder().raw_decode(self.profile.read_text().partition("\nyard=")[2])[0]

    def has_build(self):
        yard = self.yard()
        return all(item.get("callsign") == "RIVET" and item.get("paint") == 1
                   for item in (yard, yard["builds"][0]))

    def preferences(self):
        lines = self.profile.read_text().splitlines()
        return "reduced=true" in lines and "silent=true" in lines

    def exercise(self, log):
        self.launch(log)
        self.press("journal", "journal")
        self.press("options", "options")
        self.press("export", "picker", "save-picker")
        self.press("save-or-open", "options", "exported")
        files = list(self.directory.glob("Pit-Kings-*.pitking.json"))
        check(len(files) == 1, f"one portable save in {self.directory.name}")
        original = files[0].read_bytes()
        data = json.loads(original)
        check(data["format"] == "pit-kings" and data["profile"]["yard"] == self.yard(), "exported current yard")
        self.press("import", "picker", "cancel-picker")
        self.press("Escape", "options", "canceled")
        self.press("motion", "options", "reduced")
        self.press("sound", "options", "muted")
        wait_for("device preferences", self.preferences)
        self.press("back", "lot")
        self.press("g")
        self.press("b", "roster", "stock-build")
        for key in ("n", "Delete", *"rivet", "Return", "Right", "s"):
            self.press(key)
        wait_for("new paint, name and stored Bay 1", self.has_build)
        self.screen("saved-build", "new-build")
        self.press("Escape")
        self.press("l", "lot", "back-to-lot")
        self.press("i", "journal", "journal-after-change")
        self.press("o", "options", "options-after-change")
        changed = self.profile.read_bytes()
        self.press("import", "picker", "open-picker")
        self.press("first-file")
        self.press("save-or-open", "compare", "compare")
        self.press("Return", "options", "kept")
        check(self.profile.read_bytes() == changed and not self.backup.exists(), "Enter kept current save")
        self.press("import", "picker", "reopen")
        self.press("first-file", "compare", "compare-again", double=True)
        self.press("replace", "options", "imported")
        check(self.yard() == data["profile"]["yard"] and self.backup.is_file(), "imported yard and retained undo")
        check(self.preferences(), "kept device preferences")
        self.close()
        self.launch(log)
        self.press("journal", "journal")
        self.press("options", "options")
        self.press("undo", "compare", "undo-preview")
        self.press("replace", "options", "undone")
        check(self.has_build() and self.preferences(), "undo restored Bay 1 after restart")
        check(files[0].read_bytes() == original and not list(self.directory.glob("*.tmp.*")), "export intact")


def run_case(args):
    # The parent creates these paths inside TemporaryDirectory before starting X.
    root = Path(os.environ["PIT_DIALOG_HOME"])
    if any(os.environ.get(key) != str(root / folder) for key, folder in FOLDERS.items()):
        raise RuntimeError("Refusing to use a non-test profile")
    with (root / "desktop.log").open("wb") as desktop, (root / "game.log").open("wb") as log:
        wm = sp.Popen(["xfwm4", "--compositor=off", "--sm-client-disable"], stdout=desktop, stderr=sp.STDOUT)
        try:
            wait_for("XFWM", lambda: "(WINDOW)" in output("xprop", "-root", "_NET_SUPPORTING_WM_CHECK"))
            game = Game(args)
            try:
                game.exercise(log)
            except Exception:
                if game.window and game.process.poll() is None:
                    game.shot("failure")
                raise
            finally:
                game.close()
                game.x.close()
        finally:
            wm.terminate()
            wm.wait(timeout=10)
    errors = [line for line in (root / "game.log").read_text(errors="replace").splitlines() if "ERROR:" in line]
    if errors:
        raise RuntimeError("\n".join(errors[:10]))


def isolated(args, mode):
    with tempfile.TemporaryDirectory(prefix="pit-dialog-") as tmp:
        root = Path(tmp).resolve()
        env = dict(os.environ, PIT_DIALOG_HOME=str(root), LP_NUM_THREADS="1", LIBGL_ALWAYS_SOFTWARE="1",
                   XDG_SESSION_TYPE="x11", LC_ALL="C.UTF-8")
        for key in ("DBUS_SESSION_BUS_ADDRESS", "WAYLAND_DISPLAY", "SESSION_MANAGER"):
            env.pop(key, None)
        for key, folder in FOLDERS.items():
            (root / folder).mkdir(mode=0o700)
            env[key] = str(root / folder)
        (root / "config/user-dirs.dirs").write_text('XDG_DOWNLOAD_DIR="$HOME/Downloads"\n')
        if mode == "windowed":
            (root / "home/Downloads").mkdir()
        cmd = ["xvfb-run", "-a", "-n", "111", "-s", f"-screen 0 {DESKTOPS[mode]}x24 -noreset",
               "dbus-run-session", "--", sys.executable, "-u", str(HERE), "--session",
               "--game", str(args.game), "--mode", mode]
        if args.shots:
            folder = args.shots / mode
            folder.mkdir()
            cmd.extend(["--shots", str(folder)])
        # Wait for session helpers to close their inherited pipe before cleaning
        # up. Otherwise xfconfd can recreate its config as the bus exits.
        result = sp.run(cmd, env=env, cwd=root, stderr=sp.PIPE, text=True, errors="replace")
        if result.returncode:
            print(result.stderr[-1600:], file=sys.stderr)
            for name in ("desktop.log", "game.log"):
                path = root / name
                if path.exists():
                    print(path.read_text(errors="replace")[-1600:], file=sys.stderr)
            raise SystemExit(1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--game", type=Path, help=f"Linux executable (default {DEFAULT_GAME})")
    parser.add_argument("--mode", choices=["both", *DESKTOPS], default="both")
    parser.add_argument("--shots", type=Path, help="Keep PNGs in a new directory")
    parser.add_argument("--session", action="store_true", help=argparse.SUPPRESS)
    args = parser.parse_args()
    if args.session:
        run_case(args)
        return
    if args.game and not (args.game.is_file() and os.access(args.game, os.X_OK)):
        parser.error("--game must name an executable")
    args.game = (args.game or DEFAULT_GAME).resolve()
    missing = [tool for tool in TOOLS if not shutil.which(tool)]
    if args.shots and not shutil.which("import"):
        missing.append("ImageMagick import")
    if not importlib.util.find_spec("Xlib"):
        missing.append("python-xlib")
    if not args.game.is_file() or not os.access(args.game, os.X_OK):
        missing.append(str(args.game))
    if sys.platform != "linux" or missing:
        print("SKIP Linux dialog smoke. Missing", ", ".join(missing) or "Linux")
        raise SystemExit(77)
    if args.shots:
        args.shots = args.shots.resolve()
        if args.shots.exists():
            parser.error("--shots requires a new directory")
        args.shots.mkdir(parents=True)
    for mode in DESKTOPS if args.mode == "both" else [args.mode]:
        isolated(args, mode)
    print("PASS Linux dialog smoke")


if __name__ == "__main__":
    main()
