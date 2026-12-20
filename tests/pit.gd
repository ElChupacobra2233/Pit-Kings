# Run on its own or as the native side of node tests/pit.cjs.
extends SceneTree

const Pit = preload("res://pit.gd")
var errors := 0

func check(valid: bool, message: String):
    if valid: return
    if errors < 10: printerr(message)
    errors += 1

func _initialize():
    var p=Pit.new()
    var trace=OS.get_cmdline_user_args().has("--trace")
    check(p.can_start(0) and not p.can_start(1,[0,0,0]) and not p.can_start(2,[true,false,false]),"Locked cup")
    check(p.can_start(2,[1,2,0]) and p.can_start(1,[true,false,false]),"Earned access")
    check(not p.start(3,0,[0,0,0,0]) and not p.start(0,-1,[0,0,0,0]),"Bad cup or bout")
    check(not p.start(0,0,[0,0,0,7]) and not p.start(0,0,[1]) and not p.act(0),"Bad build or pregame action")
    var build=[0,0,0,0]
    check(p.start(0,0,build),"Fresh start")
    build[0]=1
    check(p.parts[0]==0 and not p.can_act(3) and not p.act(3) and p.turn==0,"Early ultimate or shared build")
    check(p.hp==100 and p.enemy_stats.hp==100,"Initial stats")
    for a in [0,2,3,2,0]:
        check(p.act(a),"Starter action")
    check(p.won and p.done and p.hp==88 and p.foe==0 and not p.act(0),"Final knockout")
    p.settled=true
    var old=p.parts
    p.start(0,1,[0,0,0,0])
    check(not p.settled and not is_same(old,p.parts) and p.hp==100 and p.energy==0 and p.last.is_empty(),"New bout must restore all resources")
    var solved:=0
    for id in 2401:
        var units=[id%7,(id/7)%7,(id/49)%7,(id/343)%7]
        var s=p.stats(units)
        var outcome=[id,s.hp,s.power,s.guard]
        for i in 9:
            p.start(i/3,i%3,units)
            while not p.done and p.turn < 64:
                var a:int=3 if p.energy==3 else (p.intent+2)%3
                p.act(a)
            check(p.done,"Unfinished bout")
            if p.won: solved+=1
            if i<3: check(p.won,"Starter cup must reward correct reads")
            if id==0 and i>=6: check(not p.won,"Miner too powerful")
            if units.all(func(n):return n>=4): check(p.won,"Boss equipment must clear each cup")
            outcome.append([p.turn,p.hp,p.foe])
        if trace: print(JSON.stringify(outcome))
    # Compare exchange details, including bad guesses and missed chances to use Overdrive.
    for i in 9:
        for mode in 6:
            p.start(i/3,i%3,[5,1,3,2])
            var logdata=[2401+i*6+mode,p.enemy.name,p.enemy.parts,p.enemy_stats.hp,p.enemy_stats.power,p.enemy_stats.guard]
            while not p.done and p.turn<64:
                var a:int=mode%3
                if mode==3: a=(p.intent+2)%3
                if mode==4: a=p.intent
                if mode==5: a=(p.intent+1)%3
                if p.energy==3 and mode>=3: a=3
                if not p.act(a):
                    check(false,"Rejected legal move")
                    break
                var last=p.last
                logdata.append([last.action,last.intent,last.dealt,last.taken,last.counter,last.message,p.hp,p.foe,p.energy,p.intent,p.done,p.won])
            check(p.done,"Unfinished alternate strategy")
            if trace: print(JSON.stringify(logdata))
    print("Native Pit Kings tests: %d scripted wins over 21,609 bouts. %d failures."%[solved,errors])
    quit(1 if errors else 0)
