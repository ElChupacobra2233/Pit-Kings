extends Node2D
## Cut for Parts. Rendering and input only. The rig advances in fixed steps.
const BOARD := Vector2(400,0)
const STEP := 1.0 / 120.0
const GOLD := Color("#ffc143")
const AQUA := Color("#53f3e4")
const INK := Color("#071422")
const STEEL := Color("#223950")
const SNOW := Color("#fffdf1")
const FOG := Color("#a8c1d2")
const RED := Color("#ff745f")
const FLOOR_Y := 708
const TITLE := preload("res://art/display.ttf")
const UI := preload("res://art/ui.ttf")
const BG := preload("res://art/foundry.png")
const SIZES := {"arm":Vector2(138,146),"claw":Vector2(122,137),"head":Vector2(190,141),
	"body":Vector2(254,176),"frame":Vector2(210,140),"motor":Vector2(128,118)}
const TYPES := ["claw","arm","head","motor","arm","claw"]
const SAVE_PATH := "user://scrapyard7.cfg"
var profile_path := SAVE_PATH
var pit_profile_path := "user://scrapyard5.cfg"
var previous_profile_path := "user://scrapyard4.cfg"
var overdrive_profile_path := "user://scrapyard3.cfg"
var legacy_profile_path := "user://scrapyard2.cfg"
const HUB_MARKET := Rect2(502,721,218,60)
const HUB_PIT := Rect2(735,721,248,60)
var pit_view
var office:=preload("res://office.gd").new()
var freight:=preload("res://freight.gd").new()
var workshop:=preload("res://line_shop.gd").new()
var roll:=preload("res://roll_call.gd").new()
var terminus:=preload("res://terminus.gd").new()
const NIGHT_BACK := Rect2(1128,29,170,58)
const NIGHT_ACTION := Rect2(705,605,299,64)
const NIGHT_RETRY := Rect2(356,605,299,64)
const NIGHT_OFFICE := Rect2(540,685,280,53)
const NIGHT_PINK := Color("#ff86da")
const FOE_TINT := [Color("#ffb736"),Color("#65ddff"),Color("#ff7854"),Color("#ff9970"),Color("#62deda"),Color("#d79aff")]
var night_tab := 0
var night_first := false
var night_bank := 0
var night_premium := 0
var night_bounty := 0
var night_started := 0.0
var night_result_at := 0.0
var night_level := -1
var night_open := 0.0
var night_cards := []
const NEON := Color("#ccff64")
const VIOLET := Color("#d794ff")
const HUB_ORIGIN := Vector2(172,616)
const HUB_SITES := ["OVERDRIVE","WORKSHOP","DISPATCH","EXPAND"]
const HUB_MOTION := Rect2(1001,24,200,52)
const HUB_SOUND := Rect2(1218,24,118,52)
const HUB_RUSH := Rect2(24,721,226,60)
const HUB_STORY := Rect2(265,721,222,60)
const EXPAND_BUY := Rect2(696,580,274,61)
const EXPAND_BACK := Rect2(390,580,268,61)
const TO_LOT := Rect2(254,86,117,45)
const AFTER_LOT := Rect2(572,714,216,54)
var walker := HUB_ORIGIN
var face := 1
var destination := Vector2(-1,-1)
var walking_site := -1
var keys_down := {}
var stride := 0.0
var walking := false
var step_timer := 0.0
var playing_song := ""
var loops := {}
var combo_time := 0.0
var jackpot_timer := 0.0
var win_coins := []
var active_rank := 1
var expansion_time := 0.0
const LEFT := Rect2(28,539,165,60)
const RIGHT := Rect2(206,539,165,60)
const PAUSE := Rect2(28,715,144,53)
const RETRY := Rect2(183,715,126,53)
const SOUND := Rect2(320,715,51,53)
const GARAGE := Rect2(28,86,107,45)
const ORDERS := Rect2(143,86,103,45)
const OKAY := Rect2(705,558,257,61)
const AGAIN := Rect2(398,558,257,61)
const RESULT_YARD := Rect2(398,638,257,50)
const RESULT_ORDERS := Rect2(705,638,257,50)
const SELL := Rect2(391,564,271,66)
const INSTALL := Rect2(698,564,271,66)
const CLOSE_YARD := Rect2(1104,711,223,58)
const YARD_ORDERS := Rect2(876,711,208,58)
const CREW_CALL := Rect2(38,711,302,58)
const YARD_RESTART := Rect2(427,711,218,58)
const JOBS_BACK := Rect2(1152,26,174,53)
const JOBS_YARD := Rect2(953,26,179,53)
const STEAM := Color("#b5dcec")
const NAMES := ["MINER","MAMMOTH","ATLAS","VIPER"]
const PART_NAMES := ["Head","Turbine","Stacks"]
const RIG_NAMES := ["robot","mammoth","atlas","viper"]
const COLORS := [GOLD, Color("#ff8667"), Color("#69c9fc"),NEON]
var rig
var yard
var sprites := {}
var clips := {}
var voices: Array[AudioStreamPlayer] = []
var sound_id := 0
var muted := false
var reduced := false
var profile := ConfigFile.new()
var pad_mode:=false
var bindings := preload("res://bindings.gd").new()
var controls := preload("res://controls.gd").new()
var profile_store := preload("res://profile_store.gd").new()
var rail_series=preload("res://last_freight.gd").new()
var storage_ok := true
var save_recovered := false
var accumulator := 0.0
var t := 0.0
var particles := []
var labels := []
var hover := Vector2(-10,-10)
var drawn_hover := -1
var sampled_pointer := Vector2.INF
var focus := -1
var result_delay := -1.0
var shake := 0.0
var hi := false
var rng := RandomNumberGenerator.new()
var screen := "play"
var resume_mode := "play"
var menu_key := -1
var static_menu := false
var was_low_power := false
var next_job := 0
var active_levels := [0,0,0]
var notice := ""
var sale_value := 0
var last_confirm_pos := Vector2(-500,-500)
var last_confirm_at := -1.0
var paid_at := [-1.0,-1.0,-1.0]
var last_plan := -1
var plan_changed_at := -1.0
const Guide = preload("res://guide.gd")
var campaign_replay := false
var lift := 0.0
var departure := 0.0
var order: Dictionary
var music: AudioStreamPlayer
var music_fade: Tween
var line_fade: Tween
var line_active := false

func _ready() -> void:
	pad_mode=not Input.get_connected_joypads().is_empty()
	Input.joy_connection_changed.connect(_controller_changed)
	was_low_power = OS.low_processor_usage_mode
	if DisplayServer.get_name() != "headless":
		get_tree().auto_accept_quit = false
		get_window().close_requested.connect(_close_game,CONNECT_ONE_SHOT)
	get_window().title="Cut for Parts • Pit Kings"
	rig = load("res://rig.gd").new()
	yard = load("res://yard.gd").new()
	for prefix in ["robot","mammoth","atlas","deck1","deck2","viper"]:
		for key in SIZES:
			load_art(prefix+"_"+key)
	for i in range(-1,6): load_art("village"+("" if i<0 else str(i)))
	for i in 6: load_art("relic%d"%i)
	for i in 7: load_art("worker%d"%i)
	for i in 4: load_art("lot%d"%i if i>0 else "lot")
	for i in 3: load_art("gear%d"%i)
	load_art("market")
	load_art("dealer")
	load_art("porter")
	load_art("porter_lid")
	load_art("marr")
	for i in 6: load_art("crew%d"%i)
	for key in ["line_gate","line_plate","line_winding","foreman","foreman0","foreman1","foreman2"]: load_art(key)
	for i in 6: load_art("plan%d"%i)
	for i in 3:
		load_art("rival%d"%i)
		for k in ["head","body","motor","arm","claw","shell"]: load_art("boss%d_%s"%[i,k])
	create_night_cards()
	pit_view=preload("res://pit_view.gd").new(self)
	for key in ["sever","weld","crash","bell","punch","smash","guard","champ","roar","unlock","plan","forge","cut","pulse","hit","bank","crunch","toggle","win","miss","buy","sell","install","train","chain","jackpot","step","expand","radio","hatch","freight",
		"gateplate","gatecoil","dropplate","dropcoil","binfull","stamp","tinready",
		"roll0","roll1","roll2","roll3","roll4","roll5","homesix","lfunseal","lfclasp"] + RAIL_WARNINGS:
		var path = "res://audio/" + key + ".wav"
		if ResourceLoader.exists(path): clips[key] = load(path)
	for i in 10:
		var player := AudioStreamPlayer.new()
		add_child(player)
		voices.append(player)
	var v6_path := "user://scrapyard6.cfg" if profile_path==SAVE_PATH else profile_path+".v6"
	profile = profile_store.read(profile_path, [pit_profile_path, previous_profile_path,
		overdrive_profile_path, legacy_profile_path], v6_path)
	bindings.restore(preferences_path())
	pit_view.film.restore(profile)
	save_recovered = profile_store.recovered
	storage_ok = not profile_store.blocked
	if profile.has_section_key("iron","yard"):
		yard.restore(profile.get_value("iron","yard"))
		reduced = profile.get_value("iron","reduced",false)
		muted = profile.get_value("iron","silent",false)
	pit_view.belts.load_belts(self)
	if DisplayServer.get_name()!="headless": load_music()
	rng.randomize()
	resume_profile(true)

func resume_profile(initial:bool) -> void:
	var current:bool = profile.get_value("iron","version",0)==profile_store.VERSION
	rail_series.load_profile(yard,profile.get_value("last_freight","state",{}) if current else {})
	roll.receipt={}
	var n := clampi(profile.get_value("iron","job",0),0,yard.unlocked)
	if yard.pending>=0:
		# An unclaimed part must be resolved once, even after a quit.
		load_section(n)
		rig.score = int(profile.get_value("receipt","score",0))
		rig.caught = profile.get_value("receipt","caught",[])
		campaign_replay = profile.get_value("receipt","campaign_replay",false)
		if campaign_replay: roll.recapture(yard,n)
		rig.captured = true
		rig.decided = true
		rig.done = true
		rig.won = true
		rig.settled = true
		result_delay = 0.0
		next_job = n
		set_screen("choice")
		if initial: save_profile()
	else:
		if initial: reset_job(n)
		else:
			next_job=n
			load_section(n)
		enter_lot()

func apply_import(incoming:ConfigFile) -> void:
	# Only the confirmation path can call this, after verified disk writes.
	# Invalidate the old fighter, previews and receipts before resuming.
	profile=incoming
	yard.restore(profile.get_value("iron","yard"))
	storage_ok=true
	save_recovered=false
	pit_view=preload("res://pit_view.gd").new(self)
	pit_view.film.restore(profile)
	pit_view.belts.load_belts(self)
	walker=HUB_ORIGIN
	face=1
	stride=0.0
	expansion_time=0.0
	campaign_replay=false
	sale_value=0
	hi=false
	night_level=-1
	shake=0.0
	lift=0.0
	departure=0.0
	particles.clear()
	labels.clear()
	notice=""
	resume_profile(false)

func load_art(key:String) -> void:
	var path := "res://art/"+key+".svg"
	if ResourceLoader.exists(path): sprites[key] = load(path)

func profile_snapshot() -> ConfigFile:
	profile_store.stamp(profile)
	profile.set_value("iron","yard",yard.dump())
	profile.set_value("iron","silent",muted)
	profile.set_value("iron","reduced",reduced)
	profile.set_value("iron","job",next_job)
	var rail:Dictionary=rail_series.snapshot(yard)
	if not rail.is_empty(): profile.set_value("last_freight","state",rail)
	elif profile.has_section_key("last_freight","state"): profile.erase_section_key("last_freight","state")
	if yard.pending>=0:
		profile.set_value("receipt","score",rig.score)
		profile.set_value("receipt","caught",rig.caught)
		profile.set_value("receipt","campaign_replay",campaign_replay)
	return profile

func save_profile() -> bool:
	storage_ok = profile_store.write(profile_path, profile_snapshot())
	return storage_ok

func _exit_tree() -> void:
	# The low-power flag is global. Leave the next scene its original setting.
	if static_menu: OS.low_processor_usage_mode = was_low_power

func preferences_path() -> String:
	# The device keeps its bindings across save schema upgrades. Test
	# profiles still get their own sidecars, even in a packed build.
	return "user://pit-kings" if profile_path==SAVE_PATH else profile_path

func set_screen(mode:String) -> void:
	var saved_joint:=focus if screen=="play" and mode=="manual" else -1
	if screen=="roll" and mode!="roll": roll.silence(self)
	if screen=="terminus" and mode!="terminus": terminus.close_arrival(self)
	screen = mode
	# Freeze the board behind the manual and receipts. Keep timed results live.
	static_menu = mode in ["yard","orders","pit_pause","spares","office","controls","line","roll","manual","choice","link"] \
		or (mode=="result" and not rig.rush and rig.battle<0) \
		or (reduced and mode in ["garage","builds","fight_room","championships"])
	OS.low_processor_usage_mode = static_menu or was_low_power
	keys_down.clear()
	update_music()
	menu_key = -1
	focus = saved_joint
	accumulator = 0.0
	notice = ""
	queue_redraw()

func load_section(n:int) -> void:
	active_levels = yard.levels.duplicate()
	rig.reset(n,active_levels[0],active_levels[1],active_levels[2])
	order = rig.jobs[n]

func reset_job(n:int) -> void:
	if yard.pending>=0 or n<0 or n>yard.unlocked: return
	var travel: bool = not order.is_empty() and order.rig==rig.jobs[n].rig and order.deck!=rig.jobs[n].deck
	set_screen("play")
	resume_mode = "play"
	hi = false
	result_delay = -1.0
	particles.clear()
	labels.clear()
	shake = 0.0
	sale_value = 0
	roll.receipt={}
	load_section(n)
	update_music()
	next_job = n
	lift = .65 if travel and not reduced else 0.0
	save_profile()

func settle(install:bool) -> void:
	if screen!="choice" or yard.pending<0: return
	var price: int = yard.relics[yard.pending].price
	if not yard.resolve(install): return
	sale_value = 0 if install else price
	next_job = mini(rig.job+1,yard.unlocked)
	if not roll.receipt.is_empty() and yard.trip_job()>=0: next_job=yard.trip_job()
	save_profile()
	sound("install" if install else "sell")
	if yard.complete() and not campaign_replay:
		departure = 0.0
		set_screen("ending")
		sound("train")
	else: set_screen("result")

func open_section(mode:String) -> void:
	if yard.pending>=0 or screen=="ending": return
	if screen in ["play","result","lot","night"]: resume_mode = screen
	set_screen(mode)
	sound("toggle")

func buy(slot:int) -> void:
	# A second confirm must not accept the next, more expensive level.
	# Input can switch between mouse, keyboard and controller mid-gesture.
	if screen!="yard" or slot<0 or slot>=paid_at.size() or t-paid_at[slot]<.42: return
	var amount: int = yard.cost(slot)
	if yard.buy(slot):
		paid_at[slot]=t
		sound("buy")
		notice = "Paid $%d. %s level %d on your next run."%[amount,yard.gear[slot].name,yard.levels[slot]]
		save_profile()
	else:
		notice = "Fully upgraded." if amount==0 else "Salvage $%d more to buy this upgrade."%(amount-yard.cash)
		sound("toggle")

func enter_lot() -> void:
	if yard.pending>=0: return
	if screen=="lot": return
	destination = Vector2(-1,-1)
	walking_site = -1
	walking = false
	set_screen("lot")
	resume_mode = "lot"
	sound("toggle")

func run_campaign() -> void:
	if yard.pending>=0: return
	reset_job(next_job)
	sound("toggle")

