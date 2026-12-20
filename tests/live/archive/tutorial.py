"""Play the first order with the pointer on an empty, disposable yard."""


def run(g):
    g.launch()
    g.shot("fresh-yard")
    initial = g.state()
    g.check(initial["cash"] == 0 and not initial["cleared"][0] and initial["pending"] == -1, "Fresh yard")
    g.gesture((370, 752), "first", "first-light")
    g.shot("marked-motor")

    # The motor art and its gold label are separate click targets.
    g.gesture((880, 273), "pull", "motor-art")
    g.gesture((95, 742), "manual", "pause")
    g.gesture((522, 593), "first", "restart-order")
    g.gesture((880, 369), "pull", "cut-label")
    g.shot("left-prompt")
    g.gesture((95, 742), "manual", "pause-prompt")
    g.shot("manual")
    g.idle("paused", 2)  # Longer than the full slow-motion prompt.
    g.gesture((834, 592), "pull", "resume-prompt")
    g.gesture((718, 413), "motor", "pull-left")
    g.shot("motor-caught")
    g.gesture((689, 283), "one-cut", "cut-claw")
    g.shot("last-cut")
    g.gesture((940, 146), "banked", "cut-head", timeout=60)
    g.shot("choice")
    receipt = g.state()
    g.check(receipt["cash"] == receipt["best"][0] == 260 and receipt["pending"] == 0, "Motor + claw paid $260")

    # Install is directly above Next Order. The second click must stay on the receipt.
    g.gesture((820, 590), double=True)
    g.wait(lambda: g.see("result"), "results")
    g.idle("settle-install", 0.8)
    g.shot("restored")
    saved = g.state()
    g.check(g.see("result"), "Double-click did not open the next order")
    g.check(
        saved["installed"][0] and saved["cash"] == 260 and saved["pending"] == -1 and saved["unlocked"] == 1,
        "Powerhouse restored once, second order unlocked and wallet preserved",
    )
    g.close()
    g.launch()
    g.shot("reloaded")
    g.check(g.state() == saved, "Restart retained the full yard")
