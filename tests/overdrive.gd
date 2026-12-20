# Run under tests/overdrive.cjs to compare native traces with browser physics.
extends SceneTree

const Rig = preload("res://rig.gd")
const DT: float = 1.0 / 120.0
var failures := 0


func check(ok: bool, message: String) -> void:
    if not ok:
        if failures < 5:
            printerr(message)
        failures += 1


func _initialize() -> void:
    var rig = Rig.new()
    var trace := OS.get_cmdline_user_args().has("--trace")
    check(rig.jobs.size() == 18 and not rig.rush, "Campaign startup.")
    for n in 320:
        var code := (n * 1234567) % 2147483646
        if n == 319:
            code = 4294967295
        var rank := 1 + n % 15
        var build := n % 4
        rig.rush_reset(code, rank, build, n % 3, (n / 3) % 3, (n / 9) % 3)
        var j: Dictionary = rig.jobs[18]
        check(rig.rush and rig.captured and rig.job == 18 and rig.jobs.size() == 19, "Rush setup.")
        check(rig.linked == 0 and not rig.jackpot and rig.score == 0, "Stale streak state.")
        check(j.rate == 100 + 20 * mini(rank - 1, 9) + 25 * build, "Rate mismatch.")
        check(j.models.size() == 6 and j.models[2] == j.machine, "Head must match family.")
        if n % 3 == 0:
            rig.toggle(0)
        if n % 5 == 0:
            rig.toggle(1)
        var cuts: int = rig.cuts
        check(rig.cut(j.fuse), "Fuse did not fire.")
        check(not rig.cut(j.fuse) and not rig.cut(j.links[0]), "Duplicate or queued cut.")
        var bursts := []
        var bonuses := 0
        var tick := 0
        var accounted := 0
        var caught_chain := 0
        while not rig.done and tick < 850:
            if tick == 48:
                check(rig.cuts == cuts - 1 and rig.balls.size() == 3, "Two free linked drops.")
                for k in 3:
                    var b: Dictionary = rig.balls[k]
                    check(b.chain and not b.combo and b.id == [j.fuse,j.links[0],j.links[1]][k], "Wrong chain order.")
            if tick == 55:
                for id in [3, 2, 1, 4, 5, 0]:
                    rig.cut(id)
            if tick == 87 and n % 2 == 1:
                rig.pulse(1 if n % 4 == 1 else -1)
            if tick == 133 and n % 7 == 0:
                rig.toggle(0)
            if tick == 161 and n % 11 == 0:
                rig.pulse(-1)
            tick += 1
            rig.step(DT)
            for evt in rig.events:
                if evt.kind == "chain":
                    bursts.append(tick)
                if evt.kind == "jackpot":
                    bonuses += 1
                    accounted += j.prize
                if evt.kind == "bank":
                    accounted += int(evt.text.split(" ")[0].substr(2))
            rig.events.clear()
            caught_chain = maxi(caught_chain, rig.linked)
        check(rig.done and rig.balls.is_empty(), "Simulation did not finish.")
        check(bursts == [24, 48], "Delayed chain must burst at ticks 24 and 48.")
        check(accounted == rig.score and rig.won == (rig.score >= j.target), "Incorrect award.")
        check(bonuses == int(rig.jackpot) and rig.jackpot == (caught_chain == 3), "Duplicate jackpot.")
        if trace:
            print(JSON.stringify([n, j.name, j.models, j.fuse, j.links, j.rate, j.prize, j.target, j.pegs,
                j.bars, j.launch, tick, rig.score, rig.linked, rig.jackpot, rig.caught,
                rig.won, rig.cuts, rig.pulses, rig.rescues]))
    rig.rush_reset(2, 1, 0)
    rig.cut(rig.jobs[18].fuse)
    rig.reset(0)
    for i in 65:
        rig.step(DT)
    check(not rig.rush and rig.jobs.size() == 18 and rig.balls.is_empty() and rig.events.is_empty(), "Cancelled chain leaked into campaign.")
    print("Native Overdrive checks: 320 schedules, %d failures." % failures)
    quit(1 if failures else 0)