func run_rush() -> void:
	if yard.pending>=0: return
	active_levels = yard.loadout()
	night_level=yard.mod
	active_rank = yard.rank
	rig.rush_reset(yard.seed,yard.rank,yard.expansion,active_levels[0],active_levels[1],active_levels[2])
	order = rig.jobs[rig.job]
	resume_mode = "play"
	set_screen("play")
	hi = false
	sale_value = 0
	result_delay = -1.0
	particles.clear()
	labels.clear()
	combo_time = 0
	jackpot_timer = 0
	win_coins.clear()
	shake = 0
	lift = 0
	save_profile()
	sound("toggle")

func restart() -> void:
	if rig.battle>=0: begin_fight(rig.battle)
	elif rig.rush: run_rush()
	else: reset_job(rig.job)

func expand_lot() -> void:
	if screen!="expand" or yard.expansion>=3: return
	if yard.expand():
		expansion_time = 2.2
		save_profile()
		set_screen("lot")
		sound("expand")
	else:
		notice = "Earn another $%d to expand."%(yard.plans[yard.expansion].cost-yard.cash)
		sound("toggle")

func site_x(k:int) -> float:
	return k*340+170.0

func nearest_site() -> int:
	return clampi(floori(walker.x/340),0,3)

func move_to_site(k:int) -> void:
	walking_site = k
	destination = Vector2(site_x(k),573)

func visit(k:int) -> void:
	walking = false
	walking_site = -1
	destination = Vector2(-1,-1)
	match k:
		0: run_rush()
		1: open_section("yard")
		2: open_section("orders")
		3: open_section("expand")

func interact() -> void:
	var site := nearest_site()
	if absf(walker.x-site_x(site))<=128: visit(site)
	else: move_to_site(site)

func walk_tick(dt:float) -> void:
	var direction := Vector2.ZERO
	if keys_down.has(KEY_A) or keys_down.has(KEY_LEFT): direction.x -= 1.0
	if keys_down.has(KEY_D) or keys_down.has(KEY_RIGHT): direction.x += 1.0
	if keys_down.has(KEY_W) or keys_down.has(KEY_UP): direction.y -= 1.0
	if keys_down.has(KEY_S) or keys_down.has(KEY_DOWN): direction.y += 1.0
	for controller in Input.get_connected_joypads():
		var stick := Vector2(Input.get_joy_axis(controller,JOY_AXIS_LEFT_X),Input.get_joy_axis(controller,JOY_AXIS_LEFT_Y))
		if stick.length()>.28: direction += stick
	var previous := walker
	if direction.length_squared()>0:
		menu_key=-1
		destination = Vector2(-1,-1)
		walking_site = -1
		walker += direction.limit_length(1)*Vector2(465,230)*dt
	elif destination.x>=0:
		walker = walker.move_toward(destination,625.0*dt)
		if walker.distance_squared_to(destination)<.1:
			if walking_site>=0:
				visit(walking_site)
				return
			destination = Vector2(-1,-1)
	walker = walker.clamp(Vector2(64,515),Vector2(1296,682))
	if absf(previous.x-walker.x)>.01: face = 1 if walker.x>previous.x else -1
	walking = previous.distance_squared_to(walker)>.0001
	step_timer = maxf(0.0,step_timer-dt)
	expansion_time = maxf(0.0,expansion_time-dt)
	if walking:
		stride += dt*12.0
		if step_timer<=0:
			sound("step")
			step_timer = .245

func lot_button(id:int) -> bool:
	if id>=80 and id<=83: move_to_site(id-80)
	elif id==84:
		walking_site=-1
		destination=hover.clamp(Vector2(64,515),Vector2(1296,682))
	elif id==90: enter_lot()
	elif id==91: run_rush()
	elif id==92: run_campaign()
	elif id==93: expand_lot()
	else: return false
	return true

func introductory_job() -> bool:
	return next_job==0 and not yard.cleared[0]

func first_arrival() -> bool:
	return introductory_job() and walker==HUB_ORIGIN and destination.x<0 and keys_down.is_empty()

func lot_focus(backwards:bool) -> void:
	var ids := open_buttons().keys()
	ids.erase(84) # The walking surface is not an action.
	if introductory_job():
		ids.erase(92)
		ids.push_front(92)
	var index := ids.find(menu_key)
	if index<0: menu_key=ids.back() if backwards else ids.front()
	else: menu_key=ids[posmod(index+(-1 if backwards else 1),ids.size())]
	destination=Vector2(-1,-1)
	walking_site=-1

func lot_input(e:InputEvent) -> bool:
	if screen!="lot": return false
	if e is InputEventKey:
		var key:int=e.keycode
		if key in [KEY_UP,KEY_W,KEY_DOWN,KEY_S,KEY_LEFT,KEY_A,KEY_RIGHT,KEY_D]:
			if e.pressed:
				menu_key=-1
				keys_down[key]=true
			else: keys_down.erase(key)
			return true
		if not e.pressed or e.echo: return true
		match key:
			KEY_TAB: lot_focus(e.shift_pressed)
			KEY_ENTER,KEY_KP_ENTER,KEY_SPACE:
				if menu_key>=0: activate(menu_key)
				elif first_arrival(): run_campaign()
				else: interact()
			KEY_E: interact()
			KEY_N: open_night(0)
			KEY_G: pit_view.garage()
			KEY_I: office.open(self)
			KEY_K: freight.open(self)
			KEY_F: workshop.open(self)
			KEY_R: roll.open(self)
			KEY_T: terminus.open(self)
			KEY_F2: activate(94)
			KEY_O: run_rush()
			KEY_C: run_campaign()
			KEY_M,KEY_Y,KEY_J: return false
			KEY_1,KEY_2,KEY_3,KEY_4: move_to_site(key-KEY_1)
			KEY_ESCAPE:
				destination=Vector2(-1,-1)
				walking_site=-1
				menu_key=-1
		return true
	if e is InputEventJoypadButton:
		var directions := {JOY_BUTTON_DPAD_LEFT:KEY_LEFT,JOY_BUTTON_DPAD_RIGHT:KEY_RIGHT,JOY_BUTTON_DPAD_UP:KEY_UP,JOY_BUTTON_DPAD_DOWN:KEY_DOWN}
		var key:int = e.button_index
		if directions.has(key):
			if e.pressed: keys_down[directions[key]]=true
			else: keys_down.erase(directions[key])
			return true
		if not e.pressed: return true
		match key:
			JOY_BUTTON_RIGHT_SHOULDER: open_night(0)
			JOY_BUTTON_RIGHT_STICK: activate(94)
			JOY_BUTTON_LEFT_STICK: office.open(self)
			JOY_BUTTON_LEFT_SHOULDER: pit_view.garage()
			JOY_BUTTON_A: interact()
			JOY_BUTTON_B: destination=Vector2(-1,-1); walking_site=-1
			JOY_BUTTON_Y: run_campaign()
			JOY_BUTTON_START: run_rush()
			JOY_BUTTON_BACK:
				if roll.ready(yard): roll.open(self,-1,true)
				else: return false
			JOY_BUTTON_X: return false
		return true
	return false

func load_music() -> void:
	for song in ["yard","rush","titans","arena","workbench","linefloor","platform","terminus","daybreak"]:
		var path:String = "res://audio/"+song+".wav"
		if not ResourceLoader.exists(path): continue
		var track: AudioStreamWAV = load(path).duplicate()
		track.loop_mode = AudioStreamWAV.LOOP_FORWARD
		track.loop_begin = 0
		track.loop_end = roundi(track.get_length()*track.mix_rate)
		if song in ["platform","terminus","daybreak"]: track.loop_end-=1 # Guard QOA interpolation across the seam.
		var player := AudioStreamPlayer.new()
		player.stream = _line_score(track) if song=="linefloor" else track
		player.volume_linear = 0.0
		add_child(player)
		loops[song] = player
	update_music()

func _line_score(track:AudioStreamWAV) -> AudioStreamSynchronized:
	# Play the conveyor silently from the same sample clock. Leave a silent
	# frame per eight seconds at the QOA boundary, preserving the 3:1 ratio.
	var beat:AudioStreamWAV = load("res://audio/linebeat.wav").duplicate()
	beat.loop_mode = AudioStreamWAV.LOOP_FORWARD
	beat.loop_begin = 0
	beat.loop_end = roundi(beat.get_length()*beat.mix_rate)-1
	track.loop_end -= 3
	var pair := AudioStreamSynchronized.new()
	pair.stream_count = 2
	pair.set_sync_stream(0,track)
	pair.set_sync_stream(1,beat)
	pair.set_sync_stream_volume(1,-80)
	return pair

func set_line_busy(active:bool) -> void:
	active = active and screen=="line"
	if active==line_active or not loops.has("linefloor"): return
	line_active = active
	if line_fade: line_fade.kill()
	var pair:AudioStreamSynchronized = loops["linefloor"].stream
	var start := db_to_linear(pair.get_sync_stream_volume(1))
	line_fade = create_tween().set_trans(Tween.TRANS_SINE)
	line_fade.tween_method(func(gain:float): pair.set_sync_stream_volume(1,linear_to_db(gain)),
		start,db_to_linear(-3 if active else -80),.2)

func update_music() -> void:
	if not loops.has("yard"): return
	if screen!="line": set_line_busy(false)
	var rush:bool = rig.rush and screen in ["play","result","manual"] and loops.has("rush")
	var key:String = "titans" if rush and rig.battle>=0 and loops.has("titans") else ("rush" if rush else "yard")
	if pit_view.in_ring() and loops.has("arena"): key="arena"
	if screen in ["garage","spares","builds","link"] and loops.has("workbench"): key="workbench"
	if screen=="line" and loops.has("linefloor"): key="linefloor"
	if screen=="roll" and loops.has("platform"): key="platform"
	if (screen=="terminus" or (pit_view.in_ring() and pit_view.pit.cup==3)) and loops.has("terminus"): key="terminus"
	if screen=="terminus" and terminus.arrival and loops.has("daybreak"): key="daybreak"
	playing_song = key
	music = loops[key]
	if music_fade: music_fade.kill()
	if muted:
		for player in loops.values():
			player.stream_paused = true
			player.volume_linear = 0.0
		return
	# Pause the departing track only after it fades, retaining the playhead
	# when a player visits the garage several times in quick succession.
	var db := -18 if key in ["workbench","linefloor","platform","daybreak"] else (-16 if screen in ["lot","play","arena"] else -21)
	if screen=="freight" and freight.page=="reveal" and freight.time>=freight.HATCH: db=-31
	music_fade = create_tween().set_parallel().set_trans(Tween.TRANS_SINE)
	for player in loops.values():
		if player == music:
			if not player.has_stream_playback(): player.play()
			player.stream_paused = false
			music_fade.tween_property(player,"volume_linear",db_to_linear(db),.24)
		elif player.playing and not player.stream_paused:
			music_fade.tween_property(player,"volume_linear",0.0,.24)
			music_fade.tween_callback(player.set.bind("stream_paused",true)).set_delay(.24)

const EFFECT_DB := {"step":-14,"toggle":-5.5,"hit":-10,"weld":-6.5,"forge":-8.5,
	"bell":-8,"sell":-7,"install":-7,"smash":-5}

const RAIL_WARNINGS := ["lfplate","lfram","lfsiphon","lfpress"]

func effect_db(key:String) -> float:
	var db:float = EFFECT_DB.get(key,-4)
	if screen!="arena" or not reduced: return db
	if key in RAIL_WARNINGS: return db+3
	# Shortened turns can put the next hit on top of the warning.
	if key in ["toggle","guard","punch","smash","sever"]:
		for voice in voices:
			if not voice.playing: continue
			for warning in RAIL_WARNINGS:
				if voice.stream==clips.get(warning): return db-10
	return db

func sound(key: String) -> void:
	if muted or not clips.has(key) or DisplayServer.get_name() == "headless": return
	var v := voices[sound_id]
	sound_id = (sound_id+1)%voices.size()
	v.stream = clips[key]
	v.pitch_scale = rng.randf_range(0.96,1.08) if key in ["hit","cut","bank"] else 1.0
	v.volume_db = effect_db(key)
	v.play()

func consume() -> void:
	if focus>=0 and not rig.selectable(focus): advance_focus(1)
	for e in rig.events:
		if e.kind!="win" or rig.rush: sound(e.kind)
		if e.kind=="unlock":
			night_open=.85
			shake=4.0
		if e.kind=="chain": combo_time=.55
		if e.kind=="jackpot": rush_burst()
		var color := AQUA if e.kind in ["bank","pulse","win"] else GOLD
		if e.kind == "crunch": color = RED
		if e.kind in ["chain","unlock"]: color = NEON
		if not reduced and e.kind in ["bank","cut","crunch","pulse","hit","chain","unlock"]:
			var amount := 7 if e.kind == "hit" else 24
			for i in amount:
				var v := Vector2.RIGHT.rotated(rng.randf_range(-PI,PI))*rng.randf_range(70,350)
				if e.kind in ["crunch","bank"]: v.y = -absf(v.y)-110
				particles.append({"p":e.p,"v":v,"life":rng.randf_range(0.17,0.51),"c":color if i%3 else SNOW})
			if e.kind != "hit": shake = 3.5 if e.kind == "crunch" else 1.8
		if e.text != "" and e.kind != "jackpot":
			var pt := Vector2(clampf(e.p.x,135,825),clampf(e.p.y-32,100,650))
			labels.append({"p":pt,"text":e.text,"life":1.12,"c":color})
	rig.events.clear()
	# Persist before a reset, close or focus change can undo a visible outcome.
	if rig.decided and not rig.settled:
		hi = active_rank>yard.high and rig.won if rig.rush else rig.score > yard.best[rig.job]
		night_first = rig.battle>=0 and rig.won and not has_print(rig.battle)
		# A pending receipt makes complete() false, even on a post-game replay.
		if not rig.rush: campaign_replay = yard.complete()
		yard.finish(rig)
		roll.receipt=yard.trip_result.duplicate()
		night_bank=yard.paid
		night_premium=yard.premium
		save_profile()
	if rig.done and result_delay < 0.0:
		if rig.won and not rig.rush:
			sound("homesix" if roll.receipt.get("returned",false) and yard.crews_home()==6 else "win")
		result_delay = maxf(.50,jackpot_timer) if rig.rush else .50

func _process(dt: float) -> void:
	dt = minf(dt,0.125)
	var previous := t
	t += dt
	if static_menu:
		# Fast cursor changes on X11 can move the viewport pointer without a
		# motion event. Refresh hover only. Never click or steal menu focus.
		if hover.x>=0 and menu_key<0 and not is_instance_valid(office.picker):
			var pointer:=get_local_mouse_position()
			if not pointer.is_equal_approx(sampled_pointer):
				sampled_pointer=pointer
				hover=pointer
				queue_redraw()
		# Remove the recovery banner and finish the last welding sparks.
		var banner_done := save_recovered and previous<9 and t>=9
		var welding:bool = screen=="spares" and not reduced and previous-pit_view.desk.welded_at<.54
		var sorting:bool=screen=="line" and workshop.tick(self,dt)
		var tuning:bool=screen=="roll" and not reduced and previous-roll.tuned<.24
		if banner_done or welding or sorting or tuning:
			queue_redraw()
		return
	if screen!="play":
		if screen=="lot": walk_tick(dt)
		if screen=="freight": freight.tick(self,dt)
		if screen=="terminus" and terminus.arrival: terminus.tick(self)
		if screen in ["arena","replay"]: pit_view.tick(dt)
		if screen=="ending": departure += dt
		queue_redraw()
		return
	night_open=maxf(night_open-dt,0)
	lift = maxf(lift-dt,0)
	combo_time=maxf(0,combo_time-dt)
	jackpot_timer=maxf(0,jackpot_timer-dt)
	accumulator += dt*(.25 if Guide.pull_now(self) else 1.0)
	while accumulator >= STEP:
		if not rig.done: rig.step(STEP)
		accumulator -= STEP
	consume()
	if result_delay > 0:
		result_delay = maxf(0.0,result_delay-dt)
		if result_delay == 0:
			set_screen("choice" if yard.pending>=0 else "result")
			if rig.battle>=0:
				night_result_at=t
				if night_first: sound("plan")
	shake = maxf(0, shake-dt*20)
	for i in range(particles.size()-1,-1,-1):
		var a = particles[i]
		a.p += a.v*dt
		a.v.y += dt*540
		a.life -= dt
		if a.life <= 0: particles.remove_at(i)
	for i in range(labels.size()-1,-1,-1):
		labels[i].life -= dt
		labels[i].p.y -= 51*dt
		if labels[i].life <= 0: labels.remove_at(i)
	queue_redraw()

