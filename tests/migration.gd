## Run via node tests/migration.cjs. Use the same real v6 receipt and Undo
## history as the browser, converted to the signed native file format.
extends "scene_case.gd"

const Store = preload("res://profile_store.gd")
const Transfer = preload("res://save_transfer.gd")
const SLOTS := ["",".bak",".before-import",".migrated"]
var old:String=path+".v6"
var files:Dictionary
var data:Dictionary

func raw(text:String,version:=6,future:="",reader:=0) -> String:
	var cfg:=Transfer.decode(text)
	cfg.set_value("iron","version",version)
	if version==7 and (reader>0 or Transfer.READER>1):
		cfg.set_value("iron","reader",reader if reader else Transfer.READER)
	if future:
		var yard:Dictionary=cfg.get_value("iron","yard")
		if future=="bay": yard.builds[0]={"fit":yard.fit,"callsign":"LATER","paint":0,"futureSocket":2}
		else: yard.futureSocket=3
		cfg.set_value("iron","yard",yard)
	var body:=cfg.encode_to_text()
	return "; Pit Kings v%d "%version+body.sha256_text()+"\n"+body

func read(file:String):
	if FileAccess.file_exists(file): return FileAccess.get_file_as_string(file)
	return null

func put(file:String,text:String):
	var out:=FileAccess.open(file,FileAccess.WRITE)
	check(out and out.store_string(text),"Write fixture")
	if out: out.close()

func clear_slots():
	for target in [old,path]:
		for suffix in SLOTS:
			DirAccess.remove_absolute(ProjectSettings.globalize_path(target+suffix))

func seed_legacy():
	clear_slots()
	for file in files: put(file,files[file])

func intact():
	for file in files: check(read(file)==files[file],"Read-only v6 "+file)

func stores():
	var store:=Store.new()
	seed_legacy()
	var cfg:=store.read(path,[],old)
	check(store.write(path,cfg),"Promote v6")
	check(read(path)==raw(data.receipt,7),"V7 receipt")
	check(read(path+".bak")==raw(data.spare,7),"Retain distinct backup")
	check(read(path+".before-import")==data.history,"Retain Undo")
	check(read(path+".migrated")=="6","Fence future launches")
	intact()
	put(old,"changed by v6")
	cfg=store.read(path,[],old)
	check(not store.blocked and store.write(path,cfg),"Ignore v6 after promotion")
	for s in ["",".bak",".before-import"]:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(path+s))
	store.read(path,[],old)
	check(store.blocked and not store.write(path,cfg),"Do not restore when both current copies disappear")

	for suffix in SLOTS:
		seed_legacy()
		cfg=store.read(path,[],old)
		var stage:String=ProjectSettings.globalize_path(path+suffix)+".tmp."+str(OS.get_process_id())
		check(DirAccess.make_dir_absolute(stage)==OK,"Create write failure")
		check(not store.write(path,cfg),"Reject failed write "+suffix)
		check(DirAccess.remove_absolute(stage)==OK,"Release write failure")
		for ext in SLOTS: check(read(path+ext)==null,"Roll back only new files")
		check(store.write(path,cfg) and read(path+".before-import")==data.history,"Retry write")
		intact()
	for k in files:
		seed_legacy()
		cfg=store.read(path,[],old)
		put(k,"other session")
		check(not store.write(path,cfg) and read(path)==null,"Stale v6 "+k)
	for source in [old,path]:
		var version:=6 if source==old else 7
		var backup:String=source+".bak"
		var prior:String=source+".before-import"
		seed_legacy()
		put(source,"truncated")
		put(backup,raw(data.spare,version))
		put(prior,"corrupt")
		cfg=store.read(path,[],old)
		check(store.recovered and store.write(path,cfg),"Recover v%d backup"%version)
		check(read(path)==raw(data.spare,7),"Only recover verified files")
		if source==old: check(read(path+".before-import")==null,"Skip corrupt v6 Undo")
		put(path,"broken")
		put(path+".bak","bad")
		store.read(path,[],old)
		check(store.blocked and not store.newer and not store.write(path,cfg),"Refuse damaged current pair")
		check(read(path)=="broken" and read(path+".bak")=="bad","Damaged pair untouched")
		var future:=raw(data.receipt,8)
		var later:=raw(data.receipt,version,"live")
		var bay:=raw(data.spare,version,"bay")
		for row in [[source,later],[backup,later],[prior,data.history.replace('"yard":{','"yard":{"futureSocket":3,')],
				[source,bay],[backup,bay],[prior,data.history.replace('"builds":[{}','"builds":[{"futureSocket":2}')],
				[source,future],[source,"; Pit Kings v8 "],[backup,future],
				[backup,future.replace("v8 ","v7 ")],[prior,data.history.replace('"version":6','"version":8')],
				[prior,data.history.replace('"transfer":1','"transfer":2')]]:
			seed_legacy()
			put(source,raw(data.receipt,version))
			put(backup,raw(data.spare,version))
			put(prior,data.history)
			cfg=store.read(path,[],old)
			check(not store.blocked,"Future test fixture")
			put(row[0],row[1])
			check(not store.write(path,cfg) and store.newer,"Block concurrent newer v%d"%version)
			store.read(path,[],old)
			check(store.blocked and store.newer and not store.write(path,cfg),"Protect newer v%d on restart"%version)
			check(read(row[0])==row[1],"Newer data unchanged")
			if source==old: check(read(path)==null,"No unsafe v6 promotion")
	clear_slots()

