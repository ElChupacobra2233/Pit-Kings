## Family relay. Forecast and impact text always come from the live Pit,
## including when watching an older recording with the garage switch on.
extends RefCounted

const OPEN := Rect2(871,20,157,54)
const BACK := Rect2(28,677,278,91)
const SWITCH := Rect2(902,677,430,91)
const HOME := Rect2(1161,18,170,60)

func open(v) -> void:
	if v.ui.screen!="garage" or v.yard.pending>=0: return
	v.ui.set_screen("link")
	v.ui.sound("toggle")

func buttons() -> Dictionary:
	return {491:SWITCH,492:BACK,493:HOME}

func hit(v,id:int) -> void:
	var ui=v.ui
	if ui.screen!="link": return
	match id:
		491:
			if v.yard.tier>=0:
				hit(v,492)
			elif not v.yard.relay_unlocked():
				ui.enter_lot()
				ui.freight.open(ui)
			elif v.yard.switch_link():
				ui.save_profile()
				ui.sound("install" if v.yard.linked else "toggle")
		492:
			ui.set_screen("garage")
			ui.sound("toggle")
		493: ui.enter_lot()

func input(v,e:InputEvent) -> bool:
	if e is InputEventMouse: return false
	if e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_M: v.ui.activate(22)
			KEY_Z,KEY_ESCAPE,KEY_G: hit(v,492)
			KEY_L: hit(v,493)
			KEY_ENTER,KEY_KP_ENTER,KEY_SPACE: hit(v,491)
	if e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_A: hit(v,491)
			JOY_BUTTON_RIGHT_STICK,JOY_BUTTON_B,JOY_BUTTON_BACK: hit(v,492)
			JOY_BUTTON_START: hit(v,493)
	return true

func badge(v) -> void:
	var y=v.yard
	var p:Dictionary=v.pit.pair(y.fit)
	var word:="RELAY"
	if y.linked: word=p.name.to_upper() if p.family>=0 else "NO PAIR"
	var color:Color=v.SHADES[p.family] if y.linked and p.family>=0 else v.STEEL
	var unlocked:bool=y.relay_unlocked()
	var caption:String=v.ui.prompt("Z   ","R3   ")+word
	v.ui.button(OPEN,caption if unlocked else "",490,color,v.INK if color!=v.STEEL else v.SNOW,22)
	if not unlocked:
		v.label(930,55,caption,21,v.SNOW,1,100)
		v.ui.draw_arc(Vector2(1002,43),6,PI,TAU,12,v.FOG,3,true)
		v.ui.box(992,43,20,14,v.FOG)
		v.ui.box(1000,47,4,6,v.INK)

func icon(ui,pos:Vector2,c:Color,charge:bool) -> void:
	if charge:
		ui.draw_colored_polygon(PackedVector2Array([pos+Vector2(-6,-12),pos+Vector2(8,-12),
			pos+Vector2(2,-3),pos+Vector2(10,-3),pos+Vector2(-6,14),pos+Vector2(-2,3),pos+Vector2(-10,3)]),c)
	else:
		ui.draw_polyline(PackedVector2Array([pos+Vector2(-11,-9),pos+Vector2(0,-13),
			pos+Vector2(11,-9),pos+Vector2(10,3),pos+Vector2(7,8),pos+Vector2(0,13),
			pos+Vector2(-7,8),pos+Vector2(-10,3),pos+Vector2(-11,-9)]),c,3,true)
		ui.draw_polyline(PackedVector2Array([pos+Vector2(-5,0),pos+Vector2(-1,4),pos+Vector2(6,-4)]),c,2,true)

