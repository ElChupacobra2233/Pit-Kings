## Patch's radio and the lower rail. The cinematic is a view of the real
## yard. No payouts, reservations or transactions depend on its timing.
extends RefCounted

const Layout := preload("res://freight_layout.gd")
const DATA := "res://freight.json"
const DOCK := Rect2(1030,126,304,76)
const LEAVE := Rect2(1143,25,184,60)
const SOUND := Rect2(1010,25,120,60)
const FOLLOW := Rect2(922,662,360,78)
const SKIP := Rect2(544,721,272,57)
const LEFT := Rect2(822,612,229,124)
const RIGHT := Rect2(1065,612,229,124)
const CHANGE := Rect2(897,605,180,51)
const SHOW := Rect2(1091,605,180,51)
const RELAY := Rect2(897,671,374,72)
const HATCH := 1.35
const TRAVEL := 6.9
var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(DATA))
var page:=""
var time:=0.0
var choice:=1

func _silence(ui) -> void:
	for voice in ui.voices:
		if voice.playing and voice.stream in [ui.clips.get("hatch"),ui.clips.get("freight"),ui.clips.get("radio")]:
			voice.stop()

func open(ui) -> void:
	if ui.screen!="lot" or ui.yard.pending>=0: return
	ui.destination=Vector2(-1,-1)
	ui.walking_site=-1
	ui.walking=false
	ui.set_screen("freight")
	_show(ui,ui.yard.freight_step())
	ui.sound("radio")

func _show(ui,tag:String) -> void:
	_silence(ui)
	page=tag
	time=0.0
	ui.menu_key=-1
	if tag=="choice": choice=maxi(1,ui.yard.route)
	if tag=="reveal": ui.sound("hatch")
	ui.update_music()

func tick(ui,dt:float) -> void:
	var previous:=time
	time+=dt
	if page!="reveal": return
	if previous<HATCH and time>=HATCH:
		ui.update_music()
		ui.sound("freight")
	if time>=HATCH+TRAVEL: _show(ui,"evidence")

func buttons() -> Dictionary:
	var controls:={601:LEAVE,22:SOUND}
	if page=="reveal": controls[602]=SKIP
	elif page=="choice":
		controls[603]=LEFT
		controls[604]=RIGHT
	elif page in ["depot","pit"]:
		controls[605]=CHANGE
		controls[606]=SHOW
		controls[602]=RELAY
	else: controls[602]=FOLLOW
	return controls

func activate(ui,id:int) -> void:
	if id==600:
		open(ui)
		return
	if ui.screen!="freight" or ui.yard.pending>=0 or not buttons().has(id): return
	match id:
		601:
			_silence(ui)
			ui.enter_lot()
		602: follow(ui)
		603,604:
			if id-602!=ui.yard.route:
				if not ui.yard.set_route(id-602): return
				ui.save_profile()
			_show(ui,ui.yard.freight_step())
			ui.sound("install")
		605:
			_show(ui,"choice")
			ui.sound("toggle")
		606: _show(ui,"reveal")

func follow(ui) -> void:
	match page:
		"signal": _show(ui,"reveal")
		"reveal": _show(ui,"evidence")
		"evidence":
			_show(ui,"choice")
			ui.sound("toggle")
		_:
			if page!=ui.yard.freight_step() or ui.yard.pending>=0: return
			_silence(ui)
			var v=ui.pit_view
			# Return through the same screens as dispatch. Never auto-fit
			# a recovered claw or silently turn on the family's ability.
			match page:
				"motor": ui.reset_job(0)
				"fit":
					v.garage()
					v.slot=3
					ui.menu_key=313
				"conveyor":
					ui.resume_mode="lot"
					ui.visit(3)
				"depot","pit":
					v.garage()
					v.relay.open(v)
				_: v.begin(maxi(0,ui.yard.tier))

func input(ui,e:InputEvent) -> bool:
	if e is InputEventMouse: return false
	var k:=-1
	if e is InputEventKey and e.pressed and not e.echo: k=e.keycode
	elif e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_A,JOY_BUTTON_START: k=KEY_ENTER
			JOY_BUTTON_B,JOY_BUTTON_BACK: k=KEY_ESCAPE
			JOY_BUTTON_X: k=KEY_C
			JOY_BUTTON_Y: k=KEY_R
			JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_UP: k=KEY_LEFT
			JOY_BUTTON_DPAD_RIGHT,JOY_BUTTON_DPAD_DOWN: k=KEY_RIGHT
	match k:
		KEY_ESCAPE,KEY_L,KEY_K: activate(ui,601)
		KEY_M: ui.activate(22)
		KEY_F2:
			ui.reduced=not ui.reduced
			ui.save_profile()
		KEY_C: activate(ui,605)
		KEY_R: activate(ui,606)
		KEY_TAB,KEY_LEFT,KEY_RIGHT,KEY_UP,KEY_DOWN:
			if page=="choice":
				choice=3-choice
				ui.sound("toggle")
		KEY_ENTER,KEY_KP_ENTER,KEY_SPACE: activate(ui,602+choice if page=="choice" else 602)
	return true
