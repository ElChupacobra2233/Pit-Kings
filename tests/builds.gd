# Run node tests/builds.cjs to supply the same commands to both implementations.
extends SceneTree

const Yard = preload("res://yard.gd")
var y := Yard.new()

func run(s: Array) -> bool:
    match s[0]:
        "restore":
            y.restore(s[1])
            return true
        "reload":
            var saved := y.dump()
            y = Yard.new()
            y.restore(JSON.parse_string(JSON.stringify(saved)))
            return y.dump() == saved
        "retire":
            y.retire()
            return true
        "alias":
            var old := y.dump()
            var copy := y.dump()
            y.restore(copy)
            copy.builds[0].fit[0] = 6
            copy.builds[0].paint = 5
            copy.fit[0] = 6
            return y.dump() == old
        "tamper":
            y.builds[0].fit[3] = 6
            return true
        "mount": return y.mount(int(s[1]),int(s[2]))
        "enter": return y.enter(int(s[1]))
        "brand": return y.brand(s[1],s[2])
        "store_build": return y.store_build(s[1])
        "load_build": return y.load_build(s[1])
    push_error("Unknown build command")
    return false

func assets() -> Dictionary:
    var snapshot := y.dump()
    for key in ["fit","callsign","paint","builds"]: snapshot.erase(key)
    return snapshot

func all_builds() -> bool:
    var owned := []
    for slot in 4: owned.append([true,true,true,true,true,true,true])
    y.restore({"seed":74,"rack":owned})
    var stock := assets()
    for i in 2401:
        var bay := i%3
        var paint := i%6
        var parts := []
        for slot in 4:
            var family := floori(i/pow(7,slot))%7
            if not y.mount(slot,family): return false
            parts.append(family)
        if not y.brand("rig-%d"%i,paint) or not y.store_build(bay): return false
        if not y.brand("",0) or not y.mount(0,0) or not y.load_build(bay): return false
        if y.fit != parts or y.callsign != "RIG-%d"%i or y.paint != paint: return false
    return assets() == stock

func _initialize():
    var args := OS.get_cmdline_user_args()
    if args.is_empty():
        printerr("Run node tests/builds.cjs to supply build operations.")
        quit(2)
        return
    var commands: Array = JSON.parse_string(args[0])
    for s in commands:
        var result := run(s)
        print("BUILD ",JSON.stringify([result,y.dump()]))
    if not all_builds():
        printerr("Preset sweep failed")
        quit(1)
        return
    quit()
