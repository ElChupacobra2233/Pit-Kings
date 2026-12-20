## Native Pit Kings garage and tournament presentation.
## Fight rules and persistent trophies live in pit.gd and yard.gd.
extends RefCounted

const Wreck := preload("res://wreckage.gd")
const MOTION := Rect2(505,444,350,42)
const INK := Color("#061020")
const STEEL := Color("#223950")
const SNOW := Color("#fffdf1")
const FOG := Color("#a8c1d2")
const FIRE := Color("#ff7355")
const GOLD := Color("#ffc143")
const CYAN := Color("#53f3e4")
const VIOLET := Color("#cf9aff")
const METAL := Color("#122237")
const FRAME := Color("#36516d")
const SHADES := [GOLD, Color("#ff8667"), Color("#69c9fc"), Color("#ccff64"), Color("#ffb736"), Color("#65ddff"), Color("#ff7854")]
const CUP_COLORS := [GOLD, CYAN, VIOLET]
const MOVE_COLORS := [CYAN, FIRE, GOLD, VIOLET]
const SLOTS := ["head","motor","arm","claw","leg"]
const SOURCES := ["Orders 01–03", "Orders 04–09", "Orders 10–18", "Overdrive or rival duels", "Hunt Crownjaw", "Hunt Stormbell", "Hunt Kilnheart"]
const EFFECTS := ["Interrupt Smash", "Break Guard", "Parry Jab", "Hit through any guard"]
const FRESH_BUTTON := Rect2(42,498,234,52)
const LEAVE := Rect2(1148,22,183,52)
const PAUSE := Rect2(602,94,156,42)
const PRIMARY := Rect2(695,501,278,65)
const SECONDARY := Rect2(387,501,278,65)
const TURN_DURATION := 1.04
const IMPACT := .37
const REPLY := .61
const BOARD := Vector2(420,400)
const FOOT := Vector2(180,390)
const HIP := Vector2(180,267)
const SHOULDER := Vector2(121,161)
const WRIST := Vector2(232,235)
const FACE := Vector2(197,80)
const SOURCE_BOXES := [Rect2(116,14,166,132),Rect2(72,104,216,178),Rect2(58,98,217,177),Rect2(211,147,144,151)]

const BUILDS := Rect2(249,20,149,54)
var belts := preload("res://belts_view.gd").new()
var relay := preload("res://link_view.gd").new()
var film := preload("res://film_view.gd").new()
var rail := preload("res://rail_ring.gd").new()
var roster := preload("res://builds_view.gd").new()
var current_paint:=0
var desk := preload("res://spares_view.gd").new()
var ui
var yard
var pit
var slot := 0
var turn_time := TURN_DURATION
var rack_change := -1.0
var start_time := -1.0
var result_time := -1.0
var prior_energy := 0
var break_time := -1.0
var paused_at := 0.0

func _init(owner) -> void:
	ui=owner
	yard=owner.yard
	pit=preload("res://pit.gd").new()
	for key in ["garage","pit"]: ui.load_art(key)
	for family in 7:
		for part in SLOTS: ui.load_art("f%d_%s"%[family,part])

func in_ring() -> bool:
	return ui.screen in ["arena","pit_result","pit_pause","replay","fight_room","championships"]

func visible() -> bool:
	return ui.screen in ["garage","spares","builds","link"] or in_ring()

func callsign() -> String:
	if ui.screen=="replay": return film.reel.callsign if film.reel.callsign else auto_name(pit.parts)
	return yard.callsign if yard.callsign else auto_name(yard.fit)

func auto_name(parts:Array) -> String:
	return ["DUST","IRON","ICE","FANG","GOLD","STORM","EMBER"][parts[0]]+" "+["JACK","TANK","FIST","VIPER","KING","SURGE","BLAZE"][parts[3]]

func garage() -> void:
	if yard.pending>=0 or ui.screen=="ending": return
	film.practice=false
	belts.cancel()
	ui.set_screen("garage")
	if not yard.fresh.is_empty(): slot=yard.fresh[0][0]
	ui.sound("toggle")

func begin(cup:int) -> void:
	if yard.tier<0 and not yard.enter(cup):
		ui.notice="Win the previous cup to qualify."
		return
	if yard.tier!=cup:
		ui.notice="Finish or withdraw from your current tournament first."
		return
	if not pit.start(cup,yard.bout,yard.fit,yard.rules()): return
	film.practice=false
	film.logger.start(pit,yard.paint,yard.callsign)
	enter_ring()
	ui.save_profile()

func enter_ring() -> void:
	turn_time=TURN_DURATION
	start_time=ui.t
	break_time=-1
	ui.set_screen("arena")
	if rail.active(self): rail.signal_turn(self)
	else: ui.sound("bell")

func commit(move:int) -> void:
	if turn_time<TURN_DURATION or pit.done: return
	prior_energy=pit.energy
	var prior:Dictionary=rail.snapshot(pit) if rail.active(self) else {}
	if not pit.act(move):
		ui.notice="Overdrive needs three charges. A successful counter earns two."
		ui.sound("toggle")
		return
	ui.notice=""
	turn_time=0
	if rail.active(self):
		rail.record(self,prior)
		return
	if belts.active:
		belts.record(self)
		return
	if film.practice:
		film.inspect_exchange(pit)
		return
	film.logger.record(pit)
	if pit.done:
		# Resolve before the animation ends so quitting cannot duplicate a purse.
		if yard.resolve_bout(pit):
			film.finish(self)
			ui.save_profile()

func now() -> float:
	if ui.screen=="replay": return film.film_time
	return paused_at if ui.screen=="pit_pause" else ui.t

func tick(dt:float) -> void:
	if ui.screen=="replay":
		film.tick(self,dt)
		return
	if turn_time>=TURN_DURATION: return
	animate(dt)
	if turn_time>=TURN_DURATION and rail.active(self) and not pit.done: rail.signal_turn(self)
	if turn_time>=TURN_DURATION and pit.done:
		result_time=ui.t
		ui.set_screen("pit_result")
		if rail.active(self):
			ui.sound(("champ" if rail.first and pit.bout==2 else "win") if pit.won else "miss")
		elif belts.active:
			ui.sound(("champ" if belts.completed else "win") if belts.rules.progress().success else "miss")
		else: ui.sound(("champ" if pit.bout==2 and not film.practice else "win") if pit.won else "miss")

