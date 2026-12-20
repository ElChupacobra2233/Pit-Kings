## Cut for Parts. Fixed-step game rules and collision simulation.
## All coordinates use the 960×800 logical play field. Positions exposed to the
## renderer are Vector2 values. Physics keeps its own double-precision scalars
## so the same inputs follow the browser version's trajectories.
extends RefCounted

var rush: bool = false
var battle: int = -1
var core: int = -1
var shields: Array = []
var ghost: Array = []
var linked: int = 0
var jackpot: bool = false
var _queue: Array = []
var _timer: float = 0.0
var _state: int = 1

# Mirror the certified browser lanes. Four kick speeds, bumper x/y, hundredths
# of a radian, half-length, and the x/y pairs for the pegs in that half.
const RUSH_LANES := [
    [65,-140,-210,-281,274,542,-38,90,126,444,361,416,307,638],
    [-68,-21,-186,-281,315,548,-34,78,121,436,416,419,355,629],
    [-188,-140,-210,-246,252,533,-38,78,125,433,409,446,301,639],
    [65,-78,-272,-307,257,542,-41,73,121,464,362,440,411,622],
    [-110,24,-120,-155,331,538,-43,81,149,448,423,436,337,634],
    [-60,62,-272,-330,310,517,-42,84,132,414,396,418,374,623,201,621],
    [-150,-68,-253,-246,256,525,-40,82,147,433,373,421,347,623],
    [-150,-108,-272,-307,251,536,-42,85,135,454,419,437,370,635,188,639],
    [106,-108,-272,-246,278,545,-39,82,152,430,379,415,415,631],
    [106,62,-186,-225,196,504,24,86,133,434,408,444,410,622,138,597],
    [20,62,-135,-195,194,539,27,78,155,448,403,442,424,623],
    [-68,24,-253,-225,215,531,40,77,115,415,397,446,425,611,202,636],
    [65,24,-210,-225,195,509,57,74,152,422,377,442,390,636,194,628],
    [-60,-68,-272,-330,365,520,30,71,141,420,387,449,366,607,203,615],
    [-188,-140,-173,-246,211,554,26,70,163,428,352,429,426,606],
    [20,-176,-210,-281,193,500,44,66,161,421,388,416,380,626]
]
const PREFIXES := ["Quartz","Brass","Signal","Nova","Cinder","Copper","Rivet","Night","Arc","Iron","Delta","Blaze"]
const SUFFIXES := ["Fox","Rook","Lark","Bolt","Wasp","Moth","Crow","Lynx","Ox","Ram","Owl","Jack"]

# Armor IDs and launch kicks use the same six sockets as the campaign.
const TITAN_BOARDS := [
    {"name":"Crownjaw","shields":[1,4],"core":3,"trick":"Left bumper reverses.","target":280,
     "pegs":[[151,444],[381,446],[579,446],[809,444],[268,634],[692,634]],
     "bars":[[276,519,.4,92],[684,519,.4,92]],"launch":[-68,-250,175,-240,250,68]},
    {"name":"Stormbell","shields":[0,5],"core":2,"trick":"Both bumpers reverse.","target":255,
     "pegs":[[158,439],[436,412],[523,451],[773,438],[159,605],[330,634],[627,615],[794,637]],
     "bars":[[304,511,-.37,74],[677,534,.5,88]],"launch":[46,-100,232,125,186,-15]},
    {"name":"Kilnheart","shields":[2,4],"core":3,"trick":"Two furnace pins rise.","target":435,
     "pegs":[[142,481],[351,424],[642,459],[809,458],[311,645],[664,614]],
     "bars":[[338,490,.51,82],[696,521,.44,82]],"launch":[-68,-126,-211,185,255,63]}
]
const DUEL_SCRIPTS := [
    {"name":"Mara Voss","seeds":[14, 828, 126],"order":[1,3,5],"trick":"She banks the motor early."},
    {"name":"Otis Pike","seeds":[8, 23, 7350],"order":[2,4,3],"trick":"He saves a pulse for the motor."},
    {"name":"Vera Knox","seeds":[13, 30609, 1186],"order":[1,2,0],"trick":"She opens with a jackpot."}
]

var jobs: Array = []
var pulses: int = 1
var rescues: int = 0
var job: int = 0
var cuts: int = 3
var ready: bool = true
var field: float = 0.0
var direction: int = 0
var score: int = 0
var decided: bool = false
var done: bool = false
var won: bool = false
var settled: bool = false
var caught: Array = []
var caught_ids: Array = []
var needed: String = "Motor"
var captured: bool = false
var parts: Array = []
var balls: Array = []
var bars: Array = []
var pegs: Array = []
var events: Array = []
var cool: float = 0.0


