## Garage roster. Drafts and confirmation live only in the presentation.
## The Yard revalidates every write, including tournament locks.
extends RefCounted

const BACK:=Rect2(1106,22,228,54)
const RENAME:=Rect2(35,114,593,75)
const STORE:=Rect2(682,660,303,82)
const LOAD:=Rect2(1000,660,321,82)
const CANCEL:=Rect2(355,457,310,72)
const CONFIRM:=Rect2(695,457,310,72)
const CHARS:="1234567890QWERTYUIOPASDFGHJKL-ZXCVBNM"
const PALE:=Color("#adc9d9")
const WHITE:=Color("#fffdf1")
const GOLD:=Color("#ffc143")
const CYAN:=Color("#53f3e4")
const PURPLE:=Color("#d296ff")
const INK:=Color("#061020")
const NAVY:=Color("#0b192d")
const LINE:=Color("#355473")

var selected:=0
var modal:=""
var draft:=""
var message:=""
var enamel:=preload("res://enamel.gd").new()

func open(ui) -> void:
	if ui.yard.tier!=-1 or ui.yard.pending>=0:
		ui.notice="Finish the cup to change builds."
		return
	modal=""
	message=""
	ui.set_screen("builds")
	ui.sound("toggle")

func bay(i:int) -> Rect2:
	return Rect2(680,164+151*i,643,135)

func chip(i:int) -> Rect2:
	return Rect2(36+i*101,682,88,69)

func letter(i:int) -> Rect2:
	var row:=floori(i/10.0)
	if i>=37: return [Rect2(862,475,173,62),Rect2(1046,475,81,62),Rect2(222,566,238,71),Rect2(477,566,241,71),Rect2(735,566,392,71)][i-37]
	return Rect2(222+92*(i%10),265+row*70,81,62)

func buttons(ui) -> Dictionary:
	if modal=="replace": return {380:CANCEL,381:CONFIRM}
	var result:={}
	if modal=="name":
		for i in 42: result[400+i]=letter(i)
		return result
	result[362]=RENAME
	for i in 6: result[363+i]=chip(i)
	for i in 3: result[370+i]=bay(i)
	result[373]=STORE
	if not ui.yard.builds[selected].is_empty(): result[374]=LOAD
	result[361]=BACK
	return result

func close_dialog(ui) -> void:
	modal=""
	ui.menu_key=-1

func back(ui) -> void:
	if modal!="": close_dialog(ui)
	else: ui.set_screen("garage")
	ui.sound("toggle")

func changed(ui,text:String) -> void:
	message=text
	ui.save_profile()
	ui.sound("install")
	close_dialog(ui)

func hit(ui,id:int) -> void:
	var y=ui.yard
	if not buttons(ui).has(id): return
	if modal=="name":
		var i:=id-400
		match i:
			37: append_char(" ")
			38: draft=draft.left(maxi(0,draft.length()-1))
			39: back(ui)
			40: draft=""
			41:
				if y.brand(draft,y.paint): changed(ui,"Ring name saved." if y.callsign else "Automatic ring name restored.")
			_: append_char(CHARS[i])
		return
	if id==361 or id==380:
		back(ui)
	elif id==362:
		modal="name"
		draft=y.callsign
		ui.menu_key=410
	elif id in range(363,369):
		if y.brand(y.callsign,id-363): changed(ui,"Paint applied.")
	elif id in range(370,373):
		selected=id-370
		# A numeric shortcut or click must not leave Enter on a previous control.
		ui.menu_key=374 if not y.builds[selected].is_empty() else -1
		message=""
		ui.sound("toggle")
	elif id==373 or id==381:
		if not y.builds[selected].is_empty() and id==373:
			modal="replace"
			ui.menu_key=380
		elif y.store_build(selected): changed(ui,"Build saved in bay %d."%(selected+1))
	elif id==374 and y.load_build(selected):
		changed(ui,"Bay %d fitted. Ready to fight."%(selected+1))

func append_char(c:String) -> void:
	if c.length()==1 and draft.length()<14 and (CHARS.contains(c) or c==" "): draft+=c

func navigate(ui,dx:int,dy:int) -> void:
	if modal!="name":
		ui.advance_menu(dx+dy)
		return
	var i:int=ui.menu_key-400
	if i<0 or i>41: i=10
	var row:=mini(4,floori(i/10.0)) if i<39 else 4
	var first:int=[0,10,20,30,39][row]
	var width:int=[10,10,10,9,3][row]
	if dx:
		ui.menu_key=400+first+posmod(i-first+dx,width)
	else:
		var next:=posmod(row+dy,5)
		var x:=letter(i).get_center().x
		var nearest:=9999.0
		for j in range([0,10,20,30,39][next],[10,20,30,39,42][next]):
			var d:=absf(x-letter(j).get_center().x)
			if d<nearest:
				nearest=d
				ui.menu_key=400+j

