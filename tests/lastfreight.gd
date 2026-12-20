# Run via node tests/lastfreight.cjs. The driver compares every preview and frame.
extends SceneTree

const Last = preload("res://last_freight.gd")
const Ring = preload("res://last_freight_pit.gd")
const Tape = preload("res://tape.gd")
const Pit = preload("res://pit.gd")
const Yard = preload("res://yard.gd")
var yard := Yard.new()
var event := Last.new()
var errors := 0

func check(ok: bool,label: String) -> void:
    if ok: return
    if errors<10: printerr(label)
    errors += 1

func frame(p: Ring) -> Array:
    return [p.cue(),p.hp,p.foe,p.turn,p.phase_turn,p.intent,p.target,p.energy,p.durability,p.severed,
        p.condition,p.enemy_stats,p.last,p.done,p.won,p.plate,p.bank,p.settled].duplicate(true)

func previews(p: Ring) -> Array:
    var old := frame(p)
    var out := []
    for t in [1,2,3]:
        for a in 4:
            var q := p.preview(a,t)
            if t==p.target: check(q==p.preview(a),"Default aim")
            out.append([q.enabled,q.counter,q.trait,q.absorbed,q.refund,q.damage,q.taken,q.joint,
                q.charge,q.broken,q.condition,q.trigger,q.blocked,q.penalty])
    check(frame(p)==old,"Preview changed the fight")
    return out

func trace(row: Dictionary) -> void:
    var d: Dictionary = row.d
    for i in 4: check(yard.mount(i,int(d.fit[i])),"Mount")
    event.restore(row.initial)
    var offer := event.offer(yard,d.bout)
    var p := event.start(yard,d.bout,d.v)
    var before := yard.dump()
    var turns := []
    check(offer.eligible and p.settled and not p.can_start(0) and not p.start(0,0,d.fit),"Live ring")
    check(p.cup==3 and p.cups[3].prize==0 and not event.start(yard,d.bout,d.v),"No concurrent ring")
    check(not event.finish(yard,p) and not event.record(p),"Premature finish")
    for pair in d.moves:
        turns.append([frame(p),previews(p)])
        check(p.aim(pair[0]) and p.act(pair[1]) and event.record(p) and not event.record(p),"Record once")
    check(p.done and not event.finish(Yard.new(),p) and not yard.resolve_bout(p),"No yard resolution")
    var advanced := event.finish(yard,p)
    check(not event.finish(yard,p) and not event.record(p),"No repeated finish")
    var progress := event.dump()
    var reel := event.reel()
    check(Last.validate(d)==reel and Tape.validate(d).is_empty(),"Separate rings")
    check(event.next()==(event.cleared if event.cleared<3 else -1),"Next rival")
    for i in p.turn+1:
        var retry := Last.seek(d,i)
        check(retry.settled and not yard.resolve_bout(retry) and not event.finish(yard,retry),"Watch only")
        check(frame(retry)==(frame(p) if i==p.turn else turns[i][0]),"Playback position")
    check(not Last.seek(d,-1) and not Last.seek(d,1.5) and not Last.seek(d,p.turn+1),"Bad playback position")
    var other := Last.new()
    other.restore(progress,reel)
    var view := other.reel()
    view.moves[0][0] = 9
    view.fit[0] = 9
    check(other.dump()==progress and other.reel()==reel,"Snapshot aliases")
    check(yard.dump()==before,"Yard changed")
    print("RAIL ",JSON.stringify([offer,turns,frame(p),advanced,progress,reel]))

func stale(good: Dictionary) -> void:
    for mode in ["refit","cancel","skip","hp","replay","tier","settled"]:
        event.restore()
        for i in 4: check(yard.mount(i,int(good.fit[i])),"Remount")
        var p := event.start(yard,0,2)
        var fake := Last.seek(good,good.moves.size())
        check(not event.finish(yard,fake) and not event.record(fake),"Replay in live ring")
        for pair in good.moves:
            check(p.aim(pair[0]) and p.act(pair[1]),"Act")
            if mode!="skip" or not p.done: check(event.record(p),"Record")
        match mode:
            "refit": yard.fit = yard.fit.duplicate()
            "cancel": event.cancel()
            "hp": p.hp += 1
            "tier": yard.tier = 0
            "settled": p.settled = false
        check(not event.finish(yard,fake if mode=="replay" else p),"Invalid finish "+mode)
        check(event.next()==0 and event.memory==0 and event.reel().is_empty(),"Invalid progress "+mode)
        yard.tier = -1

func _init() -> void:
    var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0]))
    yard.restore(data.profile)
    for bad in data.invalidProgress:
        event.restore(bad)
        check(event.next()==0 and event.memory==0,"Invalid progress")
    for bad in [null,true,-1,1.5,"2",3,{},[],NAN]:
        check(not event.start(yard,bad) and not event.start(yard,0,bad),"Invalid ID or rules")
    check(not event.start(yard,0,0) and not event.start(yard,1) and not event.start(yard,2),"Skip")
    check(not Pit.new().can_start(3,yard.cups),"Base roster grew")
    yard.pending = 0
    check(not event.start(yard,0),"Pending receipt")
    yard.pending = -1
    yard.tier = 1
    check(not event.start(yard,0),"Active cup")
    yard.tier = -1
    yard.rack[0][0] = false
    check(not event.start(yard,0),"Unavailable fit")
    yard.rack[0][0] = true
    for bad in data.malformed:
        check(Last.validate(bad).is_empty() and not Last.seek(bad,0),"Invalid recording")
    for row in data.cases: trace(row)
    stale(data.cases[0].d)
    quit(1 if errors else 0)
