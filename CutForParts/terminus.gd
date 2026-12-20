## The old rail platform. Its only persistent state is LastFreight's validated
## record of completed bouts and the existing crew seals in Yard.
extends RefCounted

const Layout = preload("res://terminus_layout.gd")
const DOCK := Rect2(1030,126,304,76)
const LEAVE := Rect2(1150,16,184,66)
const MUTE := Rect2(1060,16,74,66)
const MAIN := Rect2(927,682,406,88)
const RADIO := Rect2(27,682,236,88)
const REFIT := Rect2(279,682,255,88)
const WATCH := Rect2(550,682,286,88)
const HOME := Rect2(730,16,314,66)
var selected:=0
var advance_offer:=false
var controller:=false
const CONTACT:=1.8
var arrival:=false
var clasped:=false
var opened:=0.0

func ready(y) -> bool:
	return y.pending<0 and y.line.stage==3 and y.relay_unlocked()

func finale(ui) -> bool:
	return ready(ui.yard) and ui.rail_series.cleared==3 and ui.yard.crews_home()==6

func card(i:int) -> Rect2:
	return Rect2(28,143+165*i,361,147)

func open(ui,id:=-1,pad:=false) -> void:
	if ui.screen!="lot" or not ready(ui.yard): return
	controller=pad
	_show(ui,mini(ui.rail_series.cleared,2) if id<0 else id)
	ui.sound("radio")

func _show(ui,id:int) -> void:
	ui.pit_view.rail.prepare(ui)
	ui.walking=false
	ui.destination=Vector2(-1,-1)
	ui.walking_site=-1
	opened=ui.t
	advance_offer=false
	close_arrival(ui)
	selected=clampi(id,0,2)
	ui.set_screen("terminus")

func return_from_bout(ui,id:int,advanced:bool) -> void:
	_show(ui,id)
	advance_offer=advanced

func close_arrival(ui) -> void:
	if not arrival: return
	arrival=false
	for voice in ui.voices:
		if voice.playing and voice.stream in [ui.clips.get("lfunseal"),ui.clips.get("lfclasp")]:
			voice.stop()

func tick(ui) -> void:
	if arrival and not clasped and (ui.reduced or ui.t-opened>=CONTACT):
		clasped=true
		for voice in ui.voices:
			if voice.playing and voice.stream==ui.clips.get("lfunseal"): voice.stop()
		ui.sound("lfclasp")

func home_action(ui) -> void:
	if ui.screen!="terminus" or arrival or ui.rail_series.cleared!=3 or not ready(ui.yard): return
	if finale(ui):
		if not ui.sprites.has("reunion"):
			for k in ["reunion","reunion_arms","reunion_air"]: ui.sprites[k]=load("res://art/"+k+".png")
		arrival=true
		opened=ui.t
		ui.menu_key=-1
		clasped=false
		if ui.loops.has("daybreak"):
			ui.loops.daybreak.stop()
			ui.loops.daybreak.volume_linear=0.0
		ui.update_music()
		if ui.reduced: tick(ui)
		else: ui.sound("lfunseal")
		ui.queue_redraw()
		return
	ui.enter_lot()
	if ui.roll.ready(ui.yard): ui.roll.open(ui,-1,controller)
	else: ui.visit(2)

func select(ui,i:int) -> void:
	selected=posmod(i,3)
	advance_offer=false
	ui.notice=""
	ui.sound("toggle")
	ui.queue_redraw()

func buttons(ui) -> Dictionary:
	var result:={901:LEAVE,22:MUTE,902:MAIN}
	if arrival: return result
	result[903]=RADIO
	result[904]=REFIT
	if not ui.rail_series.reel().is_empty(): result[905]=WATCH
	if ui.rail_series.cleared==3 and not (advance_offer and selected==2): result[906]=HOME
	for i in 3: result[910+i]=card(i)
	return result

func command(ui) -> String:
	if arrival: return "PLATFORM"
	if ui.yard.tier>=0: return "RESUME CUP"
	if advance_offer:
		if selected==2: return home_title(ui)
		return "NEXT RIVAL"
	if selected>ui.rail_series.cleared: return "GO TO RIVAL %d"%(ui.rail_series.cleared+1)
	return "REMATCH" if selected<ui.rail_series.cleared else "FIGHT"

func home_title(ui) -> String:
	if finale(ui): return "SEE THEM HOME"
	return "ROLL CALL" if ui.roll.ready(ui.yard) else "TOWN"

func activate(ui,id:int) -> void:
	if id==900:
		open(ui)
		return
	if ui.screen!="terminus" or not ready(ui.yard) or not buttons(ui).has(id): return
	match id:
		901: ui.enter_lot()
		902:
			if arrival: _show(ui,2)
			elif ui.yard.tier>=0: ui.pit_view.garage()
			elif advance_offer and selected==2: home_action(ui)
			elif advance_offer: select(ui,selected+1)
			elif selected>ui.rail_series.cleared: select(ui,ui.rail_series.cleared)
			elif not ui.pit_view.rail.fight(ui.pit_view,selected):
				ui.notice=ui.rail_series.offer(ui.yard,selected).reason
		903:
			ui.enter_lot()
			ui.freight.open(ui)
		904: ui.pit_view.garage()
		905: ui.pit_view.film.watch(ui.pit_view,ui.rail_series.reel())
		906: home_action(ui)
		_: select(ui,id-910)

func input(ui,e:InputEvent) -> bool:
	if e is InputEventMouse:
		controller=false
		return false
	var k:=0
	if e is InputEventKey and e.pressed and not e.echo:
		k=e.keycode
		controller=false
	elif e is InputEventJoypadButton and e.pressed:
		controller=true
		match e.button_index:
			JOY_BUTTON_A,JOY_BUTTON_START: k=KEY_ENTER
			JOY_BUTTON_B: k=KEY_ESCAPE
			JOY_BUTTON_BACK: k=KEY_R
			JOY_BUTTON_X: k=KEY_H
			JOY_BUTTON_Y: k=KEY_G
			JOY_BUTTON_RIGHT_STICK: k=KEY_K
			JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_UP,JOY_BUTTON_LEFT_SHOULDER: k=KEY_LEFT
			JOY_BUTTON_DPAD_RIGHT,JOY_BUTTON_DPAD_DOWN,JOY_BUTTON_RIGHT_SHOULDER: k=KEY_RIGHT
	else: return true
	match k:
		KEY_T,KEY_ESCAPE,KEY_L: activate(ui,901)
		KEY_ENTER,KEY_KP_ENTER,KEY_SPACE: activate(ui,902)
		KEY_K: activate(ui,903)
		KEY_G: activate(ui,904)
		KEY_H: activate(ui,905)
		KEY_R: home_action(ui)
		KEY_M: ui.activate(22)
		KEY_F2:
			ui.reduced=not ui.reduced
			if ui.reduced and arrival:
				opened=minf(opened,ui.t-CONTACT)
				tick(ui)
			ui.save_profile()
		_:
			if arrival: return true
			if k in [KEY_1,KEY_2,KEY_3]: select(ui,k-KEY_1)
			elif k in [KEY_LEFT,KEY_UP]: select(ui,selected-1)
			elif k in [KEY_RIGHT,KEY_DOWN,KEY_TAB]:
				select(ui,selected+(-1 if e is InputEventKey and e.shift_pressed else 1))
	return true
