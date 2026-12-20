## Shared input driver. Every launch uses a private, temporary profile.
extends SceneTree

var game
var errors:=0
var shots:=""
var path:="user://ui-test-%d-%d.cfg"%[OS.get_process_id(),Time.get_ticks_usec()]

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

func advance(n:int):
	for i in n: game._process(1.0/120)

func finish(name:String):
	for ext in ["",".bak"]:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(path+ext))
	print("%s. %d failures."%[name,errors])
	if not errors and DisplayServer.get_name()!="headless":
		game._close_game()
	else: quit(1 if errors else 0)

func run():
	push_error("No test provided")
	quit(1)
