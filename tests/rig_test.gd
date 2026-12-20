# From the repository root:
# godot --headless --path CutForParts --script ../tests/rig_test.gd
# Add -- --trace to emit schedules consumed by tests/parity.cjs.
extends SceneTree

const Rig = preload("res://rig.gd")
const DT: float = 1.0 / 120.0
const SCHEDULES := 15
var issues: int = 0
var runs: int = 0


func verify(check: bool, detail: String) -> void:
    if not check:
        if issues < 5:
            printerr(detail)
        issues += 1


func _initialize() -> void:
    var rig = Rig.new()
    var trace := OS.get_cmdline_user_args().has("--trace")
    var route_path := ProjectSettings.globalize_path("res://").path_join("../tests/routes.json").simplify_path()
    var routes = JSON.parse_string(FileAccess.get_file_as_string(route_path))
    verify(rig.jobs.size() == 18 and routes.size() == 18, "Expected eighteen contracts and solutions.")
    for job in range(rig.jobs.size()):
        rig.reset(job)
        verify(rig.job == job and rig.cuts == 3 and rig.ready and not rig.done, "Reset state.")
        verify(rig.pulses == 1 and rig.rescues == 0 and rig.field == 0, "Upgrade reset.")
        verify(rig.balls.is_empty() and rig.caught.is_empty() and rig.score == 0, "Stale state.")
        verify(not rig.pulse(1) and rig.ready, "A dry pulse must leave the magnet ready.")
        verify(not rig.cut(99) and not rig.toggle(-1), "Invalid action changed the rig.")
        verify(rig.cut(1) and not rig.cut(1) and not rig.cut(0), "Linked left arm.")
        verify(rig.balls.size() == 1 and rig.balls[0].combo and rig.balls[0].value == 105, "Linked payout.")
        verify(rig.pulse(-1) and not rig.pulse(1) and not rig.ready, "Only one base pulse per job.")
        rig.reset(job)
        verify(rig.cut(0), "Left claw did not detach.")
        verify(rig.parts[1].alive and not rig.parts[0].alive, "An isolated claw should leave the arm attached.")
        check_solution(rig, job, routes[job])
        for schedule in range(SCHEDULES):
            for first in range(6):
                run_job(rig, job, schedule, first, trace)
    check_upgrades(rig)
    print("Native rig checks: %d schedules, %d winning routes, %d failures." % [runs, routes.size(), issues])
    quit(1 if issues else 0)


func run_job(rig, job: int, schedule: int, first: int, trace: bool) -> void:
    runs += 1
    var level := clampi(schedule - 11, 0, 2)
    var sorter := (1 if schedule == 14 else level)
    rig.reset(job, level, level, sorter)
    if schedule % 2:
        rig.toggle(0)
    if (schedule & 2) != 0:
        rig.toggle(1)
    var tick := 0
    var last_tick := -1
    var strikes := 0
    var start_order := [first, 3, 2, 1, 4, 0, 5]
    var auto_count := 0
    var bank_count := 0
    var loss_count := 0
    var rapid := schedule == 14
    while tick < 3600 and not rig.done:
        if rig.cuts > 0 and (rig.balls.is_empty() or (rapid and tick % 20 == 0)) and not start_order.is_empty():
            var next: int = start_order.pop_front()
            if rig.cut(next):
                last_tick = tick
                strikes += 1
        if tick - last_tick == 53 and schedule >= 4 and strikes == 1:
            rig.pulse(-1 if schedule < 8 else 1)
        if level > 0 and strikes >= 2 and tick - last_tick == 69:
            rig.pulse(-1 if strikes % 2 == 0 else 1)
        if rapid and tick in [46, 91]:
            rig.toggle(1)
        rig.step(DT)
        for evt in rig.events:
            if evt.text == "AUTO SORT":
                auto_count += 1
            elif evt.kind == "bank":
                bank_count += 1
            elif evt.kind == "crunch":
                loss_count += 1
        rig.events.clear()
        tick += 1
    var label := "job %d, schedule %d, first %d" % [job, schedule, first]
    verify(rig.done and rig.balls.is_empty(), "Stuck " + label)
    verify(strikes + rig.cuts == 3 + level, "Incorrect cut count " + label)
    verify(bank_count + loss_count == strikes and rig.caught.size() == bank_count, "Duplicate or missing part " + label)
    verify(rig.cuts == 0 or not rig.parts.any(func(p): return p.alive), "Premature completion " + label)
    verify(auto_count + rig.rescues == sorter and auto_count <= bank_count, "Wrong sorter count " + label)
    verify(rig.won == (rig.captured and rig.score >= rig.jobs[job].target), "Incorrect result " + label)
    if trace:
        print(JSON.stringify([job, schedule, first, tick, rig.score, rig.caught, rig.captured, rig.won, rig.cuts, rig.pulses, rig.rescues]))


func check_solution(rig, job: int, route: Dictionary) -> void:
    rig.reset(job)
    for flip in route.flips:
        verify(rig.toggle(int(flip)), "Bumper switch rejected.")
    for index in route.order.size():
        verify(rig.cut(int(route.order[index])), "Cut rejected for job %d." % job)
        for tick in range(650):
            if rig.balls.is_empty():
                break
            if route.pulse.size() and index == route.pulse[0] and tick == route.pulse[1]:
                verify(rig.pulse(int(route.pulse[2])), "Pulse rejected in job %d." % job)
            rig.step(DT)
    for tick in range(125):
        rig.step(DT)
    verify(rig.done and rig.won and rig.needed in rig.caught, "Job %d could not be solved." % job)
    verify(not rig.toggle(0) and not rig.cut(5) and not rig.pulse(1), "Action after completion.")
    var win_count := 0
    for evt in rig.events:
        if evt.kind == "win":
            win_count += 1
    verify(win_count == 1, "Result should be reported once.")


func check_upgrades(rig) -> void:
    rig.reset(0, 2, 2, 2)
    verify(rig.cuts == 5 and rig.pulses == 3 and rig.rescues == 2, "Max tool levels.")
    verify(rig.cut(3) and rig.cut(2), "Simultaneous central cuts.")
    for tick in range(640):
        rig.step(DT)
    verify(rig.rescues == 0 and rig.score == 350 and rig.captured, "Automatic sorter must bank both center drops.")
    verify(rig.cut(1) and rig.cut(4) and rig.cuts == 1, "Extra cut should remain after both linked arms.")
    for tick in range(770):
        rig.step(DT)
    verify(rig.done and rig.won, "All joints exhausted with a spare cut must end the job.")
    rig.reset(0, 0, 2, 0)
    verify(not rig.pulse(-1) and rig.pulses == 3, "No magnetic charge spent until a part is falling.")
    verify(rig.cut(3) and rig.pulse(1) and rig.pulse(-1) and rig.pulse(1), "All three pulses should work.")
    verify(not rig.ready and rig.pulses == 0 and not rig.pulse(-1), "All magnetic charges spent.")
