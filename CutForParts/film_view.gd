## The fight room has no authority to enter or settle a tournament. Both
## sparring and playback use fresh Pit instances that already count as settled.
extends RefCounted

const Tape = preload("res://tape.gd")
const Freight = preload("res://last_freight.gd")
const Layout = preload("res://film_layout.gd")
const OPEN := Rect2(414,20,213,54)
const KO := Rect2(512,575,336,43)
const DEFAULT_SPEED := 1.0
var logger := Tape.new()
var last: Dictionary = {}
var pinned: Dictionary = {}
var selected := 0
var opponent := 0
var practice := false
var counters := 0
var missed := [0,0,0]
var confirm_pin := false
var message := ""
var preview := [{},{}]

# Only the non-interactive screening screen references the reel. The previous
# result and its loot card remain intact when returning from a knockout replay.
var reel: Dictionary = {}
var event_before: Dictionary = {}
var return_to: Dictionary = {}
var playing := false
var speed := DEFAULT_SPEED
var film_time := 10.0
var hold := 0.0

func restore(profile: ConfigFile) -> void:
	last = Tape.validate(profile.get_value("film","last",{}))
	pinned = Tape.validate(profile.get_value("film","pinned",{}))
	for k in ["last","pinned"]:
		if (last if k=="last" else pinned).is_empty() and profile.has_section_key("film",k):
			profile.erase_section_key("film",k)

func finish(v) -> void:
	last = logger.dump()
	if not last.is_empty(): v.ui.profile.set_value("film","last",last)

func _describe(d:Dictionary) -> Dictionary:
	if d.is_empty(): return {}
	var p = Tape.seek(d,d.moves.size())
	if not p: return {}
	return {"name":p.enemy.name.to_upper(),"won":p.won,"turns":p.turn,"slot":p.severed,"condition":p.condition}

func open(v, reset:=true) -> void:
	if v.yard.pending>=0: return
	if reset:
		if v.yard.tier>=0:
			selected=v.yard.tier
			opponent=v.yard.bout
		elif not last.is_empty():
			selected=last.cup
			opponent=last.bout
		if not v.yard.cup_open(selected):
			selected=0
			opponent=0
	preview=[_describe(last),_describe(pinned)]
	confirm_pin=false
	practice=false
	message=""
	v.ui.set_screen("fight_room")
	v.ui.sound("toggle")

func spar(v) -> void:
	if v.yard.pending>=0 or not v.yard.cup_open(selected): return
	var rival = Tape.practice(selected,opponent,v.yard.fit,v.yard.rules())
	if not rival: return
	practice=true
	counters=0
	missed=[0,0,0]
	v.pit=rival
	v.enter_ring()

func inspect_exchange(p) -> void:
	if p.last.counter: counters+=1
	elif p.last.dealt==0 and p.last.taken>0: missed[p.last.intent]+=1

func tip(p) -> String:
	var move:=missed.find(missed.max())
	if missed[move]>0:
		return ["Guard parries a Jab and hits back.","Jab interrupts a Smash.","Smash breaks through a Guard."][move]
	if p.severed<0: return "Target the arm to weaken your rival’s punches."
	if p.condition<p._joints.clean: return "Counter to cut the joint without damaging the part."
	if not p.won: return "Try more guard to absorb damage on a counter."
	return "Your clean break would keep %d%% condition in a cup."%p.condition

func _pin(v) -> void:
	if last.is_empty(): return
	if not pinned.is_empty() and pinned!=last and not confirm_pin:
		confirm_pin=true
		v.ui.menu_key=460
		return
	pinned=last.duplicate(true)
	preview[1]=preview[0].duplicate()
	v.ui.profile.set_value("film","pinned",pinned)
	confirm_pin=false
	v.ui.menu_key=-1
	message="Pinned. Your next cup will leave this fight here." if v.ui.save_profile() else "Pinned for this session. Saving is unavailable."
	v.ui.sound("install")