func upgrade_rect(i:int) -> Rect2:
	return Rect2(28,194+183*i,343,163)

func job_rect(i:int) -> Rect2:
	var j = rig.jobs[i]
	var col: int = j.rig%3
	var y: int = 154+208*j.machine
	var h: int = int(156.0/(j.machine+1))
	return Rect2(32+437*col,y+j.deck*h,421,h-5)

func open_buttons() -> Dictionary:
	if pit_view.visible(): return pit_view.buttons()
	match screen:
		"controls": return controls.buttons()
		"office": return office.buttons()
		"freight": return freight.buttons()
		"line": return workshop.buttons()
		"roll": return roll.buttons(yard)
		"terminus": return terminus.buttons(self)
		"night": return night_buttons()
		"lot":
			var sites := {91:HUB_RUSH,92:HUB_STORY,200:HUB_MARKET,300:HUB_PIT,22:HUB_SOUND,94:HUB_MOTION,500:office.OPEN}
			sites[900 if terminus.ready(yard) else 600]=freight.DOCK
			if yard.expansion: sites[700]=workshop.DOCK
			if roll.ready(yard): sites[800]=roll.DOCK
			for i in 4: sites[80+i] = Rect2(340*i,111,340,379)
			sites[84] = Rect2(0,490,1360,214)
			return sites
		"expand": return {93:EXPAND_BUY,42:EXPAND_BACK} if yard.expansion<3 else {42:EXPAND_BACK}
		"manual": return {40: OKAY,41: AGAIN}
		"choice":
			var choices := {}
			if not yard.installed[yard.pending]: choices[51] = INSTALL
			choices[50] = SELL
			return choices
		"result":
			var options := {40: OKAY,41: AGAIN,23: RESULT_YARD,24: RESULT_ORDERS,90:AFTER_LOT}
			if rig.battle>=0: options={40:NIGHT_ACTION,209:NIGHT_RETRY,200:NIGHT_OFFICE}
			elif rig.rush: options={40:OKAY,23:AGAIN,90:AFTER_LOT}
			if not yard.fresh.is_empty(): options[300]=pit_view.FRESH_BUTTON
			return options
		"ending": return {40: CLOSE_YARD,23: YARD_ORDERS,804: CREW_CALL}
		"orders":
			var rects := {}
			for i in mini(18,yard.unlocked+1): rects[100+i] = job_rect(i)
			rects[23] = JOBS_YARD
			rects[42] = JOBS_BACK
			return rects
		"yard":
			var rects := {}
			for i in 3: rects[60+i] = upgrade_rect(i)
			if resume_mode=="play": rects[21] = YARD_RESTART
			rects[24] = YARD_ORDERS
			rects[42] = CLOSE_YARD
			return rects
	if rig.battle>=0: return {20:PAUSE,21:RETRY,22:SOUND,23:GARAGE,200:ORDERS,90:TO_LOT,10:LEFT,11:RIGHT}
	return {20: PAUSE,21: RETRY,22: SOUND,23: GARAGE,24: ORDERS,90:TO_LOT,10: LEFT,11: RIGHT}

func button_id(p: Vector2) -> int:
	if screen=="arena":
		var target_id:int=pit_view.joint_at(p)
		if target_id>=0: return target_id
	var buttons := open_buttons()
	for id in buttons:
		if buttons[id].has_point(p): return id
	if screen!="play" or rig.done: return -1
	if p.distance_to(BOARD+Vector2(36,500))<=52: return 10
	if p.distance_to(BOARD+Vector2(924,500))<=52: return 11
	var q := p-BOARD
	if Guide.pull_now(self) and Guide.PULL_RECT.has_point(q): return 10
	if rig.cuts > 0:
		if rig.job==0 and introductory_job() and rig.selectable(3) and Guide.cut_rect(rig.parts[3].mark).has_point(q): return 3
		for i in rig.parts.size():
			if rig.selectable(i) and q.distance_to(rig.parts[i].mark) <= 40: return i
		for i in [3,2,0,5,1,4]:
			if rig.selectable(i):
				var dims: Vector2 = SIZES[TYPES[i]]*.85
				if Rect2(rig.parts[i].p-dims*.5,dims).has_point(q): return i
	for i in rig.bars.size():
		var b = rig.bars[i]
		var local := (q-Vector2(b.p)).rotated(-b.angle)
		if absf(local.x) < b.half+32 and absf(local.y) <= b.r+23: return 6+i
	return -1

func advance_focus(delta: int) -> void:
	for i in 6:
		focus = posmod(focus+delta,6)
		if rig.selectable(focus): return
	focus = -1

func advance_menu(delta:int) -> void:
	var ids := open_buttons().keys()
	if ids.is_empty(): return
	var i := ids.find(menu_key)
	if i<0: menu_key = ids[0] if delta>0 else ids.back()
	else: menu_key = ids[posmod(i+delta,ids.size())]
	queue_redraw()

func confirm_menu() -> void:
	if menu_key>=0: activate(menu_key)
	elif screen in ["choice","yard","orders","expand","night"]: advance_menu(1)
	else: activate(40)

func back() -> void:
	if screen=="choice" or yard.pending>=0: return
	if screen=="play": open_section("manual")
	elif screen=="ending": set_screen("result")
	elif screen=="night": enter_lot()
	elif screen=="result" and rig.battle>=0: open_night(0 if rig.battle<3 else 1)
	elif screen=="result": enter_lot()
	else:
		var selected:=focus if screen=="manual" and resume_mode=="play" else -1
		set_screen(resume_mode)
		if rig.selectable(selected): focus=selected

func show_following() -> void:
	if rig.battle>=0:
		if rig.won: open_night(2)
		else: begin_fight(rig.battle)
	elif rig.rush: run_rush()
	elif not rig.won: reset_job(rig.job)
	elif not roll.receipt.is_empty(): roll.following(self)
	elif rig.job==17: open_section("orders" if not yard.complete() else "yard")
	else: reset_job(next_job)

func activate(id: int) -> void:
	if id<0: return
	if screen=="controls":
		controls.activate(self,id)
		return
	if id==22:
		muted = !muted
		update_music()
		if muted:
			for v in voices: v.stop()
		save_profile()
		sound("toggle")
	elif yard.pending>=0:
		if id in [50,51]: settle(id==51)
	elif id==94 and screen=="lot":
		reduced=not reduced
		save_profile()
		sound("toggle")
	elif id==804 and screen=="ending":
		enter_lot()
		roll.open(self)
	elif id>=900: terminus.activate(self,id)
	elif id>=800: roll.activate(self,id)
	elif id>=700: workshop.activate(self,id)
	elif id>=600: freight.activate(self,id)
	elif id>=500: office.activate(self,id)
	elif id>=300: pit_view.hit(id)
	elif id>=200: night_click(id)
	elif lot_button(id): pass
	elif id==42:
		back()
	elif id==40:
		if screen=="result": show_following()
		else: back()
	elif id==41:
		if screen=="result" and not rig.won: open_section("manual")
		else: restart()
	elif id==21:
		restart()
		sound("toggle")
	elif id==20: open_section("manual")
	elif id==23:
		if screen=="ending": set_screen("result")
		open_section("yard")
	elif id==24: open_section("orders")
	elif id>=100 and screen=="orders": reset_job(id-100)
	elif id in [60,61,62]: buy(id-60)
	elif screen=="play" and not rig.done:
		lift = 0
		if id <= 5:
			rig.cut(id)
		elif id == 6 or id == 7: rig.toggle(id-6)
		elif id in [10,11]:
			if not rig.pulse(-1 if id == 10 else 1):
				var why := "PULSE SPENT" if rig.pulses<=0 else ("PULSE ACTIVE" if rig.field>0 else "CUT A PART FIRST")
				labels.append({"p":Vector2(480,474),"text":why,"c":AQUA,"life":0.9})
		consume()
	queue_redraw()

# Keep prompts in sync across screen changes. Synthetic pointer motion on
# launch and stick drift must not hide gamepad instructions.
func prompt(keyboard:String,pad:String) -> String:
	return pad if pad_mode else keyboard

func _controller_changed(_id:int,connected:bool) -> void:
	if connected or Input.get_connected_joypads().is_empty():
		pad_mode=connected
		queue_redraw()

func _input(e: InputEvent) -> void:
	if not rig: return
	if e is InputEventJoypadButton and e.pressed:
		pad_mode=true
	elif e is InputEventJoypadMotion and screen=="lot" and e.axis in [JOY_AXIS_LEFT_X,JOY_AXIS_LEFT_Y] and absf(e.axis_value)>.35:
		pad_mode=true
	elif (e is InputEventKey or e is InputEventMouseButton) and e.pressed:
		pad_mode=false
	if screen=="play" and rig.settled and not rig.done:
		if e is InputEventKey and e.pressed and not e.echo and e.keycode==KEY_M: activate(22)
		return
	if static_menu and (e is InputEventMouse or e is InputEventKey or e is InputEventJoypadButton):
		queue_redraw()
	if screen=="controls" and controls.input(self,e): return
	if bindings.dispatch(self,e): return
	if screen=="office" and office.input(self,e): return
	if screen=="freight" and freight.input(self,e): return
	if screen=="line" and workshop.input(self,e): return
	if screen=="roll" and roll.input(self,e): return
	if screen=="terminus" and terminus.input(self,e): return
	if screen=="expand" and yard.expansion and ((e is InputEventKey and e.pressed and not e.echo and e.keycode==KEY_F) or (e is InputEventJoypadButton and e.pressed and e.button_index==JOY_BUTTON_Y)):
		workshop.open(self)
		workshop.pad=e is InputEventJoypadButton
		return
	if lot_input(e): return
	if pit_view.visible() and pit_view.input(e): return
	if e is InputEventMouse:
		focus = -1
		menu_key = -1
		hover = e.position
		sampled_pointer=get_local_mouse_position()
		if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT and e.pressed:
			var id := button_id(hover)
			# Block click-through to a different action underneath a receipt,
			# a newly priced item, the next spare or a crew ticket.
			if last_confirm_at>=0 and (e.double_click or t-last_confirm_at<.36) and last_confirm_pos.distance_to(hover)<32:
				return
			if (screen=="choice" and id in [50,51]) or id in [60,61,62,81,83,93,356,800,801,802,804,900,901,902,906] \
				or (id>=220 and id<226) or (screen=="result" and id==40 and not roll.receipt.is_empty()):
				last_confirm_at=t
				last_confirm_pos=hover
			else: last_confirm_at=-1.0
			activate(id)
	if e is InputEventKey and e.pressed and not e.echo:
		var k: int = e.keycode
		if k == KEY_M: activate(22)
		elif k == KEY_ESCAPE or k == KEY_P or k == KEY_F1: back()
		elif k == KEY_N: activate(200)
		elif k == KEY_G and screen!="ending": activate(300)
		elif screen=="night" and k>=KEY_1 and k<=KEY_3: activate(201+k-KEY_1)
		elif k == KEY_R and screen=="ending": activate(804)
		elif k == KEY_R and screen not in ["ending","night"]: activate(21)
		elif k == KEY_L: activate(90)
		elif k == KEY_Y: activate(23)
		elif k == KEY_J: activate(24)
		elif screen!="play":
			if k in [KEY_ENTER,KEY_SPACE]: confirm_menu()
			elif k in [KEY_LEFT,KEY_UP]: advance_menu(-1)
			elif k in [KEY_RIGHT,KEY_DOWN,KEY_TAB]: advance_menu(1)
			elif k == KEY_S and screen=="choice": settle(false)
			elif k == KEY_I and screen=="choice": settle(true)
		elif k == KEY_LEFT: activate(10)
		elif k == KEY_RIGHT: activate(11)
	if e is InputEventJoypadButton and e.pressed:
		var k := int(e.button_index)
		if k==JOY_BUTTON_B and screen=="play": enter_lot()
		elif k in [JOY_BUTTON_START,JOY_BUTTON_B]: back()
		elif k==JOY_BUTTON_X: activate(23)
		elif k==JOY_BUTTON_BACK and screen=="ending": activate(804)
		elif k==JOY_BUTTON_BACK: activate(24)
		elif screen!="play":
			if k==JOY_BUTTON_A: confirm_menu()
			elif k in [JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_UP]: advance_menu(-1)
			elif k in [JOY_BUTTON_DPAD_RIGHT,JOY_BUTTON_DPAD_DOWN]: advance_menu(1)
		elif k==JOY_BUTTON_Y: activate(21)

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT:
		if screen=="controls": controls.cancel(self)
		keys_down.clear()
		hover=Vector2(-10,-10)
		queue_redraw()
	elif what == NOTIFICATION_APPLICATION_FOCUS_IN and is_node_ready():
		hover=get_local_mouse_position()
		sampled_pointer=hover
		queue_redraw()
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and screen=="replay": pit_view.film.playing=false
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and rig and screen=="play" and not rig.settled and not rig.done and rig.cuts<3+active_levels[0]:
		open_section("manual")

func box(x: float,y: float,w: float,h: float,color: Color) -> void:
	draw_rect(Rect2(x,y,w,h),color)

func text(x: float,y: float,s: String,size: int,color: Color=SNOW,font: Font=UI,align: int=0,limit: float=900) -> void:
	var width := font.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
	while width > limit and size > 11:
		size -= 1
		width = font.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
	var at := Vector2(x-width*align*0.5,y)
	draw_string(font,at.round(),s,HORIZONTAL_ALIGNMENT_LEFT,-1,size,color)

func paragraph(x: float,y: float,s: String,w: float,sz: int,c: Color=FOG) -> void:
	draw_multiline_string(UI,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,w,sz,3,c)

func plate(r: Rect2,c: Color,corner:=8.0) -> void:
	var x := r.position.x
	var y := r.position.y
	var a := r.end.x
	var b := r.end.y
	draw_colored_polygon(PackedVector2Array([Vector2(x+corner,y),Vector2(a,y),Vector2(a,b-corner),Vector2(a-corner,b),Vector2(x,b),Vector2(x,y+corner)]),c)

func button(r: Rect2,caption: String,id: int,bg: Color=STEEL,fg: Color=SNOW,sz:=21) -> void:
	var face := bg.lightened(.19) if active(id) else bg
	plate(Rect2(r.position+Vector2(0,4),r.size),INK)
	plate(r,face)
	if menu_key==id: draw_rect(r.grow(3),SNOW,false,3)
	draw_line(r.position+Vector2(8,1),Vector2(r.end.x,r.position.y+1),face.lightened(.16),2)
	text(r.get_center().x,r.get_center().y+sz*.34,caption,sz,fg,TITLE,1,r.size.x-10)

