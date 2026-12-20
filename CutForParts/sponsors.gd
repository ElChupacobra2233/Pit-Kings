## Optional exhibition matches. Only the nine rival stamps belong in a save.
extends RefCounted

const Tape = preload("res://tape.gd")
const Pit = preload("res://pit.gd")
const Yard = preload("res://yard.gd")
const BELTS := ["Wrecker","Quickdraw","Showstopper"]
var _stamps := []
var _live := {}
var _status := {}

static func _valid(n) -> bool:
    return (n is int or n is float) and n>=0 and n<3 and int(n)==n

func _init() -> void:
    restore(null)

func restore(yard,flags=[]) -> void:
    cancel()
    _stamps = []
    for cup in 3:
        for bout in 3:
            var i := 3*cup+bout
            _stamps.append(yard is Yard and yard.cups[cup]>0 and flags is Array and flags.size()==9
                and flags[i] is bool and flags[i])

func dump() -> Array:
    return _stamps.duplicate()

func stamped(cup,bout) -> bool:
    return _valid(cup) and _valid(bout) and _stamps[3*int(cup)+int(bout)]

func count(cup) -> int:
    var n := 0
    for b in 3:
        if stamped(cup,b): n += 1
    return n

func belt(cup) -> String:
    return BELTS[int(cup)] if count(cup)==3 else ""

func offer(yard,cup,bout) -> Dictionary:
    var o := {"open":false,"eligible":false,"reason":"Unknown rival.","sponsor":"",
        "gear":"","goal":"","belt":"","stamped":false}
    if not yard is Yard or not _valid(cup) or not _valid(bout): return o
    var c := int(cup)
    o.sponsor = yard.contracts[3+c].name
    o.gear = ["2+ Miner parts","No boss parts","2 boss parts max"][c]
    o.goal = ["90% arm · Keep 75% HP","90% claw · Win by turn 7","90% limb · Overdrive KO"][c]
    o.belt = BELTS[c]
    o.stamped = stamped(c,bout)
    o.open = yard.cups[c]>0
    var fit: Array = yard.fit
    if not o.open: o.reason = "Win this cup first."
    elif yard.pending!=-1: o.reason = "Claim your salvage."
    elif yard.tier!=-1: o.reason = "Finish your cup."
    elif not _live.is_empty(): o.reason = "Finish your rematch."
    else:
        o.reason = "Refit in Garage."
        if fit.size()!=4: return o
        var bosses := 0
        var miners := 0
        for i in 4:
            var f = fit[i]
            if not f is int or f<0 or f>6 or not yard.rack[i][f]: return o
            if f==0: miners += 1
            if f>=4: bosses += 1
        o.eligible = miners>=2 if c==0 else bosses<=(0 if c==1 else 2)
        o.reason = "" if o.eligible else o.gear
    return o

func cancel() -> void:
    _live = {}
    _status = {"possible":false,"success":false,"reason":"","detail":"","clean":false}

func start(yard,cup,bout,rules=1) -> Pit:
    if not offer(yard,cup,bout).eligible: return null
    var p := Tape.practice(cup,bout,yard.fit,rules)
    var t := Tape.new()
    if not p or not t.start(p,yard.paint,yard.callsign): return null
    _live = {"yard":yard,"fit":yard.fit,"p":p,"parts":p.parts,
        "cup":int(cup),"bout":int(bout),"t":t,"dirty":[false,false,false,false]}
    _status = _report(p)
    return p

# A trade or burst only spoils the limb it hits. Vera accepts the other one.
func record(p) -> bool:
    if _live.is_empty() or _live.p!=p or not p.settled: return false
    if _live.cup!=p.cup or _live.bout!=p.bout or not _live.t.record(p): return false
    if p.last.joint_damage>0 and not p.last.counter: _live.dirty[p.last.target] = true
    _status = _report(p,_status.reason)
    return true

func progress() -> Dictionary:
    return _status.duplicate()

func _report(p: Pit,reason: String="") -> Dictionary:
    var dirty: Array = _live.dirty
    var slot: int = [2,3,0][p.cup]
    var cut := p.severed
    var clean := cut in [2,3] and (slot==0 or cut==slot) and p.condition==90
    var names := ["","","Arm","Claw"]
    var detail := ""
    if cut!=-1: detail = names[cut]+" "+str(p.condition)+"%"
    elif slot: detail = names[slot]+" "+str(p.durability[slot])+"/"+str(p.integrity_max[slot])
    else:
        var available := []
        for i in [2,3]:
            if not dirty[i]: available.append(names[i]+" "+str(p.durability[i]))
        detail = " · ".join(available) if not available.is_empty() else "No clean limb"
    if p.cup==0: detail += " · HP "+str(floori(100.0*p.hp/p.player_stats.hp))+"%"
    if p.cup==1: detail += " · "+str(p.turn)+"/7 turns"
    if p.cup==2: detail += " · OD KO" if p.won and p.last.action==3 else " · OD "+str(p.energy)+"/3"
    if reason.is_empty():
        if p.done and not p.won: reason = "Knocked out."
        elif slot and cut!=-1 and cut!=slot: reason = "Cut the arm." if slot==2 else "Cut the claw."
        elif slot and dirty[slot]: reason = names[slot]+" below 90%."
        elif not slot and dirty[2] and dirty[3]: reason = "Both limbs below 90%."
        elif cut!=-1 and not clean: reason = "Cut below 90%."
        elif p.cup==0 and 4*p.hp<3*p.player_stats.hp: reason = "HP below 75%."
        elif p.cup==1 and (p.turn>7 or (p.turn==7 and not p.won)): reason = "Missed turn 7."
        elif p.won and not clean: reason = "No clean cut."
        elif p.won and p.cup==2 and p.last.action!=3: reason = "KO needs Overdrive."
    return {"possible":reason.is_empty(),"success":reason.is_empty() and p.won,
        "reason":reason,"detail":detail,"clean":clean}

# Close the live ticket even on a miss. Rebuild the KO from its own inputs,
# never from a supplied reel, a UI progress object or a stored Pit snapshot.
func finish(yard,p) -> bool:
    if _live.is_empty() or _live.yard!=yard or _live.p!=p or not p.done: return false
    var d: Dictionary = _live.t.dump()
    var ko := Tape.seek(d,d.moves.size()) if not d.is_empty() else null
    var valid: bool = (ko and p.settled and p.rules==d.v and is_same(_live.parts,p.parts) and is_same(_live.fit,yard.fit)
        and p.cup==d.cup and p.bout==d.bout and p.parts==d.fit and yard.fit==d.fit and ko.turn==p.turn
        and ko.hp==p.hp and ko.won==p.won and ko.severed==p.severed and ko.condition==p.condition
        and ko.last.action==p.last.action)
    if valid: _status = _report(ko,_status.reason)
    _live = {}
    if not valid or not offer(yard,d.cup,d.bout).eligible:
        _status = {"possible":false,"success":false,"reason":"Rematch expired.","detail":"","clean":false}
        return false
    if not _status.success or stamped(d.cup,d.bout): return false
    _stamps[3*d.cup+d.bout] = true
    return true
