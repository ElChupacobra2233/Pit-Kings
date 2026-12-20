## godot --headless --path CutForParts --script ../tests/yard_controls.gd
extends SceneTree

var game
var failures := 0
var path := "user://yard-controls-%d-%d.cfg" % [OS.get_process_id(),Time.get_ticks_usec()]
var routes = JSON.parse_string(FileAccess.get_file_as_string("res://../tests/routes.json"))

func _initialize() -> void:
	run.call_deferred()

func check(pass_test: bool, description: String) -> void:
	if pass_test: return
	failures += 1
	printerr("Failed: ", description)

func reload_game() -> void:
	if game: game.free()
	game = load("res://main.tscn").instantiate()
	game.profile_path = path
	game.pit_profile_path = path + ".v5"
	game.previous_profile_path = path + ".v4"
	game.overdrive_profile_path = path + ".v3"
	game.legacy_profile_path = path + ".v2"
	root.add_child(game)
	game.set_process(false)

func press(key: int) -> void:
	var event := InputEventKey.new()
	event.keycode = key
	event.pressed = true
	game._input(event)

func pad(button: JoyButton) -> void:
	var event := InputEventJoypadButton.new()
	event.button_index = button
	event.pressed = true
	game._input(event)

func tick(count: int) -> void:
	for i in count: game._process(1.0 / 120.0)

func solve(index: int) -> void:
	game.reset_job(index)
	var route: Dictionary = routes[index]
	for flip in route.flips: press(KEY_Q if flip == 0 else KEY_E)
	for k in route.order.size():
		press(KEY_1 + int(route.order[k]))
		if route.pulse and route.pulse[0] == k:
			tick(int(route.pulse[1]))
			press(KEY_LEFT if route.pulse[2] < 0 else KEY_RIGHT)
		tick(800)
	check(game.screen == "choice" and game.rig.won and game.storage_ok, "Saved winning receipt")

func test_ending() -> void:
	# Six installed sites, with the final campaign job still to clear.
	game.yard.unlocked = 17
	game.yard.installed.fill(true)
	game.yard.seen.fill(true)
	game.yard.cleared.fill(true)
	game.yard.cleared[17] = false
	solve(17)
	reload_game()
	press(KEY_S)
	check(game.screen == "ending" and game.yard.complete(), "First clear by sale after reload")
	press(KEY_ESCAPE)
	solve(17)
	press(KEY_S)
	check(game.screen == "result" and game.yard.complete(), "Last job replay skips train")
	solve(0)
	var bank: int = game.yard.cash
	reload_game()
	press(KEY_S)
	check(game.screen == "result" and game.yard.complete(), "Early job replay skips train after reload")
	check(game.yard.cash == bank + game.yard.relics[0].price, "Exactly one resale payout")
	# A player who sold the last missing relic can still earn the ending.
	game.yard.installed[0] = false
	solve(0)
	reload_game()
	press(KEY_I)
	check(game.screen == "ending" and game.yard.complete(), "Final installation triggers train")

func test_chain() -> void:
	press(KEY_ESCAPE)
	press(KEY_L)
	press(KEY_F2)
	game.yard.seed = 3
	press(KEY_O)
	pad(JOY_BUTTON_DPAD_RIGHT)
	pad(JOY_BUTTON_DPAD_RIGHT)
	pad(JOY_BUTTON_A)
	check(game.focus == 3 and game.rig.cuts == 2, "Skip both queued links immediately")
	pad(JOY_BUTTON_DPAD_LEFT)
	check(game.focus == 5, "Reverse focus skips the entire chain")
	pad(JOY_BUTTON_DPAD_RIGHT)
	tick(60)
	check(game.focus == 3 and game.rig.balls.size() == 3, "Keep focus on a live joint")
	pad(JOY_BUTTON_A)
	check(game.rig.cuts == 1 and not game.rig.parts[3].alive, "Next confirm spends one cut")
	press(KEY_R)
	press(KEY_2)
	tick(580)
	press(KEY_6)
	tick(600)
	press(KEY_5)
	tick(950)
	check(game.reduced and game.rig.won and game.rig.jackpot, "Reduced mode preserves jackpot")
	check(game.win_coins.is_empty(), "Reduced mode suppresses coin shower")
	press(KEY_L)
	press(KEY_F2)
	game.yard.seed = 3
	press(KEY_O)
	press(KEY_2)
	tick(580)
	check(not game.reduced and game.rig.jackpot and not game.win_coins.is_empty(), "Full motion keeps coins")

