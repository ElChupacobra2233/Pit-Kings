# Run alone for the six starter routes, or from node tests/battle.cjs to check both ports.
extends SceneTree

const Rig = preload("res://rig.gd")
const DT := 1.0/120.0
const PAYOUT := [390,270,445,710,710,710]
const SCORES := [[95,295,355],[150,245,445],[360,510,570]]
var errors := 0

func check(valid: bool, message: String):
    if valid: return
    if errors < 10: printerr(message)
    errors += 1

func route(r,recipe,which):
    for side in recipe.flips: r.toggle(int(side))
    for n in recipe.order.size():
        check(r.cut(int(recipe.order[n])),"Cut failed")
        for t in 660:
            if r.balls.is_empty(): break
            if recipe.pulse and n == int(recipe.pulse[0]) and t == int(recipe.pulse[1]):
                check(r.pulse(int(recipe.pulse[2])),"Pulse failed")
            r.step(DT)
    for t in 125: r.step(DT)
    check(r.done and r.won and r.score==PAYOUT[which],"Unsolved challenge %d"%which)
    check(r.events.filter(func(e): return e.kind=="win").size()==1,"Win must trigger once")

func _initialize():
    var r=Rig.new()
    var routes=JSON.parse_string(FileAccess.get_file_as_string("res://../tests/duels.json"))
    if not routes:
        printerr("Missing tests/duels.json")
        quit(1)
        return
    var trace=OS.get_cmdline_user_args().has("--trace")
    for i in 6:
        check(r.battle_reset(i),"Rejected contract")
        check(r.job==18 and r.rush and i==r.battle and r.events.is_empty(),"Unexpected initial state")
        if i<3:
            check(r.core>=0 and not r.captured and r.ghost.is_empty(),"Unexpected lock state")
            check(not r.cut(r.core) and r.cuts==3 and r.events.back().text=="CORE LOCKED","Core leaked")
        else:
            check(r.captured and r.core<0 and r.shields.is_empty(),"Unexpected rival core")
            check(r.ghost==SCORES[i-3] and r.jobs[18].target==r.ghost[2]+1,"Wrong ghost total")
        route(r,routes[i],i)
        if i<3:
            check(not r.jackpot and r.events.filter(func(e):return e.kind=="unlock").size()==1,"Shield unlock")
        else:
            check(r.jackpot,"Missing jackpot")
        if not trace: continue
        for n in 24:
            var tier:=n/6
            r.battle_reset(i,tier,tier,tier)
            var j=r.jobs[18]
            if n&1: r.toggle(0)
            if n&2: r.toggle(1)
            var order=routes[i].order.duplicate() if n%3 else [0,1,2,3,4,5]
            order.append_array([0,1,2,3,4,5])
            var t:=0
            while not r.done and t<1500:
                if t%33==0 and r.cuts:
                    while order and not r.cut(int(order.pop_front())): pass
                if t==52 and n%2==0: r.pulse(-1)
                if t==103 and n%3==1: r.pulse(1)
                if t==135 and n%5==2: r.toggle(0)
                if t==165 and n%7==0: r.pulse(-1)
                r.step(DT)
                t+=1
            check(r.done and (r.cuts==0 or not r.parts.any(func(a): return a.alive)),"Unfinished challenge")
            var report=[]
            for e in r.events:
                if e.kind!="hit": report.append([e.kind,e.text])
            print(JSON.stringify([i,n,j.name,j.trick,j.target,j.models,r.ghost,r.shields,r.core,t,
                r.score,r.caught,r.won,r.captured,r.jackpot,r.pulses,r.rescues,r.pegs.size(),report]))
    r.rush_reset(1)
    check(r.battle==-1 and r.core<0 and r.shields.is_empty() and r.ghost.is_empty(),"Ghost leaked")
    r.battle_reset(1)
    r.reset(0)
    check(r.jobs.size()==18 and r.battle==-1 and r.core<0 and not r.captured,"Boss leaked")
    print("Six native Night Market challenges, %d failures."%errors)
    quit(1 if errors else 0)
