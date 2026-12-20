## Post-campaign dispatch. All wages and route changes belong to Yard.
## This controller only chooses a trip and directs ordinary salvage receipts.
extends RefCounted

const Layout=preload("res://roll_layout.gd")
const DOCK:=Rect2(26,126,287,76)
const LEAVE:=Rect2(1157,11,175,74)
const PARK:=Rect2(961,11,179,74)
const MUTE:=Rect2(874,11,72,74)
const PRIMARY:=Rect2(945,692,390,82)
var crew:=0
var receipt:Dictionary={}
var tuned:=0.0
var pad:=false

func ready(y) -> bool:
	return y.complete() and y.unlocked==17

func card(i:int) -> Rect2:
	return Rect2(88+i%3*271,225+floori(i/3.0)*222,232,206)

func seal(i:int) -> Rect2:
	return Rect2(94+i*112,683,90,90)

func suggested(y) -> int:
	if y.dispatch.active>=0: return y.dispatch.active
	for i in 6:
		if y.dispatch.legs[i]<3: return i
	return 6

func recapture(y,job:int) -> void:
	# A resumed or transferred receipt can't prove this was the first win
	# for its stop. Show the recorded status without replaying an award.
	receipt={}
	if y.tier>=0 or y.pending<0: return
	for i in 6:
		var leg:int=y.dispatch.legs[i]
		if leg<=0 or y.manifests[i].jobs[leg-1]!=job: continue
		if y.dispatch.active==i or (y.dispatch.active<0 and leg==3):
			receipt={"id":i,"leg":leg,"returned":leg==3}
			return

func following(ui) -> void:
	var y=ui.yard
	if not receipt.is_empty() and not receipt.returned and y.dispatch.active==receipt.id \
		and y.dispatch.legs[receipt.id]==receipt.leg and y.trip_job()>=0:
		ui.reset_job(y.trip_job())
	else:
		var show:int=receipt.get("id",-1)
		ui.enter_lot()
		open(ui,show)

func open(ui,selected:=-1,controller:=false) -> void:
	if ui.screen!="lot" or not ready(ui.yard): return
	pad=controller
	ui.set_screen("roll")
	crew=-1
	pick(ui,suggested(ui.yard) if selected<0 else selected)

func pick(ui,i:int) -> void:
	if i==crew or i<0 or i>6 or (i==6 and ui.yard.crews_home()!=6): return
	crew=i
	tuned=ui.t
	silence(ui)
	ui.sound("roll%d"%crew if crew<6 else "radio")
	ui.queue_redraw()

func silence(ui) -> void:
	for v in ui.voices:
		if v.playing and (v.stream==ui.clips.get("radio") or v.stream.resource_path.get_file().begins_with("roll")):
			v.stop()

func can_park(y) -> bool:
	return y.tier<0 and y.dispatch.active==crew

func buttons(y) -> Dictionary:
	var spots:={801:LEAVE,802:PRIMARY,22:MUTE}
	if can_park(y): spots[820+crew]=PARK
	for i in 6:
		spots[810+i]=card(i)
		spots[830+i]=seal(i)
	if y.crews_home()==6: spots[836]=seal(6)
	return spots

func launch(ui) -> void:
	var y=ui.yard
	if crew==6:
		ui.enter_lot()
		if y.line.stage<3: ui.workshop.open(ui)
		elif not y.relay_unlocked(): ui.freight.open(ui)
		else:
			ui.terminus.open(ui,-1,pad)
			if ui.terminus.finale(ui): ui.terminus.home_action(ui)
		return
	if y.dispatch.legs[crew]==3:
		for step in range(1,7):
			var which:=(crew+step)%6
			if y.dispatch.legs[which]<3:
				pick(ui,which)
				return
		pick(ui,6)
		return
	if y.tier>=0:
		ui.pit_view.garage()
		return
	if y.dispatch.active!=crew and not y.start_trip(crew): return
	var job:int=y.trip_job()
	if job>=0:
		ui.reset_job(job)
		ui.sound("toggle")

func activate(ui,id:int) -> void:
	var y=ui.yard
	if id==800:
		open(ui)
		return
	if ui.screen!="roll" or not ready(y) or not buttons(y).has(id): return
	if id==801: ui.enter_lot()
	elif id==802: launch(ui)
	elif id>=830: pick(ui,id-830)
	elif id>=820:
		if y.park_trip(id-820):
			ui.save_profile()
			ui.sound("toggle")
	elif id>=810: pick(ui,id-810)

func input(ui,e:InputEvent) -> bool:
	if e is InputEventMouse:
		pad=false
		return false
	var k:=0
	if e is InputEventKey and e.pressed and not e.echo:
		k=e.keycode
		pad=false
	elif e is InputEventJoypadButton and e.pressed:
		pad=true
		match e.button_index:
			JOY_BUTTON_A,JOY_BUTTON_START: k=KEY_ENTER
			JOY_BUTTON_B,JOY_BUTTON_BACK: k=KEY_ESCAPE
			JOY_BUTTON_X: k=KEY_P
			JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_LEFT_SHOULDER: k=KEY_LEFT
			JOY_BUTTON_DPAD_RIGHT,JOY_BUTTON_RIGHT_SHOULDER: k=KEY_RIGHT
			JOY_BUTTON_DPAD_DOWN: k=KEY_DOWN
			JOY_BUTTON_DPAD_UP: k=KEY_UP
	else: return true
	var total:=7 if ui.yard.crews_home()==6 else 6
	if k>=KEY_1 and k<=KEY_7: pick(ui,k-KEY_1)
	match k:
		KEY_ESCAPE,KEY_L,KEY_R: ui.enter_lot()
		KEY_P:
			if can_park(ui.yard): activate(ui,820+crew)
		KEY_M: ui.activate(22)
		KEY_F2:
			ui.reduced=not ui.reduced
			ui.save_profile()
		KEY_ENTER,KEY_KP_ENTER,KEY_SPACE: activate(ui,802)
		KEY_TAB:
			var direction:=-1 if e is InputEventKey and e.shift_pressed else 1
			pick(ui,posmod(crew+direction,total))
		KEY_LEFT,KEY_RIGHT:
			var d:=-1 if k==KEY_LEFT else 1
			if total==7: pick(ui,posmod(crew+d,7))
			else: pick(ui,crew-crew%3+posmod(crew+d,3))
		KEY_UP,KEY_DOWN:
			if crew==6: pick(ui,4 if k==KEY_UP else 1)
			elif total==7 and crew>=3 and k==KEY_DOWN: pick(ui,6)
			else: pick(ui,(crew+3)%6)
	return true
