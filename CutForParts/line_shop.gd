## The floor is a view of a settled shift. Reopening or skipping its animation
## never routes a second catch. Only Yard owns material and purchase mutations.
extends RefCounted
const Layout := preload("res://line_layout.gd")
const DOCK := Rect2(475,627,410,64)
const BACK := Rect2(1150,20,186,60)
const MUTE := Rect2(1068,20,66,60)
const RESTORE := Rect2(962,350,356,62)
const FORGE := Rect2(962,696,356,62)
const CATALOGUE := Rect2(962,464,230,52)
const PREV := Rect2(1206,464,52,52)
const NEXT := Rect2(1266,464,52,52)
const CONFIRM := Rect2(696,542,328,64)
const DISMISS := Rect2(336,542,328,64)
const AUTO := Rect2(311,113,326,58)
const DELAY := .24

var page := "workshop"
var selection := 0
var cursor := -1
var focus := -1
var ticket := {}
var delivery := {}
var elapsed := 0.0
var previous_drop := -1
var gate_time := [3.0,3.0]
var pressed := 9.0
var tip := ""
var tip_time := 0.0
var ignore_spend_until := 0.0
var selector_confirmed := false
var auto_cursor := 0
var pad := false
var automatic := false

func slot() -> int:
	return selection%4

func family() -> int:
	return selection>>2

func part_name(ui,index:int) -> String:
	return "%s %s"%[ui.pit_view.pit.families[index>>2].to_upper(),ui.pit_view.SLOTS[index%4].to_upper()]

func missing(y) -> Array:
	var list:=[]
	for i in 28:
		if not y.rack[i%4][i>>2]: list.append(i)
	return list

func suggest(y) -> int:
	var best:=0
	var score:=10000000
	for i in missing(y):
		var q:Dictionary=y.recipe(i%4,i>>2)
		var cost:=maxi(0,q.plate-y.line.stock[0])+maxi(0,q.winding-y.line.stock[1])
		if q.reason=="cash": cost+=40
		if q.reason not in ["cash","ready","stock"]: cost+=100
		# For equally close recipes, finish the family with the most known parts.
		cost*=5
		for row in y.rack:
			if row[i>>2]: cost-=1
		if cost<score:
			best=i
			score=cost
	return best

func open(ui) -> void:
	if ui.yard.pending!=-1: return
	if not ui.yard.expansion:
		ui.open_section("expand")
		ui.notice="Build the conveyor to open your sorting line."
		return
	ui.set_screen("line")
	ignore_spend_until=0.0
	page="workshop"
	pad=false
	selection=suggest(ui.yard)
	ticket={}
	tip=""
	tip_time=0.0
	pressed=9.0
	focus=-1
	gate_time=[3.0,3.0]
	automatic=ui.yard.line.stage>=2
	delivery=ui.yard.delivery.duplicate(true)
	# Consume only the notification. The save already includes all of the gain.
	ui.yard.delivery={}
	elapsed=0.0
	previous_drop=-1
	ui.sound("toggle")

func busy() -> bool:
	return pressed<2.1 or minf(gate_time[0],gate_time[1])<1.5 or (not delivery.is_empty() and elapsed<.9+DELAY*delivery.path.size())

func tick(ui,dt:float) -> bool:
	# Keep audio time and expire notices while the idle press sleeps.
	var paint:bool=not ui.reduced and (pressed<.24 or minf(gate_time[0],gate_time[1])<.56 or (not delivery.is_empty() and elapsed<=DELAY*(delivery.path.size()+1)))
	paint=paint or (tip_time>0 and tip_time<=dt) or (not delivery.is_empty() and elapsed<9 and elapsed+dt>=9)
	elapsed+=dt
	pressed+=dt
	tip_time-=dt
	for i in 2: gate_time[i]+=dt
	if not delivery.is_empty():
		var drop:=mini(floori(elapsed/DELAY)-1,delivery.path.size()-1)
		if drop>previous_drop:
			previous_drop=drop
			if page=="workshop":
				var bin:int=delivery.path[drop]
				ui.sound("binfull" if bin<0 else ["dropplate","dropcoil"][bin])
	ui.set_line_busy(busy())
	return paint

func buttons() -> Dictionary:
	var btn:={701:BACK,22:MUTE}
	match page:
		"catalogue":
			for i in 28: btn[740+i]=tile(i)
		"priority":
			for i in 4: btn[716+i]=Rect2(362,240+i*102,636,92)
		"receipt":
			btn[714]=DISMISS
			btn[715]=CONFIRM
		_:
			for i in 2:
				for j in 3:
					btn[702+i*3+j]=Rect2([68,337,611][j],222+i*162,[269,274,269][j],116)
			btn.merge({708:RESTORE,709:FORGE,710:PREV,711:NEXT,712:CATALOGUE})
			if automatic: btn[713]=AUTO
	return btn