func _init() -> void:
    jobs = JSON.parse_string(FileAccess.get_file_as_string("res://orders.json"))
    for contract in jobs:
        for key in ["machine", "deck", "rig", "relic", "target"]:
            contract[key] = int(contract[key])
    reset(0)


func _part(label: String, x: int, y: int, mx: int, my: int, value: int) -> Dictionary:
    return {
        "name": label, "p": Vector2(x, y), "mark": Vector2(mx, my),
        "alive": true, "value": value
    }


func _bar(x: float, y: float, angle: float, half: float, radius: float) -> Dictionary:
    return {"p": Vector2(x, y), "angle": angle, "half": half, "r": radius}


func _event(kind: String, point: Vector2, text: String = "") -> void:
    events.append({"kind": kind, "p": point, "text": text})


func _roll(limit: int) -> int:
    _state = (_state * 48271) % 2147483647
    return _state % limit


func rush_reset(seed_value: int, rank: int = 1, expansion: int = 0, laser: int = 0, magnet: int = 0, sorter: int = 0) -> void:
    _state = (absi(seed_value) % 2147483646) + 1
    var tier := clampi(rank, 1, 10) - 1
    var base := 100 + 20 * tier
    var rate := base + 25 * clampi(expansion, 0, 3)
    var title: String = PREFIXES[_roll(12)]
    title += " " + SUFFIXES[_roll(12)]
    var models := []
    for i in 6:
        models.append(_roll(4))
    if models.all(func(n): return n == models[2]):
        models[0] = (models[2] + 1) % 4
    var joints := [0, 1, 2, 3, 4, 5]
    var fuse: int = joints.pop_at(_roll(6))
    var links := []
    for size in [5, 4]:
        links.append(joints.pop_at(_roll(size)))
    var pin_list := []
    var bar_list := []
    var launch := [0, 0, 0, 0, 0, 0]
    var reverse := _roll(2)
    for i in 2:
        var lane: Array = RUSH_LANES[_roll(RUSH_LANES.size())]
        var mirror := -1 if i else 1
        var angle: float = lane[6] * mirror * (-1 if _roll(100) < 33 + 4 * tier else 1) / 100.0
        bar_list.append([960 - lane[4] if i else lane[4], lane[5], angle, lane[7]])
        for k in range(8, lane.size(), 2):
            pin_list.append([960 - lane[k] if i else lane[k], lane[k+1]])
        var middle := 2 if i == reverse else 3
        launch[5 if i else 0] = mirror * lane[0]
        launch[4 if i else 1] = mirror * lane[1]
        launch[middle] = mirror * lane[middle]
    var target := roundi((220 + 21 * tier) * base / 100.0)
    var prize := roundi((110 + 15 * tier) * rate / 100.0)
    var contract := {
        "name": title, "story": "Cut the fuse to drop three parts. Catch the full chain for a bonus.",
        "goal": "Bank $%d" % target, "needed": "", "target": target, "machine": models[2],
        "deck": 0, "rig": 9, "relic": -1, "models": models, "fuse": fuse, "links": links,
        "rate": rate, "prize": prize, "pegs": pin_list, "bars": bar_list, "launch": launch
    }
    if jobs.size() == 18:
        jobs.append(contract)
    else:
        jobs[18] = contract
    reset(18, laser, magnet, sorter)


func battle_reset(index: int, laser: int = 0, magnet: int = 0, sorter: int = 0, clears: int = 0) -> bool:
    if index < 0 or index > 5 or clears < 0:
        return false
    if index < 3:
        var b: Dictionary = TITAN_BOARDS[index].duplicate(true)
        b.merge({
            "battle":index, "story":b.trick, "goal":"Catch the core", "needed":"Head" if b.core == 2 else "Motor",
            "machine":index, "deck":0, "rig":9, "relic":-1, "models":[index,index,index,index,index,index],
            "fuse":-1, "links":[], "rate":100, "prize":0
        })
        if jobs.size() == 18:
            jobs.append(b)
        else:
            jobs[18] = b
    else:
        # Play the owner's inputs with starter tools, then rewind the same layout.
        var rival: Dictionary = DUEL_SCRIPTS[index-3]
        var totals := []
        # Wins advance the board. A retry replays the same challenge.
        var board: int = clears % rival.seeds.size()
        rush_reset(rival.seeds[board])
        if index != 3:
            toggle(index-4)
        for i in 3:
            cut(rival.order[i])
            for n in 660:
                if balls.is_empty(): break
                if index == 4 and i == 2 and n == 36: pulse(1)
                step(1.0 / 120.0)
            totals.append(score)
        jobs[18].merge({
            "battle":index, "name":rival.name, "story":rival.trick, "trick":rival.trick,
            "board":board+1, "goal":"Beat $%d" % totals[2], "ghost":totals, "target":totals[2]+1
        }, true)
    reset(18, laser, magnet, sorter)
    return true