func animate(dt:float) -> void:
	var prev:=turn_time
	turn_time=minf(TURN_DURATION,turn_time+dt*(3.5 if ui.reduced else 1.0))
	if prev<IMPACT and turn_time>=IMPACT:
		if pit.last.broken>0:
			break_time=now()-(turn_time-IMPACT)
			ui.sound("sever")
		else: ui.sound(["punch","smash","guard","smash"][pit.last.action])
	var floor_time:float=(IMPACT if pit.won else REPLY)+.28
	if pit.done and prev<floor_time and turn_time>=floor_time: ui.sound("crash")
	if prev<REPLY and turn_time>=REPLY and pit.last.taken>0:
		ui.sound("smash" if pit.last.intent==1 else "punch")

func slot_rect(i:int) -> Rect2:
	return Rect2(28,162+105*i,310,93)

func family_rect(i:int) -> Rect2:
	return Rect2(1020,158+63*i,312,55)

func cup_rect(i:int) -> Rect2:
	return Rect2(28+441*i,663,422,111)

func move_rect(i:int) -> Rect2:
	return Rect2(28+330*i,660,314,114)

func aim_rect(i:int) -> Rect2:
	return Rect2(469+(i-1)*142,508,137,86)

func target_center(i:int) -> Vector2:
	var offset:=0.0 if ui.reduced else 62*(1-smoothstep(0,.42,now()-start_time))
	return [Vector2.ZERO,Vector2(991,301),Vector2(1049,386),Vector2(904,427)][i]+Vector2(offset,0)

func joint_at(p:Vector2) -> int:
	if pit.done or pit.severed>0 or turn_time<TURN_DURATION: return -1
	for i in [3,2,1]:
		if p.distance_to(target_center(i))<65: return 340+i
	return -1

func draw_reticle() -> void:
	var i:int=pit.target
	var pointer:=-1 if ui.screen=="replay" else joint_at(ui.hover)
	if pointer>=0: i=pointer-340
	if i==1: return
	var center:=target_center(i)
	var d:=50.0 if ui.reduced else 50.0+sin(now()*5)*2
	for x in [-1,1]:
		for y in [-1,1]:
			var p:=center+Vector2(x*d,y*d)
			var points:=PackedVector2Array([p-Vector2(x*19,0),p,p-Vector2(0,y*19)])
			ui.draw_polyline(points,INK,9,true)
			ui.draw_polyline(points,GOLD if i==pit.target else SNOW,4,true)

func aim(i:int) -> void:
	if turn_time<TURN_DURATION or pit.done or pit.severed>0: return
	if pit.aim(i):
		ui.notice=""
		ui.sound("toggle")

func buttons() -> Dictionary:
	if ui.screen=="link": return relay.buttons()
	if ui.screen=="championships" or (belts.active and ui.screen=="pit_result"): return belts.buttons(self)
	if ui.screen in ["fight_room","replay"]: return film.buttons(self)
	if ui.screen=="builds": return roster.buttons(ui)
	if ui.screen=="spares": return desk.buttons(ui)
	var options:={}
	match ui.screen:
		"garage":
			for i in 4: options[301+i]=slot_rect(i)
			for i in 7: options[310+i]=family_rect(i)
			for i in 3: options[320+i]=cup_rect(i)
			options[350]=desk.OPEN
			options[360]=BUILDS
			options[449]=film.OPEN
			options[490]=relay.OPEN
			options[90]=LEAVE
		"arena":
			for i in 4: options[330+i]=move_rect(i)
			options[334]=PAUSE
			if belts.active and not pit.done and not belts.rules.progress().possible: options[484]=belts.RESET
			if turn_time>=TURN_DURATION and not pit.done and pit.severed<0:
				for i in range(1,4): options[340+i]=aim_rect(i)
		"pit_pause","pit_result":
			options[335]=PRIMARY
			options[336]=SECONDARY
			if ui.screen=="pit_pause": options[344]=MOTION
			elif rail.active(self):
				if not ui.rail_series.reel().is_empty(): options[448]=film.KO
			elif not film.practice and not film.last.is_empty(): options[448]=film.KO
	return options

func hit(id:int) -> void:
	if ui.screen=="link":
		relay.hit(self,id)
		return
	if ui.screen=="championships" or (belts.active and (ui.screen=="pit_result" or id==484)):
		belts.hit(self,id)
	elif ui.screen in ["fight_room","replay"]: film.hit(self,id)
	elif ui.screen=="builds": roster.hit(ui,id)
	elif ui.screen=="spares": desk.hit(ui,id)
	elif id==300: garage()
	elif ui.screen=="garage":
		if id==449: film.open(self)
		elif id==490: relay.open(self)
		elif id==360: roster.open(ui)
		elif id==350: desk.open(ui)
		elif id in range(301,305):
			slot=id-301
			ui.notice=""
			ui.sound("toggle")
		elif id in range(310,317):
			var family:=id-310
			if yard.tier>=0: ui.notice="Your build is locked until the tournament ends."
			elif not yard.rack[slot][family]:
				ui.notice="Catch the %s and win.   /   %s"%[SLOTS[slot],SOURCES[family]]
			elif yard.mount(slot,family):
				ui.notice=""
				rack_change=ui.t
				ui.save_profile()
				ui.sound("install")
		elif id in range(320,323): begin(id-320)
	elif ui.screen=="arena":
		if id in range(330,334): commit(id-330)
		elif id in range(341,344): aim(id-340)
		elif id==334 and not pit.done:
			paused_at=ui.t
			ui.set_screen("pit_pause")
	elif ui.screen=="pit_pause":
		if id==344:
			ui.reduced=not ui.reduced
			ui.save_profile()
			ui.sound("toggle")
		elif id==335:
			if break_time>=0: break_time+=ui.t-paused_at
			start_time+=ui.t-paused_at
			ui.set_screen("arena")
		elif id==336:
			if rail.active(self): rail.leave(self)
			elif belts.active: belts.open(self)
			elif film.practice: film.open(self,false)
			else:
				yard.retire()
				ui.save_profile()
				garage()
	elif ui.screen=="pit_result":
		if rail.active(self): rail.hit(self,id)
		elif film.practice:
			if id==335: film.spar(self)
			elif id==336: film.open(self,false)
		elif id==448: film.watch(self,film.last,true)
		elif id==335: begin(pit.cup)
		elif id==336: garage()

func back() -> void:
	match ui.screen:
		"spares": hit(351)
		"garage": ui.enter_lot()
		"arena": hit(334)
		"pit_pause": hit(335)
		"pit_result":
			if rail.active(self): rail.leave(self)
			else: hit(336)

func confirm() -> void:
	if ui.menu_key>=0: ui.activate(ui.menu_key)
	elif ui.screen in ["pit_pause","pit_result"]: hit(335)
	else: ui.advance_menu(1)

