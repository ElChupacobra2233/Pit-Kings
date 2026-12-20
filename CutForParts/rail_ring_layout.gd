## Signals are drawn over their actual rigid part and use the same snapshot
## as the cost, phase and counter instruction above the arena.
extends RefCounted

const TRIM:=Color("#254168")
const STEEL:=Color("#182e49")
const RED:=Color("#ff886b")
const TARGET:=["","BODY","ARM","CLAW"]
const ACTION:=[Color("#54f7e1"),Color("#ff9d61"),Color("#96bdff"),Color("#ffbe34")]
const CROP:=[Rect2(84,0,210,150),Rect2(24,12,256,300),Rect2(12,84,250,214),Rect2(192,142,178,148)]

static func stage(v) -> void:
	var ui=v.ui
	var now:float=v.now()
	v.backdrop("freight_pit")
	for i in 2:
		var bob:float=0.0 if ui.reduced else 2+2*sin(now*4+i*2.7)
		ui.draw_texture_rect_region(ui.sprites.freight_crowd,Rect2(680*i,288-bob,680,152+bob),Rect2(i*680,0,680,152))
	var a:float=.65 if ui.reduced else .605+.105*sin(now*6)
	if not ui.reduced and v.turn_time<v.TURN_DURATION and v.pit.last.dealt>=18:
		a+=.2*v.beat(v.turn_time,v.IMPACT,.06,.19)
	ui.draw_texture(ui.sprites.freight_voltage,Vector2(0,138),Color(Color.WHITE,a))

static func mark(v,slot:int,mat:Transform2D) -> void:
	var ui=v.ui
	var q:Dictionary=v.rail.showing(v).cue
	if q.kind=="none": return
	if q.kind=="plate":
		if slot!=q.slot: return
		var pos:Vector2=[Vector2.ZERO,Vector2(212,171),Vector2(111,146),Vector2(276,218)][slot]
		ui.draw_set_transform_matrix(mat)
		ui.draw_texture(ui.sprites.lf0_plate,pos-Vector2(48,48))
		return
	if slot!=(3 if q.kind=="siphon" else 2) or q.title=="OVERDRIVE OPEN": return
	ui.draw_set_transform_matrix(mat)
	ui.draw_texture(ui.sprites["lf%d_%s"%[v.pit.bout,q.kind]],Vector2.ZERO,Color(Color.WHITE,1.0 if q.hot else .18))

static func thumb(v,bout:int,part:int,center:Vector2,side:float) -> void:
	var source:Rect2=CROP[part]
	var size:=source.size*side/maxf(source.size.x,source.size.y)
	v.ui.draw_texture_rect_region(v.ui.sprites["lf%d_%s"%[bout,v.SLOTS[part]]],Rect2(center-size/2,size),source)

static func signal_box(v,q:Dictionary) -> void:
	if q.title.is_empty(): return
	var c:Color=v.GOLD if q.hot else v.CYAN
	v.frame(Rect2(463,154,434,91),c,Color("#361e17f8") if q.hot else Color("#061830f8"))
	var risk:=105 if q.hot else 0
	v.label(680-risk*.5,190,q.title,34,c,1,414-risk)
	if q.hot:
		v.ui.plate(Rect2(792,163,94,38),c,6)
		v.label(839,191,"−%d HP"%q.cost,25,v.INK,1,88)
	v.detail(680,229,q.hint,21,v.SNOW,1,406)

static func outcome(p,i:int,r:Dictionary) -> String:
	if r.damage==p.foe: return "KO"
	if r.taken==p.hp: return "FATAL"
	if r.blocked: return "JAMMED" if r.trigger=="siphon" else "BOUNCE"
	if r.trigger: return r.trigger.to_upper()
	if r.broken>0: return "SEVER"
	if r.counter: return "COUNTER"
	if i==3: return "BURST"
	if r.damage: return "TRADE"
	return "MISS" if r.taken else "STANDOFF"