func cog(p: Vector2,r: float,color: Color,spin: float,teeth:=10) -> void:
	var points := PackedVector2Array()
	for i in teeth*4:
		var a := spin+TAU*i/(teeth*4)
		points.append(p+Vector2(cos(a),sin(a))*r*(1.0 if i%4 in [1,2] else 0.79))
	draw_colored_polygon(points,color)
	draw_circle(p,r*0.43,INK,true,-1,true)
	draw_circle(p,r*0.22,color,true,-1,true)

func diamond(p:Vector2, r:float, col:Color) -> void:
	draw_colored_polygon(PackedVector2Array([p+Vector2(-r,0),p+Vector2(0,-r),p+Vector2(r,0),p+Vector2(0,r)]),col)
	draw_colored_polygon(PackedVector2Array([p+Vector2(-r,0),p+Vector2(0,-r),p+Vector2(0,0)]),col.lightened(.45))
	draw_colored_polygon(PackedVector2Array([p+Vector2(r,0),p+Vector2(0,r),p+Vector2(0,0)]),col.darkened(.23))

func part_name(n:String) -> String:
	return PART_NAMES[order.deck] if n=="Head" else n

func joint_tag(i:int) -> String:
	return str(i+1) if pad_mode else bindings.tag("cut",i)

func flip_keys() -> String:
	return "%s or %s"%[bindings.tag("rig",3),bindings.tag("rig",4)] if pad_mode else bindings.flips()

func panel() -> void:
	var okay: bool = rig.score >= order.target
	box(0,0,400,800,Color("#0b1929"))
	box(0,0,400,78,Color("#101f2d"))
	box(392,0,8,800,INK)
	box(393,0,2,800,STEEL)
	cog(Vector2(48,39),23,GOLD,-.4,9)
	text(84,52,"CUT FOR",36,SNOW,TITLE)
	text(200,52,"PARTS",36,GOLD,TITLE)
	text(370,47,"$%d"%yard.cash,24,AQUA,TITLE,2,79)
	button(GARAGE,prompt("Y   GEAR","X   GEAR"),23,STEEL,SNOW,19)
	if rig.battle>=0: button(ORDERS,prompt("N   MARKET","MARKET"),200,STEEL,VIOLET,19)
	else: button(ORDERS,prompt("J   ORDERS","VIEW   MAP"),24,STEEL,SNOW,19)
	button(TO_LOT,prompt("L   LOT","B   LOT"),90,STEEL,AQUA,19)
	if rig.battle>=0: fight_panel()
	elif rig.rush: rush_panel()
	else:
		if yard.trip_job()==rig.job:
			var trip:int=yard.dispatch.active
			text(28,165,"%s    /    %d OF 3"%[yard.manifests[trip].crew.to_upper(),yard.dispatch.legs[trip]+1],18,GOLD,TITLE,0,168)
		else: text(28,165,"ORDER  %02d / 18"%(rig.job+1),18,FOG,TITLE)
		text(370,165,"%s  %02d   /   DECK %d OF %d"%[NAMES[order.machine],order.rig+1,order.deck+1,order.machine+1],17,COLORS[order.machine],TITLE,2)
		text(28,209,str(order.name).to_upper(),38,SNOW,TITLE,0,343)
		paragraph(28,236,order.story,343,16)
		plate(Rect2(28,297,343,49),Color("#133945") if rig.captured else Color("#142d3e"))
		box(28,304,4,42,AQUA)
		var c := AQUA if rig.captured else FOG
		draw_rect(Rect2(45,311,20,20),c,false,2.5)
		if rig.captured:
			draw_polyline(PackedVector2Array([Vector2(49,320),Vector2(54,325),Vector2(63,315)]),AQUA,3.5,true)
		text(79,329,str(order.goal).to_upper(),22,c,TITLE,0,214)
		diamond(Vector2(335,322),10,GOLD)
		text(28,377,"SALVAGE",17,FOG,TITLE)
		text(371,377,"BEST   $%d"%yard.best[rig.job],17,FOG,TITLE,2)
	text(28,420,"$%d"%rig.score,47,AQUA if okay else GOLD,TITLE)
	text(370,418,"GOAL   $%d"%order.target,26,SNOW,TITLE,2)
	box(28,434,343,8,STEEL)
	box(28,434,343*minf(1.0,float(rig.score)/maxi(order.target,1)),8,AQUA if okay else GOLD)
	text(28,478,"CUTS",19,FOG,TITLE)
	for i in 3+active_levels[0]:
		var sx:float = 81.0+i*31
		draw_colored_polygon(PackedVector2Array([Vector2(sx,480),Vector2(sx+7,460),Vector2(sx+29,460),Vector2(sx+22,480)]),GOLD if i<rig.cuts else STEEL)
	text(371,478,"SORTER   %d"%rig.rescues,18,AQUA if rig.rescues>0 else FOG,TITLE,2)
	box(28,495,343,1,STEEL)
	text(28,524,"MAGNET PULSE",18,FOG,TITLE)
	text(371,524,"PULLING" if rig.field>0 else "%d LEFT"%rig.pulses,18,AQUA if rig.pulses>0 else FOG,TITLE,2)
	for i in 2:
		var r := LEFT if i==0 else RIGHT
		var bg := AQUA if rig.ready and rig.balls.size()>0 else (Color("#1a4954") if rig.ready else Color("#17273a"))
		var fg := INK if bg == AQUA else (AQUA if rig.ready else FOG)
		if i==0 and Guide.pull_now(self):
			bg=GOLD
			fg=INK
		var pull_key:=bindings.tag("rig",5+i) if pad_mode else bindings.tag("cut",8+i)
		button(r,"%s    LEFT"%pull_key if i==0 else "RIGHT    %s"%pull_key,10+i,bg,fg,20 if pull_key.length()>2 else 24)
		var pt := Vector2(r.position.x+19 if i==0 else r.end.x-19,r.get_center().y)
		var dir := 1 if i==0 else -1
		draw_polyline(PackedVector2Array([pt+Vector2(8*dir,-8),pt,pt+Vector2(8*dir,8)]),fg,4,true)
	var hint := "Cut a marked joint. Flip a bumper to steer parts into a side bin. Pulse the magnet during a fall."
	if active_levels!=equipped_levels(): hint = "New tools will be equipped on your next run. Retry to use them now."
	elif not rig.rush: hint = Guide.hint(self)
	elif rig.balls.size()>0 and rig.ready:
		hint = "Pulse now to pull parts away from the shredder. "
		hint += "The auto sorter can rescue a missed drop." if rig.rescues>0 else "Click a bumper to change its angle."
	elif not rig.ready and not rig.balls.is_empty(): hint = "Flip a bumper with %s to steer the drop."%flip_keys()
	elif boss_match():
		hint = "Cut both armor joints before the core. Catch the exposed core in a side bin."
		if armor_left()==0: hint = "The core is exposed. Cut joint %s and steer it into a side bin."%joint_tag(rig.core)
		if not rig.parts[rig.core].alive:
			hint = "Core caught! Use your spare cuts to reach the salvage goal." if rig.captured else "The core was lost. Retry the hunt with %s."%prompt("R","Y")
	elif rig.rush and rig.parts[order.fuse].alive and chain_possible():
		hint = "The green fuse releases both violet joints for free. Time your pulse to steer all three parts."
	elif rig.rush and rig.balls.is_empty() and rig.cuts>0:
		hint = prompt("Hover to see part values. Flip with %s before you cut."%bindings.flips(),"Select a joint to see its value. Flip with %s or %s."%[bindings.tag("rig",3),bindings.tag("rig",4)])
	if rig.balls.is_empty() and (not rig.parts.any(func(p): return p.alive) or rig.cuts==0):
		hint = "Haul complete. Counting your salvage…"
	if pad_mode and rig.rush and rig.cuts>0 and rig.balls.is_empty() and focus<0:
		hint=Guide.pad_selection(self)
	paragraph(28,637,hint,343,18 if pad_mode else 17)
	button(PAUSE,prompt("HOW TO PLAY","START   HELP"),20,STEEL,SNOW,19)
	button(RETRY,prompt("R   RETRY","Y   RETRY"),21,STEEL,SNOW,19)
	mute_button(SOUND)

func mute_button(rect:Rect2) -> void:
	button(rect,"",22)
	var p := rect.get_center()
	draw_colored_polygon(PackedVector2Array([p+Vector2(-12,-5),p+Vector2(-7,-5),p+Vector2(1,-12),p+Vector2(1,12),p+Vector2(-7,5),p+Vector2(-12,5)]),FOG)
	if muted:
		draw_line(p+Vector2(5,-5),p+Vector2(14,5),RED,2.5,true)
		draw_line(p+Vector2(5,5),p+Vector2(14,-5),RED,2.5,true)
	else:
		draw_arc(p,8,-.78,.78,12,FOG,2.5,true)
		draw_arc(p,14,-.78,.78,12,FOG,2.5,true)

func sprite(key:String,p:Vector2,flip:=false,a:=0.0,size:=1.0,part_id:=-1) -> void:
	var model:int = order.models[part_id] if rig.rush and part_id>=0 else order.machine
	var prefix:String = "boss%d"%rig.battle if boss_match() else RIG_NAMES[model]
	if order.deck>0 and key in ["body","head"]: prefix = "deck%d"%order.deck
	var name_key := prefix+"_"+key
	if not sprites.has(name_key): name_key = "robot_"+key
	if not sprites.has(name_key): return
	var dims: Vector2 = SIZES[key]
	draw_set_transform(BOARD+p,a,Vector2(-size if flip else size,size))
	draw_texture_rect(sprites[name_key],Rect2(-dims*.5,dims),false)
	draw_set_transform(BOARD)

func tank(x:int,y:int,width:int,h:int,c:Color) -> void:
	plate(Rect2(x,y,width,h),INK,15)
	plate(Rect2(x+5,y+5,width-10,h-10),c.darkened(.55),11)
	plate(Rect2(x+10,y+8,width*.63,h-16),c.darkened(.28),9)
	box(x+16,y+16,6,h-32,c)
	box(x+width-13,y+14,5,h-28,c.darkened(.7))
	for b in [y+28,y+h-38]:
		box(x-3,b,width+6,17,INK)
		box(x,b+3,width,10,STEEL)
		box(x,b+3,width,3,FOG)
		for sx in [x+9,x+width-10]: draw_circle(Vector2(sx,b+9),3,INK)
	for i in 4:
		box(x+width*.4,y+h*.45+i*11,width*.37,6,INK)

func housing() -> void:
	var col:Color = COLORS[order.machine]
	var slide := int(78.0*lift*lift)
	for side in [-1,1]:
		var anchor:int = 480+side*237
		var y:int = 49+order.deck*21-slide
		var length:int = 72 if order.machine==1 else 121
		var joint := Vector2(anchor+side*length,y+72)
		var pipe := PackedVector2Array([Vector2(480+side*75,y+66),Vector2(anchor-side*35,y+66),joint,Vector2(joint.x,y+136),Vector2(anchor,y+146)])
		for w in [39,29,16]:
			var c := INK if w==39 else (STEEL if w==29 else col.darkened(.38))
			draw_polyline(pipe,c,w,true)
			draw_circle(joint,w*.5,c)
			draw_circle(pipe[3],w*.5,c)
		for i in 3:
			var collar := Vector2(anchor-58*side+side*19*i,y+66)
			draw_line(collar+Vector2(0,-20),collar+Vector2(0,20),INK,11,true)
			draw_line(collar+Vector2(0,-18),collar+Vector2(0,18),FOG,5,true)
		if order.machine==2:
			var back_x:int = anchor+side*88-33
			tank(back_x,y-35,66,240,STEAM)
			draw_line(Vector2(back_x+33,y+205),Vector2(back_x+33,y+247),INK,24)
			draw_line(Vector2(back_x+33,y+205),Vector2(back_x+33,y+242),STEEL,15)
		var tank_x:int = anchor+side*32-43
		tank(tank_x,y-3,86,263 if order.machine==2 else 222,col)
		var ex:int = tank_x+43
		for w in [28,17]:
			draw_line(Vector2(ex,0),Vector2(ex,y),INK if w==28 else STEEL,w)
		box(ex-14,y-7,28,9,FOG)
		if order.deck>0:
			var bridge := PackedVector2Array([Vector2(ex,y+213),Vector2(ex,y+254),Vector2(anchor-side*24,y+254)])
			draw_polyline(bridge,INK,32,true)
			draw_polyline(bridge,col.darkened(.4),17,true)
			draw_polyline(bridge,STEAM,5,true)
	if rig.rush: return
	# Deck numbers on the gantry stay fixed while the lift moves.
	plate(Rect2(16,14,125,42),Color(INK,.9))
	text(78,42,"DECK  %d / %d"%[order.deck+1,order.machine+1],21,col,TITLE,1)
	for i in order.machine+1:
		box(27+i*36,60,30,4,col if i==order.deck else STEEL)

func draw_bot() -> void:
	if boss_match():
		var key:String="boss%d_shell"%rig.battle
		if sprites.has(key): draw_texture_rect(sprites[key],Rect2(0,0,960,408),false)
	elif order.machine>0: housing()
	for x in [395,565]:
		box(x-8,0,16,184,INK)
		box(x-4,0,3,181,Color("#44607a"))
		box(x+1,0,4,181,STEEL)
		for y in range(4,164,16):
			box(x-7,y,14,3,Color("#294760"))
	sprite("frame",Vector2(480,235))
	sprite("body",Vector2(480,240))
	for i in [1,4,0,5,2,3]:
		var part = rig.parts[i]
		if part.alive: sprite(TYPES[i],part.p,i>=4,0.0,1.0,i)
	if boss_match(): armor_wires()
	elif rig.rush: rush_wires()
	if rig.cuts<1: return
	var selected := drawn_hover if focus<0 else focus
	for i in 6:
		var part = rig.parts[i]
		if not rig.selectable(i): continue
		var p: Vector2 = part.mark
		var target: bool = (not boss_match()) and part.name == rig.needed and not rig.captured
		var col := AQUA if target else GOLD
		var fuse:bool = rig.rush and not boss_match() and i==order.fuse
		if boss_match():
			if i==rig.core: col = RED if armor_left()>0 else NEON
			elif i in rig.shields: col = AQUA
		elif fuse: col=NEON
		elif rig.rush and i in order.links and rig.parts[order.fuse].alive: col=VIOLET
		var r := 24.0 if selected==i else 20.0
		draw_circle(p, r+10+sin(t*3)*2, Color(col,.17),true,-1,true)
		draw_circle(p,r+4,INK,true,-1,true)
		draw_circle(p,r,col,true,-1,true)
		draw_circle(p,r-4,col if selected==i else INK,true,-1,true)
		text(p.x,p.y+8,joint_tag(i),24,INK if selected==i else SNOW,TITLE,1,31)
		if boss_match() and (i in rig.shields or i==rig.core):
			var caption := "ARMOR"
			if i==rig.core: caption="LOCKED" if armor_left()>0 else "CORE"
			plate(Rect2(p+Vector2(-39,25),Vector2(78,26)),INK)
			text(p.x,p.y+45,caption,18,col,TITLE,1)
		if target:
			diamond(p+Vector2(19,-19),9,GOLD)
			if i==3 and introductory_job():
				plate(Guide.cut_rect(p),GOLD)
				text(p.x,p.y+49,Guide.cut_prompt(self),20,INK,TITLE,1,83)
		if fuse:
			draw_arc(p,30.0+sin(t*7.0)*3,0,TAU,36,NEON,2.5,true)
			plate(Rect2(p+Vector2(-34,27),Vector2(68,27)),INK)
			text(p.x,p.y+47,"FUSE",19,NEON,TITLE,1)
	if selected>=0 and selected<6 and rig.parts[selected].alive:
		var q = rig.parts[selected]
		var label := "%s    $%d"%[part_name(q.name).to_upper(),q.value]
		if not rig.rush and ((selected==1 and rig.parts[0].alive) or (selected==4 and rig.parts[5].alive)):
			label = "ARM + CLAW    $105"
		var pt := Vector2(q.mark.x, q.mark.y+55 if q.mark.y<65 else q.mark.y-54)
		plate(Rect2(pt-Vector2(93,19),Vector2(186,38)),INK)
		text(pt.x,pt.y+7,label,21,SNOW,TITLE,1)

