## Run through node tests/fabrication.cjs to compare settlement and routing.
extends SceneTree

const Yard = preload("res://yard.gd")
const Rig = preload("res://rig.gd")
const Pit = preload("res://pit.gd")
const Line = preload("res://fabrication.gd")
const Transfer = preload("res://save_transfer.gd")
var y := Yard.new()
var r
var old

func play(kind: String, i: int, plan: Dictionary) -> bool:
    old = r
    r = Rig.new()
    var tools := y.loadout()
    if kind=="job": r.reset(i,y.levels[0],y.levels[1],y.levels[2])
    elif kind=="battle":
        if not r.battle_reset(i,tools[0],tools[1],tools[2],y.wins[i]): return false
    else: r.rush_reset(y.seed,y.rank,y.expansion,tools[0],tools[1],tools[2])
    for side in plan.flips:
        if not r.toggle(int(side)): return false
    for n in plan.order.size():
        if r.done: break
        if not r.cut(int(plan.order[n])): continue
        for t in 740:
            if r.done: break
            if plan.pulse and n==plan.pulse[0] and t==plan.pulse[1]:
                if not r.pulse(int(plan.pulse[2])): return false
            r.step(1.0/120)
    if not r.done: push_error("Unfinished shift")
    return y.finish(r)

func run(s: Array):
    match s[0]:
        "restore":
            y.restore(s[1])
            return true
        "reload":
            var copy := y.dump()
            y.restore(copy)
            copy.foreman.mode = "tampered"
            copy.line.stock[0] = 99
            copy.line.gates[1] = 99
            copy.line.stage = 99
            return true
        "retire":
            y.retire()
            return true
        "cycle":
            for i in 1000: y.set_gate(0,i%2)
            return true
        "play": return play(s[1],int(s[2]),s[3])
        "again": return y.finish(old if s.size()>1 and s[1] else r)
        "recover":
            var pit := Pit.new()
            if not pit.start(y.tier,y.bout,y.fit,y.rules()) or not pit.aim(2): return false
            while not pit.done and pit.turn<50:
                if not pit.act(3 if pit.energy==3 and pit.severed==2 else (pit.intent+2)%3): return false
            return pit.won and pit.severed==2 and y.resolve_bout(pit)
        "set_auto": return y.callv("set_auto",s.slice(1))
        "enter": return y.enter(int(s[1]))
        "mount": return y.mount(int(s[1]),int(s[2]))
        "quote": return y.quote(int(s[1]))
        "sell": return y.sell(int(s[1]))
        "repair": return y.repair(int(s[1]))
        "expand": return y.expand()
        "resolve": return y.resolve(s[1])
        "recipe": return y.recipe(s[1],s[2])
        "project_quote": return y.project_quote()
        "set_gate": return y.set_gate(s[1],s[2])
        "fabricate": return y.fabricate(s[1],s[2])
        "restore_stage": return y.restore_stage(s[1])
    push_error("Unknown fabrication input")
    return false

func paths() -> Array:
    var results := []
    for cap in [12,18,24]:
        for a in 3:
            for c in 3:
                for h in 2:
                    for m in 2:
                        var caught := []
                        for i in a: caught.append("Arm")
                        for i in c: caught.append("Claw")
                        if h: caught.append("Head")
                        if m: caught.append("Motor")
                        for gates in [[0,0],[0,1],[1,0],[1,1]]:
                            for p in [0,cap-2,cap-1,cap]:
                                for w in [0,cap-2,cap-1,cap]:
                                    var line := {"stock":[p,w],"gates":gates}
                                    var d := Line.route(caught,line,cap)
                                    results.append(null if d.is_empty() else [d.path,d.gain,d.overflow])
    return results

func _initialize():
    var args := OS.get_cmdline_user_args()
    if args.is_empty():
        printerr("Run node tests/fabrication.cjs to supply the line operations")
        quit(2)
        return
    var cases: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(args[0]))
    for s in cases.commands:
        var result = run(s)
        print("LINE ",JSON.stringify([result,y.dump(),y.delivery,y.line_cap(),y.project_quote(),y.gate_preview()]))
    for pair in cases.wires:
        var file := Transfer.decode(pair[0])
        if (Transfer.encode(file) if file else "")!=pair[1]:
            printerr("Fabrication transfer disagreed with browser")
            quit(1)
            return
    print("LINE ",JSON.stringify(paths()))
    quit()
