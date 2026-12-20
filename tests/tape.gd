# Native side of node tests/tape.cjs, including JSON float normalization.
extends SceneTree

const Pit = preload("res://pit.gd")
const Tape = preload("res://tape.gd")
const Yard = preload("res://yard.gd")
var failures := 0

func check(ok: bool, message: String):
    if ok: return
    if failures<10: printerr(message)
    failures += 1

func frame(p) -> Array:
    return [p.turn,p.hp,p.foe,p.energy,p.intent,p.target,p.durability,p.severed,
        p.condition,p.enemy_stats,p.last,p.done,p.won].duplicate(true)

func replay(source):
    var d := Tape.validate(source)
    if d.is_empty():
        check(false,"Valid replay rejected")
        return
    var y := Yard.new()
    var rack := []
    for slot in 4: rack.append([true,true,true,true,true,true,true])
    y.restore({"fit":d.fit,"rack":rack,"seed":74,"tier":d.cup,"bout":d.bout,"cups":[1,1,1],"cash":300})
    var before := y.dump()
    var p := Pit.new()
    var t := Tape.new()
    var practice = Tape.practice(d.cup,d.bout,d.fit)
    check(p.start(d.cup,d.bout,d.fit) and t.start(p,d.paint,d.callsign.to_lower()),"Start recording")
    var states := [frame(p)]
    for pair in d.moves:
        check(t.dump().is_empty(),"Unfinished replay")
        check(p.aim(pair[0]) and p.act(pair[1]) and t.record(p) and not t.record(p),"Record once")
        check(practice.aim(pair[0]) and practice.act(pair[1]),"Practice")
        states.append(frame(p))
    check(p.done and not p.settled and practice.settled and not y.resolve_bout(practice),"Practice payout")
    check(frame(practice)==frame(p) and t.dump()==d,"Recording mismatch")
    var other := t.dump()
    other.moves[0][0] = -1
    other.fit[0] = 7
    check(t.dump()==d,"Aliased recording")
    for n in range(p.turn,-1,-1):
        var step = Tape.seek(source,n)
        check(step.settled and not y.resolve_bout(step),"Replay payout")
        check(frame(step)==states[n],"Bad replay position")
        step.parts[0] = 7
    check(y.dump()==before and y.resolve_bout(p) and not y.resolve_bout(p),"Only the original can settle")
    print("TAPE ",JSON.stringify([t.dump(),states]))

func _initialize():
    var args := OS.get_cmdline_user_args()
    if args.is_empty():
        printerr("Run node tests/tape.cjs to supply replay fixtures.")
        quit(2)
        return
    var fixtures = JSON.parse_string(args[0])
    var p := Pit.new()
    var t := Tape.new()
    var miner := [0,0,0,0]
    check(not t.start(p) and not t.record(p),"Missing start")
    p.start(0,0,miner)
    for bad in [-1,6,true,null,"1",0.5,NAN]: check(not t.start(p,bad),"Invalid paint")
    for bad in ["∆","ß","ABCDE1234567890","RIM\n","a.b",false,2,[]]:
        check(not t.start(p,0,bad),"Invalid callsign")
    check(t.start(p) and not t.record(p) and p.start(0,0,miner) and p.act(0) and not t.record(p),"Stale rematch")
    check(not t.start(p),"Already in progress")
    check(p.start(0,0,miner) and t.start(p) and p.act(0) and p.act(2) and not t.record(p),"Skipped turn")
    check(p.start(0,0,miner) and t.start(p),"Rule change setup")
    p.enemy_stats.guard += 1
    while not p.done: check(p.act((p.intent+2)%3) and t.record(p),"Rule change")
    check(t.dump().is_empty(),"Outdated outcome")
    for sample in fixtures[0]: replay(sample)
    for bad in fixtures[1]:
        check(Tape.validate(bad).is_empty() and Tape.seek(bad,0)==null,"Invalid replay")
    for n in [-1,0.5,97,null,"1",false]:
        check(Tape.seek(fixtures[0][0],n)==null,"Invalid turn")
    check(Tape.practice(1.5,0,miner)==null and Tape.practice(0,0,[0,0,true,0])==null,"Bad practice")
    quit(1 if failures else 0)
