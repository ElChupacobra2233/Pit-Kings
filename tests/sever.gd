# Native counterpart to tests/sever.cjs. Run directly or with -- --trace.
extends SceneTree

const Pit = preload("res://pit.gd")
var errors := 0

func check(ok: bool, message: String):
    if ok: return
    if errors < 10: printerr(message)
    errors += 1

func _initialize():
    var p = Pit.new()
    var trace = OS.get_cmdline_user_args().has("--trace")
    check(not p.aim(2),"Target before a bout")
    check(p.start(0,0,[0,0,0,0]) and p.aim(2.0),"Fresh arm target from JSON")
    for slot in [-1,0,4,2.5,"2",null,true,NAN,INF]:
        check(not p.aim(slot),"Invalid target")
    check(not p.act(3) and p.turn==0 and p.target==2,"Illegal move changed aim")
    check(p.act(0) and p.act(2) and p.durability==[0,0,2,14],"Arm damage")
    check(p.integrity_max==[0,0,18,14] and p.enemy_stats.power==16,"Partial joint penalty")
    check(p.act(1) and p.condition==90 and p.enemy_stats.power==10,"Clean sever")
    check(p.last.broken==2 and p.last.taken==4 and p.last.dealt==22,"Damage on sever turn")
    check(p.target==1 and not p.aim(2) and not p.aim(3),"Second sever")
    check(p.act(3) and p.act(0) and p.last.taken==1 and p.last.broken==-1,"Persistent penalty")
    check(p.act(1) and p.won and not p.aim(1),"Knockout lock")
    check(p.start(0,0,[0,0,0,0]) and p.target==1 and p.condition==0 and p.severed==-1,"Reset")
    check(p.aim(2) and p.act(1) and p.act(0) and p.act(2) and p.act(3) and p.condition==20,"Wear floor")
    check(p.start(0,0,[0,0,0,0]) and p.aim(2) and p.act(0) and p.aim(1),"Late cut setup")
    for action in [2,3,2,0]: check(p.act(action),"Late cut sequence")
    check(p.aim(2) and p.act(3) and p.won and p.last.broken==2 and p.condition==50,"Sever on knockout")
    for id in 2401:
        var build = [id%7,(id/7)%7,(id/49)%7,(id/343)%7]
        var results = [id]
        for slot in [2,3]:
            for i in 9:
                check(p.start(i/3,i%3,build) and p.aim(slot),"Aim")
                var broken := 0
                while not p.done and p.turn<64:
                    if not p.act(3 if p.energy==3 else (p.intent+2)%3):
                        check(false,"Rejected counter")
                        break
                    if p.last.broken!=-1:
                        check(broken==0 and p.last.broken==slot and p.durability[slot]==0,"Break event")
                        broken=p.turn
                check(p.done and broken>0 and p.severed==slot and p.condition in [50,90],"Target outcome")
                if i<6 or build.all(func(n):return n>=4): check(p.won,"Target balance")
                results.append([p.turn,p.hp,p.foe,broken,p.severed,p.condition])
        if trace: print("SEVER "+JSON.stringify(results))
    for i in 9:
        for mode in 8:
            var logdata = [2401+i*8+mode]
            check(p.start(i/3,i%3,[3,1,2,0]),"Mixed bout")
            while not p.done and p.turn<64:
                var t = 2+mode%2
                var a = (p.intent+2)%3
                if mode<2: t=1+(mode+p.turn)%3
                if mode in [2,3]: a=p.intent
                if mode in [4,5]: a=p.turn%3
                if p.energy==3:
                    a=3
                    if mode>=6: t=1
                var aimed = p.aim(t)
                var target = p.target
                if not p.act(a):
                    check(false,"Rejected attack")
                    break
                var l = p.last
                check(l.target==target,"Aim changed before impact")
                logdata.append([aimed,p.target,p.hp,p.foe,p.energy,p.durability.duplicate(),p.severed,p.condition,
                    p.enemy_stats.power,p.enemy_stats.guard,l.target,l.broken,l.joint_damage,l.dealt,l.taken])
            check(p.done,"Unfinished bout")
            if trace: print("SEVER "+JSON.stringify(logdata))
    print("Native severing tests: 43,218 target outcomes, 72 mixed sequences. %d failures."%errors)
    quit(1 if errors else 0)
