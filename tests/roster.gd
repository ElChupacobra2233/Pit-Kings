## Native keyboard, pointer, virtual keyboard and controller roster regression.
## Runs from the source tree or against the exported PCK using an external script.
extends SceneTree

var game
var errors:=0
var shots:=""
var path:="user://roster-%d-%d.cfg"%[OS.get_process_id(),Time.get_ticks_usec()]

func _initialize():
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--shots="): shots=arg.trim_prefix("--shots=")
	run.call_deferred()

func check(valid:bool,label:String):
	if not valid:
		push_error(label)
		errors+=1

func launch():
	if game: game.free()
	game=load("res://main.tscn").instantiate()
	game.profile_path=path
	game.pit_profile_path=path+".v5"
	game.previous_profile_path=path+".v4"
	game.overdrive_profile_path=path+".v3"
	game.legacy_profile_path=path+".v2"
	root.add_child(game)
	game.set_process(false)
	await process_frame

func shot(tag:String):
	if shots.is_empty(): return
	game.queue_redraw()
	await RenderingServer.frame_post_draw
	var frame:=root.get_texture().get_image()
	check(frame.save_png(shots.path_join(tag+".png"))==OK,"Capture "+tag)

func key(k):
	var e=InputEventKey.new()
	e.keycode=k
	e.pressed=true
	game._input(e)

func pad(k):
	var e=InputEventJoypadButton.new()
	e.button_index=k
	e.pressed=true
	game._input(e)

func click(id:int):
	var options:Dictionary=game.open_buttons()
	if not options.has(id):
		check(false,"Unknown control %d in %s"%[id,game.screen])
		return
	var e=InputEventMouseButton.new()
	e.position=options[id].get_center()
	e.button_index=MOUSE_BUTTON_LEFT
	e.pressed=true
	game._input(e)

func type_tag(tag:String):
	key(KEY_N)
	key(KEY_DELETE)
	for c in tag: key(c.unicode_at(0))
	key(KEY_ENTER)
	check(game.yard.callsign==tag,"Keyboard name "+tag)

func run():
	await launch()
	key(KEY_G)
	key(KEY_B)
	check(game.screen=="builds","Open roster")
	var y=game.yard
	var view=game.pit_view
	pad(JOY_BUTTON_Y)
	pad(JOY_BUTTON_A) # Q
	pad(JOY_BUTTON_DPAD_RIGHT)
	pad(JOY_BUTTON_A) # W
	pad(JOY_BUTTON_X)
	pad(JOY_BUTTON_DPAD_UP)
	pad(JOY_BUTTON_A) # 2
	await shot("letters")
	pad(JOY_BUTTON_START)
	check(y.callsign=="Q2","Virtual keyboard")
	type_tag("RIVET-01")
	key(KEY_RIGHT)
	pad(JOY_BUTTON_X)
	check(y.builds[0].paint==1,"Save paint")
	await shot("first")
	pad(JOY_BUTTON_B)
	click(313)
	click(303)
	click(311)
	click(360)
	type_tag("COLD SNAP")
	click(365)
	key(KEY_2)
	key(KEY_S)
	check(y.builds[1].fit==[3,0,1,0] and y.builds[1].paint==2,"Alternate fighter")
	key(KEY_1)
	key(KEY_S)
	await shot("replace")
	key(KEY_ENTER)
	check(y.builds[0].callsign=="RIVET-01","Safe cancel default")
	click(374)
	check(y.callsign=="RIVET-01" and y.fit==[0,0,0,0],"Load previous fighter")
	pad(JOY_BUTTON_RIGHT_SHOULDER)
	pad(JOY_BUTTON_RIGHT_SHOULDER)
	key(KEY_3)
	type_tag("NIGHT FREIGHT")
	key(KEY_S)
	check(game.storage_ok,"Persist roster")
	await shot("full")
	for paint in 6:
		click(363+paint)
		check(y.paint==paint,"Paint selection")
		await shot("coat%d"%paint)
	key(KEY_TAB) # A previous navigation focus must not eat a load shortcut.
	key(KEY_2)
	key(KEY_ENTER)
	check(y.paint==2 and y.callsign=="COLD SNAP","Recall all properties")
	key(KEY_ESCAPE)
	await shot("garage")
	await launch()
	y=game.yard
	view=game.pit_view
	check(y.builds.size()==3 and y.builds[2].callsign=="NIGHT FREIGHT" and y.paint==2 and y.callsign=="COLD SNAP","Resume roster")
	key(KEY_G)
	key(KEY_Q)
	for i in 65: game._process(1.0/120)
	await shot("ring")
	check(view.callsign()=="COLD SNAP","Custom name in ring")
	key(KEY_ESCAPE)
	click(336)
	key(KEY_B)
	key(KEY_1)
	key(KEY_S)
	click(381)
	check(y.builds[0].callsign=="COLD SNAP","Confirmed overwrite")
	# Explicitly exercise packed SVG access even when the display is headless.
	var enamel=view.roster.enamel
	for family in 7:
		for part in ["arm","leg","head","motor","claw"]:
			var k:="f%d_%s"%[family,part]
			var stock=game.sprites[k]
			var painted=enamel.texture(k,family,family%5+1,stock)
			check(painted!=stock and painted.get_width()==630,"Unpainted "+k)
	check(enamel._textures.size()<=enamel.LIMIT,"Artwork cache bound")
	for ext in ["",".bak"]:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(path+ext))
	print("Roster UI: 3 presets, 6 paints, all 35 plates, keyboard, controller, pointer, overwrite, load and resume. %d failures."%errors)
	if not errors and DisplayServer.get_name()!="headless":
		game._close_game()
	else: quit(1 if errors else 0)