func obstacles() -> void:
	for p in rig.pegs:
		var hot_pin:bool=rig.battle==2 and p.y==570 and p.x in [424,536]
		if hot_pin: draw_circle(p,23+sin(t*5)*3,Color(RED,.35),true,-1,true)
		draw_circle(p+Vector2(0,5),18,INK,true,-1,true)
		draw_circle(p,16,INK,true,-1,true)
		draw_circle(p,13,RED if hot_pin else Color("#aac1d5"),true,-1,true)
		draw_circle(p+Vector2(0,2),10,Color("#bb3600") if hot_pin else Color("#456886"),true,-1,true)
		draw_circle(p,6,GOLD if hot_pin else STEEL,true,-1,true)
		draw_circle(p+Vector2(-4,-7),3,SNOW,true,-1,true)
	for i in rig.bars.size():
		var b = rig.bars[i]
		var selected: bool = drawn_hover==6+i
		var a: Vector2 = Vector2.RIGHT.rotated(b.angle)*b.half
		var color := SNOW if selected else GOLD
		for layer in [[b.r+5,INK],[b.r,Color("#a04c22")],[b.r-4,color]]:
			var extent = a
			draw_line(b.p-extent,b.p+extent,layer[1],layer[0]*2,true)
			for k in [-1,1]: draw_circle(b.p+k*extent,layer[0],layer[1],true,-1,true)
		for k in [-1,1]:
			draw_circle(b.p+k*a,b.r*.55,INK,true,-1,true)
			draw_circle(b.p+k*a,b.r*.33,FOG,true,-1,true)
		draw_set_transform(BOARD+b.p,b.angle)
		for k in [-1,0,1]:
			var x: int = 24*k
			draw_line(Vector2(x+6,-b.r+5),Vector2(x-6,b.r-5),Color("#493329"),8,true)
		draw_set_transform(BOARD)
	for i in [-1,1]:
		var x: float = 480+i*444
		if rig.field>0 and rig.direction == i:
			for k in 6:
				var radius := 55+fmod(t*800+40*k,240)
				var a := PI if i==1 else 0.0
				draw_arc(Vector2(x,500),radius,a-.76,a+.76,30,Color(AQUA,.37),3,true)
		var col := AQUA if rig.ready or rig.field>0 else FOG
		var q := Vector2(x,500)
		var shaft := PackedVector2Array([q+Vector2(-i*23,-29),q+Vector2(i*8,-29),q+Vector2(i*8,29),q+Vector2(-i*23,29)])
		for width in [30,22,16]:
			var material := INK if width==30 else (col.darkened(.42) if width==22 else col)
			draw_polyline(shaft,material,width,true)
			for corner in [1,2]: draw_circle(shaft[corner],width*.5,material,true,-1,true)
		for py in [-29,29]:
			box(x-i*23-10,500+py-14,19,28,INK)
			box(x-i*23-7,500+py-11,13,22,FOG)
			box(x-i*23-7,500+py-11,13,7,SNOW)
			draw_circle(Vector2(x+i*8,500+py),4,STEEL,true,-1,true)
		for offset in [-9,0,9]:
			box(x+i*8-11,500+offset-3,22,5,INK)
			box(x+i*8-9,500+offset-2,18,3,GOLD if rig.ready else FOG)

func bins() -> void:
	box(0,FLOOR_Y,960,92,Color("#102239"))
	for i in 2:
		var x := i*600
		var glow: bool = rig.field>0 and rig.direction==i*2-1
		box(x,708,360,92,Color("#164251") if glow else Color("#10323e"))
		box(x,708,360,6,AQUA)
		box(x,717,360,3,Color("#166470"))
		for dx in [74,286]:
			for dy in [740,752]:
				var p := Vector2(x+dx,dy+sin(t*4)*3)
				draw_polyline(PackedVector2Array([p+Vector2(-11,0),p+Vector2(0,8),p+Vector2(11,0)]),AQUA,3,true)
		text(x+180,765,"SALVAGE",30,AQUA,TITLE,1)
	box(360,FLOOR_Y,240,92,Color("#2e1b26"))
	for i in 6:
		cog(Vector2(380+i*40,720),24,RED,t*(2.0 if i%2==0 else -2.0),9)
	box(360,737,240,63,Color("#2e1b26"))
	box(360,737,240,4,Color("#c43830"))
	text(480,777,"SHREDDER",28,RED,TITLE,1)
	for x in [360,600]:
		box(x-6,703,12,97,INK)
		box(x-3,703,6,97,STEEL)
	for x in range(0,960,24):
		draw_line(Vector2(x,800),Vector2(x+10,789),Color(0,0,0,.34),10)

func playfield() -> void:
	draw_set_transform(BOARD)
	var wiggle := Vector2.ZERO if reduced else Vector2(sin(t*100),cos(t*134))*shake
	var depth:float = order.deck*43.0+order.machine*12.0
	draw_texture_rect(BG,Rect2(Vector2(-4,-4-depth+lift*lift*depth)+wiggle,Vector2(968,809+depth)),false)
	if order.machine>0:
		box(0,0,960,708,Color(COLORS[order.machine],.045+.022*order.deck))
	if rig.battle>=0:
		box(0,0,960,708,Color(FOE_TINT[rig.battle],.09))
	elif rig.rush:
		box(0,0,960,708,Color("#a332e820"))
		plate(Rect2(13,13,168,45),INK)
		text(97,44,"OVERDRIVE",24,NEON,TITLE,1)
		plate(Rect2(780,13,164,45),INK)
		text(862,44,"STREAK   %d"%(active_rank-1),21,AQUA,TITLE,1)
	for i in 26:
		var p := Vector2(fposmod(i*377+sin(t+i)*10,960),fposmod(i*111-t*22,792))
		draw_circle(p,1.5,Color(GOLD,.35+.17*cos(i+t)),true,-1,true)
	draw_bot()
	obstacles()
	if Guide.pull_now(self):
		button(Guide.PULL_RECT,"" if pad_mode else "       PULL LEFT",10,GOLD,INK,27)
		if pad_mode: text(341,423,bindings.tag("rig",5)+"  PULL",26,INK,TITLE,1,135)
		for px in [249,262]:
			draw_polyline(PackedVector2Array([Vector2(px+7,402),Vector2(px-3,414),Vector2(px+7,426)]),INK,5,true)
	for ball in rig.balls:
		var id: int = ball.id
		var k := .5 if ball.combo else .68
		var p: Vector2 = ball.p
		if ball.combo:
			sprite("claw",p+Vector2(0,30).rotated(ball.angle),id>=4,ball.angle,k)
			p += Vector2(0,-28).rotated(ball.angle)
		if rig.rush and ball.chain:
			draw_circle(p,ball.r+15,Color(NEON,.2),true,-1,true)
			draw_arc(p,ball.r+9,0,TAU,38,NEON,3,true)
		sprite(TYPES[id],p,id>=4,ball.angle,k,id)
	bins()
	for a in particles:
		draw_line(a.p,a.p-a.v*.035,Color(a.c,clampf(a.life*4,0,1)),3,true)
	for l in labels:
		var p: Vector2 = l.p
		var alpha := clampf(l.life*4,0,1)
		text(p.x+2,p.y+3,l.text,28,Color(INK,alpha),TITLE,1,246)
		text(p.x,p.y,l.text,28,Color(l.c,alpha),TITLE,1,246)
	if rig.rush: rush_fx()
	if rig.battle>=0: fight_overlay()
	elif rig.rush and night_level>=0: text(857,84,yard.designs[night_level].name.to_upper()+"   ON",18,AQUA,TITLE,1,189)
	draw_set_transform(Vector2.ZERO)

func active(id:int) -> bool:
	return menu_key==id if menu_key>=0 else drawn_hover==id

func icon(key:String,p:Vector2,width:float) -> void:
	if sprites.has(key):
		draw_texture_rect(sprites[key],Rect2(p-Vector2.ONE*width*.5,Vector2.ONE*width),false)
	else: cog(p,width*.38,GOLD,.2)

func panorama(x:float,y:float,depart:=false) -> void:
	var rect := Rect2(x,y,960,330)
	if sprites.has("village"):
		draw_texture_rect(sprites.village,rect,false)
	for i in 6:
		var key := "village%d"%i
		if not yard.installed[i] or not sprites.has(key): continue
		var offset := 0.0
		if i==5 and depart and not reduced:
			offset = minf(994.0,pow(maxf(0.0,departure-.6),1.75)*59.0)
		draw_texture_rect(sprites[key],Rect2(rect.position+Vector2(offset,0),rect.size),false)
	if depart:
		box(x+960,y,200,330,INK)
		# The tower answers the SOS from Nell's intercom. Keep the signal
		# stationary in reduced motion and below three pulses per second.
		const SIGNAL:="1010100011101110111000101010000000"
		if reduced or SIGNAL[int(departure/.24)%SIGNAL.length()]=="1":
			var light:=Vector2(x+815,y+24)
			for j in 6:
				draw_circle(light,24-3*j,Color(GOLD,.09),true,-1,true)
			draw_circle(light,8,GOLD,true,-1,true)
			draw_circle(light,5,SNOW,true,-1,true)
	box(x,y+330,960,3,STEEL)

func collection() -> void:
	box(0,0,1360,800,INK)
	panorama(400,0)
	box(0,0,400,800,Color("#0e2032"))
	box(398,0,2,800,STEEL)
	text(28,50,"IRON VALLEY",19,AQUA,TITLE)
	text(27,107,"SCRAPYARD",54,SNOW,TITLE)
	text(28,155,"AVAILABLE",19,FOG,TITLE)
	text(369,158,"$%d"%yard.cash,35,GOLD,TITLE,2,204)
	for i in 3:
		var r := upgrade_rect(i)
		var y := r.position.y
		var gear = yard.gear[i]
		var level:int = yard.levels[i]
		var cost:int = yard.cost(i)
		var can:bool = cost>0 and yard.cash>=cost
		var hot := active(60+i)
		plate(r, GOLD if hot else STEEL)
		plate(r.grow(-2),Color("#1b3b4d") if hot else Color("#132b3f"))
		icon("gear%d"%i,Vector2(83,y+66),86)
		text(138,y+39,gear.name.to_upper(),24,SNOW,TITLE,0,209)
		text(138,y+67,gear.benefit,18,FOG,UI,0,209)
		for n in 2: box(138+n*49,y+85,43,8,AQUA if n<level else Color("#435f73"))
		text(348,y+93,"LV %d / 2"%level,17,FOG,TITLE,2)
		var title := "MAX LEVEL" if level==2 else ("BUY   $%d"%cost if can else "NEED   $%d   MORE"%(cost-yard.cash))
		var tint := GOLD if can else (Color("#235346") if level==2 else STEEL)
		plate(Rect2(44,y+110,311,39),tint)
		text(200,y+136,title,19,INK if can else SNOW,TITLE,1)
	var sale_note := "Upgrades apply on your next run." if notice=="" else notice
	paragraph(28,759,sale_note,343,17,AQUA if notice!="" else FOG)
	text(428,385,"RESTORE IRON VALLEY",35,SNOW,TITLE)
	text(1327,382,"%d / 6 INSTALLED"%yard.count(),23,AQUA,TITLE,2)
	for i in 6:
		var x:int = 428+(i%3)*306
		var y:int = 414+int(i/3.0)*132
		var item = yard.relics[i]
		var complete:bool = yard.installed[i]
		var known:bool = yard.seen[i]
		var state := "RESTORED" if complete else ("SOLD   /   RECOVER AGAIN" if known else "AWAITING PART")
		var col := AQUA if complete else (GOLD if known else FOG)
		plate(Rect2(x,y,286,115),Color("#123a41") if complete else Color("#122638"))
		box(x,y+12,3,92,col)
		icon("relic%d"%i,Vector2(x+50,y+57),76)
		text(x+101,y+32,item.building.to_upper(),22,SNOW,TITLE,0,177)
		text(x+101,y+60,item.name,18,FOG,UI,0,172)
		text(x+101,y+90,state,18,col,TITLE,0,176)
	if resume_mode=="play":
		button(YARD_RESTART,"RESTART + EQUIP",21,STEEL,SNOW,20)
	else:
		text(428,744,"Orders complete   %d / 18"%yard.cleared.count(true),18,FOG)
	button(YARD_ORDERS,"ORDERS",24)
	button(CLOSE_YARD,"BACK TO LOT" if resume_mode=="lot" else ("RESUME" if resume_mode=="play" else "BACK TO RESULTS"),42,GOLD,INK)

func mission_map() -> void:
	box(0,0,1360,800,INK)
	text(30,66,"SALVAGE ORDERS",48,SNOW,TITLE)
	text(394,62,"%d / 18 CLEARED   ·   %d / 6 RESTORED"%[yard.cleared.count(true),yard.count()],22,AQUA,TITLE)
	button(JOBS_YARD,"SCRAPYARD",23)
	button(JOBS_BACK,"BACK",42,GOLD,INK)
	for i in 9:
		var kind := int(i/3.0)
		var x:int = 32+(i%3)*437
		var y:int = 137+kind*208
		text(x,y,"%s   %02d"%[NAMES[kind],i+1],23,COLORS[kind],TITLE)
		text(x+420,y,"%d DECK%s"%[kind+1,"S" if kind else ""],18,FOG,TITLE,2)
		box(x,y+7,420,2,STEEL)
	for i in mini(18,rig.jobs.size()):
		var job = rig.jobs[i]
		var r := job_rect(i)
		var p := r.get_center()
		var x := r.position.x
		var opened:bool = i<=yard.unlocked
		var missing:bool = not yard.installed[job.relic]
		var done:bool = yard.cleared[i]
		var highlight := opened and active(100+i)
		var glow := GOLD if highlight else (AQUA if done else (GOLD if opened else STEEL))
		var bg := Color("#173349") if opened else Color("#102233")
		var fg := SNOW if opened else Color("#8ca9bd")
		plate(r,glow if highlight or i==rig.job else bg)
		plate(r.grow(-2),bg.lightened(.12) if highlight else bg)
		text(x+17,p.y+7,"%02d"%(i+1),23,glow if opened else FOG,TITLE)
		var shift := 14 if job.machine!=2 else 0
		text(x+57,p.y+7-shift,job.name,18,fg,UI,0,169)
		if shift>0: text(x+57,p.y+18,job.goal,17,FOG,UI,0,178)
		if missing: diamond(Vector2(x+250,p.y),8,GOLD if opened else FOG)
		else: draw_circle(Vector2(x+250,p.y),5,AQUA)
		text(x+267,p.y+5-shift,yard.relics[job.relic].building.to_upper(),17,fg,TITLE,0,148)
		if shift>0: text(x+267,p.y+17,"$%d BEST"%yard.best[i] if done else ("$%d GOAL"%job.target if opened else "LOCKED"),18,glow if opened else FOG,TITLE)
		if not opened and job.machine==2: box(x+6,p.y-7,3,14,FOG)
		if job.machine==0:
			icon("relic%d"%job.relic,Vector2(x+348,p.y+45),44)
			if i==rig.job: text(x+57,p.y+56,"CURRENT ORDER",18,GOLD,TITLE)
	diamond(Vector2(41,766),9,GOLD)
	var hint := "Replay a marked order to recover a missing part." if not yard.complete() else "Iron Valley is restored. Replay an order to beat your best."
	text(63,772,hint,17,FOG)
	text(1327,772,prompt("Only lit orders are available.","D-pad   Choose    /    A   Select    /    B   Back"),18,FOG,UI,2)