func tile(i:int) -> Rect2:
	return Rect2(68+(i>>2)*176,207+(i%4)*134,168,124)

func explain(ui,reason:String,project:=false) -> String:
	match reason:
		"locked": return "Finish your cup first."
		"model": return "Collect 2 in this family."
		"boss": return "Beat "+ui.pit_view.pit.families[family()]+"."
		"owned": return "Already in the garage."
		"smelter": return "Build the smelter."
		"airship": return "Build the airship."
		"cash": return "Earn more cash."
	if project: return ["Fit a new spine.","Unlock auto sorting.","Get Tin on the lift."][ui.yard.line.stage]
	return "Send to garage." if reason=="ready" else "Route more scrap."

func amount(n:int,bin:int) -> String:
	return str(n)+(" plate" if bin==0 else " winding")+("" if n==1 else "s")

func hint(ui,msg:String) -> void:
	tip=msg
	tip_time=3.5
	ui.sound("toggle")

func route(ui,which:int,bin:int) -> void:
	# An explicit gate command ends a repeated confirm sequence. Keep the
	# separate pointer guard until the tile's double-click window closes.
	selector_confirmed=false
	var y=ui.yard
	focus=which
	if y.tier!=-1:
		hint(ui,"Finish your tournament to change the line.")
		return
	if y.set_gate(which,bin):
		gate_time[which]=0
		ui.save_profile()
		ui.sound(["gateplate","gatecoil"][bin])
		tip_time=0.0

func browse(ui,direction:int) -> void:
	var list:=missing(ui.yard)
	if list.is_empty(): return
	var index:=list.find(selection)
	selection=list[posmod(index+direction,list.size())] if index>=0 else list[0]
	ui.sound("toggle")
	focus=3

func priority(ui,i:int) -> void:
	var y=ui.yard
	var mode:String=["off","balance","project","part"][i]
	if y.tier!=-1:
		hint(ui,"Finish your tournament to change the line.")
		return
	if i==2 and y.line.stage>2:
		hint(ui,"Foreman Tin has all three repairs.")
		return
	if i==3:
		var q:Dictionary=y.recipe(slot(),family())
		if q.reason in ["boss","model","owned","smelter"]:
			hint(ui,explain(ui,q.reason))
			return
	var changed:bool=y.set_auto(mode,slot(),family()) if i==3 else y.set_auto(mode)
	if changed:
		ui.save_profile()
		tip_time=0.0
		gate_time=[0.0,0.0]
	return_to_line(ui,true)

func buy(ui,project:bool) -> void:
	var y=ui.yard
	var q:Dictionary=y.project_quote() if project else y.recipe(slot(),family())
	if q.is_empty():
		hint(ui,"Foreman Tin is on the clock.")
		return
	if not q.ready:
		if q.reason=="stock":
			var missing_stock:=[]
			if q.plate>y.line.stock[0]: missing_stock.append(amount(q.plate-y.line.stock[0],0))
			if q.winding>y.line.stock[1]: missing_stock.append(amount(q.winding-y.line.stock[1],1))
			hint(ui,"Short by "+" and ".join(missing_stock)+".")
		elif q.reason=="cash": hint(ui,"Earn another $%d."%(q.cost-y.cash))
		else: hint(ui,explain(ui,q.reason,project))
		return
	var ok:bool=y.restore_stage(q.stage) if project else y.fabricate(slot(),family())
	if not ok: return
	ui.save_profile()
	automatic=y.line.stage>=2
	page="receipt"
	ticket={"project":project,"cost":q.cost,"plate":q.plate,"winding":q.winding}
	delivery={}
	tip_time=0.0
	pressed=0.0
	ui.sound("tinready" if project and y.line.stage==3 else "stamp")

func return_to_line(ui,confirmed:=false) -> void:
	# Protect the press and switches revealed under an overlapping selector.
	# Returning via A, Space or Enter must not repeat into Fabricate.
	# Back / cancel still permits an immediate deliberate purchase.
	selector_confirmed=confirmed
	if page in ["priority","catalogue"]: ignore_spend_until=ui.t+.4
	if page=="receipt" and not ticket.project: selection=suggest(ui.yard)
	page="workshop"
	ticket={}
	focus=-1
	ui.sound("toggle")