func reset(job_index: int, laser: int = 0, magnet: int = 0, sorter: int = 0) -> void:
    if job_index != 18 and jobs.size() > 18:
        jobs.resize(18)
    job = job_index
    battle = jobs[job].get("battle", -1)
    core = jobs[job].get("core", -1)
    shields = jobs[job].get("shields", []).duplicate()
    ghost = jobs[job].get("ghost", []).duplicate()
    rush = job == 18
    linked = 0
    jackpot = false
    _queue = []
    _timer = 0.0
    cuts = 3 + clampi(laser, 0, 3)
    pulses = 1 + clampi(magnet, 0, 3)
    rescues = clampi(sorter, 0, 3)
    ready = true
    field = 0.0
    direction = 0
    score = 0
    decided = false
    done = false
    won = false
    settled = false
    captured = rush and core < 0
    caught = []
    caught_ids = []
    events = []
    balls = []
    needed = jobs[job].needed
    cool = 0.0
    parts = [
        _part("Claw", 293, 325, 289, 283, 60),
        _part("Arm", 305, 206, 340, 174, 95),
        _part("Head", 480, 114, 540, 146, 150),
        _part("Motor", 480, 278, 480, 326, 200),
        _part("Arm", 655, 206, 620, 174, 95),
        _part("Claw", 667, 325, 671, 283, 60),
    ]
    if rush:
        for p in parts:
            p.value = roundi(p.value * jobs[job].rate / 100.0)
    pegs = []
    for peg in jobs[job].pegs:
        pegs.append(Vector2(peg[0], peg[1]))
    bars = []
    for bar in jobs[job].bars:
        bars.append(_bar(bar[0], bar[1], bar[2], bar[3], 15.0))


func toggle(i: int) -> bool:
    if done or i < 0 or i >= bars.size():
        return false
    bars[i].angle = -bars[i].angle
    _event("toggle", bars[i].p)
    return true


func pulse(dir: int) -> bool:
    if done or balls.is_empty() or not ready or (dir != -1 and dir != 1):
        return false
    if not balls.any(func(b): return b.sorting == null):
        return false
    pulses -= 1
    ready = pulses > 0
    field = 0.7
    direction = dir
    _event("pulse", Vector2(100 if dir < 0 else 860, 570))
    return true


# Fuse links are committed to dropping even while they are still on screen.
# Locked cores stay selectable so the player can inspect their armor.
func selectable(i: int) -> bool:
    return not done and cuts > 0 and i >= 0 and i < parts.size() and parts[i].alive and i not in _queue


func cut(i: int) -> bool:
    if not selectable(i): return false
    if i == core and shields.any(func(k): return parts[k].alive):
        _event("toggle", parts[i].mark, "CORE LOCKED")
        return false
    cuts -= 1
    var ignite: bool = rush and jobs[job].fuse == i
    if ignite:
        for k in jobs[job].links:
            if parts[k].alive:
                _queue.append(k)
        _timer = 0.2
    _drop(i, ignite, "cut")
    if i in shields and shields.all(func(k): return not parts[k].alive):
        if battle == 2:
            pegs.append_array([Vector2(424, 570), Vector2(536, 570)])
        else:
            for k in (battle+1):
                bars[k].angle *= -1.0
        _event("unlock", parts[core].mark, "CORE EXPOSED")
    return true


func _drop(i: int, chain: bool, kind: String) -> void:
    var part: Dictionary = parts[i]
    part.alive = false
    var link := 0 if i == 1 else (5 if i == 4 else -1)
    var combo: bool = not rush and link >= 0 and parts[link].alive
    if combo:
        parts[link].alive = false
    var side := signf(part.p.x - 480.0)
    var bias := int(parts[1].alive) - int(parts[4].alive)
    var dx := side * (69 if combo else (18 if part.name == "Claw" else -24))
    if side == 0.0:
        dx = bias * (134 if i == 2 else 114)
    if rush:
        dx = jobs[job].launch[i]
    var pos: Vector2 = part.p + Vector2(0, 36 if combo else 0)
    balls.append({
        "id": i, "p": pos, "x": pos.x, "y": pos.y, "vx": dx, "vy": 6.0,
        "chain": chain, "combo": combo, "value": 105 if combo else part.value,
        "angle": 0.0, "spin": side * 1.7 if side != 0.0 else 1.05,
        "age": 0.0, "r": 46 if combo else (42 if i == 2 else 34), "cool": 0.0, "sorting": null,
    })
    _event(kind, part.mark)