func ending() -> void:
	box(0,0,1360,800,INK)
	text(680,66,"IRON VALLEY     /     FINAL DEPARTURE",23,GOLD,TITLE,1)
	text(680,145,"THE NIGHT TRAIN RUNS AGAIN",68,SNOW,TITLE,1)
	panorama(200,205,true)
	text(680,597,"All six buildings are restored and all eighteen orders are complete.",22,SNOW,UI,1)
	text(680,642,"The first train in years crosses the pass. The crew cars are empty. A lamp flashes SOS.",20,FOG,UI,1)
	button(CREW_CALL,prompt("R    ANSWER ROLL CALL","VIEW    ROLL CALL"),804,AQUA,INK,23)
	button(YARD_ORDERS,"VISIT TOWN",23)
	button(CLOSE_YARD,"RESULTS",40,GOLD,INK)

func receipt() -> void:
	var item = yard.relics[yard.pending]
	var is_copy:bool = yard.installed[yard.pending]
	box(0,0,1360,800,Color(INK,.84))
	plate(Rect2(341,98,678,604),GOLD,24)
	plate(Rect2(344,101,672,598),Color("#102438"),22)
	text(680,152,"ORDER %02d COMPLETE    /    +$%d BANKED"%[rig.job+1,rig.score],24,AQUA,TITLE,1)
	icon("relic%d"%yard.pending,Vector2(680,252),148)
	text(680,354,item.tier.to_upper()+" PART",20,GOLD,TITLE,1)
	text(680,419,item.name.to_upper(),60,SNOW,TITLE,1)
	if is_copy:
		text(680,471,"The %s is already restored."%item.building.to_lower(),20,SNOW,UI,1,587)
		if not roll.receipt.is_empty():
			var r:Dictionary=roll.receipt
			var name:String=yard.manifests[r.id].crew.to_upper()
			text(680,506,name+"    /    "+("HOME" if r.returned else "%d OF 3 STOPS"%r.leg),23,AQUA,TITLE,1)
		else: text(680,506,"Sell this extra part to fund upgrades.",18,FOG,UI,1)
	else:
		text(680,471,"Install it in the %s or sell it for extra cash."%item.building.to_lower(),20,SNOW,UI,1,591)
		text(680,506,"You can recover a sold part by replaying its order.",18,FOG,UI,1)
	button(SELL,prompt("S    SELL   +$%d","SELL   +$%d")%item.price,50,GOLD,INK,25)
	if not is_copy: button(INSTALL,prompt("I    INSTALL","INSTALL"),51,AQUA,INK,25)
	else:
		plate(INSTALL,STEEL)
		text(INSTALL.get_center().x,INSTALL.get_center().y+8,"ALREADY INSTALLED",22,FOG,TITLE,1)
	text(680,668,prompt("","D-pad   Choose    /    A   Confirm      ·      ")+"WALLET   $%d      ·      TOWN   %d / 6"%[yard.cash,yard.count()],19,FOG,TITLE,1)

func dialogue() -> void:
	var manual := screen=="manual"
	if rig.battle>=0 and not manual:
		fight_result()
		return
	if rig.rush and not manual:
		rush_result()
		return
	if not manual and not roll.receipt.is_empty() and (roll.receipt.returned or yard.trip_job()>=0):
		roll.Layout.result(self,roll)
		return
	var color := GOLD if manual else (AQUA if rig.won else RED)
	box(0,0,1360,800,Color(INK,.78))
	plate(Rect2(350,80,660,645),color,22)
	plate(Rect2(353,83,654,639),Color("#102438"),21)
	var label:String="NIGHT MARKET     /     "+yard.contracts[rig.battle].name.to_upper() if rig.battle>=0 else "CUT FOR PARTS     /     OVERDRIVE"
	text(680,135,label if rig.rush else "CUT FOR PARTS     /     ORDER %02d"%(rig.job+1),20,color,TITLE,1)
	if manual:
		text(680,194,"SHOP MANUAL",51,SNOW,TITLE,1)
		var rows := [
			"Press a joint’s key or tap it. Cut a claw before its arm to save it separately.",
			"Save the marked part and meet the cash goal. Side bins pay out. The center shredder destroys parts.",
			"Flip with %s. Pull loose parts left with %s or right with %s during a fall."%[bindings.flips(),bindings.tag("cut",8),bindings.tag("cut",9)],
			"Win to bank the salvage. Install your rare find in town or sell it for extra cash. Visit the yard with Y.",
			"Pad   /   Select %s or %s. Cut %s. Flip %s or %s. Pull %s or %s."%[
				bindings.tag("rig",0),bindings.tag("rig",1),bindings.tag("rig",2),
				bindings.tag("rig",3),bindings.tag("rig",4),bindings.tag("rig",5),bindings.tag("rig",6)]]
		if pad_mode:
			rows[0]="Select a joint with %s or %s. Press %s to cut it. Separate claws before their arms to save both."%[bindings.tag("rig",0),bindings.tag("rig",1),bindings.tag("rig",2)]
			rows[2]="Flip bumpers with %s or %s. Pull left with %s or right with %s as a part falls."%[bindings.tag("rig",3),bindings.tag("rig",4),bindings.tag("rig",5),bindings.tag("rig",6)]
			rows[3]="Install a rare find in town or sell it for cash. Replay a job to recover sold parts."
			rows[4]="While cutting, Y retries and B leaves the job. To change controls from the yard press L3, RB, then X."
		if boss_match():
			rows[0]="Cut the two cyan armor joints to expose the boss core. Save one cut for the core itself."
			rows[1]="Bring the core to either side bin and reach the cash target. The center shredder destroys the core."
			rows[3]=str(order.trick)+" Win a blueprint and take it to the Black Market to build a prototype."
		elif rig.rush:
			rows[0]="Find the green fuse. Cut it before either violet joint to launch three parts for a single cut."
			rows[1]="Catch the linked parts in a side bin for the jackpot. Reach the quota to keep all the cash you earned."
			rows[3]="Win to boost your next payout. Missing a quota resets the streak. Expand your lot for permanent bonuses."
		if rig.battle>=3:
			rows[3]="Your rival plays the same machine. Beat their final total outright to win the prototype blueprint."
		for i in rows.size():
			var y := 240+i*63
			text(403,y,"%02d"%(i+1),21,GOLD,TITLE)
			paragraph(444,y,rows[i],510,17,SNOW)
		button(AGAIN,"RESTART MACHINE" if rig.rush else "RESTART ORDER",41)
		button(OKAY,"RESUME" if resume_mode=="play" else "BACK TO RESULTS",40,GOLD,INK)
		text(680,674,prompt("J   ORDERS      /      M   SOUND      /      ESC   BACK","VIEW   ORDERS      /      X   GEAR      /      B   BACK"),19,FOG,TITLE,1)
	else:
		var caption := "ORDER FILLED" if rig.won else "ORDER MISSED"
		text(680,212,caption,60,color,TITLE,1)
		text(680,255,order.name.to_upper(),26,SNOW,TITLE,1)
		text(680,320,"$%d  /  $%d"%[rig.score,order.target],54,SNOW,TITLE,1)
		text(680,359,"NEW BEST" if hi else "BEST   $%d"%yard.best[rig.job],19,GOLD,TITLE,1)
		var note := ""
		if rig.won:
			note = "Sold %s for $%d."%[yard.relics[order.relic].name,sale_value] if sale_value else "%s restored."%yard.relics[order.relic].building
		elif not rig.captured: note = "The crew still needs the %s."%part_name(rig.needed).to_lower()
		else: note = "You caught the part but fell $%d short."%(order.target-rig.score)
		text(680,410,note,20,SNOW,UI,1,570)
		var haul: Array = []
		for piece in rig.caught: haul.append(part_name(piece))
		text(680,450,"No parts recovered" if haul.is_empty() else "Salvaged   ·   "+"  +  ".join(haul),17,FOG,UI,1,572)
		var foot := "Wallet    $%d      /      Town    %d of 6"%( [yard.cash,yard.count()] )
		if yard.cleared.count(true)==18 and not yard.complete(): foot = "Replay orders with a gold diamond to finish the town."
		if not rig.won: foot=Guide.retry(self)
		text(680,501,foot,18,AQUA if rig.won else FOG,UI,1,570)
		if rig.won:
			button(AGAIN,"RETRY",41)
			var action := "NEXT DECK" if order.deck<order.machine else "NEXT ORDER"
			if rig.job==17: action = "VISIT TOWN" if yard.complete() else "FIND MISSING PARTS"
			button(OKAY,action,40,AQUA,INK)
		else:
			button(AGAIN,"HOW TO PLAY",41)
			button(OKAY,"TRY AGAIN",40,GOLD,INK)
		button(RESULT_YARD,"SCRAPYARD",23)
		button(RESULT_ORDERS,"ORDERS",24)
		button(AFTER_LOT,"BACK TO LOT",90,STEEL,SNOW,20)

func draw_lot() -> void:
	box(0,0,1360,800,INK)
	for i in yard.expansion+1:
		var key := "lot" if i==0 else "lot%d"%i
		if sprites.has(key): draw_texture_rect(sprites[key],Rect2(0,0,1360,800),false)
	if destination.x>=0:
		draw_set_transform(destination,0,Vector2(1,.33))
		draw_arc(Vector2.ZERO,31+sin(t*8)*3,0,TAU,36,AQUA,4,true)
		draw_set_transform(Vector2.ZERO)
	var size := .88+clampf((walker.y-515.0)/167.0,0,1)*.16
	var frame := int(stride)%6+1 if walking and not reduced else 0
	var worker := "worker%d"%frame
	draw_set_transform(walker,0,Vector2(1,.24))
	draw_circle(Vector2.ZERO,45*size,Color(INK,.56),true,-1,true)
	draw_set_transform(walker,0,Vector2(face*size,size))
	if sprites.has(worker):
		draw_texture_rect(sprites[worker],Rect2(-64,-140+(.0 if walking or reduced else sin(t*3.)*1.3),128,144),false)
	else: cog(Vector2(0,-50),34,GOLD,t)
	draw_set_transform(Vector2.ZERO)
	for i in 4:
		var x := site_x(i)
		var chosen := walking_site==i or (walking_site<0 and nearest_site()==i and absf(walker.x-x)<=128)
		var c := NEON if i==0 else (GOLD if i==3 else AQUA)
		var over := active(80+i)
		# Lift a sign when the worker walks close enough to obscure its doorway.
		var near := 1.0-smoothstep(148.0,188.0,absf(walker.x-x))
		var rise := maxf(0.0,470.0-walker.y+140.0*size)*near
		var r := Rect2(x-112,397-rise,224,49)
		plate(Rect2(r.position+Vector2(0,4),r.size),INK)
		plate(r,c if chosen or over else STEEL)
		plate(r.grow(-2),c if chosen else Color("#132336"))
		var fg := INK if chosen else (c if over else SNOW)
		text(x,430-rise,HUB_SITES[i],26,fg,TITLE,1)
		if chosen:
			var base := Vector2(x,451-rise+sin(t*5)*3)
			draw_colored_polygon(PackedVector2Array([base-Vector2(11,0),base+Vector2(0,10),base+Vector2(11,0)]),c)
	box(0,0,1360,101,Color(INK,.97))
	box(0,99,1360,3,STEEL)
	cog(Vector2(58,50),31,GOLD,-.36,9)
	text(105,66,"CUT FOR",46,SNOW,TITLE)
	text(253,66,"PARTS",46,GOLD,TITLE)
	for i in 3:
		var x := 384+i*146
		box(x-18,25,2,51,STEEL)
		text(x,40,["WALLET","STREAK","YARD BONUS"][i],17,FOG,TITLE)
		var amount:String = ["$%d"%yard.cash,"%d   /   %d BEST"%[yard.rank-1,yard.high],"+%d%%"%(yard.expansion*25)][i]
		text(x,76,amount,30,[GOLD,NEON,SNOW,AQUA][i],TITLE,0,127)
	button(office.OPEN,prompt("I    JOURNAL","L3    JOURNAL"),500,STEEL if introductory_job() else GOLD,SNOW if introductory_job() else INK,22)
	button(HUB_MOTION,prompt("F2    MOTION    /    ","R3    MOTION    /    ")+("LOW" if reduced else "FULL"),94,STEEL,AQUA,20)
	button(HUB_SOUND,prompt("M    ","")+("MUTED" if muted else "AUDIO"),22,STEEL,SNOW,20)
	box(0,704,1360,96,INK)
	box(0,704,1360,2,STEEL)
	var first := introductory_job()
	button(HUB_RUSH,prompt("PLAY OVERDRIVE","START   OVERDRIVE"),91,STEEL if first else NEON,SNOW if first else INK,26)
	button(HUB_STORY,prompt("C    FIRST LIGHT","Y    FIRST LIGHT") if first else prompt("CAMPAIGN    %02d / 18","Y    CAMPAIGN    %02d / 18")%(next_job+1),92,GOLD,INK,23)
	var nearest := nearest_site()
	var action:String = ["Start a chain reaction","Upgrade your tools","Choose a campaign order","Expand your yard"][nearest]
	if walking_site>=0: action = "Walking to "+HUB_SITES[walking_site].to_lower()
	button(HUB_MARKET,prompt("N   MARKET   /   2X BOUNTY","RB   MARKET   /   2X") if yard.wanted>=0 else prompt("N    NIGHT MARKET","RB    NIGHT MARKET"),200,NIGHT_PINK,INK,24)
	button(HUB_PIT,prompt("G    GARAGE  /  PIT KINGS","LB    PIT GARAGE") if yard.tier<0 else prompt("G    RESUME CUP    %d / 3","LB    RESUME CUP    %d / 3")%(yard.bout+1),300,AQUA,INK,24)
	if first and (menu_key==92 or (menu_key<0 and first_arrival())):
		text(1004,745,"START HERE    /    FIRST LIGHT",22,GOLD,TITLE,0,331)
		text(1004,775,prompt("Enter to start   /   WASD to walk","Y to start   /   A for station"),19,FOG,UI,0,331)
	else:
		text(1004,745,action.to_upper(),23,SNOW,TITLE,0,331)
		text(1004,775,prompt("WASD   Walk     /     E   Enter","D-pad   Walk     /     A   Enter"),19,FOG,UI,0,331)
	if screen=="lot":
		if terminus.ready(yard): terminus.Layout.dock(self)
		else: freight.Layout.dock(self,freight)
		if yard.expansion: workshop.Layout.dock(self,workshop)
		if roll.ready(yard): roll.Layout.dock(self,roll)
	if expansion_time>0 and yard.expansion>0:
		# Keep the newly built conveyor, furnace and airship in view.
		var alpha := minf(1.0,expansion_time*2.5)
		for i in (0 if reduced else 34):
			var p:=Vector2(1025+sin(i*13.0)*309,150+fposmod(i*78.0+(2.2-expansion_time)*204,232))
			diamond(p,3+i%6,Color(GOLD if i%2 else AQUA,alpha))
		plate(Rect2(736,248,578,67),Color(INK,alpha*.94))
		text(1025,289,yard.plans[yard.expansion-1].name.to_upper()+" ONLINE     +25%",28,Color(NEON,alpha),TITLE,1,548)

