## This non-paying ring gets a fourth roster entry on its own instance only.
extends "res://pit.gd"

const Tape = preload("res://tape.gd")
static var _data: Dictionary = {}
var memory := 0
var phase := 0
var phase_turn := -1
var plate := 1
var bank := false

func _init():
    super()
    if _data.is_empty():
        _data = _integer_data(JSON.parse_string(FileAccess.get_file_as_string("res://pit.json")).last_freight)
    cups.append(_data.duplicate(true))

# Never reuse a challenge instance to enter a paying tournament.
func can_start(_index: int,_trophies: Array=[]) -> bool: return false
func start(_index: int,_fight: int,_build: Array,_version=1) -> bool: return false

func begin(id,fit,version,grudge) -> bool:
    if not Tape._index(id,2) or not Tape._index(grudge,3) or (id!=0 and grudge!=0): return false
    if not fit is Array or not super.start(3,int(id),fit,version): return false
    settled = true
    memory = int(grudge)
    phase = 0
    phase_turn = -1
    plate = memory if memory else 1
    bank = false
    return true

func cue() -> Dictionary:
    var q := {"kind":"none","phase":phase,"title":"","hint":"","left":0,"slot":0,"hot":false,"cost":0}
    if done: return q
    if bout==0:
        if phase: return q.merged({"title":"GATE OPEN","hint":"Plate down. Pick your shot."},true)
        return q.merged({"kind":"plate","slot":plate,"hot":true,"cost":_data.plate,
            "title":"PLATE ON "+["","BODY","ARM","CLAW"][plate],"hint":"Hit a different target."},true)
    if bout==1:
        if severed==2: return q.merged({"title":"RAM DISABLED","hint":"The brake arm is gone."},true)
        var left := 4-turn%4
        return q.merged({"kind":"ram","left":left,"hot":left==1,"cost":_data.ram,
            "title":"RAM NOW" if left==1 else "RAM IN "+str(left),
            "hint":"Use Overdrive on impact." if severed==3 else "Cut arm or time Overdrive."},true)
    if not phase:
        var hot := energy==3 and not bank
        return q.merged({"kind":"siphon","hot":hot,"cost":_data.siphon,
            "title":"OVERDRIVE JAMMED" if hot else "OVERDRIVE OPEN" if bank else "PAYROLL COIL",
            "hint":"Counter to open next turn." if hot else "Overdrive is safe this turn." if bank else
                "Counter at full charge." if severed==2 else "Cut claw or counter at full."},true)
    if severed==2: return q.merged({"title":"PRESS DISABLED","hint":"Gable lost the press arm."},true)
    # After the transition the next three exchanges read 3, 2, NOW.
    var left := 4-(turn-phase_turn+1)%4
    return q.merged({"kind":"press","left":left,"hot":left==1,"cost":_data.press,
        "title":"PRESS NOW" if left==1 else "PRESS IN "+str(left),
        "hint":"Counter at full on impact." if severed==3 else "Full counter or cut the arm."},true)

func preview(action,slot=target) -> Dictionary:
    var r := super.preview(action,slot)
    r.trigger = ""
    r.blocked = false
    r.penalty = 0
    if not r.enabled: return r
    var q := cue()
    if (q.kind=="plate" and slot==q.slot and r.damage+r.joint>0) or (q.kind=="siphon" and q.hot and action==3):
        r.blocked = true
        r.trigger = q.kind
        r.damage = 0
        r.joint = 0
        r.broken = -1
        r.condition = condition
        r.charge = 0 if action==3 else energy
        r.penalty = mini(hp,q.cost)
        r.taken = r.penalty
        r.trait = -1
        r.absorbed = 0
        r.refund = 0
    elif q.left==1 and r.broken!=2 and r.damage<foe:
        var safe: bool = action==3 if q.kind=="ram" else energy==3 and r.counter
        if not safe:
            r.trigger = q.kind
            r.penalty = mini(hp-r.taken,q.cost)
            r.taken += r.penalty
            r.absorbed = mini(hp-r.taken,r.absorbed)
            if not r.absorbed and not r.refund: r.trait = -1
    return r

func act(action) -> bool:
    var r := preview(action)
    if not r.enabled: return false
    var before := cue()
    if not super.act(action): return false
    last.trigger = r.trigger
    last.penalty = r.penalty
    last.blocked = r.blocked
    if not r.trigger.is_empty():
        last.message = {"plate":"Plate rebound","ram":"Ram impact",
            "siphon":"Overdrive confiscated","press":"Caught in the press"}[r.trigger]
    if bout==0 and last.dealt+last.joint_damage>0: plate = last.target
    bank = before.kind=="siphon" and before.hot and last.counter
    last.transition = not done and not phase and (foe*2<=enemy_stats.hp or
        bout==0 and severed!=-1 or bout==1 and severed==2 or bout==2 and severed==3)
    if last.transition:
        phase = 1
        phase_turn = turn
    if phase: intent = enemy.rush[(turn-phase_turn)%enemy.rush.size()]
    return true
