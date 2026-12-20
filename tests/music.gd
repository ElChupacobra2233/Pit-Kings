## godot --headless --path CutForParts --script ../tests/music.gd
extends SceneTree

var failures := 0

func _initialize() -> void:
	run.call_deferred()

func check(condition: bool, message: String) -> void:
	if condition: return
	failures += 1
	printerr("Failed: ",message)

func run() -> void:
	var game=load("res://main.tscn").instantiate()
	var path := "user://music-%d-%d.cfg" % [OS.get_process_id(),Time.get_ticks_usec()]
	game.profile_path=path
	game.pit_profile_path=path+".v5"
	game.previous_profile_path=path+".v4"
	game.overdrive_profile_path=path+".v3"
	game.legacy_profile_path=path+".v2"
	game.visible=false
	root.add_child(game)
	game.set_process(false)
	# Load the real mixer even on a headless runner. Advance crossfades by hand.
	if not game.music: game.load_music()
	game.music_fade.custom_step(.3)
	var yard=game.music
	check(game.playing_song=="yard" and is_equal_approx(yard.volume_db,-16),"yard gain")
	game.pit_view.garage()
	var bench=game.music
	check(game.playing_song=="workbench" and is_equal_approx(bench.stream.get_length(),32),"garage cue")
	check(bench.stream.loop_end==705600 and bench.stream.loop_mode==AudioStreamWAV.LOOP_FORWARD,"loop")
	game.music_fade.custom_step(.12)
	check(bench.volume_linear>0 and yard.volume_linear>0,"overlapping fades")
	game.music_fade.custom_step(.2)
	check(yard.stream_paused and is_equal_approx(bench.volume_db,-18),"yard pauses after fading out")
	for key in ["spares","builds","garage"]:
		game.set_screen(key)
		check(game.music==bench and not bench.stream_paused,"same phrase in "+key)
	game.pit_view.begin(0)
	game.music_fade.custom_step(.3)
	check(game.playing_song=="arena" and is_equal_approx(game.music.volume_db,-16),"arena")
	# Exercise mixing independently of the postgame unlock or live animation.
	var prior=game.clips.get("lfram")
	game.clips.lfram=game.clips.bell
	var alert:AudioStreamPlayer=game.voices[0]
	alert.stream=game.clips.lfram
	alert.play()
	game.reduced=false
	check(game.effect_db("smash")==-5 and game.effect_db("lfram")==-4,"normal combat levels")
	game.reduced=true
	check(game.effect_db("lfram")==-1 and game.effect_db("smash")==-15,"overlapping warning")
	check(game.effect_db("crash")==-4,"KO level")
	game.set_screen("pit_pause")
	check(game.effect_db("toggle")==-5.5,"pause ignores warnings")
	alert.stop()
	if prior: game.clips.lfram=prior
	else: game.clips.erase("lfram")
	game.set_screen("arena")
	check(game.effect_db("smash")==-5,"warning finished")
	game.reduced=false
	game.set_screen("pit_pause")
	game.music_fade.custom_step(.3)
	check(is_equal_approx(game.music.volume_db,-21),"pause level")
	game.set_screen("garage")
	game.music_fade.custom_step(.06)
	game.activate(22)
	for track in game.loops.values():
		check((not track.has_stream_playback() or track.stream_paused) and track.volume_linear<.0001,"mute all fading tracks")
	game.activate(22)
	game.music_fade.custom_step(.3)
	check(not bench.stream_paused and is_equal_approx(bench.volume_db,-18),"unmute")
	game.set_screen("line")
	game.music_fade.custom_step(.3)
	var score:AudioStreamSynchronized = game.music.stream
	check(game.playing_song=="linefloor" and is_equal_approx(game.music.volume_db,-18),"line level")
	var base:AudioStreamWAV=score.get_sync_stream(0)
	var beat:AudioStreamWAV=score.get_sync_stream(1)
	check(base.loop_end==3*beat.loop_end and beat.loop_end==176399,"synchronous native loops")
	check(score.get_sync_stream_volume(1)<=-79,"conveyor idle")
	game.set_line_busy(true)
	game.line_fade.custom_step(.1)
	var mid:float=score.get_sync_stream_volume(1)
	check(mid>-79 and mid<-3,"conveyor fade in")
	game.set_line_busy(false)
	game.line_fade.custom_step(.05)
	check(score.get_sync_stream_volume(1)<mid,"reverse a partial fade")
	game.set_line_busy(true)
	game.line_fade.custom_step(.3)
	check(is_equal_approx(score.get_sync_stream_volume(1),-3),"conveyor level")
	game.activate(22)
	check(game.music.stream_paused,"mute both layers")
	game.activate(22)
	game.set_screen("lot")
	game.line_fade.custom_step(.3)
	game.music_fade.custom_step(.3)
	check(not game.line_active and score.get_sync_stream_volume(1)<=-79,"reset on exit")
	game.set_screen("roll")
	game.music_fade.custom_step(.3)
	check(game.playing_song=="platform" and is_equal_approx(game.music.volume_db,-18),"crew score")
	check(game.music.stream.loop_end==661499,"station loop including the final interpolation guard")
	for i in 6: check(game.clips.has("roll%d"%i),"crew call %d"%i)
	check(game.clips.has("homesix"),"return whistle")
	game.set_screen("terminus")
	game.music_fade.custom_step(.3)
	check(game.playing_song=="terminus" and is_equal_approx(game.music.volume_db,-21),"last freight score")
	check(game.music.stream.loop_end==1058399,"terminal loop interpolation guard")
	for name in game.RAIL_WARNINGS:
		check(game.clips.has(name),"missing warning "+name)
	game.terminus.arrival=true
	game.update_music()
	game.music_fade.custom_step(.3)
	check(game.playing_song=="daybreak" and is_equal_approx(game.music.volume_db,-18),"arrival score")
	check(game.music.stream.loop_end==714419 and game.clips.has("lfunseal") and game.clips.has("lfclasp"),"contact and loop seam")
	game.set_screen("lot")
	game.music_fade.custom_step(.3)
	check(not game.terminus.arrival and game.loops.daybreak.stream_paused,"reset the crossing at the yard")
	var original=game.pit_view.pit
	var rival=preload("res://last_freight_pit.gd").new()
	check(rival.begin(0,[0,0,0,0],1,0),"temporary non-paying roster")
	game.pit_view.pit=rival
	for mode in ["arena","pit_pause","replay","pit_result"]:
		game.set_screen(mode)
		game.music_fade.custom_step(.3)
		check(game.playing_song=="terminus","same song through "+mode)
	game.pit_view.pit=original
	game.set_screen("arena")
	check(game.playing_song=="arena","back to regular spotlights")
	await create_timer(.15).timeout
	for player in game.loops.values(): player.stop()
	game.free()
	for file in [path,path+".bak"]:
		if FileAccess.file_exists(file): DirAccess.remove_absolute(ProjectSettings.globalize_path(file))
	await create_timer(.22).timeout
	print("Native music routing, loop, crossfades, ducking and mute. %d failures."%failures)
	quit(1 if failures else 0)