func input(e:InputEvent) -> bool:
	if ui.screen=="link": return relay.input(self,e)
	# Mouse and touch use the main scene's shared hit testing.
	if (ui.screen=="championships" or belts.active) and belts.input(self,e): return true
	if ui.screen in ["fight_room","replay"]: return film.input(self,e)
	if ui.screen=="builds": return roster.input(ui,e)
	if e is InputEventMouse: return false
	if ui.screen in ["pit_pause","pit_result"] and rail.active(self):
		if (e is InputEventKey and e.pressed and not e.echo and e.keycode==KEY_R) \
			or (e is InputEventJoypadButton and e.pressed and e.button_index==JOY_BUTTON_X):
			rail.leave(self,true)
			return true
	if e is InputEventKey and e.pressed and not e.echo:
		var key:int=e.keycode
		if key==KEY_M: ui.activate(22)
		elif key in [KEY_ESCAPE,KEY_P]: back()
		elif key in [KEY_SPACE,KEY_ENTER]: confirm()
		elif ui.screen=="spares" and key in [KEY_LEFT,KEY_RIGHT,KEY_R,KEY_S,KEY_N]:
			# S opens the bin from the garage. A rapid second S cannot sell.
			if key!=KEY_S or ui.t-desk.opened_with_s>=.42:
				hit({KEY_LEFT:352,KEY_RIGHT:353,KEY_R:354,KEY_S:355,KEY_N:356}[key])
		elif key in [KEY_LEFT,KEY_UP]: ui.advance_menu(-1)
		elif key in [KEY_RIGHT,KEY_DOWN,KEY_TAB]: ui.advance_menu(1)
		elif ui.screen=="garage":
			if key==KEY_L: ui.enter_lot()
			elif key==KEY_S:
				hit(350)
				if ui.screen=="spares": desk.opened_with_s=ui.t
			elif key==KEY_B: hit(360)
			elif key==KEY_F: hit(449)
			elif key==KEY_Z: hit(490)
			elif key>=KEY_1 and key<=KEY_4:
				hit(301+key-KEY_1)
				ui.menu_key=310+yard.fit[slot]
			elif key in [KEY_Q,KEY_W,KEY_E]: hit(320+[KEY_Q,KEY_W,KEY_E].find(key))
		elif ui.screen=="pit_result" and key==KEY_H: hit(448)
		elif ui.screen=="arena" and key==KEY_F and film.practice: film.open(self,false)
	if e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_B,JOY_BUTTON_START: back()
			JOY_BUTTON_A: confirm()
			JOY_BUTTON_Y:
				if ui.screen=="garage": hit(360)
				elif ui.screen=="pit_result": hit(448)
			JOY_BUTTON_BACK:
				if ui.screen=="garage": hit(449)
			JOY_BUTTON_RIGHT_STICK:
				if ui.screen=="garage": hit(490)
			JOY_BUTTON_X:
				if ui.screen=="garage": hit(350)
			JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_UP: ui.advance_menu(-1)
			JOY_BUTTON_DPAD_RIGHT,JOY_BUTTON_DPAD_DOWN:
				# One press highlights a tournament. A separate confirm is
				# always required. Left and right still reach every action.
				if ui.screen=="garage" and ui.menu_key<0 and e.button_index==JOY_BUTTON_DPAD_DOWN:
					ui.menu_key=320+maxi(0,yard.tier)
				else: ui.advance_menu(1)
			JOY_BUTTON_LEFT_SHOULDER,JOY_BUTTON_RIGHT_SHOULDER:
				if ui.screen=="spares": hit(353 if e.button_index==JOY_BUTTON_RIGHT_SHOULDER else 352)
				elif ui.screen=="garage":
					hit(301+posmod(slot+(1 if e.button_index==JOY_BUTTON_RIGHT_SHOULDER else -1),4))
					ui.menu_key=310+yard.fit[slot]
	return true

func label(x:float,y:float,s:String,sz:int,c:Color=SNOW,align:int=0,w:float=900) -> void:
	ui.text(x,y,s,sz,c,ui.TITLE,align,w)

func detail(x:float,y:float,s:String,sz:int,c:Color=FOG,align:int=0,w:float=900) -> void:
	ui.text(x,y,s,sz,c,ui.UI,align,w)

func frame(r:Rect2,edge:Color,bg:Color,id:=-1) -> void:
	var hot:bool=id>=0 and ui.active(id)
	ui.plate(r,edge.lightened(.3) if hot else edge,10)
	ui.plate(r.grow(-2),bg.lightened(.09) if hot else bg,8)
	if id>=0 and ui.menu_key==id: ui.draw_rect(r.grow(3),SNOW,false,3)

func backdrop(id:String) -> void:
	ui.box(0,0,1360,800,INK)
	if ui.sprites.has(id): ui.draw_texture_rect(ui.sprites[id],Rect2(0,0,1360,800),false)

func draw() -> void:
	if ui.screen=="championships": belts.Layout.board(self,belts)
	elif ui.screen=="fight_room": film.draw(self)
	elif ui.screen=="builds": roster.draw(self)
	elif ui.screen=="link": relay.draw(self)
	elif ui.screen=="spares": desk.draw(self)
	elif ui.screen=="garage": draw_garage()
	else:
		draw_arena()
		if ui.screen in ["pit_pause","pit_result"] and rail.active(self): rail.Layout.overlay(self)
		elif ui.screen=="pit_result" and belts.active: belts.Layout.result(self,belts)
		elif ui.screen in ["pit_pause","pit_result"]: draw_overlay()

func part_thumb(part:int,family:int,center:Vector2,size:float,dim:=false) -> void:
	var key:="f%d_%s"%[family,SLOTS[part]]
	if not ui.sprites.has(key): return
	var crop:Rect2=SOURCE_BOXES[part]
	var dims:=crop.size*size/maxf(crop.size.x,crop.size.y)
	ui.draw_texture_rect_region(ui.sprites[key],Rect2(center-dims*.5,dims),crop,Color("#8196ad") if dim else Color.WHITE)

func fresh_card() -> void:
	var n:int=yard.fresh.size()
	var top:=416-40*n
	frame(Rect2(24,top,270,570-top),CYAN,METAL)
	label(159,top+39,"PIT SALVAGE",29,CYAN,1)
	for i in n:
		var s:int=yard.fresh[i][0]
		var family:int=yard.fresh[i][1]
		var y:int=top+75+40*i
		part_thumb(s,family,Vector2(62,y),42)
		label(93,y+8,"%s  %s"%[pit.families[family].to_upper(),SLOTS[s].to_upper()],20,SNOW,0,178)
	ui.button(FRESH_BUTTON,ui.prompt("G    OPEN GARAGE","OPEN GARAGE"),300,CYAN,INK,22)