func expansion_shop() -> void:
	draw_lot()
	box(0,0,1360,800,Color(INK,.75))
	plate(Rect2(339,83,682,628),GOLD,22)
	plate(Rect2(342,86,676,622),Color("#102438"),20)
	text(680,150,"EXPAND THE YARD",47,SNOW,TITLE,1)
	text(680,186,"Each expansion adds 25% to Overdrive and grows your bins.",18,FOG,UI,1,601)
	for i in 3:
		var y:=222+i*105
		var plan = yard.plans[i]
		var open:bool = i==yard.expansion
		var bought:bool = i<yard.expansion
		var c := GOLD if open else (AQUA if bought else FOG)
		plate(Rect2(390,y,580,88),Color("#20455a") if open else Color("#182e42"))
		text(410,y+55,"0%d"%(i+1),26,c,TITLE)
		text(461,y+36,plan.name.to_upper(),24,c,TITLE)
		var note:String=["Sort scrap and make missing parts. 12 per bin.","Forge boss parts and repair Tin. 18 per bin.","Finish Tin’s airlift. 24 per bin."][i]
		text(461,y+65,note,17,FOG,UI,0,390)
		text(950,y+51,"ONLINE" if bought else "$%d"%plan.cost,21,c,TITLE,2)
	var maxed:bool = yard.expansion==3
	button(EXPAND_BACK,"BACK TO LOT",42)
	if not maxed: button(EXPAND_BUY,"BUILD   $%d"%yard.plans[yard.expansion].cost,93,GOLD,INK,23)
	else: text(834,619,"ALL SYSTEMS ONLINE",24,NEON,TITLE,1)
	var bottom := "Wallet   $%d      /      Active bonus   +%d%%"%[yard.cash,25*yard.expansion]
	if yard.expansion: bottom+="      /      F  or  Y   Sorting line"
	text(680,682,notice if notice!="" else bottom,19,AQUA if notice=="" else GOLD,UI,1)

func chain_possible() -> bool:
	if not rig.rush or order.fuse<0: return false
	var count:int = rig.linked
	for id in [order.fuse,order.links[0],order.links[1]]:
		if rig.parts[id].alive: count+=1
	for ball in rig.balls:
		if ball.chain: count+=1
	return count==3

func rush_panel() -> void:
	text(28,165,"OVERDRIVE     %02d"%active_rank,19,NEON,TITLE)
	text(370,165,"VALUE   %d%%"%order.rate,19,AQUA,TITLE,2)
	text(28,209,order.name.to_upper(),37,SNOW,TITLE,0,343)
	var hint := "Cut fuse %s to drop three linked parts. Catch all three for a $%d jackpot."%[joint_tag(order.fuse),order.prize]
	if not rig.parts[order.fuse].alive:
		hint = "Guide falling parts into either side bin. Hit the quota to bank the entire haul."
	var possible := chain_possible()
	if not possible: hint = "Chain broken. Meet the quota or press %s to retry."%prompt("R","Y")
	if rig.jackpot: hint = "Jackpot secured! Your salvage total includes a $%d bonus."%order.prize
	paragraph(28,236,hint,343,16,SNOW)
	plate(Rect2(28,297,343,49),Color("#19394d"))
	box(28,302,4,44,NEON if possible else RED)
	text(44,329,"CHAIN   %d / 3"%rig.linked,23,NEON if possible else FOG,TITLE)
	for i in 3: diamond(Vector2(188+i*24,322),9,GOLD if i<rig.linked else Color("#52708a"))
	text(356,329,"+$%d"%order.prize if possible else "BROKEN",23,GOLD if possible else RED,TITLE,2)
	text(28,377,"SALVAGE",17,FOG,TITLE)
	text(371,377,"BEST STREAK   %d"%yard.high,17,FOG,TITLE,2)

func rush_wires() -> void:
	var ids:Array = [order.fuse,order.links[0],order.links[1]]
	if not rig.parts[ids[1]].alive and rig.parts[order.fuse].alive:
		ids[1] = order.fuse
	var pulse := .8 if reduced else .60+sin(t*8)*.28
	for i in 2:
		var a:Vector2 = rig.parts[ids[i]].mark
		var b:Vector2 = rig.parts[ids[i+1]].mark
		if ids[i]==ids[i+1] or not rig.parts[ids[i+1]].alive: continue
		if not rig.parts[order.fuse].alive and combo_time<=0: continue
		var points := PackedVector2Array([a])
		for j in range(1,1 if reduced else 8):
			var point := a.lerp(b,j/8.0)+(b-a).orthogonal().normalized()*sin(j*43.0+floor(t*11)*4.0)*6
			points.append(point)
		points.append(b)
		draw_polyline(points,Color(INK,.88),9,true)
		draw_polyline(points,Color(NEON,pulse),5,true)
		draw_polyline(points,SNOW,1.3,true)
		if not reduced: draw_circle(a.lerp(b,fposmod(t*1.8,1.0)),5,SNOW,true,-1,true)

func rush_burst() -> void:
	jackpot_timer = 2.25
	if reduced: return
	shake = 7.0
	for i in 96:
		var x := rng.randf_range(42,918)
		win_coins.append({"x":x,"vx":rng.randf_range(-140,140),"vy":rng.randf_range(-1020,-540),"tilt":rng.randf_range(0,TAU),"size":rng.randf_range(6,15),"delay":rng.randf_range(0,.48)})

func rush_fx() -> void:
	if combo_time>0:
		var a:=clampf(combo_time*3.5,0,.9)
		plate(Rect2(327,386,306,48),Color(INK,a))
		text(480,419,"CHAIN REACTION",29,Color(NEON,a),TITLE,1)
	if jackpot_timer<=0: return
	var elapsed := 2.25-jackpot_timer
	var alpha := minf(1.0,jackpot_timer*3)
	if not reduced and elapsed<.26: box(0,0,960,800,Color(GOLD,.25*(1.0-elapsed/.26)))
	for o in win_coins:
		var age:float=elapsed-o.delay
		if age<0.0: continue
		var p := Vector2(o.x+age*o.vx,704+age*o.vy+age*age*522)
		if p.y>786 or p.x<17 or p.x>943: continue
		draw_set_transform(BOARD+p,age*1.65+o.tilt,Vector2(.24+absf(cos(o.tilt+age*8))*.76,1))
		draw_circle(Vector2.ZERO,o.size+2,Color(INK,alpha),true,-1,true)
		draw_circle(Vector2.ZERO,o.size,Color(GOLD,alpha),true,-1,true)
		draw_circle(Vector2.ZERO,o.size*.64,Color("#bf6726",alpha),true,-1,true)
		draw_circle(Vector2(-2,-2),o.size*.44,Color(SNOW,alpha),true,-1,true)
	draw_set_transform(BOARD)
	if rig.done:
		plate(Rect2(260,284,440,150),Color(INK,alpha*.94),20)
		text(480,351,"JACKPOT!",62,Color(GOLD,alpha),TITLE,1)
		text(480,404,"+$%d"%order.prize,45,Color(NEON,alpha),TITLE,1)
	else:
		plate(Rect2(295,373,370,57),Color(INK,alpha*.94))
		text(480,414,"JACKPOT   +$%d"%order.prize,38,Color(GOLD,alpha),TITLE,1)

func rush_result() -> void:
	var c := NEON if rig.won else RED
	box(0,0,1360,800,Color(INK,.78))
	plate(Rect2(350,69,660,621),c,22)
	plate(Rect2(353,72,654,615),Color("#102438"),21)
	text(680,131,"OVERDRIVE   /   %s"%order.name.to_upper(),22,c,TITLE,1,587)
	text(680,210,"JACKPOT!" if rig.jackpot else ("QUOTA MET" if rig.won else "QUOTA MISSED"),64,GOLD if rig.jackpot else c,TITLE,1)
	text(680,280,"$%d   /   $%d"%[rig.score,order.target],51,SNOW,TITLE,1)
	text(680,325,"+$%d BANKED"%night_bank if rig.won else "THE CREW LOST THIS HAUL",25,c,TITLE,1)
	var link_report := "%d of 3 linked parts caught"%rig.linked
	if rig.jackpot: link_report+="    ·    $%d jackpot included"%order.prize
	text(680,380,link_report,18,FOG,UI,1,570)
	text(680,426,"STREAK   %d      /      BEST   %d      /      JACKPOTS   %d"%[yard.rank-1,yard.high,yard.pots],22,AQUA,TITLE,1)
	text(680,467,"Wallet   $%d"%yard.cash+("    /    Prototype bonus   +$%d"%night_premium if night_premium else ""),20,GOLD,UI,1)
	text(680,513,"N    Double bounty on %s until the next run."%yard.contracts[yard.wanted].name if yard.wanted>=0 else "A new machine is waiting in the bay.",17,NIGHT_PINK if yard.wanted>=0 else FOG,UI,1)
	button(AGAIN,"WORKSHOP",23)
	button(OKAY,"NEXT MACHINE",40,NEON,INK)
	button(AFTER_LOT,"BACK TO LOT",90,STEEL,SNOW,21)

func _draw() -> void:
	if not rig: return
	# Every highlighted control shares the same hit test for this draw.
	# Clicks and focus movement still evaluate the current layout immediately.
	# A screen may open or dismiss a button beneath a stationary pointer.
	var was_hot := drawn_hover>=0
	drawn_hover = button_id(hover) if menu_key<0 or screen=="play" else -1
	if was_hot != (drawn_hover>=0):
		Input.set_default_cursor_shape(Input.CURSOR_POINTING_HAND if drawn_hover>=0 else Input.CURSOR_ARROW)
	draw_scene()
	if screen not in ["office","controls"] and (not storage_ok or (save_recovered and t<9)):
		var message:="Recovered a previous save." if storage_ok else "Saving unavailable. Keep this session open."
		if profile_store.newer: message=profile_store.warning()
		var ink:=AQUA if storage_ok else RED
		# Keep the recovery notice above the modal title and payout.
		var y := 14 if screen in ["manual","choice","result"] else 106
		plate(Rect2(430,y,500,42),ink)
		plate(Rect2(432,y+2,496,38),INK)
		text(680,y+28,message,18,SNOW,UI,1,475)

func draw_scene() -> void:
	if pit_view.visible():
		pit_view.draw()
		return
	match screen:
		"controls": controls.Layout.draw(self,controls)
		"office": office.Layout.draw(self,office)
		"freight": freight.Layout.draw(self,freight)
		"line": workshop.Layout.draw(self,workshop)
		"roll": roll.Layout.draw(self,roll)
		"terminus": terminus.Layout.draw(self,terminus)
		"night": draw_night()
		"lot": draw_lot()
		"expand": expansion_shop()
		"yard": collection()
		"orders": mission_map()
		"ending": ending()
		_:
			playfield()
			panel()
			if screen=="choice": receipt()
			elif screen in ["manual","result"]: dialogue()
			if screen=="result" and not yard.fresh.is_empty(): pit_view.fresh_card()

## Night Market. These contracts share the workshop but never advance the story or the Overdrive seed.
func create_night_cards() -> void:
	for i in 6:
		var sim = load("res://rig.gd").new()
		sim.battle_reset(i,0,0,0)
		var job:Dictionary=sim.jobs[18]
		var tip:String="Beat $%d on the same machine."%(job.target-1)
		if i<3: tip=job.trick
		night_cards.append({"tip":tip,"target":job.target})

func equipped_levels() -> Array:
	return yard.loadout() if rig.rush else yard.levels

func boss_match() -> bool:
	return rig.battle>=0 and rig.battle<3

func has_print(i:int) -> bool:
	return yard.wins[i]>0

func armor_left() -> int:
	var count := 0
	for i in rig.shields:
		if rig.parts[i].alive: count+=1
	return count

func open_night(tab:int) -> void:
	if yard.pending>=0 or screen=="ending": return
	night_tab=clampi(tab,0,2)
	destination=Vector2(-1,-1)
	walking=false
	walking_site=-1
	resume_mode="lot"
	set_screen("night")
	sound("toggle")

func begin_fight(i:int) -> void:
	if yard.pending>=0 or i<0 or i>5 or not yard.available(i): return
	active_levels=yard.loadout()
	night_level=yard.mod
	rig.battle_reset(i,active_levels[0],active_levels[1],active_levels[2],yard.wins[i])
	order=rig.jobs[18]
	night_tab=0 if i<3 else 1
	night_first=false
	night_open=0
	night_started=t
	night_bank=0
	night_premium=0
	night_bounty=yard.bounty(i)
	resume_mode="play"
	set_screen("play")
	hi=false
	sale_value=0
	result_delay=-1
	particles.clear()
	labels.clear()
	combo_time=0
	jackpot_timer=0
	win_coins.clear()
	shake=0
	lift=0
	save_profile()
	sound("roar" if i<3 else "toggle")

func night_click(id:int) -> void:
	if id==200:
		open_night(1 if rig.battle>=3 and screen in ["play","result"] else 0)
	elif id==209 and screen=="result" and rig.battle>=0:
		if rig.won: begin_fight(rig.battle)
		else: open_section("manual")
	elif screen!="night": return
	elif id>=201 and id<=203: open_night(id-201)
	elif id>=210 and id<216 and night_tab<2: begin_fight(id-210)
	elif id>=220 and id<226 and night_tab==2:
		var i:=id-220
		if last_plan==i and t-plan_changed_at<.42: return
		var before:bool=yard.built[i]
		if yard.forge(i):
			last_plan=i
			plan_changed_at=t
			notice="Prototype removed." if yard.mod<0 else yard.designs[i].name+" equipped for Overdrive and Night Market runs."
			save_profile()
			sound("toggle" if before else "forge")
		elif not has_print(i):
			notice="Beat "+yard.contracts[i].name+" to recover this blueprint."
			sound("toggle")
		else:
			notice="Earn $%d more to build the %s."%[yard.price(i)-yard.cash,yard.designs[i].name]
			sound("toggle")

func tab_rect(i:int) -> Rect2:
	return Rect2(89+i*399,113,384,57)

func hunt_rect(i:int) -> Rect2:
	return Rect2(89+(i%3)*399,195,384,491)

func plan_rect(i:int) -> Rect2:
	return Rect2(89+(i%3)*399,193+int(i/3.0)*234,384,216)

func night_buttons() -> Dictionary:
	var items:Dictionary={}
	if night_tab<2:
		for n in 3:
			var i:int=n+night_tab*3
			if yard.available(i): items[210+i]=hunt_rect(i)
	else:
		for i in 6: items[220+i]=plan_rect(i)
	for i in 3: items[201+i]=tab_rect(i)
	items[90]=NIGHT_BACK
	return items

func night_summary() -> String:
	if notice!="": return notice
	if night_tab==2: return "Blueprints are permanent. One prototype can power your Overdrive and Night Market runs."
	if night_tab==0:
		if yard.wanted>=0: return "Double bounty on %s until you beat it or finish another Overdrive run."%yard.contracts[yard.wanted].name
		if has_print(0): return "Every win pays salvage and gear bonuses. Every fourth Overdrive run posts a double boss bounty."
		return "Cut both armor locks and catch the core. The first win pays a bounty and unlocks a blueprint."
	return "Beat the owner’s haul. Each win banks your salvage and rotates the board. One rematch bounty per rival at a time."

func rematch_offer(i:int) -> String:
	if i<3: return "Every fourth Overdrive run posts a double boss bounty."
	var amount:int=yard.contracts[i].bounty
	if yard.cup_bounties[i-3]: return "Win the rematch for an extra $%d."%amount
	return "Win %s to add a $%d bounty."%[pit_view.pit.cups[i-3].name,amount]