func watch(v,d:Dictionary,final_hit:=false) -> void:
	if v.ui.screen not in ["fight_room","pit_result","terminus"] or practice: return
	var event:bool=v.ui.screen=="terminus" or v.rail.active(v)
	var valid:=Freight.validate(d) if event else Tape.validate(d)
	if valid.is_empty(): return
	reel=valid
	return_to={"screen":v.ui.screen,"pit":v.pit,"start":v.start_time,"fracture":v.break_time,
		"turn_time":v.turn_time,"energy":v.prior_energy,"at":v.ui.t}
	v.ui.set_screen("replay")
	speed=.5 if final_hit else DEFAULT_SPEED
	film_time=10.0
	v.start_time=film_time-1.0
	seek(v,reel.moves.size()-1 if final_hit else 0)
	if event: v.ui.update_music()
	playing=true
	hold=.16 if final_hit else .48
	v.ui.sound("bell")

func leave(v) -> void:
	if return_to.is_empty(): return
	var spent:float=v.ui.t-return_to.at
	v.pit=return_to.pit
	v.start_time=return_to.start+spent
	v.break_time=return_to.fracture+spent if return_to.fracture>=0 else -1.0
	v.result_time+=spent
	v.turn_time=return_to.turn_time
	v.prior_energy=return_to.energy
	v.ui.set_screen(return_to.screen)
	reel={}
	event_before={}
	return_to={}
	playing=false
	v.ui.sound("toggle")

func seek(v,n:int) -> void:
	var at:=clampi(n,0,reel.moves.size())
	var event:=reel.has("event")
	var next = Freight.seek(reel,at) if event else Tape.seek(reel,at)
	event_before=v.rail.snapshot(Freight.seek(reel,at-1)) if event and at>0 and next else {}
	if not next: return
	v.pit=next
	v.turn_time=v.TURN_DURATION
	v.break_time=film_time-3.0 if next.severed>0 else -1.0
	v.prior_energy=next.energy
	playing=false
	hold=0
	if not next.done: next.aim(reel.moves[next.turn][0])

func tick(v,dt:float) -> void:
	if not playing: return
	var change:=dt*speed
	film_time+=change
	if v.turn_time<v.TURN_DURATION:
		v.animate(change)
		if v.turn_time>=v.TURN_DURATION:
			if v.pit.done: playing=false
			else:
				hold=.32 if v.ui.reduced else .21
				v.pit.aim(reel.moves[v.pit.turn][0])
		return
	hold-=change
	if hold>0: return
	var p=v.pit
	if p.done:
		playing=false
		return
	var pair:Array=reel.moves[p.turn]
	v.prior_energy=p.energy
	if reel.has("event"): event_before=v.rail.snapshot(p)
	if p.aim(pair[0]) and p.act(pair[1]): v.turn_time=0.0
	else: playing=false

func buttons(v) -> Dictionary:
	return Layout.controls(self,v.ui.screen=="replay")

func draw(v) -> void:
	Layout.room(v,self)

func hit(v,id:int) -> void:
	if not buttons(v).has(id): return
	var ui=v.ui
	if ui.screen=="replay":
		match id:
			462: leave(v)
			463:
				seek(v,0)
				playing=true
				hold=.36
			464: seek(v,v.pit.turn-1)
			465:
				if v.pit.done and v.turn_time>=v.TURN_DURATION: seek(v,0)
				playing=not playing
			466: seek(v,v.pit.turn+1)
			467:
				seek(v,reel.moves.size()-1)
				speed=.5
				playing=true
				hold=.16
			468: speed=1.0 if speed==.5 else .5
		return
	message=""
	match id:
		450: v.garage()
		470: v.belts.open(v,true)
		451,452,453:
			if v.yard.cup_open(id-451):
				selected=id-451
				opponent=0
			else: message="Win %s to meet these rivals."%v.pit.cups[id-452].name
			ui.sound("toggle")
		454,455,456:
			opponent=id-454
			ui.sound("toggle")
		457: spar(v)
		458: watch(v,last)
		459: watch(v,pinned)
		460:
			confirm_pin=false
			ui.menu_key=-1
		461: _pin(v)