func activate(ui,id:int) -> void:
	if id==700 and ui.screen in ["lot","expand"]:
		open(ui)
		return
	if ui.screen!="line" or not buttons().has(id): return
	if id==701:
		if page=="workshop": ui.enter_lot()
		else: return_to_line(ui)
	elif id>=740:
		selection=id-740
		return_to_line(ui,true)
		focus=3
	elif id in [714,715]:
		if id==715 and not ticket.project:
			ui.pit_view.garage()
			ui.pit_view.slot=slot()
			ui.menu_key=310+family()
		elif id==715: ui.enter_lot()
		else: return_to_line(ui)
	elif id in [716,717,718,719]: priority(ui,id-716)
	elif id==713:
		page="priority"
		var f:Dictionary=ui.yard.foreman
		auto_cursor=["off","balance","project","part"].find(f.mode)
		tip_time=0.0
		ui.sound("toggle")
	elif id==712:
		page="catalogue"
		cursor=selection
		ui.sound("toggle")
	elif id in [710,711]: browse(ui,1 if id==711 else -1)
	elif id in [708,709]: buy(ui,id==708)
	elif id>=702 and id<=707:
		var which:=(id-702)/3
		var dir:=(id-702)%3
		route(ui,which,(1-ui.yard.gate_preview()[which]) if dir==1 else int(dir==2))

func input(ui,e:InputEvent) -> bool:
	if e is InputEventMouse:
		if e is InputEventMouseButton and e.pressed:
			pad=false
			focus=-1
			if ui.t<ignore_spend_until and page=="workshop":
				var id:int=ui.button_id(e.position)
				if id>=702 and id<=709: return true
		return false
	var k:=-1
	if e is InputEventKey and e.pressed and not e.echo:
		k=e.keycode
		pad=false
	elif e is InputEventJoypadButton and e.pressed:
		pad=true
		match e.button_index:
			JOY_BUTTON_B,JOY_BUTTON_BACK: k=KEY_ESCAPE
			JOY_BUTTON_A: k=KEY_SPACE
			JOY_BUTTON_X: k=KEY_X
			JOY_BUTTON_Y: k=KEY_Y
			JOY_BUTTON_LEFT_SHOULDER: k=KEY_BRACKETLEFT
			JOY_BUTTON_RIGHT_SHOULDER: k=KEY_BRACKETRIGHT
			JOY_BUTTON_DPAD_LEFT: k=KEY_LEFT
			JOY_BUTTON_DPAD_RIGHT: k=KEY_RIGHT
			JOY_BUTTON_DPAD_UP: k=KEY_UP
			JOY_BUTTON_DPAD_DOWN: k=KEY_DOWN
			JOY_BUTTON_LEFT_STICK: k=KEY_T
	if k<0: return true
	if k in [KEY_ESCAPE,KEY_F,KEY_L]: activate(ui,701)
	elif k==KEY_M: ui.activate(22)
	elif k==KEY_F2:
		ui.reduced=not ui.reduced
		ui.save_profile()
	elif page=="priority":
		match k:
			KEY_LEFT,KEY_UP: auto_cursor=posmod(auto_cursor-1,4)
			KEY_RIGHT,KEY_DOWN: auto_cursor=(auto_cursor+1)%4
			KEY_ENTER,KEY_KP_ENTER,KEY_SPACE: activate(ui,716+auto_cursor)
			KEY_T: activate(ui,701)
	elif page=="catalogue":
		match k:
			KEY_LEFT,KEY_BRACKETLEFT: cursor=posmod(cursor-4,28)
			KEY_RIGHT,KEY_BRACKETRIGHT: cursor=(cursor+4)%28
			KEY_UP: cursor=(cursor&~3)+posmod(cursor-1,4)
			KEY_DOWN: cursor=(cursor&~3)+(cursor+1)%4
			KEY_ENTER,KEY_KP_ENTER,KEY_SPACE: activate(ui,740+cursor)
			KEY_X: activate(ui,701)
	elif page=="receipt":
		if k in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]: activate(ui,715)
	else:
		if selector_confirmed and ui.t<ignore_spend_until and k in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]:
			return true
		match k:
			KEY_X: activate(ui,712)
			KEY_T: activate(ui,713)
			KEY_1,KEY_2: activate(ui,703+(k-KEY_1)*3)
			KEY_Y: activate(ui,708)
			KEY_UP,KEY_DOWN,KEY_TAB:
				focus=(1 if k==KEY_UP else 0) if focus<0 else posmod(focus+(-1 if k==KEY_UP else 1),4)
			KEY_LEFT,KEY_RIGHT:
				if focus in [0,1]: route(ui,focus,int(k==KEY_RIGHT))
				else: browse(ui,1 if k==KEY_RIGHT else -1)
			KEY_BRACKETLEFT,KEY_BRACKETRIGHT: browse(ui,1 if k==KEY_BRACKETRIGHT else -1)
			KEY_ENTER,KEY_KP_ENTER: activate(ui,709)
			KEY_SPACE: activate(ui,[703,706,708,709][focus])
	return true
