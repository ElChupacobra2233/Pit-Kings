"""X11 input, display observations and wall-clock timings for check.py."""

import json
import sys
from pathlib import Path
import os
import statistics
import subprocess as sp
import time
import traceback

from Xlib import X, XK, display, protocol
from Xlib.ext import xtest
from check import PROFILE_DIR, FOLDERS

clock = time.perf_counter


def proc_sample(pid):
    ticks = os.sysconf("SC_CLK_TCK")
    f = Path("/proc/%s/stat" % pid).read_text().split()
    usage = (int(f[13]) + int(f[14])) / ticks
    mem = int(f[23]) * os.sysconf("SC_PAGE_SIZE") / 2**20
    stat = Path("/sys/fs/cgroup/cpu.stat")
    cgroup = {}
    if stat.is_file():
        cgroup = {k: int(v) * 1e-6 for k, v in (s.split() for s in stat.read_text().splitlines())}
    return usage, mem, cgroup.get("usage_usec"), cgroup.get("throttled_usec")


def gold(color):
    r, g, b = color
    return r > 210 and g > 145 and b < 145


def aqua(color):
    r, g, b = color
    return r < 160 and g > 210 and b > 190


def shade(color, expected, tolerance=8):
    return all(abs(a - b) <= tolerance for a, b in zip(color, expected))


def keycode(d, key):
    symbol = XK.string_to_keysym(key)
    assert symbol, "Unknown keysym " + key
    keycode = d.keysym_to_keycode(symbol)
    assert keycode, "Key not present " + key
    return keycode


