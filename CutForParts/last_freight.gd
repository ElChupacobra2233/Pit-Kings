## Eligibility for the story is owned by the caller. The only durable event
## progress is a sequential count and which target Turnstile remembers.
extends RefCounted

const Ring = preload("res://last_freight_pit.gd")
const Tape = preload("res://tape.gd")
const Yard = preload("res://yard.gd")
var cleared := 0
var memory := 0
var _live := {}
var _reel := {}
var _roster: Array = Ring.new().cups[3].bouts

func restore(data={},recording={}) -> void:
    cancel()
    cleared = 0
    memory = 0
    if data is Dictionary and Tape._index(data.get("cleared"),3) and Tape._index(data.get("memory"),3):
        if not data.cleared or data.memory:
            cleared = int(data.cleared)
            memory = int(data.memory)
    _reel = validate(recording)

func dump() -> Dictionary: return {"cleared":cleared,"memory":memory}
func next() -> int: return cleared if cleared<3 else -1
func cancel() -> void: _live = {}
func reel() -> Dictionary: return _reel.duplicate(true)

# Save completed challenges only. Invalid film can be discarded separately.
static func _opened(yard) -> bool:
    return yard is Yard and yard.line.stage==3 and yard.relay_unlocked()

func snapshot(yard) -> Dictionary:
    if not memory or not _opened(yard): return {}
    var state := dump()
    if not _reel.is_empty(): state.reel = reel()
    return state

func load_profile(yard,state) -> void:
    restore(state if _opened(yard) else {})
    if not memory: return
    var result := _read(state.get("reel"))
    if result.is_empty(): return
    var ko: Ring = result.ko
    if ko.bout>cleared or (ko.bout==cleared and ko.won): return
    if ko.bout==0:
        if memory!=maxi(1,ko.severed): return
        if not ko.memory and cleared!=int(ko.won): return
    for i in 4:
        if not yard.rack[i][ko.parts[i]]: return
    _reel = result.tape

func offer(yard,id) -> Dictionary:
    var o := {"open":false,"eligible":false,"reason":"Unknown rival.","name":"","parts":[],
        "brief":"","cleared":false,"memory":0}
    if not yard is Yard or not Tape._index(id,2): return o
    var i := int(id)
    var enemy: Dictionary = _roster[i]
    o.name = enemy.name
    o.parts = enemy.parts.duplicate()
    o.brief = enemy.brief
    o.cleared = i<cleared
    o.open = i<=cleared
    o.memory = memory if i==0 else 0
    if not o.open: o.reason = "Beat "+_roster[i-1].name+" first."
    elif yard.pending!=-1: o.reason = "Claim your salvage."
    elif yard.tier!=-1: o.reason = "Finish your cup."
    elif not _live.is_empty(): o.reason = "Finish your fight."
    else:
        o.reason = "Refit in Garage."
        if yard.fit.size()!=4: return o
        for slot in 4:
            var f = yard.fit[slot]
            if not Tape._index(f,6) or yard.rack[slot][int(f)]!=true: return o
        o.eligible = true
        o.reason = ""
    return o

func start(yard,id,rules=1) -> Ring:
    var o := offer(yard,id)
    if not o.eligible: return null
    var p := Ring.new()
    var tag = Tape._tag(yard.callsign)
    if not p.begin(id,yard.fit,rules,o.memory) or tag==null or not Tape._index(yard.paint,5): return null
    var d := _header(p,yard.paint,tag)
    _live = {"yard":yard,"fit":yard.fit,"p":p,"parts":p.parts,"d":d}
    return p

func record(p) -> bool:
    var a := _live
    if (a.is_empty() or not is_same(p,a.p) or not p.settled or not is_same(a.parts,p.parts) or p.cup!=3
        or p.bout!=a.d.bout or p.rules!=a.d.v or p.memory!=a.d.memory
        or p.turn!=a.d.moves.size()+1 or p.turn>Tape.MAX_TURNS): return false
    _append(a.d,p)
    return true

func finish(yard,p) -> bool:
    var a := _live
    if a.is_empty() or not is_same(a.yard,yard) or not is_same(a.p,p) or not p.done: return false
    cancel()
    var d: Dictionary = a.d
    var ko := seek(d,p.turn)
    if (not ko or not ko.done or not p.settled or not is_same(a.fit,yard.fit) or not is_same(a.parts,p.parts)
        or d.fit!=yard.fit or d.fit!=p.parts or not offer(yard,d.bout).eligible): return false
    for key in ["cup","bout","rules","memory","won","hp","foe","severed","condition","phase","energy"]:
        if ko[key]!=p[key]: return false
    _reel = d
    if ko.bout==0: memory = 1 if ko.severed==-1 else ko.severed
    if not ko.won or cleared!=ko.bout: return false
    cleared += 1
    return true

# Keep both normal tape versions intact. This separate schema additionally
# binds the starting grudge and the phase state that governs the next tell.
static func _header(p: Ring,paint: int,tag: String) -> Dictionary:
    var d := Tape._header(p,paint,tag)
    d.event = 1
    d.memory = p.memory
    d.stamp = Tape._mix(d.stamp,[d.event,d.memory])
    return d

static func _append(d: Dictionary,p: Ring) -> void:
    Tape._append(d,p)
    d.stamp = Tape._mix(d.stamp,[p.phase,p.phase_turn,p.plate,int(p.bank),p.last.penalty])

static func validate(data) -> Dictionary: return _read(data).get("tape",{})

static func _read(data) -> Dictionary:
    if not data is Dictionary or data.size()!=10: return {}
    if not Tape._index(data.get("event"),1) or data.event!=1 or not Tape._index(data.get("cup"),3) or data.cup!=3: return {}
    if not Tape._index(data.get("stamp"),2147483646) or not data.get("moves") is Array: return {}
    if data.moves.is_empty() or data.moves.size()>Tape.MAX_TURNS or not Tape._index(data.get("paint"),5): return {}
    var tag = data.get("callsign")
    if not tag is String or tag.length()>14 or tag!=Tape._tag(tag): return {}
    var p := Ring.new()
    if not p.begin(data.get("bout"),data.get("fit"),data.get("v"),data.get("memory")): return {}
    var d := _header(p,int(data.paint),tag)
    for pair in data.moves:
        if not pair is Array or pair.size()!=2 or not Tape._index(pair[1],3): return {}
        if not p.aim(pair[0]) or not p.act(int(pair[1])): return {}
        _append(d,p)
    return {"ko":p,"tape":d} if p.done and data.stamp==d.stamp else {}

static func seek(data,turn) -> Ring:
    if not Tape._index(turn,Tape.MAX_TURNS): return null
    var d := validate(data)
    if d.is_empty() or turn>d.moves.size(): return null
    var p := Ring.new()
    if not p.begin(d.bout,d.fit,d.v,d.memory): return null
    for i in int(turn):
        p.aim(d.moves[i][0])
        p.act(d.moves[i][1])
    return p
