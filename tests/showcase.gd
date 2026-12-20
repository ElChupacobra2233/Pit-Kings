## Native capture for scripts/showcase.sh. Simulate every turn in one campaign.
## Screen cuts omit actions from the edit, never from the actual match.
extends SceneTree

const FPS := 30
const BEAT := 12 # Scrap Circuit, 150 BPM.

const SIZE := Vector2i(1836, 1080)
const STILLS := {
	8: "01-Lot", 51: "02-Signal-Ox", 106: "03-Chain", 139: "04-Jackpot",
	200: "05-Haul", 323: "06-Ice-Jack", 441: "07-Target", 516: "08-Claw",
	623: "09-Knockout", 664: "10-Viper", 731: "11-Ox", 819: "12-Champion",
	893: "13-Weld", 987: "14-Ice-Viper", 1094: "15-Bay", 1122: "16-Rematch",
	1187: "17-Payback", 1226: "18-Finale"
}

const FREIGHT_STILLS := {
	24: "01-Yard", 90: "02-Call", 166: "03-Motor", 215: "04-Receipt",
	280: "05-Key", 312: "06-Ratchet", 381: "07-Sever", 451: "08-Recovery",
	510: "09-Refit", 557: "10-Viper", 601: "11-Conveyor", 843: "12-Arrival",
	984: "13-Porter", 1070: "14-Decision", 1170: "15-Relay", 1256: "16-Tesla",
	1383: "17-Refund", 1575: "18-Knockout"
}
var freight:=false
var duration:=104*BEAT

var game
var pit
var out := ""
var stills := ""
var encoder := {}
var frame := 0
var voice := 0
var assets := {}
var events := []
var failures := 0

func _initialize():
	for arg in OS.get_cmdline_user_args():
		if arg=="--freight":
			freight=true
			duration=136*BEAT
		if arg.begins_with("--capture="): out = arg.trim_prefix("--capture=")
		if arg.begins_with("--stills="): stills = arg.trim_prefix("--stills=")
	run.call_deferred()

func check(ok: bool, context: String):
	if not ok:
		failures += 1
		push_error("Showcase frame %d — %s" % [frame, context])

func key(code: int):
	var e := InputEventKey.new()
	e.keycode = code
	e.pressed = true
	game._input(e)

func pointer(pos: Vector2, pressed := false):
	var e: InputEventMouse
	if pressed:
		e = InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = true
	else:
		e = InputEventMouseMotion.new()
	e.position = pos
	game._input(e)

func button(id: int, pressed := true):
	var available: Dictionary = game.open_buttons()
	check(available.has(id), "Button %d unavailable on %s" % [id, game.screen])
	if available.has(id): pointer(available[id].get_center(), pressed)

func start_encoder():
	# Send the original RGBA frame straight to FFmpeg. Keep the whole 17:10
	# design canvas at full height and pad by 42 pixels on either side.
	var filter := "pad=1920:1080:42:0:color=0x061020,scale=out_color_matrix=bt709,format=yuv420p,fade=out:s=%d:n=12" % (duration-12)
	encoder = OS.execute_with_pipe("ffmpeg", PackedStringArray([
		"-loglevel", "error", "-nostdin", "-y", "-f", "rawvideo", "-pix_fmt", "rgba",
		"-s", "%dx%d" % [SIZE.x, SIZE.y], "-r", str(FPS), "-i", "pipe:0", "-an",
		"-c:v", "libx264", "-threads", "2", "-crf", "16", "-preset", "fast",
		"-vf", filter, "-colorspace", "bt709", "-color_primaries", "bt709",
		"-color_trc", "bt709", out.path_join("picture.mp4")
	]))
	check(not encoder.is_empty(), "Cannot start FFmpeg")

func sounds():
	# Inspect the streams actually selected by main.gd, including variable pitch.
	while voice != game.sound_id:
		var player: AudioStreamPlayer = game.voices[voice]
		var name: String = assets[player.stream]
		events.append([frame, name, player.pitch_scale, player.volume_db])
		voice = (voice+1) % game.voices.size()