func input(ui,e:InputEvent) -> bool:
	if e is InputEventMouse: return false
	if e is InputEventKey and e.pressed and not e.echo:
		var k:int=e.keycode
		if k==KEY_ESCAPE: back(ui)
		elif modal=="name":
			if k in [KEY_ENTER,KEY_KP_ENTER]: hit(ui,441)
			elif k==KEY_BACKSPACE: hit(ui,438)
			elif k==KEY_DELETE: hit(ui,440)
			elif not e.ctrl_pressed and not e.alt_pressed and not e.meta_pressed:
				if e.unicode>=32 and e.unicode<127: append_char(String.chr(e.unicode).to_upper())
				elif k>=32 and k<127: append_char(String.chr(k))
		elif modal=="replace":
			if k in [KEY_LEFT,KEY_RIGHT,KEY_TAB]: ui.advance_menu(1)
			elif k in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]: hit(ui,ui.menu_key if ui.menu_key>=0 else 380)
		elif k==KEY_N: hit(ui,362)
		elif k==KEY_M: ui.activate(22)
		elif k==KEY_B: back(ui)
		elif k in [KEY_LEFT,KEY_RIGHT]: hit(ui,363+posmod(ui.yard.paint+(1 if k==KEY_RIGHT else -1),6))
		elif k in [KEY_UP,KEY_DOWN]: hit(ui,370+posmod(selected+(1 if k==KEY_DOWN else -1),3))
		elif k>=KEY_1 and k<=KEY_3: hit(ui,370+k-KEY_1)
		elif k==KEY_S: hit(ui,373)
		elif k==KEY_TAB: ui.advance_menu(1)
		elif k in [KEY_SPACE,KEY_ENTER,KEY_KP_ENTER]: hit(ui,ui.menu_key if ui.menu_key>=0 else 374)
	if e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_B: back(ui)
			JOY_BUTTON_A:
				if ui.menu_key>=0: hit(ui,ui.menu_key)
				else: ui.advance_menu(1)
			JOY_BUTTON_START:
				if modal=="name": hit(ui,441)
			JOY_BUTTON_X:
				if modal=="name": hit(ui,438)
				elif modal=="": hit(ui,373)
			JOY_BUTTON_Y:
				if modal=="": hit(ui,362)
			JOY_BUTTON_DPAD_LEFT: navigate(ui,-1,0)
			JOY_BUTTON_DPAD_RIGHT: navigate(ui,1,0)
			JOY_BUTTON_DPAD_UP: navigate(ui,0,-1)
			JOY_BUTTON_DPAD_DOWN: navigate(ui,0,1)
			JOY_BUTTON_LEFT_SHOULDER,JOY_BUTTON_RIGHT_SHOULDER:
				if modal=="": hit(ui,363+posmod(ui.yard.paint+(1 if e.button_index==JOY_BUTTON_RIGHT_SHOULDER else -1),6))
	return true