static func move(v,i:int,busy:bool) -> void:
	var p=v.pit
	var ui=v.ui
	var box:Rect2=v.move_rect(i)
	var x:=box.position.x
	var y:=box.position.y
	var r:Dictionary=p.preview(i)
	var ready:bool=not busy and r.enabled
	var c:Color=STEEL
	if ready:
		c=RED if r.trigger or r.taken==p.hp else ACTION[i]
		if ui.active(330+i): c=v.SNOW
	var ink:Color=v.INK if ready else v.FOG
	ui.plate(Rect2(x,y+5,box.size.x,box.size.y),Color("#020a19"),9)
	ui.plate(box,TRIM if not ready else v.SNOW,10)
	ui.plate(box.grow(-2),c,8)
	if ui.menu_key==330+i: ui.draw_rect(box.grow(4),v.SNOW,false,3)
	var shortcut:String=ui.bindings.tag("fight",i)
	var extra:=0
	if ui.pad_mode:
		shortcut=ui.bindings.tag("ring",i) if ui.bindings.live.ring[i]>=0 else ("A" if ui.menu_key==330+i else "")
		if shortcut.length()>2: extra=26
	elif ui.bindings.live.ring[i]>=0:
		shortcut+=" / "+ui.bindings.tag("ring",i)
		extra=42
	if shortcut!="":
		ui.plate(Rect2(x+13,y+12,30+extra,30),ink,4)
		v.label(x+28+extra*.5,y+36,shortcut,24,c,1,27+extra)
	else: ui.draw_circle(Vector2(x+28,y+27),12,ink,false,3,true)
	v.label(x+52+extra,y+38,p.moves[i].to_upper(),33,ink,0,150-extra)
	if not ready:
		if not busy and not p.done: v.label(x+157,y+84,"%d / 3 CHARGE"%p.energy,29,v.FOG,1)
		return
	ui.plate(Rect2(x+207,y+12,95,30),ink,4)
	v.label(x+254,y+35,outcome(p,i,r),22,c,1,88)
	var plus:=" + %d joint"%r.joint if r.joint else ""
	v.detail(x+157,y+69,"Hit %d%s   /   Take %d"%[r.damage,plus,r.taken],21,ink,1,298)
	v.label(x+15,y+100,"CHARGE",20,ink)
	for j in 3:
		ui.draw_rect(Rect2(x+86+23*j,y+87,17,11),ink,j<r.charge,2 if j>=r.charge else -1)
	var q:Dictionary=p.cue()
	var note:=""
	if r.penalty: note="INCL. %d %s"%[r.penalty,r.trigger.to_upper()]
	elif r.refund: note="REFUND +%d"%r.refund
	elif r.broken>0: note=TARGET[r.broken]+" CUT"
	elif r.absorbed: note="BLOCK %d"%r.absorbed
	elif q.hot and q.kind=="press" and r.counter: note="PRESS STOP"
	elif q.hot and q.kind=="ram" and i==3: note="RAM BLOCK"
	if note: v.label(x+299,y+100,note,20,ink,2,144)

static func targets(v,q:Dictionary) -> void:
	var p=v.pit
	var ui=v.ui
	if p.severed>0:
		var lost:int=p.severed
		v.frame(Rect2(479,506,402,80),v.GOLD,Color("#151b30f8"))
		thumb(v,p.bout,lost,Vector2(528,546),74)
		v.label(580,538,TARGET[lost]+" SEVERED",24,v.SNOW)
		v.label(580,568,"RIVAL    −%d %s"%[p.penalty[lost],"POWER" if lost==2 else "GUARD"],21,v.GOLD)
		return
	v.draw_reticle()
	for i in range(1,4):
		var r:Rect2=v.aim_rect(i)
		var x:=r.get_center().x
		var plated:bool=q.kind=="plate" and q.slot==i
		var color:Color=v.GOLD if plated else v.CYAN if p.target==i else v.FOG
		var bg:=Color("#3b2115") if plated else Color("#113b49") if p.target==i else Color("#081828f5")
		v.frame(r,color if p.target==i or plated else TRIM,bg,340+i)
		v.label(x,536,TARGET[i],23,color,1)
		if plated: v.label(x,572,"PLATED",22,v.GOLD,1)
		elif i==1: v.label(x,572,"FULL HIT",19,v.SNOW,1)
		else:
			ui.box(x-53,545,106,6,v.STEEL)
			ui.box(x-53,545,106*v.integrity(i),6,v.GOLD)
			v.label(x,577,"%d   /   −%d %s"%[p.durability[i],p.penalty[i],"PWR" if i==2 else "GRD"],18,v.SNOW,1)
	ui.plate(Rect2(491,463,378,37),Color("#0b1629ee"))
	v.label(680,489,ui.bindings.aim_hint(ui.pad_mode),20,v.SNOW,1,364)

static func log_text(v,q:Dictionary,busy:bool) -> void:
	var p=v.pit
	var a:Dictionary=p.last
	var title:="PICK A TARGET"
	var report:="Counters give two charges."
	if p.turn:
		report="Hit %d%s    /    Took %d"%[a.dealt," + %d joint"%a.joint_damage if a.joint_damage else "",a.taken]
		if a.penalty: report+=" incl. %d %s"%[a.penalty,a.trigger]
		title=p.moves[a.action].to_upper()+"   /   "+TARGET[a.target] if busy else a.message.to_upper()
		if not busy and a.transition: title="PHASE 2    /    RUSH"
	if not busy and q.kind=="plate" and p.target==q.slot:
		title="PLATED   /   "+TARGET[p.target]
		report="Switch targets to avoid a rebound."
	if v.ui.notice: report=v.ui.notice
	v.label(28,645,title,24,v.GOLD,0,386)
	v.detail(422,645,report,19,v.SNOW,0,647)
	v.label(1330,645,"STORY BOUT    /    NO PAYOUT",19,v.FOG,2,260)

