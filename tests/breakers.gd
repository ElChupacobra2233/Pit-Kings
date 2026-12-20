## Exercise real input paths with the same scene in headless and rendered runs.
## Pass -- --shots=/absolute/folder to save frames from a graphical launch.
extends SceneTree

var game
var errors:=0
var shots:=""
var path:="user://breakers-%d.cfg"%Time.get_ticks_usec()

func _initialize():
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--shots="): shots=arg.trim_prefix("--shots=")
	run.call_deferred()

func check(ok:bool,reason:String):
	if not ok:
		push_error(reason)
		errors+=1

func load_scene():
	if game: game.free()
	game=load("res://main.tscn").instantiate()
	game.profile_path=path
	if "pit_profile_path" in game: game.pit_profile_path=path+".v5"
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
	if game.screen=="spares":
		var pixel:=frame.get_pixelv(Vector2i(Vector2(frame.get_size())*Vector2(.51,.15)))
		check(absf(pixel.b-43.0/255)<.03,"Trade backdrop should cover salvage scene")
	check(frame.save_png(shots.path_join(tag+".png"))==OK,"Failed to capture "+tag)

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
	check(options.has(id),"Control missing %d on %s"%[id,game.screen])
	if not options.has(id): return
	var e=InputEventMouseButton.new()
	e.position=options[id].get_center()
	e.pressed=true
	e.button_index=MOUSE_BUTTON_LEFT
	game._input(e)

func advance(frames:int):
	for i in frames: game._process(1.0/120)

func run():
	await load_scene()
	await shot("yard")
	pad(JOY_BUTTON_LEFT_SHOULDER)
	key(KEY_S)
	await shot("empty")
	pad(JOY_BUTTON_B)
	key(KEY_Q)
	var pit=game.pit_view.pit
	for i in 3:
		if i==0:
			pad(JOY_BUTTON_RIGHT_SHOULDER)
			key(KEY_ESCAPE)
			click(344)
			check(game.reduced,"Reduced motion")
			click(344)
			key(KEY_ESCAPE)
		elif i==1: click(343)
		else: key(KEY_T)
		var slot:=3 if i==1 else 2
		check(pit.target==slot,"Joint selection")
		advance(52)
		await shot("aim%d"%i)
		for turn in 24:
			if pit.done: break
			var move:int=3 if pit.energy==3 and pit.severed>0 else (pit.intent+2)%3
			if turn%2: click(330+move)
			else: key(KEY_1+move)
			key(KEY_2)
			key(KEY_T)
			check(pit.turn==turn+1 and (pit.severed>0 or pit.target==slot),"Input lock")
			advance(64)
			if pit.last.broken>0: await shot("break%d"%i)
			advance(25)
			if pit.done: await shot("ko%d"%i)
			advance(41)
			if pit.last.broken>0: await shot("fallen%d"%i)
		check(pit.won and game.screen=="pit_result","Complete bout")
		check(game.yard.recovery.slot==slot and game.yard.recovery.condition==90,"Actual part")
		check(game.yard.recovery.fresh==(i==1),"First copy unlock")
		await shot("result%d"%i)
		if i<2:
			await load_scene()
			key(KEY_G)
			key(KEY_S)
			check(game.screen=="garage","Cup lock after reload")
			key(KEY_Q)
			pit=game.pit_view.pit
			check(pit.bout==i+1,"Resume next bout")
	click(336)
	check(game.yard.cash==1200 and game.yard.spares.size()==2,"Cup purse and spares")
	key(KEY_4)
	click(313)
	check(game.yard.fit[3]==3,"Fit recovered claw")
	advance(60)
	await shot("fitted")
	await load_scene()
	key(KEY_G)
	check(game.yard.fit[3]==3,"Fit saved")
	click(350)
	pad(JOY_BUTTON_LEFT_SHOULDER)
	check(game.pit_view.desk.serial==1,"Previous spare")
	await shot("offer")
	click(354)
	key(KEY_R)
	check(game.yard.cash==1187 and game.yard.spares[0].condition==100,"Single repair fee")
	advance(17)
	await shot("weld")
	await load_scene()
	key(KEY_G)
	key(KEY_S)
	key(KEY_LEFT)
	check(game.yard.cash==1187 and game.yard.spares[0].condition==100,"Repair saved")
	await shot("restored")
	click(355)
	key(KEY_S)
	check(game.yard.cash==1267 and game.yard.spares.size()==1,"No duplicate or shifted sale")
	await shot("sold")
	key(KEY_N)
	key(KEY_S)
	await load_scene()
	check(game.yard.spares.is_empty() and game.yard.cash==1326 and game.yard.fit[3]==3,"Both sales saved")
	key(KEY_G)
	key(KEY_Q)
	key(KEY_ESCAPE)
	click(344)
	key(KEY_ESCAPE)
	key(KEY_T)
	key(KEY_1)
	advance(48)
	check(game.pit_view.pit.turn==1 and game.pit_view.turn_time>=1.04,"Motion setting shortens wait")
	await load_scene()
	check(game.reduced and game.yard.cash==1326,"Settings and purse survive reload")
	for ext in ["",".bak",".tmp"]:
		if FileAccess.file_exists(path+ext): DirAccess.remove_absolute(ProjectSettings.globalize_path(path+ext))
	print("Breakers UI: 3 bouts, 3 clean breaks, locked build, Viper fit, repair, 2 sales, repeated input, motion and reloads. %d failures."%errors)
	if not errors and DisplayServer.get_name()!="headless":
		game._close_game()
	else:
		quit(1 if errors else 0)
