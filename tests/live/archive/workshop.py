"""Exercise the released workshop through X11. Only the game writes the active save."""

import json
import time


def first_job(g, index):
    before = g.state()
    g.move(5, 5)
    g.gesture("j", "orders", "orders")
    g.gesture((245, 205), "first", "launch-job")
    if index == 1:
        g.shot("first-light")
    start = g.gesture("4")
    # The motor must be in flight before applying a left pulse.
    time.sleep(0.080)
    g.gesture("a", "motor", "motor-caught", timeout=60)
    if index == 1:
        g.shot("motor")
    g.gesture("1", "one-cut", "cut-claw")
    g.gesture("3", "banked", "job-complete", timeout=90)
    g.timing("shift", start)
    result = g.state()
    if index == 1:
        g.shot("banked")
    g.check(result["cash"] == before["cash"] + 260 and result["pending"] == 0, "Motor + claw paid once")
    previous = before["line"]["stock"]
    expected = [
        previous[0] + int(before["line"]["gates"][0] == 0),
        previous[1] + 1 + int(before["line"]["gates"][0] == 1),
    ]
    g.check(result["line"]["stock"] == expected, f"Material stock after shift {index}: {expected}")
    if index == 1:
        g.gesture("k")
        g.gesture("l")
        g.close()
        g.launch("banked")
        g.check(g.state() == result, "Restart kept the receipt, cash and stock unchanged")
        g.shot("restored-receipt")
    g.gesture("s", "result", "sell-extra")
    g.gesture("s")
    g.gesture("l", "lot", "return-yard")
    after = g.state()
    g.check(after["cash"] == before["cash"] + 400 and after["pending"] == -1, "One sale despite a second press")


def transfer_copy(g):
    original = g.state()
    g.gesture("i", "journal", "journal")
    g.gesture("o", "options", "options")
    g.gesture((470, 480), "picker", "export-dialog")
    g.gesture((885, 722), "options", "exported")
    files = list(g.directory.glob("*.pitking.json"))
    g.check(len(files) == 1, "Exported one portable archive")
    transfer = json.loads(files[0].read_bytes())
    g.check(
        transfer["format"] == "pit-kings" and transfer["profile"]["yard"] == original,
        "All material, route and inventory fields exported",
    )
    g.gesture("Escape", "lot", "return-yard")
    return files[0].read_bytes()


def restore_and_undo(g, export, after):
    g.gesture("i", "journal", "journal")
    g.gesture("o", "options", "options")
    g.gesture((884, 480), "picker", "import-dialog")
    # Selecting and opening separately also works when a slow compositor
    # or backend does not flag the second click as a double-click.
    g.gesture((455, 148), lambda: min(g.pixel(1175, 148)) > 100, "select-import")
    g.gesture((885, 722), "confirm", "compare-import")
    g.shot("compare")
    g.gesture((898, 657), "options", "replace")
    before = json.loads(export)["profile"]["yard"]
    g.check(g.state() == before, "Portable import restored pre-purchase yard, wallet, gates, stock and rack")
    g.close()
    g.launch()
    g.check(g.state() == before, "Imported inventory survived process restart")
    g.gesture((900, 50), "journal", "journal-click")
    g.gesture((730, 96), "options", "options-click")
    g.gesture((680, 570), "confirm", "compare-undo")
    g.shot("undo-preview")
    g.gesture((898, 657), "options", "confirm-undo")
    g.check(g.state() == after, "Undo restored payment, inventory and mounted motor together")
    g.gesture("Escape", "lot", "return-yard")
    g.close()
    g.launch()
    g.check(g.state() == after, "Restored transaction retained once after a second restart")
    g.gesture("f", "workshop", "restored-line")
    g.shot("restored-stock")
    g.gesture("l", "lot", "return-yard")
    g.gesture("g", "garage", "mount-check")
    g.shot("final-garage")
    g.check(next(g.directory.glob("*.pitking.json")).read_bytes() == export, "Export intact")


def gates(g, switch, expected):
    start = g.gesture(switch, lambda: g.state()["line"]["gates"] == expected, "gate-save")

    # The file can settle one or more frames before the paddle is visible.
    def aligned():
        return all(g.pixel((270, 720)[direction], 280 + 162 * i)[0] > 200 for i, direction in enumerate(expected))

    drawn = g.wait(aligned, "gate redraw")
    g.timing("gate-visible", start, drawn)
    g.note("Gates visible and persisted " + str(expected))


def idle(g):
    frame = g.rect(20, 10, 1340, 775)
    g.idle("quiet-line", 2)
    g.check(g.rect(20, 10, 1340, 775) == frame, "Unchanged workshop at rest")
    g.move(441, 282)
    g.wait(lambda: g.see("gate-hover"), "gate hover")
    g.move(5, 5)
    g.wait(lambda: not g.see("gate-hover"), "clear hover")

    def tip():
        return g.rect(402, 34, 868, 68)

    base = tip()
    g.gesture("y", lambda: tip() != base, "unavailable-project")
    g.shot("tip")
    g.wait(lambda: tip() == base, "expired hint", timeout=30)
    g.resize((1024, 768), "workshop")
    g.shot("line-4-3")
    g.resize(g.want, "workshop")
    g.wait(lambda: tip() == base, "restored header")