func draw_garage() -> void:
	backdrop("garage")
	ui.box(0,0,1360,95,Color("#090e22f5"))
	ui.box(0,93,1360,2,CYAN)
	label(28,62,"PIT GARAGE",44,CYAN)
	ui.button(BUILDS,ui.prompt("B   BUILDS","Y   BUILDS"),360,STEEL,SNOW,23)
	ui.button(film.OPEN,ui.prompt("F    FIGHT ROOM","VIEW   FIGHT ROOM"),449,STEEL,CYAN,22)
	var found:=0
	for row in yard.rack: found+=row.count(true)
	relay.badge(self)
	ui.button(desk.OPEN,ui.prompt("S   SPARES   %d","X   SPARES   %d")%yard.spares.size(),350,GOLD if yard.spares.size()>0 else STEEL,INK if yard.spares.size()>0 else SNOW,23)
	label(1043,37,"WALLET",17,FOG)
	label(1043,70,"$%d"%yard.cash,27,GOLD,0,95)
	ui.button(LEAVE,ui.prompt("L    BACK TO LOT","B    BACK TO LOT"),90,STEEL,SNOW,22)
	# The fitted part and the rack are separate so unavailable builds can be compared.
	ui.plate(Rect2(18,108,331,492),Color("#0b162af5"))
	ui.plate(Rect2(1009,108,334,492),Color("#0b162af5"))
	label(44,144,ui.prompt("01    CHOOSE SLOT","LB  RB    SLOT"),24,CYAN)
	label(327,143,"%d / 28"%found,21,FOG,2)
	label(1033,144,"02    FIT "+SLOTS[slot].to_upper(),24,CYAN)
	label(1310,143,"%d / 7"%yard.rack[slot].count(true),21,FOG,2)
	var stats:Dictionary=pit.stats(yard.fit)
	var compare:Dictionary=stats
	for i in 4: draw_slot(i)
	for i in 7:
		draw_family(i)
		if ui.active(310+i):
			var test:Array=yard.fit.duplicate()
			test[slot]=i
			compare=pit.stats(test)
	frame(Rect2(372,112,615,75),FRAME,Color("#0b162af0"))
	label(393,138,"YOUR FIGHTER",18,CYAN)
	label(393,171,callsign(),30,SNOW,0,182)
	for i in 3:
		var x:=611+i*129
		var stat:String=["hp","power","guard"][i]
		var delta:int=compare[stat]-stats[stat]
		label(x,139,stat.to_upper(),18,FOG)
		label(x,171,str(stats[stat]),29,SNOW)
		if delta: label(x+55,170,"%+d"%delta,22,CYAN if delta>0 else FIRE)
	draw_machine(yard.fit,Vector2(665,608),1,1.08,true)
	ui.box(0,617,1360,183,Color("#080e21fb"))
	ui.box(0,617,1360,2,STEEL)
	label(29,649,"UNDERGROUND TOURNAMENTS",23,SNOW)
	var tip:="Catch parts on winning runs. Use arrows and Enter or click to fit them."
	if ui.pad_mode:
		tip="D-pad   Choose    /    A   Confirm    /    B   Yard"
		if ui.menu_key<0: tip="Down   Tournaments    /    LB   RB   Slot    /    D-pad   Choose    /    A   Confirm"
		elif ui.menu_key in range(310,317): tip="LB   RB   Change slot    /    D-pad   Compare parts    /    A   Fit"
	if yard.tier>=0: tip="Build locked. Resume the cup to fight or withdraw."
	if ui.notice!="": tip=ui.notice
	detail(1332,647,tip,18,CYAN if ui.notice!="" else FOG,2,949)
	for i in 3: draw_cup(i)

func draw_slot(i:int) -> void:
	var r:=slot_rect(i)
	var x:=r.position.x
	var y:=r.position.y
	var family:int=yard.fit[i]
	var chosen:=slot==i
	frame(r,CYAN if chosen else FRAME,Color("#123948") if chosen else METAL,301+i)
	part_thumb(i,family,Vector2(x+61,y+47),87)
	label(x+123,y+35,"%d     %s"%[i+1,SLOTS[i].to_upper()],20,CYAN if chosen else FOG)
	label(x+123,y+69,pit.families[family].to_upper(),29,SNOW,0,171)
	if chosen:
		ui.box(x+2,y+12,4,69,CYAN)
		chevron(x+281,y+34,CYAN)
	if yard.linked and i in pit.pair(yard.fit).slots:
		relay.icon(ui,Vector2(x+268,y+61),SHADES[family],family==3)

func chevron(x:float,y:float,c:Color) -> void:
	ui.draw_polyline(PackedVector2Array([Vector2(x-4,y-7),Vector2(x+3,y),Vector2(x-4,y+7)]),c,3,true)

func draw_family(i:int) -> void:
	var r:=family_rect(i)
	var x:=r.position.x
	var y:=r.position.y
	var chosen:bool=yard.fit[slot]==i
	var found:bool=yard.rack[slot][i]
	var c:Color=SHADES[i] if found else FOG
	frame(r,CYAN if chosen else FRAME if found else STEEL,Color("#103846") if chosen else METAL if found else INK,310+i)
	part_thumb(slot,i,Vector2(x+34,y+28),54,not found)
	label(x+69,y+35 if found else y+24,pit.families[i].to_upper(),23 if found else 19,SNOW if found else FOG)
	if not found:
		detail(x+69,y+44,SOURCES[i],17,FOG,0,217)
		# Padlock on each missing part. The source is always visible, including on touch.
		ui.draw_arc(Vector2(x+287,y+24),6,PI,TAU,15,FOG,3,true)
		ui.box(x+278,y+24,18,13,FOG)
		ui.box(x+286,y+27,3,6,INK)
	else:
		var state:String="FITTED" if chosen else ("NEW" if [slot,i] in yard.fresh else "FIT")
		label(x+291,y+34,state,19,CYAN if chosen else c,2)