# Try to erase the visible outcome before the announcement fires.
func final_landing() -> void:
	for i in 900:
		if game.rig.cool > 0: break
		tick(1)
	check(game.rig.cool > 0 and game.rig.cool < .02 and game.rig.settled and not game.rig.done and game.storage_ok,"Bank at the last landing")
	tick(35)
	for k in [KEY_R,KEY_L,KEY_Y,KEY_J,KEY_G,KEY_N,KEY_P,KEY_ESCAPE]: press(k)
	for b in [JOY_BUTTON_B,JOY_BUTTON_Y,JOY_BUTTON_START]: pad(b)
	game._notification(MainLoop.NOTIFICATION_APPLICATION_FOCUS_OUT)
	check(game.screen=="play" and game.rig.settled and not game.rig.done,"Keep the original announcement")
	check(not game.yard.finish(game.rig),"Already settled")

func test_last_drop() -> void:
	for mode in ["loss","win","wait"]:
		press(KEY_L)
		game.next_job=0
		game.yard.restore({"seed":14958770,"rank":9,"levels":[2,2,2],"expansion":3,"mod":5,
			"wins":[1,1,1,1,1,1],"built":[true,true,true,true,true,true]})
		press(KEY_O)
		press(KEY_5)
		tick(18)
		check(not game.rig.balls.is_empty() and not game.rig.settled and not game.yard.finish(game.rig),"Unsettled in flight")
		press(KEY_R)
		check(game.yard.rank==9 and game.yard.seed==14958770 and not game.yard.spins and game.rig.balls.is_empty(),"Voluntary reset in flight")
		var won: bool = mode!="loss"
		if won: press(KEY_Q)
		for id in [4,3,2,1,4,0,5]:
			if not game.rig.parts[id].alive or not game.rig.cuts: continue
			press(KEY_1+id)
			tick(36)
		final_landing()
		check(game.rig.score==(2982 if won else 837),"Known score")
		if mode=="wait":
			tick(64)
			check(not game.rig.done and game.result_delay<0,"Preserve the 0.84 second delay")
			tick(2)
			check(game.rig.done and game.result_delay>0,"Announce on time")
			tick(350)
			check(game.screen=="result" and game.yard.spins==1,"Single result")
		reload_game()
		check(game.screen=="lot" and game.yard.spins==1 and game.yard.seed==9114807,"One new machine")
		check(game.yard.cash==(3232 if won else 0) and game.yard.rank==(10 if won else 1),"Exactly one payout or loss")
	game.yard.restore({"seed":74,"unlocked":1})
	game.reset_job(1)
	for k in [KEY_1,KEY_2,KEY_3]:
		press(k)
		if k!=KEY_3: tick(800)
	final_landing()
	var bank: int=game.yard.cash
	var sale: int=game.yard.relics[game.yard.pending].price
	reload_game()
	check(game.screen=="choice" and game.rig.done and game.rig.settled and not game.yard.finish(game.rig),"Pending receipt after close")
	press(KEY_S)
	press(KEY_S)
	check(game.yard.cash==bank+sale,"A single relic sale")
	game.yard.restore({"seed":74})
	game.next_job=0
	game.begin_fight(0)
	for k in [KEY_2,KEY_5,KEY_4]:
		press(k)
		if k!=KEY_4: tick(800)
	final_landing()
	reload_game()
	check(game.yard.wins[0]==1 and game.yard.cash==690 and game.yard.bounty(0)==0,"Keep first bounty once")

func run() -> void:
	reload_game()
	test_ending()
	test_chain()
	test_last_drop()
	game.free()
	for file in [path,path+".bak"]:
		if FileAccess.file_exists(file): DirAccess.remove_absolute(ProjectSettings.globalize_path(file))
	print("Native campaign endings, receipt reload, controller chain focus, jackpot motion and last-drop settlement. %d failures." % failures)
	quit(1 if failures else 0)
