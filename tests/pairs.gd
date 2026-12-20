# Run via node tests/pairs.cjs. The driver compares all forecasts and outcomes.
extends SceneTree

const Pit = preload("res://pit.gd")
const Tape = preload("res://tape.gd")
const Yard = preload("res://yard.gd")
const Sponsors = preload("res://sponsors.gd")
const Transfer = preload("res://save_transfer.gd")
var errors := 0
var yard := Yard.new()
var stamps := Sponsors.new()

func check(ok: bool,label: String) -> void:
    if ok: return
    if errors<10: printerr(label)
    errors += 1

func frame(p: Pit) -> Array:
    return [p.rules,p.trait_family,p.hp,p.foe,p.turn,p.intent,p.target,p.energy,p.durability,
        p.severed,p.condition,p.player_stats,p.enemy_stats,p.last,p.done,p.won,p._wear].duplicate(true)

func previews(p: Pit) -> Array:
    var before := frame(p)
    var out := []
    for slot in [1,2,3]:
        for a in 4:
            var q := p.preview(a,slot)
            if slot==p.target: check(q==p.preview(a),"Default aim")
            out.append([q.enabled,q.counter,q.trait,q.absorbed,q.refund,q.damage,q.taken,
                q.joint,q.charge,q.broken,q.condition])
    check(frame(p)==before,"Preview mutated combat")
    return out

func selection() -> void:
    var p := Pit.new()
    for bad in [null,{},"0000",[0,0,0],[0,0,0,true],[1,2,3,7]]:
        check(p.pair(bad).family==-1,"Invalid build")
    check(p.start(1,1,[0,1,2,3],2),"Start valid build")
    for bad in [0,3,-1,1.5,"2",true,null,{},NAN]:
        check(not p.start(0,0,[0,0,0,0],bad) and p.cup==1 and p.rules==2,"Invalid rules")
        check(not Tape.practice(0,0,[0,0,0,0],bad) and not stamps.start(yard,0,0,bad),"Invalid practice")
    for bad in [-1,4,1.5,"2",true,null,{},NAN]:
        check(not p.preview(bad).enabled and not p.preview(0,bad).enabled,"Invalid preview")
    var rows := []
    for k in 2401:
        var fit := []
        for i in 4: fit.append(floori(k/pow(7,i))%7)
        var pair := p.pair(fit)
        check(p.start(0,0,fit,2) and p.trait_family==pair.family,"Pair selection")
        rows.append([pair.family]+pair.slots)
        check(p.start(0,0,fit) and p.rules==1 and p.trait_family==-1,"Implicit opt-in")
    print("PAIR ",JSON.stringify(rows))

func trace(row: Dictionary) -> void:
    var d = row.tape
    var p: Pit
    if row.sponsor:
        for i in 4: check(yard.mount(i,int(d.fit[i])),"Mount before sponsor")
        p = stamps.start(yard,d.cup,d.bout,2)
    else:
        p = Tape.practice(d.cup,d.bout,d.fit,2)
    var before := yard.dump()
    var states := []
    var t := Tape.new()
    check(p.settled and t.start(p,d.paint,d.callsign),"Start recording")
    for pair in d.moves:
        states.append(previews(p))
        check(p.aim(pair[0]) and p.act(pair[1]) and t.record(p),"Record move")
        if row.sponsor: check(stamps.record(p),"Sponsor move")
    var recording := t.dump()
    check(p.done and not p.preview(0).enabled and recording.v==2,"Finished")
    check(not Tape.seek(recording.merged({"v":1},true),0),"Downgraded v2")
    var reel := Tape.seek(d,p.turn)
    check(reel and reel.settled and frame(reel)==frame(p) and not yard.resolve_bout(reel),"Playback mismatch")
    if row.sponsor: check(stamps.finish(yard,p) and not stamps.finish(yard,p),"One sponsor stamp")
    check(yard.dump()==before,"No practice payout")
    print("PAIR ",JSON.stringify([p.pair(p.parts),states,frame(p),recording]))

func _initialize() -> void:
    if OS.get_cmdline_user_args().is_empty():
        printerr("Use node tests/pairs.cjs to supply the fixtures.")
        quit(2)
        return
    var data = JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0]))
    yard.restore(data.profile)
    selection()
    for d in data.archive:
        var p := Tape.seek(d,d.moves.size())
        check(p and p.settled and p.done and p.rules==1 and p.trait_family==-1,"Legacy replay")
        check(not Tape.seek(d.merged({"v":2},true),0),"Relabeled v1")
    for row in data.moves: trace(row)
    check(not stamps.dump().has(false),"All rival stamps")
    check(not Transfer.decode(data.bad),"Mismatched replay version")
    var cfg := Transfer.decode(data.wire)
    check(cfg and Transfer.encode(cfg)==data.wire,"Mixed rules round trip")
    var favorite: Dictionary = cfg.get_value("film","pinned")
    cfg.set_value("film","pinned",cfg.get_value("film","last"))
    cfg.set_value("film","last",favorite)
    print("PAIR ",JSON.stringify(Transfer.encode(cfg)))
    quit(1 if errors else 0)
