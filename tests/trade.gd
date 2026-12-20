# Run node tests/trade.cjs to send the deterministic transaction list.
extends SceneTree

const Rig = preload("res://rig.gd")
const Yard = preload("res://yard.gd")
const Pit = preload("res://pit.gd")
var rigs := [Rig.new(),Rig.new()]
var y := Yard.new()
var pit := Pit.new()

func fight(target: int, clean: bool) -> bool:
    if not pit.start(y.tier,y.bout,y.fit) or not pit.aim(target): return false
    while not pit.done and pit.turn < 64:
        var burst := pit.energy == 3 and (not clean or pit.target == 1)
        if not pit.act(3 if burst else (pit.intent+2)%3): return false
    return y.resolve_bout(pit)

func check_prices() -> Array:
    var owned := []
    for slot in 4: owned.append([true,true,true,true,true,true,true])
    var grid := []
    var yard := Yard.new()
    for family in 7:
        for slot in [2,3]:
            for health in range(1,101):
                var part := {"id":1,"slot":slot,"family":family,"condition":health,"rarity":9,"fresh":false}
                yard.restore({"seed":74,"cash":999,"rack":owned,"spares":[part]})
                var q := yard.quote(1)
                if yard.repair(1) != (health < 100): return []
                if yard.repair(1) or not yard.sell(1) or yard.sell(1): return []
                grid.append([q.buyer,q.price,q.cost,q.restored,yard.cash])
    return grid

func run(s: Array):
    match s[0]:
        "restore":
            y.restore(s[1])
            return true
        "reload":
            var saved := y.dump()
            y = Yard.new()
            y.restore(JSON.parse_string(JSON.stringify(saved)))
            return y.dump() == saved
        "fight": return fight(int(s[1]),s[2])
        "duplicate": return y.resolve_bout(pit)
        "retire":
            y.retire()
            return true
        "enter": return y.enter(int(s[1]))
        "mount": return y.mount(int(s[1]),int(s[2]))
        "quote": return y.quote(int(s[1]))
        "repair": return y.repair(int(s[1]))
        "sell": return y.sell(int(s[1]))
        "boss":
            var rig = rigs[int(s[1])]
            if not rig.battle_reset(0): return false
            for id in [1,4,3]:
                if not rig.cut(id): return false
                for i in 700: rig.step(1.0/120.0)
            return y.finish(rig)
        "duel":
            var id := int(s[1])
            var r = rigs[0]
            if not r.battle_reset(id,0,0,0,y.wins[id]): return []
            for side in s[2].flips:
                if not r.toggle(int(side)): return []
            for part in s[2].order:
                if not r.cut(int(part)): return []
                for tick in 36: r.step(1.0/120.0)
            for tick in 800:
                if r.done: break
                r.step(1.0/120.0)
            if not r.done: return []
            return [y.finish(r),r.jobs[18].board,r.ghost,r.score,y.paid]
        "replay": return y.finish(rigs[int(s[1])])
        "grid": return check_prices()
    push_error("Unknown trade command")
    return null

func _initialize():
    var args := OS.get_cmdline_user_args()
    if args.is_empty():
        printerr("Run node tests/trade.cjs to supply a transaction list.")
        quit(2)
        return
    var commands: Array = JSON.parse_string(args[0])
    for s in commands:
        var result = run(s)
        print("TRADE ",JSON.stringify([result,y.dump(),y.recovery,y.fresh]))
    quit()