func advance(ticks: int):
	for tick in ticks: game._process(1.0 / 120)

func skip(ticks: int):
	advance(ticks)
	voice = game.sound_id

func take(beat: float, ticks := 4):
	check(frame < beat * BEAT, "Non-increasing edit point")
	while frame < beat * BEAT:
		advance(ticks)
		var record := not encoder.is_empty()
		var images:=FREIGHT_STILLS if freight else STILLS
		var still := not stills.is_empty() and images.has(frame)
		if record: sounds()
		if record or still:
			# A quiet menu otherwise has no new frame to capture.
			game.queue_redraw()
			await RenderingServer.frame_post_draw
			var image := root.get_texture().get_image()
			if image.get_size() != SIZE:
				check(false, "Expected %s, got %s" % [SIZE, image.get_size()])
				quit(1)
				return
			if image.get_format() != Image.FORMAT_RGBA8:
				image.convert(Image.FORMAT_RGBA8)
			if still:
				var path := stills.path_join(images[frame] + ".png")
				check(image.save_png(path) == OK, "Could not save " + path)
			if record and not encoder.stdio.store_buffer(image.get_data()):
				check(false, "FFmpeg pipe closed unexpectedly")
				quit(1)
				return
		frame += 1
		if frame % (4 * FPS) == 0 or frame == duration:
			print("Showcase %d/%d  %s  $%d" % [frame, duration, game.screen, game.yard.cash])
	check(game.storage_ok, "Profile write failed")

func off_camera(moves: Array):
	for number in moves:
		var before: int = pit.turn
		key(KEY_1 + number - 1)
		check(pit.turn == before + 1, "Skipped turn did not register")
		skip(136)

func run():
	# Unique paths keep even a direct headless invocation off all real saves.
	game = load("res://main.tscn").instantiate()
	var path := "user://showcase-%d-%d" % [OS.get_process_id(), Time.get_ticks_usec()]
	for prop in ["profile_path", "pit_profile_path", "previous_profile_path", "overdrive_profile_path", "legacy_profile_path"]:
		game.set(prop, path + "-" + prop + ".cfg")
	root.add_child(game)
	game.set_process(false)
	game.set_process_input(false) # Script sends real events directly to _input.
	pit = game.pit_view.pit
	game.yard.seed = 49 # Signal Ox. No inventory, currency or equipment edits.
	game.rng.seed = 77423
	await process_frame
	if not out.is_empty():
		for name in game.clips: assets[game.clips[name]] = name
		voice = game.sound_id
		start_encoder()

	if freight: await return_to_sender()
	else: await payback()
	await finish()

func win_off_camera():
	for i in 26:
		if pit.done: break
		var move:int=4 if pit.energy==3 and pit.target==1 else 1+(pit.intent+2)%3
		off_camera([move])
	check(pit.won and game.screen=="pit_result","Earned win against "+pit.enemy.name)