func input(v,e:InputEvent) -> bool:
	if e is InputEventMouse:
		if v.ui.screen=="replay":
			if e is InputEventMouseButton and e.pressed and e.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
				seek(v,v.pit.turn+(1 if e.button_index==MOUSE_BUTTON_WHEEL_DOWN else -1))
				return true
			var dragging:bool=e is InputEventMouseMotion and (e.button_mask&MOUSE_BUTTON_MASK_LEFT)>0
			var clicked:bool=e is InputEventMouseButton and e.pressed and e.button_index==MOUSE_BUTTON_LEFT
			if (clicked or dragging) and Layout.TIMELINE.has_point(e.position):
				var fraction:float=(e.position.x-Layout.TIMELINE.position.x)/Layout.TIMELINE.size.x
				var target:=roundi(fraction*reel.moves.size())
				if target!=v.pit.turn or playing: seek(v,target)
				return true
		return false
	var ui=v.ui
	var replay:bool=ui.screen=="replay"
	var k:=-1
	if e is InputEventKey and e.pressed and not e.echo: k=e.keycode
	elif e is InputEventJoypadButton and e.pressed:
		if e.button_index==JOY_BUTTON_B: k=KEY_ESCAPE
		elif e.button_index==JOY_BUTTON_BACK: k=KEY_C
		elif e.button_index==JOY_BUTTON_START: k=KEY_SPACE
		elif e.button_index==JOY_BUTTON_A:
			if ui.menu_key>=0: hit(v,ui.menu_key)
			else: k=KEY_ENTER
		elif e.button_index==JOY_BUTTON_X: k=KEY_H if replay else KEY_R
		elif e.button_index==JOY_BUTTON_Y: k=KEY_S if replay else KEY_P
		elif e.button_index in [JOY_BUTTON_LEFT_SHOULDER,JOY_BUTTON_RIGHT_SHOULDER]:
			var delta:=1 if e.button_index==JOY_BUTTON_RIGHT_SHOULDER else -1
			if replay: k=KEY_RIGHT if delta>0 else KEY_LEFT
			else: hit(v,451+posmod(selected+delta,3))
		elif e.button_index in [JOY_BUTTON_DPAD_UP,JOY_BUTTON_DPAD_LEFT]: ui.advance_menu(-1)
		elif e.button_index in [JOY_BUTTON_DPAD_DOWN,JOY_BUTTON_DPAD_RIGHT]: ui.advance_menu(1)
	if k<0: return true
	if k==KEY_M: ui.activate(22)
	elif k==KEY_ESCAPE: hit(v,462 if replay else (460 if confirm_pin else 450))
	elif k==KEY_TAB:
		ui.advance_menu(-1 if e is InputEventKey and e.shift_pressed else 1)
	elif confirm_pin:
		if k in [KEY_LEFT,KEY_RIGHT]: ui.advance_menu(1)
		elif k in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]: hit(v,461 if ui.menu_key==461 else 460)
	elif k in [KEY_ENTER,KEY_KP_ENTER] and ui.menu_key>=0: hit(v,ui.menu_key)
	elif replay:
		var keymap:={KEY_HOME:463,KEY_LEFT:464,KEY_SPACE:465,KEY_ENTER:465,KEY_KP_ENTER:465,KEY_RIGHT:466,KEY_H:467,KEY_S:468}
		if keymap.has(k): hit(v,keymap[k])
	else:
		if k in [KEY_Q,KEY_W,KEY_E]: hit(v,451+[KEY_Q,KEY_W,KEY_E].find(k))
		elif k in [KEY_1,KEY_2,KEY_3]: hit(v,454+k-KEY_1)
		elif k in [KEY_UP,KEY_DOWN]: hit(v,454+posmod(opponent+(1 if k==KEY_DOWN else -1),3))
		elif k in [KEY_LEFT,KEY_RIGHT]: hit(v,451+posmod(selected+(1 if k==KEY_RIGHT else -1),3))
		elif k in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]: hit(v,457)
		elif k==KEY_R: hit(v,458)
		elif k==KEY_V: hit(v,459)
		elif k==KEY_P: hit(v,461)
		elif k==KEY_F: hit(v,450)
		elif k==KEY_C: hit(v,470)
	return true
