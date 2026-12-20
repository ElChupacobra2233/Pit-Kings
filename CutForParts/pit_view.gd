## Native Pit Kings garage and tournament presentation.
## Fight rules and persistent trophies live in pit.gd and yard.gd.
extends RefCounted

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

var ui
var yard
var pit
var slot := 0
var turn_time := TURN_DURATION
var rack_change := -1.0
var start_time := -1.0
var result_time := -1.0
var prior_energy := 0

func _init(owner) -> void:
	ui=owner
	yard=owner.yard
	pit=preload("res://pit.gd").new()
	for key in ["garage","pit"]: ui.load_art(key)
	for family in 7:
		for part in SLOTS: ui.load_art("f%d_%s"%[family,part])

func in_ring() -> bool:
	return ui.screen in ["arena","pit_result","pit_pause"]

func visible() -> bool:
	return ui.screen=="garage" or in_ring()

func callsign() -> String:
	return ["DUST","IRON","ICE","FANG","GOLD","STORM","EMBER"][yard.fit[0]]+" "+["JACK","TANK","FIST","VIPER","KING","SURGE","BLAZE"][yard.fit[3]]

func garage() -> void:
	if yard.pending>=0 or ui.screen=="ending": return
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
	if not pit.start(cup,yard.bout,yard.fit): return
	turn_time=TURN_DURATION
	start_time=ui.t
	ui.set_screen("arena")
	ui.save_profile()
	ui.sound("bell")

func commit(move:int) -> void:
	if turn_time<TURN_DURATION or pit.done: return
	prior_energy=pit.energy
	if not pit.act(move):
		ui.notice="Overdrive needs three charges. A successful counter earns two."
		ui.sound("toggle")
		return
	ui.notice=""
	turn_time=0
	if pit.done:
		# Resolve before the animation ends so quitting cannot duplicate a purse.
		yard.resolve_bout(pit)
		ui.save_profile()

func tick(dt:float) -> void:
	if turn_time>=TURN_DURATION: return
	var prev:=turn_time
	turn_time=minf(TURN_DURATION,turn_time+dt)
	if prev<IMPACT and turn_time>=IMPACT:
		ui.sound(["punch","smash","guard","smash"][pit.last.action])
	if prev<REPLY and turn_time>=REPLY and pit.last.taken>0:
		ui.sound("smash" if pit.last.intent==1 else "punch")
	if turn_time>=TURN_DURATION and pit.done:
		result_time=ui.t
		ui.set_screen("pit_result")
		ui.sound(("champ" if pit.bout==2 else "win") if pit.won else "miss")

func slot_rect(i:int) -> Rect2:
	return Rect2(28,162+105*i,310,93)

func family_rect(i:int) -> Rect2:
	return Rect2(1020,158+63*i,312,55)

func cup_rect(i:int) -> Rect2:
	return Rect2(28+441*i,663,422,111)

func move_rect(i:int) -> Rect2:
	return Rect2(28+330*i,660,314,114)

func buttons() -> Dictionary:
	var options:={}
	match ui.screen:
		"garage":
			for i in 4: options[301+i]=slot_rect(i)
			for i in 7: options[310+i]=family_rect(i)
			for i in 3: options[320+i]=cup_rect(i)
			options[90]=LEAVE
		"arena":
			for i in 4: options[330+i]=move_rect(i)
			options[334]=PAUSE
		"pit_pause","pit_result":
			options[335]=PRIMARY
			options[336]=SECONDARY
	return options

func hit(id:int) -> void:
	if id==300: garage()
	elif ui.screen=="garage":
		if id in range(301,305):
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
		elif id==334 and not pit.done: ui.set_screen("pit_pause")
	elif ui.screen=="pit_pause":
		if id==335: ui.set_screen("arena")
		elif id==336:
			yard.retire()
			ui.save_profile()
			garage()
	elif ui.screen=="pit_result":
		if id==335: begin(pit.cup)
		elif id==336: garage()

func back() -> void:
	match ui.screen:
		"garage": ui.enter_lot()
		"arena": hit(334)
		"pit_pause": hit(335)
		"pit_result": hit(336)

func confirm() -> void:
	if ui.menu_key>=0: ui.activate(ui.menu_key)
	elif ui.screen in ["pit_pause","pit_result"]: hit(335)
	else: ui.advance_menu(1)

