## A turn is a single atomic exchange. The caller handles animation, unlocks and payments.
extends RefCounted

var cups: Array
var families: Array
var moves: Array
var _base: Array
var _bonuses: Array
var _messages: Array
var _joints: Dictionary
# Match the garage slot numbers. 1 = body, 2 = arm, 3 = claw.
var penalty: Array
var target := 1
var severed := -1
var integrity_max: Array = [0,0,0,0]
var durability: Array = [0,0,0,0]
var _wear: Array = [0,0,0,0]
var condition := 0
var cup: int = -1
var bout: int = -1
var parts: Array = []
var enemy: Dictionary = {}
var player_stats: Dictionary = {}
var enemy_stats: Dictionary = {}
var hp: int = 0
var foe: int = 0
var energy: int = 0
var intent: int = -1
var turn: int = 0
var done := true
var won := false
var settled := false
var last: Dictionary = {}


# All numeric values in pit.json are integers. Normalize before indexing or adding.
func _integer_data(value):
    if value is Array:
        for i in value.size(): value[i] = _integer_data(value[i])
    elif value is Dictionary:
        for k in value: value[k] = _integer_data(value[k])
    elif value is float:
        return int(value)
    return value


func _init():
    var data: Dictionary = _integer_data(JSON.parse_string(FileAccess.get_file_as_string("res://pit.json")))
    cups = data.cups
    families = data.families
    moves = data.moves
    _base = data.base
    _bonuses = data.bonuses
    _messages = data.messages
    _joints = data.joints
    penalty = _joints.penalty


func can_start(index: int, trophies: Array = []) -> bool:
    return index >= 0 and index < cups.size() and (index == 0 or (trophies.size() >= index and int(trophies[index-1]) > 0))


func _valid(build: Array) -> bool:
    if build.size() != 4: return false
    for component in build:
        if not (component is int or component is float): return false
        if component != int(component) or component < 0 or component >= families.size(): return false
    return true


# Equipment order: head, motor, arm pair, claw pair. Each row adds HP, power, guard.
func stats(build: Array) -> Dictionary:
    if not _valid(build): return {}
    var health: int = _base[0]
    var power: int = _base[1]
    var guard: int = _base[2]
    for i in 4:
        var row: Array = _bonuses[int(build[i])][i]
        health += row[0]
        power += row[1]
        guard += row[2]
    return {"hp":health, "power":power, "guard":guard}


func start(index: int, fight: int, build: Array) -> bool:
    if index < 0 or index >= cups.size() or fight < 0 or fight >= cups[index].bouts.size(): return false
    if not _valid(build): return false
    cup = index
    bout = fight
    parts = []
    for component in build: parts.append(int(component))
    enemy = cups[index].bouts[fight]
    player_stats = stats(parts)
    enemy_stats = stats(enemy.parts)
    enemy_stats.hp += enemy.boost[0]
    enemy_stats.power += enemy.boost[1]
    enemy_stats.guard += enemy.boost[2]
    target = 1
    severed = -1
    condition = 0
    integrity_max = [0,0,_joints.arm[enemy.parts[2]],_joints.claw[enemy.parts[3]]]
    durability = integrity_max.duplicate()
    _wear = [0,0,0,0]
    hp = player_stats.hp
    foe = enemy_stats.hp
    energy = 0
    turn = 0
    intent = enemy.pattern[0]
    done = false
    won = false
    settled = false
    last = {}
    return true


func can_act(action: int) -> bool:
    return not done and action >= 0 and action <= 3 and (action != 3 or energy == 3)


# Body shots use the original damage rules. One front limb can be stripped per bout.
func aim(slot) -> bool:
    if done or not (slot is int or slot is float): return false
    if slot != 1 and (severed != -1 or (slot != 2 and slot != 3)): return false
    target = int(slot)
    return true


# Divert up to half the hit into the joint. Excess damage reaches the chassis.
# The enemy has already committed to this exchange, so debuffs start next turn.
func _strip(damage: int, action: int, counter: bool) -> int:
    var hit := mini(durability[target],floori(damage*0.5))
    if hit == 0: return 0
    durability[target] -= hit
    if not counter:
        _wear[target] += _joints.overdrive_wear if action == 3 else _joints.trade_wear
    if durability[target] == 0:
        severed = target
        condition = maxi(_joints.minimum,_joints.clean-_wear[target])
        if target == 2: enemy_stats.power = maxi(1,enemy_stats.power-penalty[target])
        else: enemy_stats.guard = maxi(0,enemy_stats.guard-penalty[target])
        target = 1
    return hit


func _hit(move: int, power: int, guard: int, counter: bool) -> int:
    var strength := floori(power * 1.5) if move == 1 else power
    if counter: strength += 5 if move == 0 else 4
    return maxi(1, strength-guard)


func act(action: int) -> bool:
    if not can_act(action): return false
    var p := player_stats
    var e := enemy_stats
    var counter := action == (intent+2)%3
    var dealt := 0
    var taken := 0
    if action == 3:
        dealt = maxi(1, p.power*2 + 6 - e.guard)
        energy = 0
    else:
        energy = mini(3, energy + (2 if counter else 1))
        if counter:
            dealt = _hit(action,p.power,e.guard,true)
            taken = maxi(0, floori(e.power*0.5)-p.guard)
        elif action != intent:
            taken = _hit(intent,e.power,p.guard,true)
        elif action != 2:
            dealt = _hit(action,p.power,e.guard,false)
            taken = _hit(intent,e.power,p.guard,false)
    var aimed := target
    var joint_damage := _strip(dealt,action,counter) if aimed != 1 else 0
    dealt -= joint_damage
    # The player lands first on ties, avoiding a simultaneous knockout.
    dealt = mini(foe,dealt)
    foe -= dealt
    taken = 0 if foe == 0 else mini(hp,taken)
    hp -= taken
    last = {"action":action,"intent":intent,"dealt":dealt,"taken":taken,"counter":counter,
        "target":aimed,"joint_damage":joint_damage,"broken":aimed if aimed == severed else -1,
        "message":_messages[action][intent]}
    turn += 1
    won = foe == 0
    done = won or hp == 0
    intent = enemy.pattern[turn % enemy.pattern.size()]
    return true
