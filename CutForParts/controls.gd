## An isolated editor. No gameplay, purchases or file operations during capture.
extends RefCounted

const Map:=preload("res://bindings.gd")
const Layout:=preload("res://controls_layout.gd")
const LEFT:=[[KEY_1,KEY_2,KEY_3,KEY_Q,KEY_W,KEY_E,KEY_A,KEY_D,KEY_Z,KEY_C],
	[KEY_Q,KEY_W,KEY_E,KEY_D,KEY_A],[KEY_Z]]
const RIGHT:=[[KEY_7,KEY_8,KEY_9,KEY_U,KEY_I,KEY_O,KEY_6,KEY_0,KEY_H,KEY_K],
	[KEY_U,KEY_I,KEY_O,KEY_K,KEY_H],[KEY_K]]

var draft:={}
var pad:=false
var capture:=-1
var note:=""
var warning:=false

func groups() -> Array:
	return ["rig","ring","ok"] if pad else ["cut","fight","pick"]

func action(id:int) -> String:
	return groups()[0 if id<540 else (1 if id<547 else 2)]

func index(id:int) -> int:
	return 0 if id==547 else id%10

func optional() -> bool:
	return capture>=0 and Map.DEFAULTS[action(capture)][index(capture)]==-1

func buttons() -> Dictionary:
	return Layout.buttons(self)

func open(ui,on_pad:=false) -> void:
	draft=ui.bindings.live.duplicate(true)
	pad=on_pad
	capture=-1
	warning=ui.bindings.damaged
	note="Could not read local controls. Using defaults." if warning else ""
	ui.set_screen("controls")
	ui.menu_key=530
	ui.sound("toggle")

func leave(ui,apply:bool) -> void:
	if apply and not ui.bindings.apply(ui.preferences_path(),draft):
		note="Could not save controls. Check storage or cancel to keep your previous layout."
		warning=true
		return
	draft={}
	ui.set_screen("office")
	ui.menu_key=512
	ui.office.message="Controls saved on this computer." if apply else ""
	ui.office.warning=false
	ui.sound("toggle")

func cancel(ui) -> void:
	if capture<0: return
	ui.menu_key=capture
	capture=-1
	note=""
	warning=false
	ui.queue_redraw()

func assign(ui,n:int) -> void:
	var group:=action(capture)
	var i:=index(capture)
	var row:Array=draft[group]
	warning=true
	if not Map.allowed(group,i,n):
		if group=="ok": note="Use a shoulder button or a stick click. Back and confirm remain fixed."
		elif group=="ring": note="Try Y, a shoulder, a stick click or D-pad up or down."
		elif pad: note="Use A, a shoulder, a stick click or a D-pad direction."
		else: note="Reserved. Choose a letter, number or numpad digit."
		return
	var old:=row.find(n) if n>=0 else -1
	if old>=0 and old!=i:
		if not Map.allowed(group,old,row[i]):
			note="Used by %s. Change that control first."%Map.NAMES[group][old]
			return
		row[old]=row[i]
		note="Swapped %s and %s. Apply to save."%[Map.NAMES[group][old],Map.NAMES[group][i]]
	else:
		note="%s updated. Apply to save."%Map.NAMES[group][i]
	row[i]=n
	ui.menu_key=capture
	capture=-1
	warning=false
	ui.sound("toggle")

func activate(ui,id:int) -> void:
	if not buttons().has(id): return
	if capture>=0:
		if id==550: cancel(ui)
		elif id==551 and optional(): assign(ui,-1)
		return
	warning=false
	note=""
	if id in [520,521]:
		pad=id==521
		ui.menu_key=530
	elif id>=530 and id<=547:
		capture=id
		ui.menu_key=id
	elif id in [550,554]:
		leave(ui,id==554)
		return
	else:
		var slots:=groups()
		for i in 3:
			var g:String=slots[i]
			var preset:Array=Map.DEFAULTS[g] if id==551 else (LEFT[i] if id==552 else RIGHT[i])
			draft[g]=preset.duplicate()
		note="Default %s restored. Apply to save."%("gamepad" if pad else "keyboard") if id==551 else "One-handed keyboard ready. Apply to save."
		ui.menu_key=554
	ui.sound("toggle")

func move(ui,dir:Vector2) -> void:
	var targets:=buttons()
	var current:int=ui.menu_key
	if current not in targets:
		ui.menu_key=530
		return
	var start:Vector2=targets[current].get_center()
	var best:=INF
	for other in targets:
		var delta:Vector2=targets[other].get_center()-start
		var score:=delta.dot(dir)
		if score<=0: continue
		score+=3*absf(delta.cross(dir))
		if score<best:
			best=score
			ui.menu_key=other

func input(ui,e:InputEvent) -> bool:
	if e is InputEventMouse: return false
	var from_pad:=e is InputEventJoypadButton
	if not from_pad and not e is InputEventKey: return true
	if not e.pressed or (not from_pad and e.echo): return true
	var n:int=e.button_index if from_pad else e.keycode
	if n in ([JOY_BUTTON_B,JOY_BUTTON_BACK] if from_pad else [KEY_ESCAPE]):
		if capture>=0: cancel(ui)
		else: leave(ui,false)
		return true
	if capture>=0:
		var clear:bool=(from_pad and pad and n==JOY_BUTTON_X) or (not from_pad and n==KEY_DELETE)
		if clear and optional(): assign(ui,-1)
		elif pad!=from_pad:
			note="Waiting for a %s. Esc or gamepad B cancels."%("gamepad button" if pad else "keyboard key")
			warning=true
		elif not pad and (e.ctrl_pressed or e.alt_pressed or e.shift_pressed or e.meta_pressed):
			note="Use a single key without modifiers."
			warning=true
		else: assign(ui,n)
		return true
	if from_pad:
		n={JOY_BUTTON_A:KEY_ENTER,JOY_BUTTON_DPAD_LEFT:KEY_LEFT,JOY_BUTTON_DPAD_RIGHT:KEY_RIGHT,
			JOY_BUTTON_DPAD_UP:KEY_UP,JOY_BUTTON_DPAD_DOWN:KEY_DOWN,
			JOY_BUTTON_LEFT_SHOULDER:KEY_PAGEUP,JOY_BUTTON_RIGHT_SHOULDER:KEY_PAGEDOWN}.get(n,-1)
	match n:
		KEY_ENTER,KEY_KP_ENTER,KEY_SPACE:
			if ui.menu_key<0: ui.menu_key=530
			else: activate(ui,ui.menu_key)
		KEY_TAB: ui.advance_menu(-1 if e.shift_pressed else 1)
		KEY_PAGEUP,KEY_PAGEDOWN: activate(ui,520 if n==KEY_PAGEUP else 521)
		KEY_LEFT: move(ui,Vector2.LEFT)
		KEY_RIGHT: move(ui,Vector2.RIGHT)
		KEY_UP: move(ui,Vector2.UP)
		KEY_DOWN: move(ui,Vector2.DOWN)
	return true
