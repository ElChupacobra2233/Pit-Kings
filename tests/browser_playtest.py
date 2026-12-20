"""Exercise the standalone HTML in real Chromium, without a development server.

Build with python3 web/build.py. Requires Playwright for Python and Chromium.
Run python3 tests/browser_playtest.py [path/to/game.html] [--shots build/shots] [--contracts].
Only the requested file is served. No source files or player profiles are exposed.
"""
from argparse import ArgumentParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


def exercise(browser, url, width, height, output, contracts=False):
    portrait = width < height
    page = browser.new_page(viewport={"width": width, "height": height},
                            has_touch=portrait, reduced_motion="reduce" if portrait else "no-preference")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    read = page.evaluate
    press = page.keyboard.press
    wait = page.wait_for_function

    def shot(name):
        assert not errors, errors
        if output:
            page.locator("canvas").screenshot(path=output / f"{width}-{name}.png")

    def click(action):
        coords = read("""id=>{
          const b=buttons.findLast(zone=>zone.id===id),r=canvas.getBoundingClientRect()
          return b?[r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]:null
        }""", action)
        assert coords, (action, read("[shape,ringPanel,buttons.map(b=>b.id)]"), errors)
        (page.touchscreen.tap if portrait else page.mouse.click)(*coords)

    def reload_game():
        page.reload()
        wait("started")
        assert not errors, errors

    page.goto(url)
    wait("started")
    assert read("mobile") == portrait
    assert read("reduced") == portrait
    click("garage")
    click("spares")
    shot("empty")
    click("back")
    press("Enter")
    click("cup0")
    for i in range(3):
        target = 3 if i == 1 else 2
        if i == 0:
            press("t")
        else:
            click("aim" + str(target))
        assert read("pit.target") == target
        shot(f"aim{i}")
        for turn in range(24):
            if read("pit.done"):
                break
            move = read("pit.energy===3&&pit.severed>0?3:(pit.intent+2)%3")
            if turn % 2:
                click("attack" + str(move))
            else:
                press(str(move + 1))
            assert read("pit.turn") == turn + 1, (turn, errors)
            wait("animTime()>=strikeLen()")
            if read("pit.last.broken>0&&!pit.done"):
                shot(f"fallen{i}")
        wait("ringPanel==='result'")
        assert read("pit.won&&yard.recovery.condition===90")
        assert read("yard.recovery.slot") == target
        assert read("yard.recovery.fresh") == (i == 1)
        shot(f"result{i}")
        if i < 2:
            reload_game()
            press("g")
            assert read("shape==='cups'&&yard.tier===0")
            press("Enter")
            assert read("pit.bout") == i+1
    if contracts:
        click("highlight")
        wait("shape==='replay'&&!film.playing")
        shot("cup-replay")
        press("Escape")
        assert read("ringPanel==='result'&&yard.cups[0]===1&&yard.cup_bounties[0]&&yard.cash===1200")
    click("garage")
    assert read("yard.cash===1200&&yard.spares.length===2")
    click("slot3")
    click("fit3")
    shot("fit")
    reload_game()
    press("g")
    assert read("yard.fit[3]===3")
    press("s")
    click("prevPart")
    assert read("spareSerial===1")
    shot("offer")
    click("repair")
    press("r")
    assert read("yard.cash===1187&&yard.spares[0].condition===100")
    reload_game()
    click("garage")
    click("spares")
    press("ArrowLeft")
    assert read("yard.cash===1187&&yard.spares[0].condition===100")
    shot("repaired")
    click("trade")
    press("s")
    assert read("yard.cash===1267&&yard.spares.length===1")
    shot("sold")
    click("more")
    press("s")
    reload_game()
    assert read("yard.cash===1326&&!yard.spares.length&&yard.fit[3]===3")
    assert not errors, errors
    print(f"{width}×{height} passed. Three breaks, a Viper claw, two sales and $1326 after reload.", flush=True)
    if contracts:
        # A cup can post its offer before the first duel. Lose twice on the
        # second board and check that only its eventual win consumes it.
        def visit(board, bounty, caption):
            press("n")
            press("v")
            shot(caption)
            click("duel3")
            assert read("[task().board,contractPay]") == [board, bounty]

        def solve(keys, won, wallet, posted):
            for key in keys:
                if key in ("e", "q") or not portrait:
                    press(key)
                else:
                    click("cut" + str(int(key) - 1))
            wait("shape==='rushResult'")
            assert read("[g.won,yard.cash,yard.cup_bounties[0]]") == [won, wallet, posted], errors

        visit(1, 250, "first")
        solve("132", True, 2286, True)
        reload_game()
        visit(2, 250, "posted")
        shot("board2")
        solve("132", False, 2286, True)
        shot("miss")
        reload_game()
        visit(2, 250, "retry")
        solve("132", False, 2286, True)
        click("again")
        solve("e541", True, 3246, False)
        shot("paid")
        assert read("yard.rack[2][3]&&yard.wins[3]===2")
        reload_game()
        visit(3, 0, "normal")
        solve("q342", True, 3921, False)
        assert read("yard.rack[1][1]")
        shot("haul")
        reload_game()
        visit(1, 0, "returned")
        assert read("yard.cash===3921&&!yard.cup_bounties[0]&&yard.wins[3]===3")
        assert not errors, errors
        print(f"{width}×{height} passed. KO film, three Mara boards, two losses, one bounty and $3921.", flush=True)
    page.close()


def main():
    args = ArgumentParser()
    args.add_argument("html", nargs="?", type=Path, default=Path("Cut_for_Parts_Pit_Kings.html"))
    args.add_argument("--shots", type=Path)
    args.add_argument("--contracts", action="store_true",
                      help="Follow the first cup with all three Mara boards.")
    args = args.parse_args()
    if args.shots:
        args.shots.mkdir(exist_ok=True, parents=True)
    payload = args.html.read_bytes()

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path != "/":
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)

        def log_message(self, *_):
            pass

    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"))
        try:
            for w, h in [(1360, 800), (390, 844)]:
                exercise(browser, f"http://127.0.0.1:{server.server_port}/", w, h, args.shots, args.contracts)
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    main()
