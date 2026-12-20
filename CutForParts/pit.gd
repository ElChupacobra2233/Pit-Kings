## A turn is a single atomic exchange. The caller handles animation, unlocks and payments.
extends RefCounted

var cups: Array
var families: Array
var moves: Array
var _base: Array
var _bonuses: Array
var _messages: Array
var _joints: Dictionary
var _pairs: Array
var rules := 1
var trait_family := -1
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
    _pairs = data.pairs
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


# The first paired standard family in slot order wins. A matched head wins
# a 2+2 tie. Three or four of a kind still give one bonus.
func pair(build) -> Dictionary:
    if build is Array and _valid(build):
        for i in 3:
            var family := int(build[i])
            if family>=_pairs.size(): continue
            for other in range(i+1,4):
                if build[other]!=family: continue
                var rule: Dictionary = _pairs[family]
                return {"family":family,"slots":[i,other],"name":families[family],
                    "description":rule.description.replace("{n}",str(rule.value))}
    return {"family":-1,"slots":[],"name":"","description":""}


func start(index: int, fight: int, build: Array, version=1) -> bool:
    if index < 0 or index >= cups.size() or fight < 0 or fight >= cups[index].bouts.size(): return false
    if not _valid(build): return false
    if not (version is int or version is float) or (version!=1 and version!=2): return false
    rules = int(version)
    trait_family = pair(build).family if rules==2 else -1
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


func can_act(action) -> bool:
    return (not done and (action is int or action is float) and action>=0 and action<=3
        and action==int(action) and (action!=3 or energy==3))


func _can_aim(slot) -> bool:
    return (not done and (slot is int or slot is float)
        and (slot==1 or (severed==-1 and (slot==2 or slot==3))))


func aim(slot) -> bool:
    if not _can_aim(slot): return false
    target = int(slot)
    return true


func _wear_cost(action: int,counter: bool) -> int:
    if counter: return 0
    return _joints.overdrive_wear if action==3 else _joints.trade_wear


func _hit(move: int, power: int, guard: int, counter: bool) -> int:
    var strength := floori(power * 1.5) if move == 1 else power
    if counter: strength += 5 if move == 0 else 4
    return maxi(1, strength-guard)


# The ring and move previews share this calculation. Only act can change
# targeting, charge, part condition and turn state.
func preview(action,slot=target) -> Dictionary:
    if not can_act(action) or not _can_aim(slot):
        return {"enabled":false,"counter":false,"trait":-1,"absorbed":0,"refund":0,
            "damage":0,"taken":0,"joint":0,"charge":energy,"broken":-1,"condition":condition}
    var p := player_stats
    var e := enemy_stats
    var aimed := int(slot)
    var counter: bool = action==(intent+2)%3
    var damage := 0
    var taken := 0
    var block := 0
    var refund := 0
    if action==3:
        damage = maxi(1,p.power*2+6-e.guard)
        if trait_family==3 and last.get("broken",-1)==3: refund = _pairs[3].value
    elif counter:
        damage = _hit(action,p.power,e.guard,true)
        taken = maxi(0,floori(e.power*0.5)-p.guard)
        if ((trait_family==0 and aimed!=1) or (trait_family==1 and severed==2)
                or (trait_family==2 and severed!=-1 and energy==3)):
            block = _pairs[trait_family].value
    elif action!=intent:
        taken = _hit(intent,e.power,p.guard,true)
    elif action!=2:
        damage = _hit(action,p.power,e.guard,false)
        taken = _hit(intent,e.power,p.guard,false)
    var charge := refund if action==3 else mini(3,energy+(2 if counter else 1))
    var joint := 0 if aimed==1 else mini(durability[aimed],floori(damage*0.5))
    var broken := aimed if joint>0 and durability[aimed]==joint else -1
    var quality := condition
    if broken!=-1:
        quality = maxi(_joints.minimum,_joints.clean-_wear[aimed]-_wear_cost(action,counter))
    damage = mini(foe,damage-joint)
    if damage==foe: taken = 0 # The player lands first on ties.
    var loss := mini(hp,maxi(0,taken-block))
    var absorbed := mini(hp,taken)-loss
    return {"enabled":true,"counter":counter,"trait":trait_family if absorbed or refund else -1,
        "absorbed":absorbed,"refund":refund,"damage":damage,"taken":loss,"joint":joint,
        "charge":charge,"broken":broken,"condition":quality}


func act(action) -> bool:
    var r := preview(action)
    if not r.enabled: return false
    var aimed := target
    energy = r.charge
    foe -= r.damage
    hp -= r.taken
    if r.joint>0:
        durability[aimed] -= r.joint
        _wear[aimed] += _wear_cost(action,r.counter)
    # The opponent committed to this attack before the limb came off.
    if r.broken!=-1:
        severed = aimed
        condition = r.condition
        target = 1
        if aimed==2: enemy_stats.power = maxi(1,enemy_stats.power-penalty[aimed])
        else: enemy_stats.guard = maxi(0,enemy_stats.guard-penalty[aimed])
    last = {"action":int(action),"intent":intent,"dealt":r.damage,"taken":r.taken,
        "counter":r.counter,"target":aimed,"joint_damage":r.joint,"broken":r.broken,
        "trait":r.trait,"absorbed":r.absorbed,"refund":r.refund,
        "message":_messages[int(action)][intent]}
    turn += 1
    won = foe==0
    done = won or hp==0
    intent = enemy.pattern[turn%enemy.pattern.size()]
    return true
