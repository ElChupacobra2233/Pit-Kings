# Native side of node tests/sponsors.cjs. The driver checks every progress frame.
extends SceneTree

const Yard = preload("res://yard.gd")
const Tape = preload("res://tape.gd")
const Sponsors = preload("res://sponsors.gd")
var failures := 0
var s := Sponsors.new()
var y := Yard.new()
var fresh := Yard.new()
var empty := [false,false,false,false,false,false,false,false,false]

func check(ok: bool,message: String) -> void:
    if ok: return
    if failures<10: printerr(message)
    failures += 1

func offers() -> void:
    var partial := Yard.new()
    partial.restore({"cups":[1,0,8]})
    check(s.dump()==empty and not s.offer(fresh,0,0).open and not s.start(fresh,0,0),"Missing trophy")
    check(not s.offer(partial,1,0).open and not s.start(partial,1,0),"Wrong trophy")
    for bad in [true,false,3,-1,0.5,"1",null,{},[],NAN]:
        check(not s.start(y,bad,0) and not s.start(y,0,bad),"Bad index")
        check(not s.stamped(bad,0) and not s.stamped(0,bad) and not s.count(bad) and not s.belt(bad),"Bad rival")
    var full := [true,true,true,true,true,true,true,true,true]
    for bad in [null,{},1,"bad",[1,1,1,1,1,1,1,1,1],["true",true],full.slice(1),full+[true]]:
        s.restore(y,bad)
        check(s.dump()==empty,"Malformed stamps")
    s.restore(partial,full)
    check(s.dump()==[true,true,true,false,false,false,false,false,false] and s.belt(0)=="Wrecker","Locked stamps")
    var flags := s.dump()
    flags[0] = false
    check(s.stamped(0,0),"Aliased dump")
    s.restore(y,flags)
    flags[0] = true
    check(not s.stamped(0,0),"Aliased restore")
    s.restore(y)
    check(s.dump()==empty and y.enter(0) and not s.start(y,0,1),"Cup in progress")
    y.retire()
    y.pending = 3
    check(not s.start(y,0,0),"Pending receipt")
    y.pending = -1
    y.rack[0][3] = false
    check(not s.start(y,0,0),"Missing part")
    y.rack[0][3] = true
    var mask := []
    for n in 2401:
        for i in 4: check(y.mount(i,floori(n/pow(7,i))%7),"Refit")
        var bits := 0
        for c in 3:
            var o := s.offer(y,c,0)
            check(o.open,"Locked offer")
            if o.eligible: bits |= 1<<c
            else: check(not o.reason.is_empty() and not s.start(y,c,0),"Invalid build")
        mask.append(bits)
    print("SPONSOR ",JSON.stringify(mask))

func stale(profile: Dictionary,kind: String) -> void:
    y.restore(profile)
    var p := s.start(y,0,0)
    check(p and p.settled and not s.start(y,1,0) and not s.record(p) and not s.finish(y,p),"Live ticket")
    if kind=="stats": p.enemy_stats.guard += 1
    if kind=="rival": p.bout = 2
    if kind=="restart":
        check(p.start(0,0,y.fit),"Restart")
        p.settled = true
    p.aim(2)
    while not p.done:
        check(p.act((p.intent+2)%3),"Act")
        if kind!="skip" or p.turn>1: s.record(p)
    match kind:
        "cancel": s.cancel()
        "restore": s.restore(y,s.dump())
        "reload": y.restore(y.dump())
        "refit": check(y.mount(2,0),"Fit")
        "hp": p.hp += 1
        "pending": y.pending = 0
        "lost": y.cups[0] = 0
        "settled": p.settled = false
        "cup":
            check(y.enter(0),"Real tournament")
            var before := y.dump()
            check(not y.resolve_bout(p) and y.dump()==before,"Tournament paid")
    check(not s.finish(y,p) and s.dump()==empty,"Stale "+kind)

func play(row: Array) -> void:
    var c = row[0]
    var b = row[1]
    for i in 4: check(y.mount(i,int(row[2][i])),"Mount")
    var offer := s.offer(y,c,b)
    var before := y.dump()
    var p := s.start(y,c,b)
    var t := Tape.new()
    check(offer.eligible and p.settled and t.start(p,y.paint,y.callsign),"Practice must be settled")
    var steps := [s.progress()]
    for i in row[4].length():
        if i<row[3].length(): check(p.aim(int(row[3][i])),"Aim")
        check(p.act(int(row[4][i])-1) and s.record(p) and t.record(p) and not s.record(p),"Record once")
        steps.append(s.progress())
    var copy := Tape.seek(t.dump(),p.turn)
    check(copy and copy.settled and not s.record(copy) and not s.finish(y,copy) and not s.finish(fresh,p),"No replay award")
    var receipt := s.progress()
    receipt.success = not receipt.success
    var award := s.finish(y,p)
    check(p.done and steps.back()==s.progress() and not s.finish(y,p),"Stable result")
    check(not y.resolve_bout(p) and y.dump()==before,"No prizes")
    var saved = JSON.parse_string(JSON.stringify(s.dump()))
    s.restore(y,saved)
    check(s.dump()==saved,"Reload")
    print("SPONSOR ",JSON.stringify([offer,steps,award,saved,s.count(c),s.belt(c)]))

func _initialize() -> void:
    var args := OS.get_cmdline_user_args()
    if args.is_empty():
        printerr("Run node tests/sponsors.cjs to supply routes.")
        quit(2)
        return
    var data = JSON.parse_string(args[0])
    y.restore(data[0])
    offers()
    for kind in data[1]: stale(data[0],kind)
    y.restore(data[0])
    for row in data[2]: play(row)
    quit(1 if failures else 0)