func draw_cup(i:int) -> void:
	var r:=cup_rect(i)
	var x:=r.position.x
	var y:=r.position.y
	var cup:Dictionary=pit.cups[i]
	var resume:bool=yard.tier==i
	var open:bool=yard.cup_open(i) and (yard.tier<0 or resume)
	var c:Color=CUP_COLORS[i] if open else FOG
	frame(r,c if open else FRAME,METAL if open else INK,320+i)
	ui.plate(Rect2(x+16,y+17,47,45),c if open else STEEL)
	label(x+39,y+49,("A" if ui.menu_key==320+i else str(i+1)) if ui.pad_mode else ["Q","W","E"][i],25,INK if open else FOG,1)
	label(x+80,y+46,cup.name.to_upper(),30,SNOW if open else c,0,204)
	label(x+402,y+46,"$%d"%cup.prize,28,c,2)
	var foot:String="ENTER CUP    /    3 BOUTS"
	if resume: foot="RESUME    /    BOUT %d OF 3"%(yard.bout+1)
	elif yard.tier>=0: foot="FINISH CURRENT CUP FIRST"
	elif not open: foot="WIN %s FIRST"%pit.cups[i-1].name.to_upper()
	elif yard.cups[i]>0: foot="FIGHT AGAIN    /    CUPS WON   %d"%yard.cups[i]
	if belts.rules.belt(i):
		belts.plate(self,i,Vector2(x+324,y+83),98)
		label(x+20,y+89,foot,19,c,0,242)
	else: label(x+20,y+89,foot,20,c,0,368)
	if open: chevron(x+392,y+82,c)

# Sprites share a transparent registration board. Each limb is transformed
# about its own joint, so changing families preserves the punch trajectory.
func part_sprite(part:int,family:int,matrix:Transform2D,tint:Color) -> void:
	if rail.plate_set>=0:
		ui.draw_set_transform_matrix(matrix)
		ui.draw_texture_rect(ui.sprites["lf%d_%s"%[rail.plate_set,SLOTS[part]]],Rect2(Vector2.ZERO,BOARD),false,tint)
		return
	var key:="f%d_%s"%[family,SLOTS[part]]
	if not ui.sprites.has(key): return
	ui.draw_set_transform_matrix(matrix)
	var texture:=roster.enamel.texture(key,family,current_paint,ui.sprites[key])
	ui.draw_texture_rect(texture,Rect2(Vector2.ZERO,BOARD),false,tint)

func hinge(parent:Transform2D,anchor:Vector2,angle:float) -> Transform2D:
	return parent.translated_local(anchor).rotated_local(angle).translated_local(-anchor)

func arm(build:Array,torso:Transform2D,far:bool,up:float,extension:float,twist:float,shade:Color,damage:=false) -> void:
	if far:
		torso=torso.translated_local(Vector2(90,-45))
		shade=shade.darkened(.2)
	var pivot:=hinge(torso,SHOULDER,up)
	var missing:int=pit.severed if damage and break_time>=0 else -1
	if missing==2:
		Wreck.socket(ui,torso,SHOULDER,now()-break_time)
		return
	var wrist:=Vector2(extension,extension*.46)
	if extension>0:
		ui.draw_set_transform_matrix(pivot)
		ui.draw_line(WRIST,WRIST+wrist,INK,28,true)
		ui.draw_line(WRIST,WRIST+wrist,FOG,18,true)
		ui.draw_line(WRIST,WRIST+wrist,STEEL,9,true)
	part_sprite(2,build[2],pivot,shade)
	if damage and rail.plate_set>=0: rail.Layout.mark(self,2,pivot)
	if damage and integrity(2)<1:
		Wreck.scar(ui,pivot,Vector2(150,190),integrity(2))
	var hand:=hinge(pivot.translated_local(wrist),WRIST,twist)
	if missing==3:
		Wreck.socket(ui,hand,WRIST,now()-break_time)
		return
	part_sprite(3,build[3],hand,shade)
	if damage and rail.plate_set>=0: rail.Layout.mark(self,3,hand)
	if damage and integrity(3)<1:
		Wreck.scar(ui,hand,Vector2(268,213),integrity(3))

func integrity(i:int) -> float:
	var hp:int=pit.durability[i]
	if turn_time<IMPACT and pit.last.target==i: hp+=pit.last.joint_damage
	return float(hp)/pit.integrity_max[i]

func beat(now:float,center:float,rise:float,release:float) -> float:
	if now<center: return smoothstep(center-rise,center,now)
	return 1.0-smoothstep(center,center+release,now)

func draw_machine(build:Array,at:Vector2,side:int,size:float,display:=false,paint:=-1) -> void:
	var player:=side>0
	current_paint=paint if paint>=0 else (yard.paint if player else 0)
	var active:bool=not display and turn_time<TURN_DURATION
	var t:float=now()
	var breath:=0.0 if ui.reduced else sin(t*3+side*1.2)
	var step:=0.0
	var advance:=0.0
	var punch:=0.0
	var brace:=0.0
	var wind:=0.0
	var kick:=0.0
	var hurt:=0.0
	var knockout:=0.0
	var move:=-1
	if active:
		move=pit.last.action if player else pit.last.intent
		var impact:=IMPACT if player else REPLY
		var incoming:=REPLY if player else IMPACT
		var damage:int=pit.last.taken if player else pit.last.dealt
		var own:int=pit.last.dealt if player else pit.last.taken
		var heavy:=move in [1,3]
		advance=smoothstep(.08,.32,turn_time)*(1.0-smoothstep(.73,1.01,turn_time))
		step=sin(turn_time*TAU*2.7)*advance
		punch=beat(turn_time,impact,.13 if heavy else .095,.21 if heavy else .14)
		if move==2: brace=beat(turn_time,.46,.29,.36)
		if own==0: punch*=.25
		if heavy: wind=beat(turn_time,impact-.14,.18,.125)
		if damage>0:
			kick=beat(turn_time,incoming+.05,.05,.19)
			hurt=beat(turn_time,incoming+.016,.016,.11)
		if pit.done and player!=pit.won:
			knockout=smoothstep(incoming+.03,incoming+.28,turn_time)
	elif not display and pit.done and player!=pit.won: knockout=1.0
	if display and not ui.reduced and rack_change>=0: hurt=beat(t,rack_change,.05,.23)*.38
	if ui.reduced:
		step=0
		advance=0
		kick=0
		wind=0
		punch*=.15
		brace*=.2
		hurt=0
		knockout=1.0 if knockout>.5 else 0.0
	var lunge:float=advance*148-17*kick+22*punch-21*wind
	var lift:float=absf(step)*18
	at.x+=side*lunge
	ui.draw_set_transform(at,0,Vector2(1,.16))
	ui.draw_circle(Vector2.ZERO,157*size,Color(INK,.5),true,-1,true)
	ui.draw_set_transform(Vector2.ZERO)
	var root:=Transform2D(0,Vector2(side*size,size),0,at-Vector2(0,lift)).translated_local(-FOOT)
	var fall:=knockout*1.24
	root=root.translated(Vector2(0,-knockout*64))
	if knockout>=1.0 and active and not ui.reduced:
		fall-=.12*beat(turn_time,(REPLY if player else IMPACT)+.35,.07,.1)
	root=hinge(root,FOOT,-fall)
	var lean:=.13*punch-.16*wind-.21*kick+.018*breath
	var down:=breath*3+wind*9+13*brace+12*kick
	var torso:=hinge(root.translated_local(Vector2(0,down)),HIP,lean)
	var shade:=Color(1+hurt*1.3,1+hurt*1.3,1+hurt*1.3)
	part_sprite(4,build[1],hinge(root.translated_local(Vector2(88,0)),Vector2(140,267),step*.2),shade.darkened(.2))
	var rear:float=-.035*breath-.73*brace-.21*wind+.22*kick
	var disabled:bool=not display and not player and break_time>=0
	if disabled: rear+=-.83*punch+.45*wind
	arm(build,torso,true,rear,47*punch if disabled else 0,.4*brace,shade)
	part_sprite(4,build[1],hinge(root,Vector2(140,267),-step*.21),shade)
	part_sprite(1,build[1],torso,shade)
	if rail.plate_set>=0 and not display: rail.Layout.mark(self,1,torso)
	part_sprite(0,build[0],hinge(torso,FACE,-.23*kick+.015*breath),shade)
	if not display:
		var life:int=pit.hp if player else pit.foe
		var total:int=pit.player_stats.hp if player else pit.enemy_stats.hp
		if turn_time<(REPLY if player else IMPACT): life+=pit.last.taken if player else pit.last.dealt
		if life*2<total: Wreck.scar(ui,torso,Vector2(182,179),float(life)/total)
		if life*4<total: Wreck.scar(ui,torso,Vector2(160,83),.25)
	var motion:=.048*breath-.79*punch+.56*wind+.18*kick-.96*brace
	var extend:=punch*(85.0 if move==3 else 61.0)
	arm(build,torso,false,motion,extend,.42*brace+.52*punch-.21*wind,shade,not display and not player)
	current_paint=0
	ui.draw_set_transform(Vector2.ZERO)
	if brace>0:
		var center:=at+Vector2(side*132,-231)
		var a:=0.0 if player else PI
		ui.draw_arc(center,92,a-.95,a+.95,30,Color(CYAN,.72*brace),8,true)
		ui.draw_arc(center,103,a-.85,a+.85,30,Color(SNOW,.67*brace),3,true)