func return_to_sender():
	# This profile begins at $0. Shots cut away from waiting and the
	# intervening fights. The real simulation still has to win each one.
	pointer(Vector2(480,608),true)
	await take(3)
	key(KEY_K)
	await take(10)
	key(KEY_ENTER)
	await take(12)
	key(KEY_4)
	await take(12.25)
	skip(6)
	key(KEY_A)
	await take(18)
	skip(440)
	check(game.rig.captured,"Starter motor")
	key(KEY_1)
	skip(780)
	key(KEY_3)
	skip(780)
	check(game.screen=="choice" and game.yard.cash==260,"Played First Light")
	await take(20)
	key(KEY_I)
	key(KEY_L)
	key(KEY_K)
	await take(25)
	key(KEY_ENTER)
	win_off_camera()
	button(335)
	pointer(game.pit_view.target_center(3),true)
	check(pit.target==3 and pit.enemy.name=="Ratchet","Rival claw")
	await take(27)
	key(KEY_3)
	await take(30)
	key(KEY_1)
	await take(31)
	await take(33,2)
	await take(34)
	check(pit.severed==3 and pit.condition==90,"Recovered clean claw")
	off_camera([4,1,3])
	key(KEY_4)
	await take(40)
	check(pit.won and game.yard.recovery.fresh,"Viper claw belonged to Ratchet")
	button(335)
	win_off_camera()
	key(KEY_ESCAPE)
	key(KEY_1)
	button(313)
	key(KEY_3)
	button(311)
	key(KEY_4)
	button(313,false)
	await take(42)
	button(313)
	await take(44)
	check(game.yard.fit==[3,0,1,3],"Fitted Fang Viper")
	key(KEY_Q)
	button(343)
	off_camera([1,3,4,3])
	key(KEY_1)
	await take(48)
	check(pit.won and game.yard.viper_win,"Won with fitted claw")
	for i in 2:
		button(335)
		win_off_camera()
	key(KEY_ESCAPE)
	key(KEY_L)
	key(KEY_K)
	key(KEY_ENTER)
	await take(50)
	button(93)
	await take(54)
	check(game.yard.lift_ready() and game.yard.cash==1910,"Paid for the conveyor")
	key(KEY_K)
	await take(58)
	button(602)
	await take(79)
	check(game.freight.page=="evidence","Doors open")
	await take(86)
	key(KEY_ENTER)
	key(KEY_RIGHT)
	await take(92)
	key(KEY_ENTER)
	check(game.yard.route==2,"Broadcast")
	await take(95)
	key(KEY_ENTER)
	await take(96)
	key(KEY_ENTER)
	await take(100)
	check(game.yard.linked,"Elected to enable the pair")
	key(KEY_Z)
	key(KEY_W)
	win_off_camera()
	button(335)
	win_off_camera()
	button(335)
	await take(102)
	button(343)
	check(pit.rules==2 and pit.enemy.name=="Tesla Fang","High Voltage final")
	await take(105)
	key(KEY_2)
	await take(108)
	key(KEY_3)
	await take(112)
	check(pit.preview(3).refund==1,"Claw refund forecast")
	await take(114)
	key(KEY_4)
	await take(115)
	await take(117,2)
	await take(118)
	check(pit.energy==1 and pit.last.refund==1,"Refunded")
	key(KEY_1)
	await take(121)
	key(KEY_4)
	await take(125)
	key(KEY_2)
	await take(126)
	await take(130,2)
	await take(136)
	check(pit.won and pit.hp==69 and pit.condition==90,"Clean final")
	check(game.yard.cash==4660 and game.yard.cups[1]==1,"One broadcast prize")