static func hud(v,busy:bool) -> void:
	var ui=v.ui
	var p=v.pit
	var film:bool=ui.screen=="replay"
	var state:Dictionary=v.rail.showing(v)
	var q:Dictionary=state.cue
	ui.box(0,0,1360,148,Color("#080e21f5"))
	ui.box(0,146,1360,2,TRIM)
	v.fighter_bar(true)
	v.fighter_bar(false)
	if film:
		v.film.Layout.replay_top(v,v.film)
		v.label(1091,32,"PHASE %d    /    %s"%[q.phase+1,p.moves[state.intent].to_upper()],18,v.GOLD,1,221)
	else:
		v.label(680,38,"LAST FREIGHT",31,v.GOLD,1)
		v.label(680,72,"PHASE %d / 2"%[q.phase+1],24,v.SNOW,1)
		ui.button(v.PAUSE,ui.prompt("ESC    PAUSE","START   PAUSE"),334,v.STEEL,v.SNOW,18)
		if not p.done or busy:
			v.label(1329,32,"INCOMING    /    "+p.moves[state.intent].to_upper(),21,v.FIRE,2,253)
	if q.hot and q.kind=="siphon":
		ui.box(302,102,81,38,Color("#090e21"))
		v.label(376,130,"JAMMED",20,v.FIRE,2,73)
	signal_box(v,q)
	if not busy and not p.done:
		if not film: targets(v,q)
		elif p.severed<0: v.draw_reticle()
	if busy and v.turn_time>=v.IMPACT:
		v.relay.reward(v)
		if p.last.broken>0:
			v.frame(Rect2(475,510,410,60),v.GOLD,v.INK)
			v.label(680,551,TARGET[p.severed]+" TORN FREE",32,v.GOLD,1)
	ui.box(0,612,1360,188,v.INK)
	ui.box(0,612,1360,2,TRIM)
	if film:
		v.film.Layout.replay_bar(v,v.film)
		return
	log_text(v,q,busy)
	for i in 4: move(v,i,busy)

static func overlay(v) -> void:
	var ui=v.ui
	var p=v.pit
	var pause:bool=ui.screen=="pit_pause"
	var c:Color=v.GOLD if pause else v.CYAN if p.won else v.FIRE
	ui.box(0,0,1360,800,Color(v.INK,.79))
	v.frame(Rect2(310,134,740,509),c,Color("#0c182d"))
	v.label(680,185,"LAST FREIGHT    /    "+p.enemy.name.to_upper(),27,v.GOLD,1)
	if pause:
		var q:Dictionary=v.rail.showing(v).cue
		v.label(680,261,"TIME OUT",56,v.SNOW,1)
		v.label(680,311,q.title,31,v.GOLD,1)
		v.detail(680,349,q.hint,22,v.SNOW,1)
		v.detail(680,399,"Leaving the platform abandons this attempt.",20,v.FOG,1)
		ui.button(v.MOTION,"REDUCED MOTION    /    "+("ON" if ui.reduced else "OFF"),344,v.STEEL,v.CYAN,19)
		ui.button(v.SECONDARY,"BACK TO PLATFORM",336,v.STEEL,v.SNOW,24)
		ui.button(v.PRIMARY,"KEEP FIGHTING",335,c,v.INK,25)
		v.label(680,605,ui.prompt("R    /    RETRY BOUT","X    /    RETRY BOUT"),20,v.FOG,1)
		return
	var title:String=ui.freight.data.terminus[p.bout].result if p.won else "KNOCKED OUT"
	v.label(680,242,title,51,v.SNOW,1,650)
	if p.won:
		v.draw_machine(p.parts,Vector2(658,398),1,.395,true,ui.yard.paint)
	else:
		v.rail.plate_set=p.bout
		v.draw_machine(p.enemy.parts,Vector2(698,398),-1,.395,true)
		v.rail.plate_set=-1
	v.label(680,434,"%s    /    %d TURNS"%[v.callsign() if p.won else p.enemy.name.to_upper(),p.turn],26,c,1,643)
	v.detail(680,474,v.rail.advice(v),20,v.SNOW,1,663)
	ui.button(v.SECONDARY,ui.prompt("R    REMATCH","X    REMATCH") if p.won else "PLATFORM",336,v.STEEL,v.SNOW,24)
	ui.button(v.PRIMARY,ui.prompt("ENTER    PLATFORM","B    PLATFORM") if p.won else ui.prompt("ENTER    RETRY","X    RETRY"),335,c,v.INK,24)
	if not ui.rail_series.reel().is_empty():
		ui.button(v.film.KO,ui.prompt("H    REPLAY KNOCKOUT","Y    REPLAY KNOCKOUT"),448,v.METAL,v.VIOLET,20)