func reader_checks():
	check(Transfer.encode(Transfer.decode(data.departure))==data.departure,"Unmodified 0.13 departure")
	check(not Transfer.decode(data.futureUndo),"Reject unsupported portable reader")
	var later:=raw(data.departure,7,"",Transfer.READER+1)
	var output:=path+Transfer.SUFFIX
	clear_slots()
	put(old,raw(data.departure))
	await launch()
	check(game.yard.cash==10640 and game.yard.complete() and game.storage_ok,"Read 0.13 career")
	check(read(old)==raw(data.departure) and read(path)==raw(data.departure,7),"Leave 0.13 intact")
	for k in ["",".bak",".before-import","both"]:
		clear_slots()
		var copies:=[later if k in ["","both"] else raw(data.departure,7),
			later if k in [".bak","both"] else raw(data.history,7),
			data.futureUndo if k==".before-import" else data.history]
		for j in 3: put(path+SLOTS[j],copies[j])
		await launch()
		check(game.profile_store.newer and not game.save_profile(),"Protect higher reader")
		check(game.save_recovered==(k=="") and game.profile_store.temporary==(k=="both"),"Label safe source")
		var amount:=0 if k=="both" else (862 if k=="" else 10640)
		check(game.yard.cash==amount,"Only compatible progress is playable")
		game.office.open(game,true)
		var buttons=game.office.buttons()
		check(buttons.has(507) and not buttons.has(508) and not buttons.has(511),"Export only")
		check(not game.office.preview_file(game,path+".before-import",true),"Block Undo")
		check(game.office.export_file(game,output),"Export compatible session")
		check(Transfer.decode(read(output)).get_value("iron","yard").cash==amount,"Never export newer data")
		check(not game.office.preview_file(game,output) and not game.office.confirm(game),"Block replacement")
		for j in 3: check(read(path+SLOTS[j])==copies[j],"Keep protected bytes")
		DirAccess.remove_absolute(ProjectSettings.globalize_path(output))
	for undoing in [false,true]:
		clear_slots()
		put(path,raw(data.departure,7))
		put(path+".before-import",data.history)
		await launch()
		game.office.open(game,true)
		check(game.office.preview_file(game,path+".before-import",undoing),"Review before concurrent write")
		put(path+".bak",later)
		check(not game.office.confirm(game) and game.profile_store.newer,"Guard open review")
		check(game.yard.cash==10640 and read(path+".bak")==later,"No replacement after concurrent write")
	clear_slots()

func scene():
	await launch()
	check(game.storage_ok and game.screen=="lot" and game.yard.cash==0,"Empty first run")
	check(read(path)==read(path+".bak") and read(path).begins_with("; Pit Kings v7 "),"Seed v7 pair")
	seed_legacy()
	await launch()
	check(game.storage_ok and game.reduced and game.muted and not game.save_recovered,"Migrate preferences")
	check(read(path+".before-import")==data.history,"Migrate Undo")
	check(read(path+".bak")==raw(data.spare,7),"Migrate distinct backup")
	await launch()
	check(game.screen=="choice" and game.rig.settled and game.roll.receipt.get("leg")==1,"Resume dispatched receipt")
	check(not game.yard.finish(game.rig) and game.yard.cash==data.earned,"Already paid")
	key(KEY_S)
	key(KEY_S)
	check(game.yard.cash==data.sold and game.yard.trip_job()==9,"Sell exactly once")
	await launch()
	check(game.yard.cash==data.sold and game.yard.trip_job()==9,"Sale survives restart")
	var snapshot=read(path)
	game.office.open(game,true)
	check(game.office.preview_file(game,path+".before-import",true),"Preview v6 Undo")
	check(read(path)==snapshot and game.yard.callsign=="PORTER","Read-only preview")
	check(game.office.confirm(game) and game.yard.callsign=="ANCHOR","Confirm v6 Undo")
	check(Transfer.decode(read(path+".before-import")).get_value("iron","version")==7,"Undo keeps current v7")
	await launch()
	check(game.yard.tier==0 and game.yard.bout==1 and game.yard.cash==862,"Restored mid-cup")
	game.office.open(game,true)
	var incoming:=path+".new"
	put(incoming,data.history)
	check(not game.office.preview_file(game,incoming),"A version bump is not a different career")
	put(incoming,data.receipt)
	check(game.office.preview_file(game,incoming) and game.yard.cash==862,"Review v6 import")
	check(game.office.confirm(game) and game.screen=="choice","Explicit v6 import")
	check(game.yard.cash==data.earned and game.roll.receipt.get("leg")==1,"Replacement, no merged wallet")
	check(read(path).begins_with("; Pit Kings v7 "),"Write v7 only")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(incoming))
	intact()
	put(path+".bak",raw(data.spare,8))
	snapshot=read(path)
	await launch()
	check(game.profile_store.newer and not game.storage_ok and not game.save_profile(),"Blocked future slot")
	check(read(path)==snapshot,"Newer pair untouched")
	clear_slots()

func run():
	var args:=OS.get_cmdline_user_args()
	data=JSON.parse_string(FileAccess.get_file_as_string(args[0]))
	files={old:raw(data.receipt)}
	files[old+".bak"]=raw(data.spare)
	files[old+".before-import"]=data.history
	stores()
	if "--scene" in args:
		await reader_checks()
		await scene()
	finish("Migration agreed, including native first launch" if "--scene" in args else "Migration agreed")
