## Single-rival exhibitions. Ordinary cups pay and record, practice teaches,
## and only live sponsor matches can earn the nine championship stamps.
extends RefCounted

const Sponsors = preload("res://sponsors.gd")
const Layout = preload("res://belts_layout.gd")
const OPEN := Rect2(771,20,325,54)
const RESET := Rect2(1084,620,245,31)
var rules := Sponsors.new()
var active := false
var tier := 0
var rival := 0
var award := false
var completed := false
var plates: Array = []
var small: Array = []

func load_belts(ui) -> void:
	rules.restore(ui.yard,ui.profile.get_value("championships","stamps",[]))
	for i in 3:
		var key:="belt%d"%i
		ui.load_art(key)
		var art:Texture2D=ui.sprites[key]
		plates.append(art)
		if DisplayServer.get_name()=="headless":
			small.append(art)
			continue
		var thumb:=art.get_image()
		thumb.shrink_x2()
		thumb.shrink_x2()
		small.append(ImageTexture.create_from_image(thumb))

func plate(v,i:int,center:Vector2,width:float,tint:=Color.WHITE) -> void:
	var size:=Vector2(width,width*.4)
	v.ui.draw_texture_rect(small[i] if width<=150 else plates[i],Rect2(center-size*.5,size),false,tint)

func cancel() -> void:
	active=false
	award=false
	completed=false
	rules.cancel()

func next_open() -> int:
	for j in range(1,4):
		var i:=posmod(rival+j,3)
		if not rules.stamped(tier,i): return i
	return -1

func select_cup(i:int) -> void:
	tier=i
	rival=0
	if rules.stamped(tier,0): rival=maxi(0,next_open())

func open(v,from_room:=false) -> void:
	if v.yard.pending>=0: return
	cancel()
	if from_room: select_cup(v.film.selected)
	v.ui.set_screen("championships")
	v.ui.sound("toggle")

func back(v) -> void:
	cancel()
	v.film.selected=tier if v.yard.cup_open(tier) else 0
	v.film.opponent=rival
	v.film.open(v,false)

func start(v) -> void:
	if active: cancel()
	var fight = rules.start(v.yard,tier,rival,v.yard.rules())
	if not fight:
		v.ui.sound("toggle")
		return
	active=true
	award=false
	completed=false
	v.film.practice=false
	v.pit=fight
	# The target is a suggestion. The player can still switch to body or
	# the other limb, especially in Showstopper where either cut counts.
	fight.aim([2,3,1][tier])
	v.enter_ring()

func record(v) -> void:
	if not rules.record(v.pit):
		open(v)
		return
	if not v.pit.done: return
	award=rules.finish(v.yard,v.pit)
	completed=award and rules.count(tier)==3
	if award:
		v.ui.profile.set_value("championships","stamps",rules.dump())
		v.ui.save_profile()

func buttons(v) -> Dictionary:
	if v.ui.screen=="championships": return Layout.controls()
	if v.ui.screen=="pit_result": return Layout.result_controls(self)
	return {}

func hit(v,id:int) -> void:
	var ui=v.ui
	if ui.screen=="championships":
		match id:
			471: back(v)
			472: v.garage()
			473:
				if rules.offer(v.yard,tier,rival).eligible: start(v)
				else: v.garage()
			474,475,476:
				select_cup(id-474)
				ui.sound("toggle")
			477,478,479:
				rival=id-477
				ui.sound("toggle")
		return
	if not active: return
	if ui.screen=="pit_result":
		match id:
			480: open(v)
			481:
				var i:=next_open()
				if i>=0 and rules.progress().success:
					rival=i
					start(v)
			482: start(v)
			483: v.garage()
	elif id==484 and not v.pit.done and not rules.progress().possible: start(v)

func input(v,e:InputEvent) -> bool:
	if e is InputEventMouse: return false
	var ui=v.ui
	var k:=-1
	if e is InputEventKey and e.pressed and not e.echo: k=e.keycode
	if ui.screen=="arena" or ui.screen=="pit_pause":
		if v.pit.done: return false
		if k==KEY_C:
			open(v)
			return true
		if k==KEY_G:
			v.garage()
			return true
		if k==KEY_R or (e is InputEventJoypadButton and e.pressed and e.button_index==JOY_BUTTON_X):
			hit(v,484)
			return true
		return false
	if e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_B,JOY_BUTTON_BACK: k=KEY_ESCAPE
			JOY_BUTTON_A: k=KEY_ENTER
			JOY_BUTTON_Y: k=KEY_G
			JOY_BUTTON_X: k=KEY_N if ui.screen=="pit_result" else KEY_SPACE
			JOY_BUTTON_DPAD_UP,JOY_BUTTON_DPAD_LEFT: ui.advance_menu(-1)
			JOY_BUTTON_DPAD_DOWN,JOY_BUTTON_DPAD_RIGHT: ui.advance_menu(1)
			JOY_BUTTON_LEFT_SHOULDER,JOY_BUTTON_RIGHT_SHOULDER:
				if ui.screen=="championships":
					hit(v,474+posmod(tier+(1 if e.button_index==JOY_BUTTON_RIGHT_SHOULDER else -1),3))
	if k<0: return true
	if k==KEY_M: ui.activate(22)
	elif k==KEY_G: v.garage()
	elif k==KEY_TAB: ui.advance_menu(-1 if e is InputEventKey and e.shift_pressed else 1)
	elif k in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]:
		if ui.menu_key>=0: hit(v,ui.menu_key)
		else: hit(v,473 if ui.screen=="championships" else 482)
	elif ui.screen=="pit_result":
		if k in [KEY_C,KEY_ESCAPE]: open(v)
		elif k==KEY_N: hit(v,481)
		elif k==KEY_R: hit(v,482)
		elif k in [KEY_LEFT,KEY_UP,KEY_RIGHT,KEY_DOWN]: ui.advance_menu(-1 if k in [KEY_LEFT,KEY_UP] else 1)
	elif k in [KEY_C,KEY_ESCAPE]: back(v)
	elif k in [KEY_Q,KEY_W,KEY_E]:
		hit(v,474+[KEY_Q,KEY_W,KEY_E].find(k))
		ui.menu_key=-1
	elif k in [KEY_1,KEY_2,KEY_3]:
		hit(v,477+k-KEY_1)
		ui.menu_key=-1
	elif k in [KEY_LEFT,KEY_RIGHT]:
		hit(v,474+posmod(tier+(-1 if k==KEY_LEFT else 1),3))
		ui.menu_key=-1
	elif k in [KEY_UP,KEY_DOWN]:
		hit(v,477+posmod(rival+(-1 if k==KEY_UP else 1),3))
		ui.menu_key=-1
	return true