func sparks(dealt:bool) -> void:
	var elapsed:=turn_time-(IMPACT if dealt else REPLY)
	if elapsed<0 or elapsed>.40: return
	var damage:int=pit.last.dealt if dealt else pit.last.taken
	if not damage: return
	var dir:=1 if dealt else -1
	var x:=680+dir*94
	var p:=Vector2(x,338 if dealt else 352)
	var burst:bool=dealt and pit.last.action==3
	var c:Color=VIOLET if burst else GOLD if dealt else FIRE
	var fade:=1.0-smoothstep(.05,.35,elapsed)
	ui.draw_arc(p,34+elapsed*300,0,TAU,48,Color(c,fade),6,true)
	for k in (30 if burst else 17):
		var direction:=Vector2.from_angle(k*2.4)
		var v:=direction*(301+77*(k%6))
		var pos:=p+v*elapsed+Vector2(0,380*elapsed*elapsed)
		ui.draw_line(pos,pos+v*.038,Color(c if k%2 else SNOW,fade),3+k%3,true)
	var y:=327-elapsed*200
	label(x+1,y+3,"-%d"%damage,51,Color(INK,fade),1)
	label(x,y,"-%d"%damage,51,Color(SNOW,fade),1)

func fighter_bar(player:bool) -> void:
	var x:=31 if player else 854
	var c:=CYAN if player else FIRE
	var stats:Dictionary=pit.player_stats if player else pit.enemy_stats
	var hp:int=pit.hp if player else pit.foe
	var who:String=callsign() if player else pit.enemy.name.to_upper()
	if turn_time<(REPLY if player else IMPACT): hp+=pit.last.taken if player else pit.last.dealt
	label(x,31,"YOUR FIGHTER" if player else "OPPONENT",17,c)
	if player and pit.trait_family>=0:
		var linked_color:Color=SHADES[pit.trait_family]
		relay.icon(ui,Vector2(x+153,24),linked_color,pit.trait_family==3)
		label(x+173,31,pit.families[pit.trait_family].to_upper()+" RELAY",19,linked_color)
	label(x,68,who,35,SNOW,0,302)
	label(x+474,68,"%d / %d HP"%[hp,stats.hp],26,c,2)
	ui.plate(Rect2(x,79,475,19),STEEL,5)
	if hp>0: ui.plate(Rect2(x,79,maxf(10,475.0*hp/stats.hp),19),c,5)
	for i in range(1,10): ui.box(x+47.5*i,79,3,19,INK)
	label(x,128,"POWER   %d      /      GUARD   %d"%[stats.power,stats.guard],19,FOG)
	if player:
		label(x+280,128,"CHARGE",17,VIOLET)
		for i in 3:
			var energy:int=prior_energy if turn_time<IMPACT else pit.energy
			ui.plate(Rect2(x+350+43*i,112,38,16),VIOLET if i<energy else STEEL,4)
	elif ui.screen=="replay":
		label(x+474,128,"DAMAGE   %d"%(pit.enemy_stats.hp-hp),19,c,2)
	else:
		label(x+474,128,"TURN   %02d"%(pit.turn+int(turn_time>=TURN_DURATION and not pit.done)),19,c,2)