func draw(v) -> void:
	var ui=v.ui
	var y=v.yard
	v.backdrop("garage")
	ui.box(0,0,1360,800,Color("#06102452"))
	ui.box(0,0,1360,95,INK)
	ui.box(0,92,1360,3,CYAN)
	v.label(35,64,"FIGHTER BUILDS",49,WHITE)
	v.detail(398,57,"Save a machine, its paint and its ring name.",20,PALE)
	ui.button(BACK,ui.prompt("GARAGE","B   GARAGE"),361,LINE,WHITE,24)
	v.frame(RENAME,CYAN,NAVY,362)
	v.label(60,164,v.callsign(),38,WHITE,0,365)
	v.label(600,161,ui.prompt("N   RENAME","Y   RENAME"),23,CYAN,2)
	v.draw_machine(y.fit,Vector2(317,619),1,1.13,true,y.paint)
	ui.plate(Rect2(21,620,623,158),Color("#081428f9"))
	v.label(39,661,ui.prompt("PAINT","LB   RB     PAINT"),23,PALE)
	v.label(604,661,enamel.coats[y.paint].name,27,CYAN,2)
	for i in 6:
		var r:=chip(i)
		var colors:Array=enamel.coats[i].colors if i else enamel.stock[y.fit[1]]
		v.frame(r,WHITE if i==y.paint else LINE,INK,363+i)
		ui.plate(r.grow(-6),Color(colors[2]))
		var x:=r.position.x
		var p:=r.position.y
		ui.draw_colored_polygon(PackedVector2Array([Vector2(x+56,p+6),Vector2(x+78,p+6),Vector2(x+42,p+63),Vector2(x+20,p+63)]),Color(colors[6]))
		if i==y.paint:
			ui.draw_circle(r.get_center(),15,INK,true,-1,true)
			ui.draw_polyline(PackedVector2Array([r.get_center()+Vector2(-8,0),r.get_center()+Vector2(-1,6),r.get_center()+Vector2(8,-6)]),WHITE,3,true)
	ui.plate(Rect2(659,112,684,666),Color("#081428fa"))
	v.label(682,147,"SAVED MACHINES",25,GOLD)
	v.label(1320,147,ui.prompt("1 – 3    SELECT","D-PAD    /    A   SELECT"),20,PALE,2)
	for i in 3: draw_bay(v,i)
	var occupied:bool=not y.builds[selected].is_empty()
	var hint:="Choose a bay, then store your current build." if not occupied else "Load all four parts, the ring name and paint."
	v.detail(682,640,message if message else hint,18,CYAN if message else PALE,0,626)
	ui.button(STORE,ui.prompt("S    SAVE TO BAY %d","X    SAVE TO BAY %d")%(selected+1),373,GOLD,INK,24)
	if occupied: ui.button(LOAD,ui.prompt("ENTER    LOAD","LOAD"),374,CYAN,INK,24)
	else:
		ui.plate(LOAD,NAVY)
		v.label(LOAD.get_center().x,711,"EMPTY BAY",22,PALE,1)
	if modal!="": draw_dialog(v)

func draw_bay(v,i:int) -> void:
	var ui=v.ui
	var data:Dictionary=v.yard.builds[i]
	var r:=bay(i)
	var y:=r.position.y
	var on:=i==selected
	v.frame(r,CYAN if on else LINE,Color("#12394a") if on else NAVY,370+i)
	v.label(703,y+79,"0%d"%(i+1),31,CYAN if on else PALE)
	if data.is_empty():
		v.label(842,y+70,"AVAILABLE",27,PALE)
		ui.box(1002,y+60,283,3,LINE)
		return
	v.draw_machine(data.fit,Vector2(791,y+122),1,.295,true,data.paint)
	var who:String=data.callsign if data.callsign else v.auto_name(data.fit)
	v.label(870,y+47,who,31,WHITE,0,280)
	v.label(1299,y+46,enamel.coats[data.paint].name,20,PALE,2,144)
	var stats:Dictionary=v.pit.stats(data.fit)
	var current:Dictionary=v.pit.stats(v.yard.fit)
	for j in 3:
		var stat:String=["hp","power","guard"][j]
		var amount:int=stats[stat]
		var delta:int=amount-current[stat]
		var x:=870+142*j
		v.label(x,y+82,stat.to_upper(),17,PALE)
		v.label(x,y+113,str(amount),25,WHITE)
		if delta: v.label(x+55,y+112,"%+d"%delta,21,CYAN if delta>0 else v.FIRE)

func draw_dialog(v) -> void:
	var ui=v.ui
	ui.box(0,0,1360,800,Color("#020918d9"))
	if modal=="replace":
		v.frame(Rect2(328,252,704,308),GOLD,NAVY)
		v.label(680,337,"REPLACE BAY %d?"%(selected+1),46,WHITE,1)
		v.detail(680,398,"Your parts stay in the garage. The old setup will be replaced.",19,PALE,1,635)
		ui.button(CANCEL,"CANCEL",380,LINE,WHITE,24)
		ui.button(CONFIRM,"REPLACE",381,GOLD,INK,24)
		return
	v.frame(Rect2(190,96,980,580),CYAN,NAVY)
	v.label(229,157,"RING NAME",34,CYAN)
	v.detail(1134,154,"Leave blank for automatic naming.",19,PALE,2)
	ui.plate(Rect2(222,175,905,67),INK)
	v.label(242,220,draft+"_",36,WHITE)
	v.label(1106,217,"%d / 14"%draft.length(),22,PALE,2)
	for i in CHARS.length(): ui.button(letter(i),CHARS[i],400+i,LINE,WHITE,26)
	for i in 5:
		ui.button(letter(37+i),["SPACE",ui.prompt("DEL","X   DEL"),ui.prompt("CANCEL","B   CANCEL"),"CLEAR",ui.prompt("SAVE NAME","START   SAVE")][i],437+i,CYAN if i==4 else LINE,INK if i==4 else WHITE,23)
