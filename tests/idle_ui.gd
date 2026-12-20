## Static menus redraw on input and on timed effects. The arena keeps animating.
extends "scene_case.gd"

var draws := 0

func observe():
	game.set_process_input(false)
	game.draw.connect(func(): draws += 1)

func frame(label: String, expected := true, ticks := 2):
	var before := draws
	advance(ticks)
	await process_frame
	check((draws > before) == expected, label)

func run():
	var prior := OS.low_processor_usage_mode
	await launch()
	observe()
	game.yard.cash = 300
	game.yard._recover({"severed":2, "condition":50, "enemy":{"parts":[0,0,0,0]}})
	check(game.save_profile(), "Store a damaged spare")
	game.yard.cash += 1
	check(game.save_profile(), "Rotate backup")
	key(KEY_Y)
	await frame("Workshop opens")
	await frame("Workshop sleeps",false)
	check(OS.low_processor_usage_mode, "Pause the renderer when nothing changes")
	var hover := InputEventMouseMotion.new()
	hover.position = game.open_buttons()[61].get_center()
	game._input(hover)
	await frame("Mouse hover wakes workshop")
	check(game.active(61), "Correct tool under pointer")
	pad(JOY_BUTTON_DPAD_DOWN)
	await frame("Controller wakes workshop")
	check(game.menu_key == 60 and game.active(60), "Controller focus overrides pointer")
	key(KEY_J)
	await frame("Orders open")
	await frame("Orders sleep",false)

	# Reload from a static screen. The backup banner must also disappear
	# on a quiet screen without waiting for another input event.
	var file := FileAccess.open(path,FileAccess.WRITE)
	file.store_string("incomplete")
	file.close()
	await launch()
	observe()
	check(game.save_recovered and game.yard.cash == 300 and game.screen == "lot", "Backup restored on first frame")
	check(OS.low_processor_usage_mode == prior, "New scene leaves idle mode")
	await frame("Restored lot animates")
	key(KEY_Y)
	await frame("Show recovery notice",true,1068)
	await frame("Recovery notice expires",true,13)
	await frame("Workshop returns to sleep",false)
	key(KEY_ESCAPE)
	game.yard.expansion=1
	game.yard.delivery={"path":[0,1],"gain":[1,1],"full":0}
	key(KEY_F)
	await frame("Belt opens")
	await frame("Waiting for last landing",true,96)
	await frame("Hoppers rest",false)
	click(704)
	await frame("Gate change visible")
	await frame("Last paddle animation",true,85)
	await frame("Gate rests",false)
	key(KEY_Y)
	await frame("Explain missing materials")
	await frame("Expire the shortfall hint",true,430)
	await frame("Keep sleeping",false)
	await frame("Expire the first delivery",true,610)
	await frame("Quiet workshop",false)
	key(KEY_ESCAPE)
	await frame("Return from conveyor")
	key(KEY_G)
	await frame("Garage opens immediately")
	key(KEY_S)
	await frame("Spares open")
	await frame("Spares sleep",false)
	await shot("spares-idle")
	key(KEY_R)
	await frame("Repair sparks")
	check(not game.yard.spares.is_empty() and game.yard.spares[0].condition == 100, "Restored spare")
	await frame("Repair animation continues",true,35)
	await frame("Remove last sparks",true,34)
	await frame("Bench returns to sleep",false)
	key(KEY_ESCAPE)
	key(KEY_Q)
	await frame("Fight starts")
	key(KEY_ESCAPE)
	await frame("Pause overlay")
	await frame("Paused ring sleeps",false)
	await shot("paused-idle")
	click(344)
	await frame("Reduced motion switch refreshes immediately")
	check(game.reduced, "Reduced motion enabled")
	pad(JOY_BUTTON_B)
	check(game.screen == "arena" and OS.low_processor_usage_mode == prior, "Resume immediately")
	await frame("Arena wakes")
	await frame("Arena continues animating")
	finish("Idle UI and profile recovery")