func draw_arena() -> void:
	var freight:=rail.active(self)
	if freight: rail.Layout.stage(self)
	else: backdrop("pit")
	var busy:=turn_time<TURN_DURATION
	var focus:bool=busy and pit.last.action==3
	if focus and not ui.reduced: ui.box(0,131,1360,520,Color(VIOLET,.27*beat(turn_time,IMPACT,.08,.21)))
	if busy and not ui.reduced:
		var struck:=beat(turn_time,IMPACT,.01,.09) if pit.last.dealt else 0.0
		var hurt:=beat(turn_time,REPLY,.01,.09) if pit.last.taken else 0.0
		ui.box(0,141,1360,495,Color(SNOW,.15*(struck+hurt)))
	var xoffset:=0.0 if busy or ui.reduced else 62*(1-smoothstep(0,.42,now()-start_time))
	if freight: rail.plate_set=pit.bout
	draw_machine(pit.enemy.parts,Vector2(995+xoffset,595),-1,1.0)
	rail.plate_set=-1
	draw_machine(pit.parts,Vector2(365-xoffset,595),1,1.0,false,film.reel.paint if ui.screen=="replay" else -1)
	if break_time>=0:
		if freight: rail.plate_set=pit.bout
		Wreck.debris(self,1.0 if ui.reduced else now()-break_time)
		rail.plate_set=-1
	if busy and not ui.reduced:
		if pit.done: Wreck.floor_hit(ui,not pit.won,turn_time-(IMPACT if pit.won else REPLY)-.28)
		sparks(true)
		sparks(false)
	if freight:
		rail.Layout.hud(self,busy)
		return
	ui.box(0,0,1360,148,Color("#080e21f5"))
	ui.box(0,146,1360,2,STEEL)
	fighter_bar(true)
	fighter_bar(false)
	if ui.screen=="replay":
		film.Layout.replay_top(self,film)
	elif belts.active:
		label(680,40,belts.rules.BELTS[belts.tier].to_upper(),31,CUP_COLORS[belts.tier],1)
		label(680,74,"BELT TRIAL",22,SNOW,1)
		ui.button(PAUSE,ui.prompt("ESC    PAUSE","START   PAUSE"),334,STEEL,SNOW,18)
	else:
		label(680,40,"SPARRING" if film.practice else pit.cups[pit.cup].name.to_upper(),30,GOLD,1,272)
		label(680,74,"PRACTICE ONLY" if film.practice else "BOUT    %d / 3"%(pit.bout+1),22,SNOW,1)
		ui.button(PAUSE,ui.prompt("ESC    PAUSE","START   PAUSE"),334,STEEL,SNOW,18)
	if not pit.done or busy:
		var anticipated:int=pit.last.intent if busy else pit.intent
		var line:String="INCOMING    /    "+pit.moves[anticipated].to_upper()
		if busy: line=pit.last.message.to_upper() if turn_time>=IMPACT else pit.moves[pit.last.action].to_upper()
		var c:Color=MOVE_COLORS[anticipated]
		if busy: c=CYAN if pit.last.dealt>0 else FIRE
		var top:=157 if busy else 174
		frame(Rect2(487,top,386,62),c,Color("#091325ef"))
		label(680,top+41,line,30,c,1,352)
		if not busy:
			if pit.severed<0: draw_reticle()
			if ui.screen!="replay": draw_targets()
		elif turn_time>=IMPACT and pit.last.broken>0:
			frame(Rect2(475,510,410,60),GOLD,INK)
			label(680,551,SLOTS[pit.severed].to_upper()+" TORN FREE",32,GOLD,1)
	if busy and turn_time>=IMPACT: relay.reward(self)
	ui.box(0,615,1360,185,INK)
	ui.box(0,615,1360,2,STEEL)
	if ui.screen=="replay":
		film.Layout.replay_bar(self,film)
		return
	if belts.active:
		belts.Layout.arena(self,belts,busy)
		for i in 4: draw_move(i,busy)
		return
	var help:String="Choose a counter. Earn one charge per move or two for a counter. Spend three on Overdrive."
	if pit.severed<0:
		help="Aim with %s or pad %s / %s. Break a joint, then win to keep the part."%[ui.bindings.tag("fight",4),ui.bindings.tag("ring",4),ui.bindings.tag("ring",5)]
		if ui.pad_mode: help="D-pad to choose, A to strike. Break a joint and win to keep the part."
		if pit.target!=1:
			var f:int=pit.enemy.parts[pit.target]
			var benefit:String="spare" if yard.rack[pit.target][f] else "new part"
			help="%s %s   /   %s     •     Half your hit goes to the joint. Counters preserve value."%[pit.families[f],SLOTS[pit.target],benefit]
			if pit.energy==3: help="Overdrive scars the joint. Switch to Body or use a counter to keep the part in good condition."
			if benefit=="spare" and yard.spares.size()>=yard.capacity: help="Spare bin full. This part will be left in the ring."
	elif pit.energy==3: help="Overdrive ready! Deal heavy damage and block their attack."
	if film.practice:
		var counter:int=(pit.intent+2)%3
		help="Practice   /   %s counters %s. No parts or money change hands."%[pit.moves[counter],pit.moves[pit.intent]]
		if ui.pad_mode: help="D-pad to choose, A to strike. %s counters %s."%[pit.moves[counter],pit.moves[pit.intent]]
	elif yard.route==2 and pit.bout==2 and (pit.severed<0 or pit.condition>=90):
		help="Pit Radio   /   Win this final with a 90% cut for a 10% bonus."
	if busy: help="Your "+pit.moves[pit.last.action]+"    /    Their "+pit.moves[pit.last.intent]
	if ui.notice!="": help=ui.notice
	detail(680,644,help,17,VIOLET if pit.energy==3 or ui.notice!="" else FOG,1,1210)
	for i in 4: draw_move(i,busy)

func draw_targets() -> void:
	if pit.severed>0:
		var i:int=pit.severed
		var f:int=pit.enemy.parts[i]
		frame(Rect2(460,492,440,102),GOLD,Color("#091325f5"))
		part_thumb(i,f,Vector2(512,544),84)
		label(572,526,"%s %s   /   %d%%"%[pit.families[f].to_upper(),SLOTS[i].to_upper(),pit.condition],24,GOLD,0,304)
		detail(572,553,"Rival %s −%d"%["power" if i==2 else "guard",pit.penalty[i]],17,SNOW)
		var note:="Win to recover" if not yard.rack[i][f] or yard.spares.size()<yard.capacity else "Spare bin full"
		if belts.active: note="Clean cut" if belts.rules.progress().clean else "Trial cut"
		detail(572,578,"Practice only" if film.practice else note,17,FOG)
		return
	ui.plate(Rect2(469,464,421,39),Color("#081326f5"))
	var message:String=ui.bindings.aim_hint(ui.pad_mode)
	if pit.turn:
		message="HIT  %d     JOINT  %d     LOST  %d"%[pit.last.dealt,pit.last.joint_damage,pit.last.taken]
	label(680,491,message,21,SNOW,1,398)
	for i in range(1,4):
		var r:=aim_rect(i)
		var x:=r.get_center().x
		var chosen:bool=pit.target==i
		var tint:=CYAN if chosen else FOG
		frame(r,tint if chosen else FRAME,Color("#103c48") if chosen else Color("#091427f5"),340+i)
		label(x,536,["","BODY","ARM","CLAW"][i],22,tint,1)
		if i==1:
			label(x,569,"FULL HIT",19,SNOW,1)
		else:
			ui.box(x-53,545,106,6,STEEL)
			ui.box(x-53,545,106*integrity(i),6,GOLD)
			label(x,576,"%d   /   −%d %s"%[pit.durability[i],pit.penalty[i],"PWR" if i==2 else "GRD"],18,SNOW,1)

