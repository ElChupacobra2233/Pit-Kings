# From the project root run node tests/garage.cjs for snapshot parity, or
# godot --headless --path CutForParts --script ../tests/garage.gd alone.
extends SceneTree
const Rig = preload("res://rig.gd")
const Yard = preload("res://yard.gd")
const Pit = preload("res://pit.gd")
var rig := Rig.new()
var y := Yard.new()
var pit := Pit.new()
var errors := 0
var trace := OS.get_cmdline_user_args().has("--trace")

func check(valid:bool, label:String):
    if valid: return
    if errors<10: printerr(label)
    errors+=1

func known() -> int:
    var total := 0
    for slot in y.rack: total += slot.count(true)
    return total

func reload_profile():
    var saved := y.dump()
    y = Yard.new()
    y.restore(JSON.parse_string(JSON.stringify(saved)))
    check(y.dump()==saved and y.fresh.is_empty(), "Save round trip")

func cut(order:Array, pulse:Array=[]):
    for i in order.size():
        if not rig.cut(int(order[i])): continue
        for frame in 730:
            if rig.done: break
            if pulse and int(pulse[0])==i and frame==int(pulse[1]): check(rig.pulse(int(pulse[2])), "Pulse")
            rig.step(1.0/120.0)
    check(rig.done, "Shift stalled")

func bank():
    var owned := known()
    var before := y.cash
    check(rig.won and y.finish(rig), "Shift failed")
    check(known()==owned+y.fresh.size(), "Duplicate collection")
    var after := y.dump()
    check(not y.finish(rig) and y.dump()==after, "Duplicate payment")
    if y.pending!=-1:
        check(not y.enter(0) and not y.mount(0,0), "Claim must be settled")
        check(y.resolve(not y.installed[y.pending]), "Claim")
    check(y.cash>before,"No payment")
    if trace: print("TRACE ",JSON.stringify([rig.caught_ids,y.fresh,y.cash,y.rack]))

func fight(win:bool):
    for i in 80:
        if pit.done: break
        var move := (3 if pit.energy==3 else (pit.intent+2)%3) if win else (pit.intent+1)%3
        check(pit.act(move),"Illegal move")
    check(pit.done and pit.won==win, "Unexpected bout result")

func _initialize():
    y.restore({"seed":74})
    check(known()==6 and y.fit==[0,0,0,0],"Starter kit")
    check(y.mount(0,3) and y.mount(2,1),"Starter extras")
    check(not y.mount(3,3) and not y.mount(-1,0) and not y.mount(4,0) and not y.mount(0,7),"Locked/invalid parts")
    reload_profile()
    check(not y.enter(-1) and not y.enter(1) and not y.enter(3),"Locked/invalid cup")
    check(y.enter(0) and not y.enter(0) and not y.mount(0,0),"Cup lock")
    for args in [[1,0,y.fit],[0,1,y.fit],[0,0,[0,0,0,0]]]:
        check(pit.start(args[0],args[1],args[2]),"Setup")
        fight(true)
        check(not y.resolve_bout(pit),"Wrong cup/bout/parts accepted")
    check(pit.start(0,0,y.fit) and not y.resolve_bout(pit),"Premature settlement")
    fight(false)
    check(y.resolve_bout(pit) and y.tier==-1 and y.bout==0 and y.cash==0,"Loss reset")
    check(y.enter(0) and not y.resolve_bout(pit),"Replay after loss")
    y.retire()
    check(y.tier==-1 and y.bout==0,"Retirement")
    check(pit.start(0,0,y.fit),"Setup")
    fight(true)
    check(not y.resolve_bout(pit),"Payment outside cup")
    var routes = JSON.parse_string(FileAccess.get_file_as_string("res://../tests/routes.json"))
    for i in 18:
        rig.reset(i)
        var route=routes[i]
        for side in route.flips: rig.toggle(int(side))
        cut(route.order,route.pulse)
        bank()
        if i==3: check(y.fresh==[[3,1],[0,1]],"Combo failed to release claw")
    check(y.complete(),"Incomplete story")
    for i in 3: check(y.buy(i) and y.buy(i),"Buy equipment")
    var boss := [[1,4,3,2,0],[0,5,2,3,1],[2,4,3,0,1]]
    for i in 9:
        var gear := y.loadout()
        if i<6: check(rig.battle_reset(i,gear[0],gear[1],gear[2]),"Contract")
        else: rig.rush_reset(y.seed,y.rank,y.expansion,gear[0],gear[1],gear[2])
        if i==1: rig.toggle(1)
        cut(boss[i] if i<3 else [rig.jobs[18].fuse,3,2,1,4,0,5])
        bank()
        if i<3:
            check(y.fresh.size()==4,"Missing boss parts")
            for pair in y.fresh: check(pair[1]==i+4,"Wrong boss family")
    check(known()==28,"Incomplete rack")
    check(rig.battle_reset(0),"Boss reset")
    cut([0,2,5])
    check(not rig.won and not y.finish(rig) and y.fresh.is_empty(),"Parts on loss")
    for i in 4: check(y.mount(i,[4,6,6,6][i]),"Custom build")
    for i in 3:
        check(y.cup_open(i) and y.enter(i),"Cup entry")
        var before := y.cash
        for j in 3:
            reload_profile()
            check(y.tier==i and y.bout==j,"Progress restoration")
            check(not y.mount(0,0) and pit.start(i,j,y.fit),"Equipment lock")
            fight(true)
            check(y.resolve_bout(pit) and not y.resolve_bout(pit),"Bout settlement")
            check(y.cash==before+(pit.cups[i].prize if j==2 else 0),"Prize amount")
            if trace: print("TRACE ",JSON.stringify([pit.cup,pit.bout,pit.turn,y.tier,y.bout,y.cups,y.cash]))
    check(y.cups==[1,1,1],"Trophy counts")
    reload_profile()
    var copy := y.dump()
    copy.fit[0]=0
    copy.rack[0][4]=false
    copy.cups[0]=0
    check(y.rack[0][4] and y.fit[0]==4 and y.cups[0]==1,"Snapshot aliases")
    y.restore({"rack":[null,{},false,[false,"yes",1]],"fit":[-1,100,null,1],"tier":1,"bout":7,"cups":[-1,1,1]})
    check(y.fit==[0,0,0,0] and y.cups==[0,0,0] and y.tier==-1 and known()==6,"Invalid profile")
    y.restore({"wins":[1,1,1],"cleared":[true,true,true,true],"cash":862})
    check(y.cash==862 and y.rack[0][1] and y.rack[1][4] and y.rack[0][5] and y.rack[1][6],"Migration")
    check(not y.rack[0][4] and not y.rack[3][1],"Unproven optional catches")
    print("Garage inventory and tournament tests. %d failures."%errors)
    quit(1 if errors else 0)
