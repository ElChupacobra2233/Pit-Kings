## Run via node tests/rail_profiles.cjs. Recreate the browser bouts and import
## each portable fixture. Optional scene checks exercise real saves and undo.
extends "scene_case.gd"

const Series = preload("res://last_freight.gd")
const Transfer = preload("res://save_transfer.gd")
const Yard = preload("res://yard.gd")

func challenge(row:Dictionary) -> void:
	var cfg:=Transfer.decode(row.wire)
	var y:=Yard.new()
	y.restore(cfg.get_value("iron","yard"))
	var before:=y.dump()
	var f:=Series.new()
	f.load_profile(y,row.prior)
	var prior:=f.snapshot(y)
	var state:Dictionary=cfg.get_value("last_freight","state")
	var d:Dictionary=state.reel
	var p=f.start(y,d.bout,d.v)
	check(p!=null and p.settled,"Start exhibition")
	if not p: return
	for step in d.moves:
		check(p.aim(step[0]) and p.act(step[1]) and f.record(p),"Record")
		check(f.snapshot(y)==prior,"A partial fight changed the profile")
	check(f.finish(y,p)==row.advanced and not f.finish(y,p),"One result per fight")
	check(f.snapshot(y)==state and y.dump()==before,"Same film and untouched inventory")
	var ko:=Series.seek(d,p.turn)
	check(ko and ko.settled and not y.resolve_bout(ko) and not f.finish(y,ko),"Playback is inert")
	var snapshot:=f.snapshot(y)
	snapshot.reel.moves.clear()
	check(f.snapshot(y)==state,"Detached reel")
	d.stamp+=1
	f.load_profile(y,state)
	check(f.reel().is_empty() and f.cleared==state.cleared and f.memory==state.memory,"Discard only damaged film")

func scene_checks(data:Dictionary) -> void:
	await launch()
	game.apply_import(Transfer.decode(data.baseline))
	game.reduced=false
	game.muted=false
	check(game.save_profile(),"Save earlier profile")
	var incoming:=path+".new"
	var prior:=path+".before-import"
	var file:=FileAccess.open(incoming,FileAccess.WRITE)
	file.store_string(data.complete)
	file.close()
	game.office.open(game,true)
	check(game.office.preview_file(game,incoming) and not game.rail_series.memory,"Read-only preview")
	check(game.office.confirm(game) and game.rail_series.cleared==3,"Confirm event transfer")
	check(game.office._current(game)==data.complete,"Original films and event coexist")
	await launch()
	check(game.rail_series.next()==-1 and game.rail_series.reel().bout==2,"Restore after restart")
	check(game.pit_view.film.last.cup==0 and game.pit_view.film.pinned.cup==2,"Restore untouched ordinary films")
	var stale=game.rail_series.start(game.yard,0,2)
	check(stale and stale.aim(1) and stale.act(0) and game.rail_series.record(stale),"Start a rematch")
	check(game.save_profile() and game.office._current(game)==data.complete,"Mid-fight save retains last result")
	game.office.open(game,true)
	check(game.office.preview_file(game,prior,true) and game.office.confirm(game),"Undo import")
	check(not game.rail_series.memory and game.rail_series.reel().is_empty(),"Undo clears event")
	check(not game.rail_series.record(stale) and game.office._current(game)==data.baseline,"Old fight invalidated")
	await launch()
	check(not game.rail_series.memory and game.office._current(game)==data.baseline,"Undo survives restart")
	for name in [incoming,prior,path,path+".bak"]:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(name))
	var old:=Transfer.decode(data.complete)
	old.set_value("iron","version",5)
	check(old.save(path+".v5")==OK,"Create old save")
	await launch()
	check(not game.rail_series.memory and game.yard.cash==215,"Migrate old profile without importing a future event")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path+".v5"))

func run():
	var args:=OS.get_cmdline_user_args()
	var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(args[0]))
	for text in data.valid:
		var cfg:=Transfer.decode(text)
		check(cfg and Transfer.encode(cfg)==text,"Canonical transfer")
	for text in data.invalid: check(not Transfer.decode(text),"Reject invalid event history")
	for row in data.trace: challenge(row)
	if "--scene" in args: await scene_checks(data)
	finish("Rail profiles agreed")
