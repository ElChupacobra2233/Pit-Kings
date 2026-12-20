## Middle leg of tests/exchange_ui.cjs. Godot's scene consumes Chromium's
## download, plays Ratchet, restarts and returns the same profile to Chromium.
extends "scene_case.gd"

func run():
	var dir:=""
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--exchange="): dir=arg.trim_prefix("--exchange=")
	if dir.is_empty():
		check(false,"Use node tests/exchange_ui.cjs to drive this test")
		quit(1)
		return
	await launch()
	key(KEY_I)
	key(KEY_O)
	check(game.office.preview_file(game,dir.path_join("from-web.pitking.json")),"Preview Chromium download")
	await shot("02-godot-compare")
	check(game.yard.callsign=="" and game.yard.tier==-1,"Preview has no authority")
	key(KEY_RIGHT)
	key(KEY_ENTER)
	check(game.yard.callsign=="COPPER" and game.yard.builds[0].paint==1,"Imported bay")
	check(not game.muted and not game.reduced,"Native preferences")
	check(game.yard.spares.size()==1 and game.yard.bout==1,"Continue received cup")
	var pin:Dictionary=game.pit_view.film.pinned.duplicate(true)
	check(not pin.is_empty() and game.pit_view.film.last==pin,"Original KO pin")
	key(KEY_ESCAPE)
	key(KEY_G)
	await shot("03-godot-garage")
	key(KEY_Q)
	key(KEY_T)
	key(KEY_T)
	for move in "314134":
		key(move.unicode_at(0))
		advance(130)
	check(game.screen=="pit_result" and game.yard.rack[3][3] and game.yard.bout==2,"Recovered Ratchet's claw")
	check(game.yard.cash==0 and game.yard.spares.size()==1,"No purse early or repeated recovery")
	await shot("04-godot-claw")
	await launch()
	key(KEY_I)
	key(KEY_O)
	check(game.pit_view.film.pinned==pin and game.pit_view.film.last.bout==1,"Films after reboot")
	check(game.office.export_file(game,dir.path_join("from-godot.pitking.json")),"Verified native export")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path+".before-import"))
	finish("Exchange in Godot: Chromium profile, real bout and restart")
