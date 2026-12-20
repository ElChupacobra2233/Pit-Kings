## A replay carries inputs, never a combat snapshot or a claim on the purse.
extends RefCounted

const Pit = preload("res://pit.gd")
const MAX_TURNS := 96
var _data: Dictionary = {}
var _parts: Array = []
var _complete := false

# JSON numbers arrive as floats. Validate before typed Pit methods can coerce them.
static func _index(value,limit: int) -> bool:
    return (value is int or value is float) and value>=0 and value<=limit and value==int(value)

static func _tag(value):
    if not value is String: return null
    for c in value:
        if not "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 -".contains(c): return null
    var tag: String = value.strip_edges().to_upper()
    return tag if tag.length()<=14 else null

# Stamp covers commands and outcomes. Only the original bout can award prizes.
static func _mix(stamp: int,values: Array) -> int:
    for n in values: stamp = (stamp*257+n+1)%2147483647
    return stamp

static func _header(p: Pit,paint: int,callsign: String) -> Dictionary:
    var values := [p.cup,p.bout]+p.parts+[paint,callsign.length()]
    for i in callsign.length(): values.append(callsign.unicode_at(i))
    values += p.enemy.parts + [p.hp,p.foe,p.player_stats.power,p.player_stats.guard,
        p.enemy_stats.power,p.enemy_stats.guard,p.durability[2],p.durability[3],p.intent]
    return {"v":p.rules,"cup":p.cup,"bout":p.bout,"fit":p.parts.duplicate(),"paint":paint,
        "callsign":callsign,"moves":[],"stamp":_mix(p.rules,values)}

static func _append(d: Dictionary,p: Pit) -> void:
    d.moves.append([p.last.target,p.last.action])
    d.stamp = _mix(d.stamp,[p.last.target,p.last.action,p.hp,p.foe,p.energy,p.intent,
        p.durability[2],p.durability[3],p.severed,p.condition,p.enemy_stats.power,p.enemy_stats.guard])

func start(p,paint=0,callsign="") -> bool:
    _data = {}
    _complete = false
    _parts = []
    var tag = _tag(callsign)
    if not p is Pit or p.done or p.turn!=0 or tag==null or not _index(paint,5): return false
    _data = _header(p,int(paint),tag)
    _parts = p.parts # Pit.start allocates a fresh array even for a rematch.
    return true

func record(p) -> bool:
    if _data.is_empty() or _complete or not p is Pit or not is_same(_parts,p.parts): return false
    if p.rules!=_data.v or p.turn!=_data.moves.size()+1 or p.turn>MAX_TURNS: return false
    _append(_data,p)
    _complete = p.done
    return true

func dump() -> Dictionary:
    return validate(_data) if _complete else {}

static func practice(cup,bout,fit,rules=1) -> Pit:
    if not _index(cup,2) or not _index(bout,2) or not fit is Array or fit.size()!=4: return null
    for family in fit:
        if not _index(family,6): return null
    var p := Pit.new()
    if not p.start(int(cup),int(bout),fit,rules): return null
    p.settled = true # Reject payouts even if a live cup has an identical build.
    return p

static func validate(data) -> Dictionary:
    if not data is Dictionary or data.size()!=8 or not _index(data.get("v"),2) or data.v<1: return {}
    if not _index(data.get("stamp"),2147483646) or not data.get("moves") is Array: return {}
    if data.moves.is_empty() or data.moves.size()>MAX_TURNS or not _index(data.get("paint"),5): return {}
    var tag = data.get("callsign")
    if not tag is String or tag.length()>14 or tag!=_tag(tag): return {}
    var p = practice(data.get("cup"),data.get("bout"),data.get("fit"),data.v)
    if not p: return {}
    var d := _header(p,int(data.paint),tag)
    for pair in data.moves:
        if not pair is Array or pair.size()!=2 or not _index(pair[1],3): return {}
        if not p.aim(pair[0]) or not p.act(int(pair[1])): return {}
        _append(d,p)
    return d if p.done and d.stamp==data.stamp else {}

# Turn 0 is the opening stance. Validate even turns beyond the requested frame.
static func seek(data,turn) -> Pit:
    if not _index(turn,MAX_TURNS): return null
    var d := validate(data)
    if d.is_empty() or turn>d.moves.size(): return null
    var p = practice(d.cup,d.bout,d.fit,d.v)
    for i in int(turn):
        p.aim(d.moves[i][0])
        p.act(d.moves[i][1])
    return p