func input(e:InputEvent) -> bool:
	# Mouse and touch use the main scene's shared hit testing.
	if e is InputEventMouse: return false
	if e is InputEventKey and e.pressed and not e.echo:
		var key:int=e.keycode
		if key==KEY_M: ui.activate(22)
		elif key in [KEY_ESCAPE,KEY_P]: back()
		elif key in [KEY_SPACE,KEY_ENTER]: confirm()
		elif key in [KEY_LEFT,KEY_UP]: ui.advance_menu(-1)
		elif key in [KEY_RIGHT,KEY_DOWN,KEY_TAB]: ui.advance_menu(1)
		elif ui.screen=="garage":
			if key==KEY_L: ui.enter_lot()
			elif key>=KEY_1 and key<=KEY_4:
				hit(301+key-KEY_1)
				ui.menu_key=310+yard.fit[slot]
			elif key in [KEY_Q,KEY_W,KEY_E]: hit(320+[KEY_Q,KEY_W,KEY_E].find(key))
		elif ui.screen=="arena" and key>=KEY_1 and key<=KEY_4: hit(330+key-KEY_1)
	if e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_B,JOY_BUTTON_START: back()
			JOY_BUTTON_A: confirm()
			JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_UP: ui.advance_menu(-1)
			JOY_BUTTON_DPAD_RIGHT,JOY_BUTTON_DPAD_DOWN: ui.advance_menu(1)
			JOY_BUTTON_LEFT_SHOULDER,JOY_BUTTON_RIGHT_SHOULDER:
				if ui.screen=="garage": hit(301+posmod(slot+(1 if e.button_index==JOY_BUTTON_RIGHT_SHOULDER else -1),4))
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
	if ui.screen=="garage": draw_garage()
	else:
		draw_arena()
		if ui.screen in ["pit_pause","pit_result"]: draw_overlay()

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
	ui.button(FRESH_BUTTON,"G    OPEN GARAGE",300,CYAN,INK,22)

func draw_garage() -> void:
	backdrop("garage")
	ui.box(0,0,1360,95,Color("#090e22f5"))
	ui.box(0,93,1360,2,CYAN)
	label(28,62,"PIT KINGS",48,CYAN)
	label(207,62,"GARAGE",48,SNOW)
	var found:=0
	for row in yard.rack: found+=row.count(true)
	var titles:=["PARTS FOUND","CUPS WON","WALLET"]
	var counts:=["%d / 28"%found,"%d / 3"%(3-yard.cups.count(0)),"$%d"%yard.cash]
	for i in 3:
		var x:=483+i*215
		ui.box(x-22,22,2,51,STEEL)
		label(x,37,titles[i],17,FOG)
		label(x,70,counts[i],29,[CYAN,VIOLET,GOLD][i],0,180)
	ui.button(LEAVE,"L    BACK TO LOT",90,STEEL,SNOW,22)
	# The fitted part and the rack are separate so unavailable builds can be compared.
	ui.plate(Rect2(18,108,331,492),Color("#0b162af5"))
	ui.plate(Rect2(1009,108,334,492),Color("#0b162af5"))
	label(44,144,"01    CHOOSE SLOT",24,CYAN)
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
	label(393,138,"YOUR FIGHTER",16,CYAN)
	label(393,171,callsign(),30,SNOW,0,182)
	for i in 3:
		var x:=611+i*129
		var stat:String=["hp","power","guard"][i]
		var delta:int=compare[stat]-stats[stat]
		label(x,139,stat.to_upper(),16,FOG)
		label(x,171,str(stats[stat]),29,SNOW)
		if delta: label(x+55,170,"%+d"%delta,22,CYAN if delta>0 else FIRE)
	draw_machine(yard.fit,Vector2(665,608),1,1.08,true)
	ui.box(0,617,1360,183,Color("#080e21fb"))
	ui.box(0,617,1360,2,STEEL)
	label(29,649,"UNDERGROUND TOURNAMENTS",23,SNOW)
	var tip:="Catch parts on winning runs. Use arrows and Enter or click to fit them."
	if yard.tier>=0: tip="Build locked. Resume the cup to fight or withdraw."
	if ui.notice!="": tip=ui.notice
	detail(1332,647,tip,16,CYAN if ui.notice!="" else FOG,2,949)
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
		detail(x+69,y+44,SOURCES[i],14,FOG,0,217)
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
	label(x+39,y+49,["Q","W","E"][i],25,INK if open else FOG,1)
	label(x+80,y+46,cup.name.to_upper(),30,SNOW if open else c,0,204)
	label(x+402,y+46,"$%d"%cup.prize,28,c,2)
	var foot:String="ENTER CUP    /    3 BOUTS"
	if resume: foot="RESUME    /    BOUT %d OF 3"%(yard.bout+1)
	elif yard.tier>=0: foot="FINISH CURRENT CUP FIRST"
	elif not open: foot="WIN %s FIRST"%pit.cups[i-1].name.to_upper()
	elif yard.cups[i]>0: foot="FIGHT AGAIN    /    CUPS WON   %d"%yard.cups[i]
	label(x+20,y+89,foot,20,c,0,368)
	if open: chevron(x+392,y+82,c)

