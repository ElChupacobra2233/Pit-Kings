## The browser sends recorded cuts, real settlements and portable receipts.
extends SceneTree
const Rig = preload("res://rig.gd")
const Yard = preload("res://yard.gd")
const Transfer = preload("res://save_transfer.gd")
var y := Yard.new()
var r
var previous

func play(i: int, route: Dictionary) -> bool:
    previous = r
    r = Rig.new()
    if i==18: r.battle_reset(0)
    else: r.reset(i)
    for side in route.flips:
        if not r.toggle(int(side)): return false
    for n in route.order.size():
        if not r.cut(int(route.order[n])): return false
        for t in 740:
            if r.done: break
            if route.pulse and n==route.pulse[0] and t==route.pulse[1]:
                if not r.pulse(int(route.pulse[2])): return false
            r.step(1.0/120)
    if not r.done: push_error("Unfinished freight shift")
    return y.finish(r)

func run(op: Array) -> bool:
    match op[0]:
        "load":
            y.restore(op[1])
            return true
        "reload":
            var data := y.dump()
            y.restore(data)
            data.dispatch.active = 99
            data.dispatch.legs[0] = 99
            return true
        "import":
            var cfg := Transfer.decode(op[1])
            if not cfg or Transfer.encode(cfg)!=op[1]: return false
            y.restore(cfg.get_value("iron","yard"))
            return true
        "play": return play(int(op[1]),op[2])
        "again": return y.finish(previous if op.size()>1 and op[1] else r)
        "retire":
            y.retire()
            return true
        "enter": return y.enter(int(op[1]))
        "expand": return y.expand()
        "start_trip": return y.start_trip(op[1])
        "park_trip": return y.park_trip(op[1])
        "resolve": return y.resolve(op[1])
    push_error("Unknown manifest operation")
    return false

func _initialize() -> void:
    var args := OS.get_cmdline_user_args()
    if args.is_empty():
        printerr("Run node tests/manifests.cjs to supply the test cases")
        quit(2)
        return
    var cases: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(args[0]))
    print("TRIP ",JSON.stringify(y.manifests))
    for op in cases.ops:
        var result := run(op)
        print("TRIP ",JSON.stringify([result,y.dump(),y.trip_job(),y.crews_home(),y.trip_result,y.delivery]))
    for text in cases.invalid:
        if Transfer.decode(text)!=null:
            printerr("Imported malformed dispatch record")
            quit(1)
            return
    quit()