func draw(v) -> void:
	var ui=v.ui
	var y=v.yard
	var pair:Dictionary=v.pit.pair(y.fit)
	var match_color:Color=v.SHADES[pair.family] if pair.family>=0 else v.CYAN
	var active:bool=y.linked and pair.family>=0
	v.backdrop("garage")
	ui.box(0,0,1360,800,Color(v.INK,.73))
	ui.box(0,0,1360,96,v.INK)
	ui.box(0,94,1360,2,v.FRAME)
	v.label(27,61,"FAMILY RELAY",44,v.SNOW)
	v.detail(365,55,"Match two standard parts for one ability.",23,v.FOG)
	v.label(1122,58,"$%d"%y.cash,34,v.GOLD,2,219)
	ui.button(HOME,ui.prompt("L   YARD","START   YARD"),493,v.STEEL,v.SNOW,25)
	v.frame(Rect2(27,115,532,516),v.FRAME,Color("#0b192cec"))
	v.label(48,164,v.callsign(),32,v.SNOW,0,288)
	var status:="ON" if y.linked else ("OFF" if y.relay_unlocked() else "LOCKED")
	v.label(536,163,"RELAY   /   "+status,22,match_color if active else v.FOG,2,183)
	for i in 4:
		var part:int=y.fit[i]
		var selected:bool=pair.slots.has(i)
		var x:=48+268*(i%2)
		var top:=192+244*floori(i/2.0)
		var r:=Rect2(x,top,222,172)
		var color:Color=match_color if selected else v.FRAME
		v.frame(r,color,Color("#0d2334").lerp(color,.12 if selected else .04))
		v.label(x+111,top+31,v.SLOTS[i].to_upper(),22,color if selected else v.FOG,1)
		v.part_thumb(i,part,Vector2(x+112,top+86),101)
		v.label(x+111,top+157,v.pit.families[part].to_upper(),24,v.SNOW,1,206)
		var lead:=top+172 if i<2 else top
		ui.draw_polyline(PackedVector2Array([Vector2(x+111,lead),Vector2(x+111,400),Vector2(293,400)]),color,4,true)
		ui.draw_circle(Vector2(x+111,lead),6,color)
	ui.draw_circle(Vector2(293,400),36,v.INK)
	ui.draw_arc(Vector2(293,400),30,0,TAU,48,match_color if active else v.FRAME,4,true)
	icon(ui,Vector2(293,400),match_color if active else v.FOG,pair.family==3)
	for family in 4:
		var top:=115+132*family
		var selected:bool=pair.family==family
		var c:Color=v.SHADES[family]
		var desc:Dictionary=v.pit.pair([family,family,family,family])
		v.frame(Rect2(578,top,754,120),c if selected else v.FRAME,Color("#112238"))
		v.part_thumb(0,family,Vector2(650,top+59),106)
		v.label(719,top+48,desc.name.to_upper(),32,c)
		v.detail(719,top+90,desc.description,21,v.SNOW,0,588)
		var tag:String=("ACTIVE" if active else "READY") if selected else "%d / 2"%mini(2,y.fit.count(family))
		ui.plate(Rect2(1179,top+15,132,42),c if selected else v.STEEL)
		v.label(1245,top+45,tag,21,v.INK if selected else v.SNOW,1)
	ui.box(0,650,1360,150,v.INK)
	ui.box(0,650,1360,2,v.STEEL)
	ui.button(BACK,ui.prompt("Z    GARAGE","B    GARAGE"),492,v.STEEL,v.SNOW,27)
	var pair_name:="NO MATCH"
	if pair.family>=0:
		pair_name="%s    /    %s + %s"%[pair.name,v.SLOTS[pair.slots[0]],v.SLOTS[pair.slots[1]]]
	v.label(600,712,pair_name.to_upper(),29,match_color,1,545)
	v.detail(600,751,"Head wins ties. Boss parts do not pair.",20,v.FOG,1,545)
	var action:="DISABLE RELAY" if y.linked else "ENABLE RELAY"
	if not y.relay_unlocked(): action="PATCH’S LIFT"
	if y.tier>=0: action="CUP LOCKED    /    BACK"
	ui.button(SWITCH,ui.prompt("ENTER    ","A    ")+action,491,v.STEEL if y.linked else v.GOLD,v.SNOW if y.linked else v.INK,27)

func reward(v) -> void:
	var last:Dictionary=v.pit.last
	if last.get("trait",-1)<0: return
	var color:Color=v.SHADES[last.trait]
	var line:String="+%d CHARGE"%last.refund if last.refund else "BLOCKED %d"%last.absorbed
	v.frame(Rect2(96,500,276,63),color,Color("#081324ef"))
	icon(v.ui,Vector2(128,531),color,last.refund>0)
	v.label(250,541,line,27,color,1,197)