# Sprites share a transparent registration board. Each limb is transformed
# about its own joint, so changing families preserves the punch trajectory.
func part_sprite(part:int,family:int,matrix:Transform2D,tint:Color) -> void:
	var key:="f%d_%s"%[family,SLOTS[part]]
	if not ui.sprites.has(key): return
	ui.draw_set_transform_matrix(matrix)
	ui.draw_texture_rect(ui.sprites[key],Rect2(Vector2.ZERO,BOARD),false,tint)

func hinge(parent:Transform2D,anchor:Vector2,angle:float) -> Transform2D:
	return parent.translated_local(anchor).rotated_local(angle).translated_local(-anchor)

func arm(build:Array,torso:Transform2D,far:bool,up:float,extension:float,twist:float,shade:Color) -> void:
	if far:
		torso=torso.translated_local(Vector2(90,-45))
		shade=shade.darkened(.2)
	var pivot:=hinge(torso,SHOULDER,up)
	var wrist:=Vector2(extension,extension*.46)
	if extension>0:
		ui.draw_set_transform_matrix(pivot)
		ui.draw_line(WRIST,WRIST+wrist,INK,28,true)
		ui.draw_line(WRIST,WRIST+wrist,FOG,18,true)
		ui.draw_line(WRIST,WRIST+wrist,STEEL,9,true)
	part_sprite(2,build[2],pivot,shade)
	part_sprite(3,build[3],hinge(pivot.translated_local(wrist),WRIST,twist),shade)

func beat(now:float,center:float,rise:float,release:float) -> float:
	if now<center: return smoothstep(center-rise,center,now)
	return 1.0-smoothstep(center,center+release,now)

func draw_machine(build:Array,at:Vector2,side:int,size:float,display:=false) -> void:
	var player:=side>0
	var active:bool=not display and turn_time<TURN_DURATION
	var t:float=ui.t
	var breath:=sin(t*3+side*1.2)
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
	if display and rack_change>=0: hurt=beat(t,rack_change,.05,.23)*.38
	var lunge:float=advance*148-17*kick+22*punch-21*wind
	var lift:float=absf(step)*18
	at.x+=side*lunge
	ui.draw_set_transform(at,0,Vector2(1,.16))
	ui.draw_circle(Vector2.ZERO,157*size,Color(INK,.5),true,-1,true)
	ui.draw_set_transform(Vector2.ZERO)
	var root:=Transform2D(0,Vector2(side*size,size),0,at-Vector2(0,lift)).translated_local(-FOOT)
	root=hinge(root,FOOT,-.94*knockout)
	var lean:=.13*punch-.16*wind-.21*kick+.018*breath
	var down:=breath*3+wind*9+13*brace+12*kick
	var torso:=hinge(root.translated_local(Vector2(0,down)),HIP,lean)
	var shade:=Color(1+hurt*1.3,1+hurt*1.3,1+hurt*1.3)
	part_sprite(4,build[1],hinge(root.translated_local(Vector2(88,0)),Vector2(140,267),step*.2),shade.darkened(.2))
	var rear:float=-.035*breath-.73*brace-.21*wind+.22*kick
	arm(build,torso,true,rear,0,.4*brace,shade)
	part_sprite(4,build[1],hinge(root,Vector2(140,267),-step*.21),shade)
	part_sprite(1,build[1],torso,shade)
	part_sprite(0,build[0],hinge(torso,FACE,-.23*kick+.015*breath),shade)
	var motion:=.048*breath-.79*punch+.56*wind+.18*kick-.96*brace
	var extend:=punch*(85.0 if move==3 else 61.0)
	arm(build,torso,false,motion,extend,.42*brace+.52*punch-.21*wind,shade)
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
	else:
		label(x+474,128,"TURN   %02d"%(pit.turn+int(turn_time>=TURN_DURATION and not pit.done)),19,c,2)