class Game:
    def __init__(self, root, out):
        self.out = out
        self.opts = json.loads((out / "build.json").read_text())
        self.binary = Path(sys.argv[1])
        if not self.binary.resolve().is_relative_to(root / "archive"):
            raise RuntimeError("Unpack the trusted ZIP through check.py")
        self.screen = display.Display()
        if not self.screen.has_extension("XTEST"):
            raise RuntimeError("XTEST unavailable")
        self.desktop = self.screen.screen().root
        self.atom = self.screen.intern_atom
        self.client_list = self.atom("_NET_CLIENT_LIST")
        self.profile = root / "data" / PROFILE_DIR / "scrapyard6.cfg"
        self.directory = root / "home/Downloads"
        self.photos = out / "shots"
        if self.opts["shots"]:
            self.photos.mkdir()
        self.metrics = []
        self.records = []
        self.proc = self.win = None
        self.index = 0
        self.events = (out / "events.log").open("w", buffering=1)
        self.process_log = (out / "game.log").open("wb")
        self.t0 = clock()
        self.failures = []
        self.want = tuple(map(int, self.opts["size"].split("x")))
        self.layout(*self.want)
        self.last_release = (None, 0.0)
        self.inputs = 0
        self.trial = 0

    def note(self, msg):
        line = f"{clock()-self.t0:8.3f}  {msg}"
        self.events.write(line + "\n")
        print(line, flush=True)

    def check(self, ok, msg):
        if not ok:
            raise AssertionError(msg)
        self.note("PASS " + msg)

    def layout(self, w, h):
        self.w, self.h = w, h
        self.scale = min(w / 1360, h / 800)
        self.ox = (w - 1360 * self.scale) / 2
        self.oy = (h - 800 * self.scale) / 2

    def pos(self, x, y):
        return round(x * self.scale + self.ox), round(y * self.scale + self.oy)

    def pixel(self, x, y):
        px, py = self.pos(x, y)
        data = self.win.get_image(px, py, 1, 1, X.ZPixmap, 0xFFFFFFFF).data
        return data[2], data[1], data[0]

    def see(self, name):
        # Flat UI fills in 1360 x 800 design units. Wait for rendered transitions.
        p = self.pixel
        if name == "lot":
            # First Light changes the emphasis of Journal and Overdrive.
            return gold(p(286, 734)) and aqua(p(752, 736))
        if name == "radio":
            return gold(p(935, 694)) and gold(p(1260, 682))
        if name == "journal":
            return aqua(p(287, 93)) and gold(p(300, 455))
        if name == "options":
            return aqua(p(616, 92)) and gold(p(300, 455))
        if name == "confirm":
            return aqua(p(320, 640))
        if name == "picker":
            c = p(970, 352)
            return max(c) - min(c) < 5 and 30 < max(c) < 57
        if name == "garage":
            return not aqua(p(616, 92)) and gold(p(51, 699)) and (aqua(p(287, 93)) or aqua(p(287, 94)))
        if name == "builds":
            return aqua(p(287, 93)) and aqua(p(616, 92))
        if name == "orders":
            return gold(p(1173, 47)) and shade(p(51, 170), (23, 51, 73))
        if name == "first":
            return gold(p(153, 469)) and gold(p(95, 469)) and shade(p(37, 320), (20, 45, 62), 4)
        if name == "pull":
            return gold(p(640, 395)) and gold(p(791, 435)) and gold(p(63, 557))
        if name == "manual":
            return gold(p(722, 589)) and shade(p(397, 333), (16, 36, 56), 4)
        if name == "motor":
            return aqua(p(246, 438)) and shade(p(37, 320), (19, 57, 69), 4) and gold(p(127, 469))
        if name == "one-cut":
            return aqua(p(246, 438)) and not gold(p(127, 469)) and gold(p(95, 469))
        if name == "banked":
            return gold(p(404, 599)) and shade(p(397, 333), (16, 36, 56), 4)
        if name == "result":
            return aqua(p(724, 584)) and shade(p(403, 590), (34, 57, 80), 4)
        if name == "expand":
            return gold(p(708, 610)) and gold(p(946, 610))
        if name == "workshop":
            return aqua(p(1030, 106)) and gold(p(1030, 452))
        if name == "catalogue":
            return shade(p(52, 161), (20, 43, 66)) and shade(p(1263, 179), (20, 43, 66))
        if name == "forged":
            return gold(p(713, 563)) and shade(p(311, 420), (20, 43, 66))
        if name == "gate-hover":
            return shade(p(359, 247), (34, 57, 80), 3)
        raise KeyError(name)

    def rect(self, x, y, x2, y2):
        start = self.pos(x, y)
        end = self.pos(x2, y2)
        return self.win.get_image(*start, end[0] - start[0], end[1] - start[1], X.ZPixmap, 0xFFFFFFFF).data

    def shot(self, label):
        if not self.opts["shots"]:
            return
        path = self.photos / f"{self.index:02d}-{label}.png"
        sp.run(
            ["import", "-silent", "-window", str(self.win.id), "-define", "png:compression-level=1", str(path)],
            check=True,
            timeout=35,
        )
        self.index += 1

    def wait(self, ready, label, timeout=30, interval=0.017):
        fail = clock() + timeout
        while clock() < fail:
            if self.proc and self.proc.poll() is not None:
                raise RuntimeError(f"Game exited during {label}")
            if ready():
                return clock()
            time.sleep(interval)
        raise RuntimeError("Timed out waiting for " + label)

    def timing(self, label, start, finish=None, **meta):
        ms = 1000 * ((finish or clock()) - start)
        self.metrics.append(
            dict(name=label, ms=round(ms, 1), trial=self.trial, size=f"{self.w}x{self.h}", **meta)
        )
        self.note(f"{label} {ms:.1f} ms")

    def launch(self, expected="lot"):
        self.trial += 1
        args = [
            str(self.binary),
            "--display-driver",
            "x11",
            "--windowed",
            "--resolution",
            self.opts["size"],
            "--audio-driver",
            "Dummy",
            "--max-fps",
            "30",
            "--print-fps",
        ]
        start = clock()
        self.proc = sp.Popen(args, stdout=self.process_log, stderr=sp.STDOUT, cwd=Path.home())
        sample = proc_sample(self.proc.pid)
        self.layout(*self.want)

        def mapped():
            apps = self.desktop.get_full_property(self.client_list, X.AnyPropertyType)
            if apps is None:
                return False
            for wid in apps.value:
                w = self.screen.create_resource_object("window", int(wid))
                if (w.get_wm_name() or "").startswith(
                    "Cut for Parts"
                ) and w.get_attributes().map_state == X.IsViewable:
                    self.win = w
                    return True
            return False

        mapped_time = self.wait(mapped, "X11 game window", 60)
        self.win.set_input_focus(X.RevertToParent, X.CurrentTime)
        self.screen.sync()
        self.move(5, 5)

        def first():
            g = self.win.get_geometry()
            return (g.width, g.height) == self.want and self.see(expected)

        visible_time = self.wait(first, "first " + expected, 60)
        self.timing("startup-map", start, mapped_time)
        self.timing("startup-visible", start, visible_time, expected=expected)
        self.stats(start, sample, "startup")
        self.check(self.screen.get_input_focus().focus.id == self.win.id, "Game has X11 focus")

    def stats(self, start, base, name):
        now = clock()
        end = proc_sample(self.proc.pid)
        duration = now - start
        row = {
            "name": name,
            "trial": self.trial,
            "elapsed_s": round(duration, 3),
            "cpu_s": round(end[0] - base[0], 3),
            "cores": round((end[0] - base[0]) / duration, 3),
            "rss_mib": round(end[1], 1),
            "size": f"{self.w}x{self.h}",
        }
        for i, label in ((2, "cgroup_cores"), (3, "cgroup_throttled_s")):
            if base[i] is not None and end[i] is not None:
                row[label] = round((end[i] - base[i]) / (duration if i == 2 else 1), 3)
        self.records.append(row)
        self.note(
            f'{name} {row["cores"]:.2f} cores, {row["rss_mib"]:.1f} MiB, group {row.get("cgroup_cores")} cores'
        )

    def idle(self, name, duration=1.5):
        start = clock()
        sample = proc_sample(self.proc.pid)
        time.sleep(duration)
        self.stats(start, sample, name)

    def close(self):
        if not self.proc:
            return
        start = clock()
        try:
            if self.proc.poll() is not None:
                raise RuntimeError("Game exited unexpectedly")
            if self.win:
                if self.failures and self.see("picker"):
                    # Close an exclusive modal before WM_DELETE_WINDOW on failure.
                    self.raw_key("Escape")
                    self.raw_key("Escape", False)
                    self.wait(lambda: not self.see("picker"), "closed file picker", timeout=5)
                ev = protocol.event.ClientMessage(
                    window=self.win,
                    client_type=self.atom("WM_PROTOCOLS"),
                    data=(32, [self.atom("WM_DELETE_WINDOW"), X.CurrentTime, 0, 0, 0]),
                )
                self.win.send_event(ev, event_mask=X.NoEventMask)
                self.screen.sync()
                self.check(self.proc.wait(timeout=20) == 0, "Clean exit")
                self.timing("close", start)
        finally:
            if self.proc.poll() is None:
                self.proc.kill()
                self.proc.wait()
            self.proc = self.win = None

    def move(self, x, y):
        px, py = self.pos(x, y)
        orig = self.desktop.translate_coords(self.win, px, py)
        xtest.fake_input(self.screen, X.MotionNotify, root=self.desktop, x=orig.x, y=orig.y)
        self.screen.sync()

    def raw_key(self, key, pressed=True):
        code = keycode(self.screen, key)
        xtest.fake_input(self.screen, X.KeyPress if pressed else X.KeyRelease, detail=code)
        self.screen.flush()

    def gesture(self, control, expected=None, label=None, hold=0.032, double=False, timeout=30):
        # XFWM may briefly move focus during a popup transition. Do not
        # synthesize input until this game's own window has focus again.
        self.wait(lambda: getattr(self.screen.get_input_focus().focus, "id", None) == self.win.id,
                  "stable game focus", timeout=5)
        if isinstance(expected, str) and self.see(expected):
            raise RuntimeError("Target already visible before " + str(control) + " to " + expected)
        click = isinstance(control, tuple)
        # A release and repress in the same X11 batch may become keyboard echo.
        # Repeated actions need distinct presses. Keep rapid mixed keys unchanged.
        if not click and self.last_release[0] == control:
            gap = self.last_release[1] + 0.18 - clock()
            if gap > 0:
                time.sleep(gap)
        if click:
            self.move(*control)
            time.sleep(0.03)
        start = clock()
        if click:
            for n in range(2 if double else 1):
                if n:
                    time.sleep(0.075)
                xtest.fake_input(self.screen, X.ButtonPress, detail=1)
                self.screen.flush()
                time.sleep(hold)
                xtest.fake_input(self.screen, X.ButtonRelease, detail=1)
                self.screen.flush()
        else:
            self.raw_key(control)
            time.sleep(hold)
            self.raw_key(control, False)
            self.last_release = (control, clock())
        self.inputs += 1
        if expected:
            pred = (lambda: self.see(expected)) if isinstance(expected, str) else expected
            keylabel = label or str(control) + "-" + str(expected)
            observed = self.wait(pred, keylabel, timeout=timeout)
            self.timing(keylabel, start, observed, control=str(control))
        else:
            self.note("sent " + str(control))
        return start

    def resize(self, size, expected="lot"):
        width, height = size
        self.layout(width, height)
        start = clock()
        self.win.configure(width=width, height=height)
        self.screen.flush()

        def match():
            g = self.win.get_geometry()
            return (g.width, g.height) == size and self.see(expected)

        end = self.wait(match, "resized " + expected)
        self.timing("resize-" + expected, start, end)

    def state(self):
        # Godot serializes this v6 ConfigFile field as a JSON-compatible dictionary.
        text = self.profile.read_text()
        return json.JSONDecoder().raw_decode(text.partition("\nyard=")[2])[0]

    def benchmark(self):
        self.launch()
        self.shot("yard")
        self.idle("yard")
        for i in range(self.opts["rounds"]):
            self.gesture("i", "journal", "journal")
            self.gesture("o", "options", "options")
            if i == 0:
                self.idle("options")
                self.shot("options")
            self.gesture("Escape", "lot", "dismiss-options")
            self.gesture("k", "radio", "radio")
            if i == 0:
                self.idle("radio")
                self.shot("radio")
            self.gesture("Escape", "lot", "dismiss-radio")
            self.gesture("g", "garage", "garage")
            self.gesture("b", "builds", "builds")
            self.gesture("Escape", "garage", "dismiss-builds")
            self.gesture("l", "lot", "dismiss-garage")
        for size in ((960, 540), (1024, 768), self.want):
            if size == (self.w, self.h):
                continue
            self.resize(size)
            self.gesture((900, 50), "journal", "journal-click")
            self.gesture("Escape", "lot", "dismiss-journal")
        pre = self.profile.read_bytes()
        for _ in range(4):
            self.gesture("i", hold=0.018)
            self.gesture("o", "options", "rapid-options", hold=0.018)
            self.gesture("Escape", "lot", "rapid-dismiss", hold=0.018)
        self.check(self.profile.read_bytes() == pre, "Rapid menu changes preserved profile")
        self.close()
        self.launch()
        self.check(self.profile.read_bytes() == pre, "Relaunch retained profile")

    def finish(self):
        logs = (self.out / "game.log").read_text(errors="replace").splitlines()
        errors = [ln for ln in logs if "ERROR:" in ln]
        if errors:
            self.failures.extend(errors[:10])
        summary = {
            name: round(statistics.median(m["ms"] for m in self.metrics if m["name"] == name), 1)
            for name in sorted(set(m["name"] for m in self.metrics))
        }
        report = dict(
            errors=self.failures,
            inputs=self.inputs,
            timings=self.metrics,
            median_ms=summary,
            perf=self.records,
            screenshots=self.index,
        )
        (self.out / "report.json").write_text(json.dumps(report, indent=2) + "\n")
        self.events.close()
        self.process_log.close()
        self.screen.close()
        if errors:
            raise RuntimeError("\n".join(errors[:5]))