func draw_move(i:int,busy:bool) -> void:
	var r:=move_rect(i)
	var x:=r.position.x
	var y:=r.position.y
	var ready:bool=pit.can_act(i) and not busy
	var c:Color=MOVE_COLORS[i] if ready or (busy and pit.last.action==i) else FOG
	var special:bool=ready and i==3
	frame(r,c if ready or (busy and pit.last.action==i) else STEEL,Color("#392464") if special else METAL,330+i)
	var shortcut:String=ui.bindings.tag("fight",i)
	if ui.pad_mode:
		shortcut=ui.bindings.tag("ring",i) if ui.bindings.live.ring[i]>=0 else ("A" if ui.menu_key==330+i else "")
	if shortcut!="":
		ui.plate(Rect2(x+18,y+15,52,43),c if ready else STEEL)
		label(x+44,y+47,shortcut,26,INK if ready else FOG,1,49)
	else:
		ui.draw_circle(Vector2(x+42,y+36),14,STEEL,false,3,true)
	label(x+81,y+49,pit.moves[i].to_upper(),32,c,0,211)
	var effect:String=EFFECTS[i]
	if ready and pit.trait_family>=0:
		var q:Dictionary=pit.preview(i)
		if q.trait>=0:
			relay.icon(ui,Vector2(x+276,y+36),SHADES[q.trait],q.refund>0)
			effect="Strike   •   +1 charge" if q.refund else effect+"   •   Block %d"%q.absorbed
	if i==3 and not ready: effect="Charge    %d / 3"%(prior_energy if turn_time<IMPACT else pit.energy)
	if not ui.pad_mode and ui.bindings.live.ring[i]>=0: effect="PAD "+ui.bindings.tag("ring",i)+"   /   "+effect
	detail(x+20,y+89,effect,18,SNOW if ready else FOG,0,277)

func draw_overlay() -> void:
	var pause:bool=ui.screen=="pit_pause"
	var title:String="TIME OUT"
	var first:String="Resume the bout or withdraw from this cup."
	var second:String="Withdrawing ends the run. Your parts and wallet are safe."
	var right:="KEEP FIGHTING"
	var left:="WITHDRAW"
	var c:=GOLD
	if not pause:
		var final:bool=pit.bout==2
		var cup:Dictionary=pit.cups[pit.cup]
		c=CYAN if pit.won else FIRE
		title="KNOCKED OUT"
		first=pit.enemy.name+" beat "+callsign()+" in bout %d."%(pit.bout+1)
		second="Fit stronger parts or try a different counter. Rematches are free."
		left="GARAGE"
		right="RETRY CUP"
		if pit.won:
			title="CUP CHAMPION" if final else "BOUT WON"
			first="%s knocked out %s in %d turns."%[callsign(),pit.enemy.name,pit.turn]
			if final:
				var rival:Dictionary=yard.contracts[pit.cup+3]
				first="Night Market   /   $%d bounty for one rematch win over %s."%[rival.bounty,rival.name]
				var bonus:int=yard.tender_bonus(pit)
				second="+$%d   banked     /     Wallet   $%d"%[cup.prize,yard.cash]
				if bonus: second="+$%d incl. $%d broadcast     /     Wallet   $%d"%[cup.prize+bonus,bonus,yard.cash]
				right="REPLAY CUP"
				c=GOLD
			else:
				second="Full repairs before you face "+cup.bouts[pit.bout+1].name+"."
				right="NEXT BOUT"
	if belts.active:
		left="BACK TO BELTS"
		first=belts.Layout.OBJECTIVE[belts.tier]+"   /   "+belts.Layout.FINISH[belts.tier]
		second="Only counters keep a joint at 90%. Restarting a trial is free."
	if film.practice:
		left="FIGHT ROOM"
		first="Sparring leaves your cup and your equipment untouched."
		second="No prizes, no lost parts. Practice as often as you like."
		if not pause:
			title="ROUND WON" if pit.won else "KNOCKED OUT"
			first="%d turns   /   %d counters   /   %d HP left"%[pit.turn,film.counters,pit.hp]
			second=film.tip(pit)
			right="SPAR AGAIN"
	ui.box(0,0,1360,800,Color(INK,.77))
	frame(Rect2(331,165,698,462),c,Color("#0c182d"))
	if not pause and pit.won and not ui.reduced:
		var elapsed:float=ui.t-result_time
		for i in 56:
			var x:=fposmod(i*137.17,270)
			var pos:=Vector2(31+x+(1020 if i%2 else 0),fposmod(i*78+elapsed*141,740.0)+25)
			ui.diamond(pos,4+i%6,c if i%3 else SNOW)
	var stage:String="SPARRING    /    "+pit.enemy.name.to_upper() if film.practice else "%s    /    BOUT %d OF 3"%[pit.cups[pit.cup].name.to_upper(),pit.bout+1]
	if belts.active: stage=belts.rules.BELTS[belts.tier].to_upper()+"    /    "+pit.enemy.name.to_upper()
	label(680,228,stage,25,c,1)
	var loot:Dictionary=yard.recovery if not pause and pit.won and not film.practice else {}
	var offset:=0 if loot.is_empty() else -30
	label(680,320+offset,title,67 if loot.is_empty() else 53,SNOW,1,634)
	detail(680,375+offset,first,22,SNOW,1,619)
	detail(680,425+offset,second,20,c,1,623)
	if pause:
		ui.button(MOTION,"REDUCED MOTION    /    "+("ON" if ui.reduced else "OFF"),344,STEEL,CYAN,19)
	elif not loot.is_empty():
		var ink:Color=[CYAN,VIOLET,GOLD][loot.rarity]
		frame(Rect2(385,408,590,79),ink,METAL)
		part_thumb(loot.slot,loot.family,Vector2(434,448),76)
		var status:String="NEW  /  REPAIRED FREE" if loot.fresh else ("SPARE  /  TRADE IN GARAGE" if loot.id else "BIN FULL  /  LEFT IN PIT")
		label(491,440,"%s   •   %s %s   •   %d%%"%[["COMMON","RARE","LEGENDARY"][loot.rarity],pit.families[loot.family].to_upper(),SLOTS[loot.slot].to_upper(),loot.condition],24,ink,0,465)
		if loot.id and not loot.fresh and loot.condition>pit.condition:
			status="SPARE    /    FREE DEPOT REPAIR   +%d PTS"%(loot.condition-pit.condition)
		label(491,471,status,19,SNOW)
	elif pit.won and not film.practice:
		detail(680,469,"Aim at a joint and break it before the KO to earn salvage.",17,FOG,1,604)
	ui.button(SECONDARY,left,336,STEEL,SNOW,24)
	ui.button(PRIMARY,right,335,c,INK,25)
	if not pause and not film.practice and not film.last.is_empty():
		ui.button(film.KO,ui.prompt("H    REPLAY KNOCKOUT","Y    REPLAY KNOCKOUT"),448,METAL,VIOLET,20)
