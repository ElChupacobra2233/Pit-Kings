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

func run() -> void:
	reload_game()
	test_ending()
	test_chain()
	game.free()
	for file in [path,path+".bak"]:
		if FileAccess.file_exists(file): DirAccess.remove_absolute(ProjectSettings.globalize_path(file))
	print("Native campaign endings, receipt reload, controller chain focus and jackpot motion. %d failures." % failures)
	quit(1 if failures else 0)