func draw_night() -> void:
	box(0,0,1360,800,INK)
	if sprites.has("market"): draw_texture_rect(sprites.market,Rect2(0,0,1360,800),false)
	box(0,0,1360,800,Color("#090d2640"))
	box(0,0,1360,96,Color("#080d22f5"))
	box(0,94,1360,2,NIGHT_PINK)
	text(82,66,"NIGHT",53,SNOW,TITLE)
	text(214,66,"MARKET",53,NIGHT_PINK,TITLE)
	var known:=0
	for i in 6:
		if has_print(i): known+=1
	text(490,36,"BLUEPRINTS",17,FOG,TITLE)
	text(490,72,"%d / 6"%known,30,AQUA,TITLE)
	text(675,36,"ACTIVE PROTOTYPE",17,FOG,TITLE)
	var active_name:String="NONE" if yard.mod<0 else yard.designs[yard.mod].name.to_upper()
	text(675,72,active_name,27,VIOLET,TITLE,0,233)
	text(1080,36,"WALLET",17,FOG,TITLE,2)
	text(1080,72,"$%d"%yard.cash,30,GOLD,TITLE,2,165)
	button(NIGHT_BACK,prompt("L    BACK TO LOT","B    BACK TO LOT"),90,STEEL,SNOW,21)
	for i in 3:
		var selected:=night_tab==i
		var hot:Color=[GOLD,AQUA,NIGHT_PINK][i]
		button(tab_rect(i),["BOSS HUNTS","RIVAL YARDS","BLACK MARKET"][i] if pad_mode else ["1    BOSS HUNTS","2    RIVAL YARDS","3    BLACK MARKET"][i],201+i,hot if selected else Color("#241c3c"),INK if selected else hot,26)
	if night_tab<2:
		for i in 3: hunt_card(i+3*night_tab)
		plate(Rect2(89,707,1182,60),Color("#0a162def"))
		text(680,745,night_summary(),18,SNOW,UI,1,1143)
	else:
		for i in 6: plan_card(i)
		plate(Rect2(89,664,1182,113),Color("#150e2ef8"))
		icon("dealer",Vector2(151,721),99)
		text(224,703,"PATCH    /    BLACK MARKET FABRICATOR",24,NIGHT_PINK,TITLE)
		text(224,739,night_summary(),18,SNOW,UI,0,1024)
		text(1241,699,"SALE CHANGES AFTER EACH FIGHT OR OVERDRIVE RUN",18,FOG,TITLE,2,498)

func hunt_card(i:int) -> void:
	var r:=hunt_rect(i)
	var x:=r.position.x
	var center:=x+192
	var boss:=i<3
	var c:Color=FOE_TINT[i]
	var opened:bool=yard.available(i)
	var item:Dictionary=yard.contracts[i]
	var challenge:Dictionary=night_cards[i]
	var hot:=opened and active(210+i)
	plate(r,c if hot else c.darkened(.52),16)
	plate(r.grow(-3),Color("#14132cfa"),14)
	if menu_key==210+i: draw_rect(r.grow(3),SNOW,false,3)
	text(x+21,229,item.tag.to_upper(),19,c,TITLE,0,201)
	var amount:int=yard.bounty(i)
	var bounty:="NO BOUNTY"
	if amount>0:
		var kind:="2X" if yard.wanted==i else "CUP" if has_print(i) else "FIRST WIN"
		bounty="%s   +$%d"%[kind,amount]
	text(x+363,231,bounty,22,GOLD if amount else FOG,TITLE,2,140)
	for radius in [99,94,88]:
		draw_circle(Vector2(center,337),radius,Color(c,.09),true,-1,true)
	for side in [-1,1]:
		for k in 3:
			var dx:float=center+side*(131+k*14)
			draw_line(Vector2(dx,325),Vector2(dx+side*8,337),Color(c,.69-.17*k),4,true)
			draw_line(Vector2(dx+side*8,337),Vector2(dx,349),Color(c,.69-.17*k),4,true)
	if boss:
		var key:="boss%d_head"%i
		if sprites.has(key):
			draw_texture_rect(sprites[key],Rect2(center-116,251+sin(t*1.4+i)*3,232,172),false)
	else: icon("rival%d"%(i-3),Vector2(center,337),175)
	text(center,462,item.name.to_upper(),40,SNOW,TITLE,1,342)
	text(center,495,challenge.tip,17,c,UI,1,342)
	var subline:String="Core + $%d salvage"%challenge.target if boss else item.quote
	if not boss and (has_print(i) or yard.cup_bounties[i-3]): subline=rematch_offer(i)
	text(center,523,subline,16,FOG,UI,1,344)
	plate(Rect2(x+19,539,346,57),Color("#1c2745"))
	icon("plan%d"%i,Vector2(x+52,568),46)
	text(x+89,562,"BLUEPRINT RECOVERED" if has_print(i) else "BLUEPRINT REWARD",17,AQUA if has_print(i) else FOG,TITLE)
	text(x+89,586,yard.designs[i].name.to_upper(),22,SNOW,TITLE,0,223)
	if yard.wins[i]>0: text(x+350,579,"%d W"%yard.wins[i],20,AQUA,TITLE,2,49)
	var action:String=("REMATCH" if has_print(i) else ("HUNT BOSS" if boss else "CHALLENGE"))
	if not boss and has_print(i): action+="    /    BOARD %d OF 3"%(1+yard.wins[i]%3)
	if not opened: action="BEAT %s FIRST"%yard.contracts[i-1].name.to_upper()
	plate(Rect2(x+19,611,346,56),c.lightened(.23) if hot else c if opened else STEEL)
	text(center,648,action,25,INK if opened else FOG,TITLE,1,325)

func plan_card(i:int) -> void:
	var r:=plan_rect(i)
	var x:=r.position.x
	var y:=r.position.y
	var design:Dictionary=yard.designs[i]
	var known:=has_print(i)
	var equipped:bool=yard.mod==i
	var bought:bool=yard.built[i]
	var discount:bool=yard.price(i)<design.price
	var hot:=active(220+i)
	var tint:Color=AQUA if equipped else VIOLET if known else FOG
	plate(r,tint if hot or equipped else tint.darkened(.53),13)
	plate(r.grow(-2),Color("#14132cfa"),12)
	if menu_key==220+i: draw_rect(r.grow(3),SNOW,false,3)
	icon("plan%d"%i,Vector2(x+68,y+71),99)
	var state:="EQUIPPED" if equipped else "BUILT" if bought else "BLUEPRINT" if known else "LOCKED"
	text(x+132,y+36,state,17,tint,TITLE)
	if discount and not bought: text(x+360,y+36,"25% OFF",18,GOLD,TITLE,2)
	text(x+132,y+70,design.name.to_upper(),29,SNOW,TITLE,0,231)
	paragraph(x+132,y+96,design.detail,232,17,FOG)
	var btn:String="BUILD    $%d"%yard.price(i)
	if not known: btn="BEAT %s"%yard.contracts[i].name.to_upper()
	elif equipped: btn="UNEQUIP"
	elif bought: btn="EQUIP"
	elif yard.cash<yard.price(i): btn="BUILD   $%d   /   NEED $%d"%[yard.price(i),yard.price(i)-yard.cash]
	var bg:Color=AQUA if equipped else NIGHT_PINK if bought or (known and yard.cash>=yard.price(i)) else STEEL
	plate(Rect2(x+17,y+149,350,50),bg.lightened(.16) if hot else bg)
	text(x+192,y+182,btn,23,INK if bg!=STEEL else SNOW,TITLE,1,330)

func fight_panel() -> void:
	var i:int=rig.battle
	var c:Color=FOE_TINT[i]
	text(28,165,"BOSS HUNT" if boss_match() else "RIVAL   /   BOARD %d"%order.board,19,c,TITLE)
	text(370,165,"BOUNTY   +$%d"%night_bounty if night_bounty else "NO BOUNTY",19,GOLD if night_bounty else FOG,TITLE,2)
	text(28,209,yard.contracts[i].name.to_upper(),37,SNOW,TITLE,0,343)
	if boss_match():
		var clue: String="Cut armor %s and %s. Catch core %s."%[joint_tag(rig.shields[0]),joint_tag(rig.shields[1]),joint_tag(rig.core)]
		text(28,239,clue,18,SNOW,UI,0,343)
		text(28,265,order.trick,17,c,UI,0,343)
		plate(Rect2(28,285,343,63),Color("#19394d"))
		text(43,324,"ARMOR   %d/2"%armor_left(),24,AQUA,TITLE)
		var core_state:="LOCKED" if armor_left()>0 else "EXPOSED"
		if not rig.parts[rig.core].alive: core_state="SAVED" if rig.captured else "FALLING" if rig.balls.any(func(ball): return ball.id==rig.core) else "LOST"
		text(355,324,"CORE   "+core_state,22,NEON if core_state in ["EXPOSED","SAVED"] else RED,TITLE,2)
	else:
		icon("rival%d"%(i-3),Vector2(69,262),79)
		var turn:=clampi(3+active_levels[0]-rig.cuts,0,3)
		if rig.done: turn=3
		var enemy:int=rig.ghost[turn-1] if turn>0 else 0
		text(127,246,"RIVAL HAUL     /     CUT %d OF 3"%turn,17,FOG,TITLE)
		text(127,279,"$%d  /  $%d"%[enemy,rig.ghost[2]],31,c,TITLE)
		box(127,292,242,8,STEEL)
		box(127,292,242.0*enemy/maxi(1,rig.ghost[2]),8,c)
		var tip:String="FUSE %s     /     LINKED %d OF 3    +$%d"%[joint_tag(order.fuse),rig.linked,order.prize]
		if not chain_possible(): tip="CHAIN BROKEN    /    WIN ON SALVAGE"
		text(29,336,tip,21,NEON if chain_possible() else RED,TITLE,0,340)
	text(28,377,"YOUR HAUL",17,FOG,TITLE)
	text(371,377,"WINS    %d"%yard.wins[i],17,c,TITLE,2)

func armor_wires() -> void:
	var p:Vector2=rig.parts[rig.core].mark
	for i in rig.shields:
		if not rig.parts[i].alive: continue
		var a:Vector2=rig.parts[i].mark
		var midpoint:=a.lerp(p,.5)+Vector2(0,21)
		var path:=PackedVector2Array([p,midpoint,a])
		draw_polyline(path,INK,11,true)
		draw_polyline(path,AQUA,5,true)
		draw_polyline(path,SNOW,1,true)
		draw_circle(a.lerp(midpoint,fposmod(t*2.0,1.0)),5,AQUA,true,-1,true)
	if rig.parts[rig.core].alive:
		var col:Color=NEON if armor_left()==0 else RED
		for i in 3:
			var a:=t*1.2+i*TAU/3
			draw_arc(p,35+sin(t*5)*2,a,a+1.6,24,col,3,true)
		if night_open>0:
			draw_arc(p,37+140*(.85-night_open),0,TAU,48,Color(NEON,night_open),4,true)

func fight_overlay() -> void:
	var c:Color=FOE_TINT[rig.battle]
	if night_level>=0:
		plate(Rect2(705,12,243,41),INK)
		text(826,40,yard.designs[night_level].name.to_upper()+"    ON",19,AQUA,TITLE,1,219)
	if boss_match():
		plate(Rect2(14,12,158,41),INK)
		text(93,40,"BOSS    %02d"%(rig.battle+1),21,c,TITLE,1)
		if t-night_started<.35: box(0,0,960,406,Color(c,.16*(1.0-(t-night_started)/.35)))
		if armor_left()==0 and rig.captured:
			plate(Rect2(14,66,158,35),INK)
			text(93,91,"CORE SAVED",18,NEON,TITLE,1)

func fight_result() -> void:
	var i:int=rig.battle
	var c:Color=AQUA if rig.won else RED
	var elapsed:=t-night_result_at
	var reward:Dictionary=yard.designs[i]
	box(0,0,1360,800,Color(INK,.82))
	plate(Rect2(315,52,730,636),c,20)
	plate(Rect2(318,55,724,630),Color("#101b32"),19)
	text(680,107,"NIGHT MARKET    /    "+yard.contracts[i].name.to_upper(),25,FOE_TINT[i],TITLE,1)
	if rig.won:
		var outcome:="BOUNTY COLLECTED" if night_bounty else "SALVAGE BANKED"
		text(680,174,"BLUEPRINT RECOVERED" if night_first else outcome,49,GOLD,TITLE,1)
		var width:=177.0+sin(elapsed*9)*exp(-elapsed*3)*36
		for k in 16:
			var a:=k*TAU/16+t*.3
			var pos:=Vector2(680,283)+Vector2(cos(a)*150,sin(a)*90)
			diamond(pos,4+sin(a*3+t*3)*2,GOLD)
		if night_first:
			icon("plan%d"%i,Vector2(680,283),width)
			text(680,421,reward.name.to_upper(),40,SNOW,TITLE,1)
			text(680,456,reward.detail,21,FOG,UI,1)
		else:
			if boss_match(): draw_texture_rect(sprites["boss%d_head"%i],Rect2(569,200,222,165),false)
			else: icon("rival%d"%(i-3),Vector2(680,283),166)
			var margin:String="CORE SAVED" if boss_match() else "WON BY $%d"%(rig.score-rig.ghost[2])
			var target:String="Quota   $%d"%order.target if boss_match() else "Rival   $%d"%rig.ghost[2]
			text(680,421,margin,40,SNOW,TITLE,1)
			text(680,456,"Your haul   $%d     /     "%rig.score+target,21,FOG,UI,1)
		var report:String="$%d salvage"%rig.score
		if night_bounty: report+="    +    $%d bounty"%night_bounty
		if night_premium>0: report+="    +    $%d prototype"%night_premium
		text(680,500,report,19,FOG,UI,1,633)
		text(680,541,"+$%d BANKED     /     WALLET   $%d"%[night_bank,yard.cash],32,c,TITLE,1)
		var next_board:String="" if boss_match() else "Board %d next. "%(1+yard.wins[i]%3)
		text(680,580,next_board+rematch_offer(i),18,AQUA,UI,1,643)
	else:
		text(680,190,"CORE ESCAPED" if boss_match() and not rig.captured else "SHORT HAUL",60,RED,TITLE,1)
		if boss_match():
			var key:="boss%d_head"%i
			if sprites.has(key): draw_texture_rect(sprites[key],Rect2(569,222,222,165),false)
		else: icon("rival%d"%(i-3),Vector2(680,300),170)
		text(680,449,"$%d  /  $%d"%[rig.score,order.target],48,SNOW,TITLE,1)
		var retry_tip:String="Cut the armor first, then steer the core into a side bin." if boss_match() else "Cut the green fuse first and catch the three linked pieces."
		text(680,505,retry_tip,19,FOG,UI,1,640)
		var retry:String="The $%d bounty is still open."%night_bounty if night_bounty else "Your cash and streak are safe."
		text(680,556,"Free retry. "+retry,18,AQUA,UI,1)
	button(NIGHT_RETRY,"REMATCH" if rig.won else "HOW TO PLAY",209,STEEL,SNOW,24)
	button(NIGHT_ACTION,"BLACK MARKET" if rig.won else "TRY AGAIN",40,NIGHT_PINK if rig.won else GOLD,INK,26)
	button(NIGHT_OFFICE,"VIEW CONTRACTS",200,STEEL,SNOW,23)

func _close_game() -> void:
	# audio playback is released by the mixer on its next block.
	process_mode = PROCESS_MODE_DISABLED
	var pending: Array[WeakRef] = []
	for player in voices + loops.values():
		if player and player.has_stream_playback():
			pending.append(weakref(player.get_stream_playback()))
			player.stop()
	var tree := get_tree()
	var deadline := Time.get_ticks_msec()+250
	while Time.get_ticks_msec()<deadline and pending.any(func(ref:WeakRef): return ref.get_ref()!=null):
		await tree.process_frame
	tree.quit()