func draw_arena() -> void:
	backdrop("pit")
	var busy:=turn_time<TURN_DURATION
	var focus:bool=busy and pit.last.action==3
	if focus: ui.box(0,131,1360,520,Color(VIOLET,.27*beat(turn_time,IMPACT,.08,.21)))
	if busy:
		var struck:=beat(turn_time,IMPACT,.01,.09) if pit.last.dealt else 0.0
		var hurt:=beat(turn_time,REPLY,.01,.09) if pit.last.taken else 0.0
		ui.box(0,141,1360,495,Color(SNOW,.15*(struck+hurt)))
	var xoffset:=0.0 if busy else 62*(1-smoothstep(0,.42,ui.t-start_time))
	draw_machine(pit.enemy.parts,Vector2(995+xoffset,595),-1,1.0)
	draw_machine(pit.parts,Vector2(365-xoffset,595),1,1.0)
	if busy:
		sparks(true)
		sparks(false)
	ui.box(0,0,1360,148,Color("#080e21f5"))
	ui.box(0,146,1360,2,STEEL)
	fighter_bar(true)
	fighter_bar(false)
	label(680,40,pit.cups[pit.cup].name.to_upper(),30,GOLD,1,272)
	label(680,74,"BOUT    %d / 3"%(pit.bout+1),22,SNOW,1)
	ui.button(PAUSE,"ESC    PAUSE",334,STEEL,SNOW,18)
	if not pit.done or busy:
		var anticipated:int=pit.last.intent if busy else pit.intent
		var line:String="INCOMING    /    "+pit.moves[anticipated].to_upper()
		if busy: line=pit.last.message.to_upper() if turn_time>=IMPACT else pit.moves[pit.last.action].to_upper()
		var c:Color=MOVE_COLORS[anticipated]
		if busy: c=CYAN if pit.last.dealt>0 else FIRE
		var top:=157 if busy else 174
		frame(Rect2(487,top,386,62),c,Color("#091325ef"))
		label(680,top+41,line,30,c,1,352)
		if not busy and pit.turn:
			ui.plate(Rect2(469,550,422,49),Color("#081326e8"))
			label(680,582,pit.last.message.to_upper()+"    /    HIT  %d    LOST  %d"%[pit.last.dealt,pit.last.taken],21,SNOW,1,393)
	ui.box(0,615,1360,185,INK)
	ui.box(0,615,1360,2,STEEL)
	var help:String="Choose a counter. Earn one charge per move or two for a counter. Spend three on Overdrive."
	if pit.energy==3: help="Overdrive ready! Deal heavy damage and block their attack."
	if busy: help="Your "+pit.moves[pit.last.action]+"    /    Their "+pit.moves[pit.last.intent]
	if ui.notice!="": help=ui.notice
	detail(680,644,help,17,VIOLET if pit.energy==3 or ui.notice!="" else FOG,1,1210)
	for i in 4: draw_move(i,busy)

func draw_move(i:int,busy:bool) -> void:
	var r:=move_rect(i)
	var x:=r.position.x
	var y:=r.position.y
	var ready:bool=pit.can_act(i) and not busy
	var c:Color=MOVE_COLORS[i] if ready or (busy and pit.last.action==i) else FOG
	var special:bool=ready and i==3
	frame(r,c if ready or (busy and pit.last.action==i) else STEEL,Color("#392464") if special else METAL,330+i)
	ui.plate(Rect2(x+18,y+15,44,43),c if ready else STEEL)
	label(x+40,y+47,str(i+1),26,INK if ready else FOG,1)
	label(x+78,y+49,pit.moves[i].to_upper(),32,c,0,218)
	var effect:String=EFFECTS[i]
	if i==3 and not ready: effect="Charge    %d / 3"%(prior_energy if turn_time<IMPACT else pit.energy)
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
				second="+$%d   banked     /     Wallet   $%d"%[cup.prize,yard.cash]
				right="REPLAY CUP"
				c=GOLD
			else:
				second="Full repairs before you face "+cup.bouts[pit.bout+1].name+"."
				right="NEXT BOUT"
	ui.box(0,0,1360,800,Color(INK,.77))
	frame(Rect2(331,165,698,462),c,Color("#0c182d"))
	if not pause and pit.won:
		var elapsed:float=ui.t-result_time
		for i in 56:
			var x:=fposmod(i*137.17,270)
			var pos:=Vector2(31+x+(1020 if i%2 else 0),fposmod(i*78+elapsed*141,740.0)+25)
			ui.diamond(pos,4+i%6,c if i%3 else SNOW)
	label(680,228,"%s    /    BOUT %d OF 3"%[pit.cups[pit.cup].name.to_upper(),pit.bout+1],25,c,1)
	label(680,320,title,67,SNOW,1,634)
	detail(680,375,first,22,SNOW,1,619)
	detail(680,425,second,20,c,1,623)
	ui.button(SECONDARY,left,336,STEEL,SNOW,24)
	ui.button(PRIMARY,right,335,c,INK,25)