def overlays(g):
    g.gesture("f", "workshop", "line")
    before = g.state()
    g.check(before["line"]["stage"] == 2 and before["line"]["stock"] == [20, 20], "Airlift ready")
    for key, point, mode in (
        ("t", (975, 386), "balance"),  # Balance overlaps the $3,200 Restore button.
        ("t", (554, 484), "project"),  # Finish Airlift overlaps the head switch.
        ("x", (645, 277), "project"),  # Viper head overlaps the claw switch.
        ("x", (1084, 386), "project"),  # Stormbell motor overlaps Restore.
    ):
        g.gesture(key, lambda: not g.see("workshop"), "open-selector")
        g.shot("selector")
        g.gesture(point, double=True)
        g.wait(lambda: g.see("workshop") or g.state()["line"] != before["line"], "closed selector")
        g.idle("settle-double-click", 0.7)
        g.shot("selection")
        after = g.state()
        g.check(after["cash"] == before["cash"] and after["line"] == before["line"], f"No click through at {point}")
        g.check(after["foreman"]["mode"] == mode and g.see("workshop"), f"Priority remains {mode}")
    # An explicit repair still works after closing the selector.
    g.gesture("y", lambda: g.state()["line"]["stage"] == 3, "manual-restoration")
    g.gesture("y")
    g.gesture("Return", "lot", "return-yard")
    final = g.state()
    g.check(final["cash"] == 100 and final["line"]["stock"] == [0, 0], "Explicit repair spent exactly once")
    g.close()
    g.launch()
    g.check(g.state() == final, "Retained the deliberate purchase across restart")


def run(g):
    g.launch()
    if g.opts["case"] == "overlays":
        return overlays(g)
    g.shot("initial")
    y = g.state()
    g.check(
        y["cash"] == 1460 and y["cups"][0] == 1 and y["fit"][3] == 3 and y["installed"][0],
        "Post-cup test yard migrated",
    )
    g.gesture("f", "expand", "locked-line")
    g.shot("conveyor-offer")
    g.gesture((836, 609), "lot", "purchase-conveyor")
    new = g.state()
    g.check(
        new["expansion"] == 1 and new["cash"] == 710 and new["line"]["stock"] == [0, 0],
        "Paid $750 for the conveyor",
    )
    g.gesture((650, 658), "workshop", "line-click")
    g.shot("empty")
    idle(g)
    g.gesture((1108, 722))
    g.gesture("y")
    g.check(g.state() == new, "Insufficient stock cannot spend")
    gates(g, "1", [1, 1])
    gates(g, (223, 270), [0, 1])
    gates(g, "2", [0, 0])
    g.shot("gates")
    g.gesture("l", "lot", "close-line")
    g.close()
    g.launch()
    g.check(g.state()["line"]["gates"] == [0, 0], "Claw and head routing survived restart")
    for i in range(1, 6):
        first_job(g, i)
        if i == 2:
            g.check(g.state()["line"]["stock"] == [2, 2], "Two unswitched shifts routed claws to plates")
            g.gesture("f", "workshop", "line-key")
            g.shot("two-shifts")
            gates(g, (813, 280), [1, 0])
            g.gesture("Escape", "lot", "close-line")
        if i in [1, 4]:
            prior = g.state()
            for _ in range(2):
                g.gesture("f", "workshop", "line-key")
                g.gesture("f", "lot", "close-line")
            g.check(g.state() == prior, "Repeating the delivery animation cannot credit another load")
    ready = g.state()
    g.check(
        ready["line"]["stock"] == [2, 8] and ready["cash"] == 2710, "Three more shifts produced two windings each"
    )
    g.gesture("f", "workshop", "line-key")
    g.shot("craft-ready")
    g.gesture("Escape", "lot", "close-line")
    original = transfer_copy(g)
    g.gesture("f", "workshop", "line-key")
    g.gesture("x", "catalogue", "blueprints")
    g.shot("blueprints")
    g.gesture((676, 405), "workshop", "select-viper-motor")
    g.check(g.state() == ready, "Blueprint selection does not spend")
    # Enter follows its printed action even when Space is targeting a gate.
    gates(g, "1", [0, 0])
    gates(g, "space", [1, 0])
    g.gesture("Return", "forged", "fabricate-viper-motor")
    g.gesture("y")
    g.shot("fabricated")
    built = g.state()
    g.check(
        built["line"]["stock"] == [0, 1] and built["cash"] == 2560 and built["line"]["gates"] == [1, 0],
        "Fabricating cost exactly two plates, seven windings and $150",
    )
    g.check(
        built["rack"][1][3] and built["fit"] == ready["fit"],
        "Viper motor added to permanent collection without auto-equipping",
    )
    g.gesture((852, 578), "garage", "garage-preview")
    g.shot("preview")
    g.gesture((1110, 375), lambda: g.state()["fit"] == [0, 3, 0, 3], "fit-viper-motor")
    g.gesture("l", "lot", "return-yard")
    after = g.state()
    g.close()
    g.launch()
    g.check(g.state() == after, "Newly equipped motor and spent resources survived restart")
    restore_and_undo(g, original, after)