func payback():
	pointer(Vector2(480, 608), true)
	await take(2)
	key(KEY_O)
	await take(4)
	key(KEY_4)
	await take(6)
	key(KEY_3)
	await take(7)
	key(KEY_1)
	await take(15)
	skip(60)
	check(game.screen == "result" and game.rig.jackpot and game.yard.cash == 710, "Five-part chain")
	check(game.yard.fresh.size() == 5 and not game.yard.rack[3][3], "Salvage provenance")
	await take(19)
	key(KEY_G)
	button(312, false)
	await take(20)
	button(312)
	await take(22)
	button(302)
	button(313, false)
	await take(23)
	button(313)
	await take(25)
	button(301)
	button(312, false)
	await take(26)
	button(312)
	await take(28)
	check(game.yard.fit == [2,3,2,0], "Ice Jack equipment")

	key(KEY_Q)
	key(KEY_T)
	await take(30)
	off_camera([1,3,2,3])
	key(KEY_4)
	await take(32)
	skip(60)
	check(pit.won and game.yard.spares.size() == 1, "Tin Lizzy spare")

	button(335)
	await take(34)
	var claw: Vector2 = game.pit_view.target_center(3)
	pointer(claw, true)
	check(pit.target == 3 and pit.enemy.name == "Ratchet", "Target Ratchet's front claw")
	await take(37)
	key(KEY_3)
	await take(40)
	check(pit.durability[3] > 0 and pit.durability[3] < pit.integrity_max[3], "First hit weakened claw")
	key(KEY_1)
	await take(41)
	await take(43, 2) # Half speed at the joint.
	check(pit.severed == 3 and pit.condition == 90, "Clean Viper claw")
	await take(46)
	key(KEY_2)
	await take(49)
	off_camera([1])
	await take(50)
	key(KEY_4)
	await take(51)
	await take(53, 2)
	await take(58)
	var part: Dictionary = game.yard.recovery
	check(pit.won and part.get("fresh",false) and part.slot == 3 and part.family == 3 and part.rarity == 1, "Rare Viper claw earned")

	button(335)
	key(KEY_T)
	await take(59)
	off_camera([2,1])
	key(KEY_4)
	await take(63)
	off_camera([1,2])
	key(KEY_4)
	await take(70)
	check(game.screen == "pit_result" and pit.won and game.yard.cups[0] == 1 and game.yard.cash == 1910, "Scrapyard trophy and purse")

	button(336)
	await take(71)
	key(KEY_S)
	await take(74)
	key(KEY_R)
	await take(76)
	check(game.yard.spares.back().condition == 100 and game.yard.cash == 1887, "Restored duplicate")
	key(KEY_S)
	await take(79)
	check(game.yard.spares.size() == 1 and game.yard.cash == 1967, "Sold duplicate")
	key(KEY_ESCAPE)
	check(game.pit_view.slot == 3, "Garage opens on recovered slot")
	await take(80)
	button(313, false)
	await take(81)
	button(313)
	await take(84)
	check(game.yard.fit == [2,3,2,3], "Ice Viper equipment")

	# Name the rebuilt fighter and keep it in bay one for the rematch.
	key(KEY_B)
	button(362, false)
	await take(85)
	key(KEY_N)
	await take(85.5)
	var tag := "PAYBACK"
	for i in tag.length():
		key(tag.unicode_at(i))
		await take(85.75 + .25 * i)
	await take(88)
	key(KEY_ENTER)
	button(367, false)
	await take(89)
	button(367)
	button(373, false)
	await take(90)
	button(373)
	await take(92)
	var saved: Dictionary = game.yard.builds[0]
	check(saved.get("paint") == 4 and saved.get("callsign") == tag and saved.get("fit") == [2,3,2,3], "Saved Afterglow build")
	key(KEY_ESCAPE)

	# Defeat Tin Lizzy again before facing the original owner of the claw.
	key(KEY_Q)
	key(KEY_T)
	off_camera([1,3,2,3,4])
	check(pit.won and game.yard.bout == 1, "Qualified for rematch")
	button(335)
	key(KEY_T)
	await take(94)
	key(KEY_3)
	await take(97)
	key(KEY_1)
	await take(100)
	off_camera([2,1])
	key(KEY_4)
	await take(101)
	await take(104, 2)
	check(game.pit_view.callsign() == tag and game.yard.paint == 4, "Rematch build identity")
	check(pit.won and pit.enemy.name == "Ratchet" and pit.severed == 2 and game.yard.bout == 2, "Won rematch using Viper claw")

func finish():
	check(frame == duration, "Unexpected runtime")

	if not encoder.is_empty():
		encoder.stdio.close()
		while OS.is_process_running(encoder.pid): await process_frame
		check(OS.get_process_exit_code(encoder.pid) == 0, "FFmpeg encoding failed")
		var file := FileAccess.open(out.path_join("events.json"), FileAccess.WRITE)
		file.store_string(JSON.stringify({"frames":frame, "fps":FPS, "events":events, "freight":freight}))
		file.close()
	for ext in ["", ".bak"]:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(game.profile_path+ext))
	print("Showcase %d frames. %d failures." % [frame, failures])
	if failures or DisplayServer.get_name() == "headless":
		quit(1 if failures else 0)
	else:
		game._close_game()