def main():
    root = Path.cwd()
    if not root.name.startswith("pit-live-") or not all(
        os.getenv(k) == str(root / d) for k, d in FOLDERS.items()
    ):
        raise RuntimeError("Run check.py to create a private display and test profile")
    out = Path(sys.argv[2])
    with (out / "wm.log").open("wb") as desk:
        wm = sp.Popen(["xfwm4", "--compositor=off", "--sm-client-disable"], stdout=desk, stderr=sp.STDOUT)
        try:
            g = Game(root, out)
            try:
                g.wait(
                    lambda: g.desktop.get_full_property(g.atom("_NET_SUPPORTING_WM_CHECK"), X.AnyPropertyType),
                    "private window manager",
                    30,
                )
                if g.opts["case"] == "menus":
                    g.benchmark()
                elif g.opts["case"] == "tutorial":
                    import tutorial

                    tutorial.run(g)
                else:
                    import workshop

                    workshop.run(g)
                g.close()
                g.note("PASS scenario " + g.opts["case"])
            except Exception:
                g.failures.append(traceback.format_exc())
                if g.win and g.proc.poll() is None:
                    try:
                        g.shot("failure")
                    except Exception:
                        pass
                raise
            finally:
                try:
                    g.close()
                finally:
                    g.finish()
        finally:
            wm.terminate()
            wm.wait(timeout=10)


if __name__ == "__main__":
    main()
