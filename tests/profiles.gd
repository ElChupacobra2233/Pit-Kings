# Run via node tests/profiles.cjs or directly with Godot --headless.
extends SceneTree

const Store = preload("res://profile_store.gd")
const Yard = preload("res://yard.gd")
var path := "user://profile-test-%d-%d.cfg" % [OS.get_process_id(),Time.get_ticks_usec()]
var errors := 0

func check(ok: bool, label: String):
	if ok: return
	printerr("Profile check failed: ", label)
	errors += 1

func put(file: String, raw: String):
	var out := FileAccess.open(file,FileAccess.WRITE)
	check(out != null and out.store_string(raw),"Prepare profile fixture")
	if out: out.close()

func balance(profile: ConfigFile) -> int:
	return profile.get_value("iron","yard",{}).get("cash",-1)

func change(profile: ConfigFile, cash: int):
	var data: Dictionary = profile.get_value("iron","yard")
	data.cash = cash
	profile.set_value("iron","yard",data)

func _initialize():
	var store := Store.new()
	var primary := ProjectSettings.globalize_path(path)
	var backup := primary+".bak"
	var legacy := primary+".v5"
	var y := Yard.new()
	y.restore({"cash":862,"seed":74,"wins":[1],"mod":0,"built":[true]})
	y.mount(0,3)
	y.enter(0)
	y.bout=1
	var data := y.dump()
	for key in ["callsign","builds","paint","cup_bounties"]: data.erase(key)
	data.erase("spares")
	data.erase("spare_serial")
	var old := ConfigFile.new()
	old.set_value("iron","yard",data)
	old.set_value("iron","silent",true)
	check(old.save(legacy)==OK,"Prepare v5")
	var original := FileAccess.get_file_as_string(legacy)
	var cfg := store.read(primary,[legacy])
	check(not store.recovered and not store.blocked and balance(cfg)==862,"Read v5")
	y.restore(cfg.get_value("iron","yard"))
	check(y.bout==1 and y.tier==0 and y.fit[0]==3,"Preserve current bout")
	cfg.set_value("iron","yard",y.dump())
	cfg.set_value("iron","version",Store.VERSION)
	for bad in [{"line":{"stock":[1,0],"gates":[0,1],"stage":0}},
			{"line":{"stock":[0,0],"gates":[0,1],"stage":0,"claim":true}},
			{"foreman":{"mode":"balance","slot":-1,"family":-1}},
			{"foreman":{"mode":"off","slot":-1,"family":-1,"claim":true}},
			{"dispatch":{"active":0,"legs":[0,0,0,0,0,0]}},
			{"dispatch":{"active":-1,"legs":[0,0,0,0,0,0],"claim":true}},
			{"builds":[{}]},{"callsign":17},{"paint":8},{"cup_bounties":[true,false,false]}]:
		cfg.set_value("iron","yard",y.dump().merged(bad,true))
		check(not store.write(primary,cfg),"Reject corrupt optional fields")
	cfg.set_value("iron","yard",y.dump())
	check(store.write(primary,cfg),"First save")
	check(FileAccess.get_file_as_string(backup)==FileAccess.get_file_as_string(primary),"Seed backup")
	change(cfg,962)
	check(store.write(primary,cfg),"Write second save")
	var historic := FileAccess.get_file_as_string(primary)
	change(cfg,1162)
	check(store.write(primary,cfg),"Write third save")
	var latest := FileAccess.get_file_as_string(primary)
	cfg = store.read(primary,[legacy])
	check(balance(cfg)==1162 and store.write(primary,cfg),"Round trip")
	check(FileAccess.get_file_as_string(backup)==historic,"Preserve distinct backup on no-op")

	for broken in [latest.left(32),latest.replace("1162","0"),"[iron]",""]:
		put(primary,broken)
		cfg = store.read(primary,[legacy])
		check(store.recovered and not store.blocked and balance(cfg)==962,"Recover last good copy")
		check(store.write(primary,cfg),"Repair damaged primary")
		check(FileAccess.get_file_as_string(backup)==historic,"Backup stays intact")
		check(FileAccess.get_file_as_string(primary)==historic,"Restore primary from backup")
	check(FileAccess.get_file_as_string(legacy)==original,"Prior version untouched")

	var stale := Store.new()
	var previous := stale.read(primary,[])
	change(cfg,967)
	check(store.write(primary,cfg),"Advance primary")
	check(not stale.write(primary,previous),"Reject stale session")
	var invalid := ConfigFile.new()
	invalid.set_value("iron","version",Store.VERSION)
	invalid.set_value("iron","yard",{"cash":0})
	check(not store.write(primary,invalid),"Reject incomplete current snapshot")
	check(balance(store.read(primary,[]))==967,"Keep progress")

	# A directory at the staging path produces a genuine open failure even
	# under elevated test accounts. Never touch the live path in these checks.
	for file in [backup,primary]:
		var stage: String = file+".tmp."+str(OS.get_process_id())
		var prior := FileAccess.get_file_as_string(primary)
		var amount := balance(cfg)+1
		change(cfg,amount)
		check(DirAccess.make_dir_absolute(stage)==OK,"Prepare write failure")
		check(not store.write(primary,cfg),"Failed save reported")
		check(FileAccess.get_file_as_string(primary)==prior,"Primary intact after failed write")
		check(DirAccess.remove_absolute(stage)==OK,"Clear write failure")
		check(store.write(primary,cfg),"Retry save")
		check(FileAccess.get_file_as_string(backup)==prior,"Retain previous version")
		check(balance(store.read(primary,[]))==amount,"Retry exact balance")

	put(primary,"[iron]\nyard={")
	put(backup,"bad")
	cfg = store.read(primary,[])
	check(store.blocked and not store.write(primary,previous),"Protect unreadable files")
	check(FileAccess.get_file_as_string(backup)=="bad","Leave damaged backup intact")
	cfg = store.read(primary,[legacy])
	check(store.blocked and balance(cfg)==-1,"Bad current files cannot roll back to v5")
	check(FileAccess.get_file_as_string(legacy)==original,"v5 unchanged after recovery")
	for file in [primary,backup,legacy]: DirAccess.remove_absolute(file)
	print("Godot v7 migration, corrupt files, stale sessions and failed writes. %d failures." % errors)
	quit(1 if errors else 0)
