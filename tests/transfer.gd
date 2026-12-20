## Run via node tests/transfer.cjs. Only isolated, temporary player files.
extends SceneTree

const Transfer = preload("res://save_transfer.gd")
const Store = preload("res://profile_store.gd")
const Yard = preload("res://yard.gd")
const Tape = preload("res://tape.gd")
const Pit = preload("res://pit.gd")
var errors := 0

func check(ok, label: String) -> void:
    if ok: return
    printerr("Transfer check failed: ",label)
    errors+=1

func native_export() -> String:
    var y := Yard.new()
    y.restore({"cash":725,"seed":123})
    check(y.brand("Iron Ivy",4) and y.store_build(0) and y.enter(0),"Native preset and entry")
    var p := Pit.new()
    var t := Tape.new()
    check(p.start(0,0,y.fit) and t.start(p,y.paint,y.callsign) and p.aim(2),"Native recording")
    while not p.done and p.turn<40:
        check(p.act(3 if p.energy==3 and p.severed>=0 else (p.intent+2)%3) and t.record(p),"Native input")
    check(p.won and y.resolve_bout(p) and not y.resolve_bout(p),"One native settlement")
    var cfg := ConfigFile.new()
    cfg.set_value("iron","version",Store.VERSION)
    cfg.set_value("iron","yard",y.dump())
    cfg.set_value("iron","silent",true)
    cfg.set_value("iron","reduced",true)
    cfg.set_value("iron","job",0)
    cfg.set_value("film","last",t.dump())
    cfg.set_value("film","pinned",t.dump())
    var text := Transfer.encode(cfg)
    check(not text.is_empty(),"Encode native")
    cfg.set_value("iron","version",5)
    check(Transfer.encode(cfg).is_empty(),"Migrate before exporting")
    cfg.set_value("iron","version",Store.VERSION)
    cfg.set_value("iron","yard",y.dump().merged({"claim":999}))
    check(Transfer.encode(cfg).is_empty(),"No fabricated fields")
    return text

func _initialize() -> void:
    var file: String = OS.get_cmdline_user_args()[0]
    var cases: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(file))
    var path := ProjectSettings.globalize_path("user://transfer-%d-%d.cfg"%[OS.get_process_id(),Time.get_ticks_usec()])
    var store := Store.new()
    store.read(path,[])
    for text in cases.valid:
        var cfg := Transfer.decode(text)
        check(cfg!=null and Transfer.encode(cfg)==text,"Web to native, %d bytes"%text.length())
        if not cfg: continue
        check(store.write(path,cfg),"Commit validated native profile")
        check(Transfer.encode(store.read(path,[]))==text,"Preserve all values on disk")
    var prior := FileAccess.get_file_as_string(path)
    var backup := FileAccess.get_file_as_string(path+".bak")
    for i in cases.invalid.size():
        check(Transfer.decode(cases.invalid[i])==null,"Reject malformed fixture %d"%i)
    for data in [null,[],{},false,25]:
        check(Transfer.decode(data)==null,"Require text")
    var staged := Transfer.decode(cases.oldWire)
    check(staged!=null and Transfer.encode(staged)==cases.valid[0],"Migrate optional fields")
    check(FileAccess.get_file_as_string(path)==prior,"Cancellation protects primary")
    check(FileAccess.get_file_as_string(path+".bak")==backup,"Cancellation protects backup")
    var stale := Store.new()
    stale.read(path,[])
    check(store.write(path,Transfer.decode(cases.valid[2])),"Distinct local progress")
    var latest := FileAccess.get_file_as_string(path)
    check(not stale.write(path,staged),"Decline stale import confirmation")
    check(FileAccess.get_file_as_string(path)==latest,"Protect newer progress")
    check(FileAccess.get_file_as_string(path+".bak")==prior,"Protect previous profile")
    var stage := path+".tmp."+str(OS.get_process_id())
    check(DirAccess.make_dir_absolute(stage)==OK,"Induce write failure")
    check(not store.write(path,staged),"Failed import reported")
    check(FileAccess.get_file_as_string(path)==latest,"Failed import protects local progress")
    check(DirAccess.remove_absolute(stage)==OK,"Clear fault")
    check(store.write(path,staged),"Explicit retry")
    check(FileAccess.get_file_as_string(path+".bak")==latest,"Original kept on replacement")
    var local := FileAccess.open(path,FileAccess.WRITE)
    local.store_string("interrupted")
    local.close()
    var recovered := store.read(path,[])
    check(store.recovered and Transfer.encode(recovered)==cases.valid[2],"Fallback still restores prior yard")
    for f in [path,path+".bak"]: DirAccess.remove_absolute(f)
    print("TRANSFER ",native_export())
    quit(1 if errors else 0)