func _collide(b: Dictionary, cx: float, cy: float, radius: float) -> void:
    var x: float = b.x - cx
    var y: float = b.y - cy
    var d := sqrt(x * x + y * y)
    var overlap: float = b.r + radius - d
    if overlap <= 0.0 or d < 0.0001:
        return
    x /= d
    y /= d
    b.x += x * overlap
    b.y += y * overlap
    var dot: float = x * b.vx + y * b.vy
    if dot < 0.0:
        b.vx -= 1.42 * dot * x
        b.vy -= 1.42 * dot * y
        b.spin += x * 1.8
        if dot < -90.0 and b.cool <= 0.0:
            _event("hit", Vector2(cx, cy))
            b.cool = 0.13


func step(dt: float) -> void:
    if done:
        return
    if not _queue.is_empty():
        _timer -= dt
        while not _queue.is_empty() and _timer < 1e-9:
            _timer += 0.2
            _drop(_queue.pop_front(), true, "chain")
    field = maxf(0.0, field - dt)
    for i in range(balls.size() - 1, -1, -1):
        var b: Dictionary = balls[i]
        b.age += dt
        b.cool -= dt
        b.angle += b.spin * dt
        if b.sorting != null:
            var path: Dictionary = b.sorting
            path.t = minf(1.0, path.t + dt / 0.24)
            b.x = path.x + (path.end - path.x) * path.t
            b.y = path.y + (708 - path.y) * path.t - 145 * path.t * (1 - path.t)
        else:
            b.vy += dt * 668
            if field > 0.0:
                var tx := 142 if direction < 0 else 818
                b.vx += dt * clampf((tx - b.x) * 16 - b.vx * 3, -2100.0, 2100.0)
                b.vy -= dt * 455
            b.vx = clampf(b.vx, -615.0, 615.0)
            b.vy = clampf(b.vy, -490.0, 760.0)
            b.x += b.vx * dt
            b.y += b.vy * dt
            var edge: float = 40 + b.r
            if b.x < edge or b.x > 960 - edge:
                b.x = clampf(b.x, edge, 960 - edge)
                b.vx *= -0.48
                b.spin *= -0.65
            # A jammed part eventually drops cleanly through the play field.
            if b.age < 3.65:
                for peg in pegs:
                    _collide(b, peg.x, peg.y, 14.0)
                for bar in bars:
                    var ca := cos(bar.angle)
                    var sa := sin(bar.angle)
                    var t := clampf((b.x - bar.p.x) * ca + (b.y - bar.p.y) * sa, -bar.half, bar.half)
                    _collide(b, bar.p.x + t * ca, bar.p.y + t * sa, bar.r)
            # Use a separate charge only if the current trajectory ends in the shredder.
            if rescues > 0 and b.y > 666 and b.x >= 360 and b.x <= 600 and b.vy > 0:
                var landing: float = b.x + b.vx * maxf(0.0, 708 - b.y) / b.vy
                if landing >= 360 and landing <= 600:
                    rescues -= 1
                    b.sorting = {"x": b.x, "y": b.y, "end": 238 if b.x <= 480 else 722, "t": 0.0}
                    b.p = Vector2(b.x, b.y)
                    _event("pulse", b.p, "AUTO SORT")
                    continue
        b.p = Vector2(b.x, b.y)
        var landed: bool = b.sorting.t >= 1.0 if b.sorting != null else (b.y >= 708.0 or b.age >= 5.0)
        if landed:
            balls.remove_at(i)
            var part_name: String = parts[b.id].name
            var label := part_name.to_upper()
            if part_name == "Head":
                label = ["HEAD", "TURBINE", "STACKS"][jobs[job].deck]
            if b.x < 360.0 or b.x > 600.0:
                score += b.value
                caught.append(part_name)
                # Keep both sockets when a complete assembly reaches the bin.
                caught_ids.append(b.id)
                if b.combo: caught_ids.append(0 if b.id == 1 else 5)
                if part_name == needed:
                    captured = true
                _event("bank", b.p, "+$%d %s" % [b.value, label])
                if b.chain:
                    linked += 1
                    if linked == 3 and not jackpot:
                        jackpot = true
                        var prize: int = jobs[job].prize
                        score += prize
                        _event("jackpot", Vector2(480, 425), "JACKPOT +$%d" % prize)
            else:
                _event("crunch", b.p, label + " LOST")
    if _queue.is_empty() and balls.is_empty() and (cuts == 0 or not parts.any(func(p): return p.alive)):
        # At the last landing the result is final. Only the announcement waits.
        if not decided:
            decided = true
            won = captured and score >= jobs[job].target
        cool += dt
        if cool >= 0.84:
            done = true
            _event("win" if won else "miss", Vector2(480, 400))
