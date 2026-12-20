## Device-local preferences. Never pass raw remapped events into other screens.
extends RefCounted

const SUFFIX:=".controls"
const DEFAULTS:={
	"cut":[KEY_1,KEY_2,KEY_3,KEY_4,KEY_5,KEY_6,KEY_Q,KEY_E,KEY_A,KEY_D],
	"fight":[KEY_1,KEY_2,KEY_3,KEY_4,KEY_T],
	"pick":[-1],
	"rig":[JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_RIGHT,JOY_BUTTON_A,
		JOY_BUTTON_DPAD_UP,JOY_BUTTON_DPAD_DOWN,JOY_BUTTON_LEFT_SHOULDER,JOY_BUTTON_RIGHT_SHOULDER],
	"ring":[-1,-1,-1,-1,JOY_BUTTON_LEFT_SHOULDER,JOY_BUTTON_RIGHT_SHOULDER],
	"ok":[-1]
}
const NAMES:={
	"cut":["Left claw","Left arm","Head","Motor","Right arm","Right claw","Flip left","Flip right","Pull left","Pull right"],
	"rig":["Previous joint","Next joint","Cut joint","Flip left","Flip right","Pull left","Pull right"],
	"fight":["Jab","Smash","Guard","Overdrive","Aim next"],
	"ring":["Jab","Smash","Guard","Overdrive","Aim back","Aim next"],
	"pick":["Extra confirm"],"ok":["Extra confirm"]
}
# Standard Godot / SDL positions. Never rely on a manufacturer's pad artwork.
const PAD:={JOY_BUTTON_A:"A",JOY_BUTTON_Y:"Y",JOY_BUTTON_LEFT_SHOULDER:"LB",
	JOY_BUTTON_RIGHT_SHOULDER:"RB",JOY_BUTTON_LEFT_STICK:"L3",JOY_BUTTON_RIGHT_STICK:"R3",
	JOY_BUTTON_DPAD_LEFT:"LEFT",JOY_BUTTON_DPAD_RIGHT:"RIGHT",JOY_BUTTON_DPAD_UP:"UP",JOY_BUTTON_DPAD_DOWN:"DOWN"}
const SAFE_MENUS:=["manual","result","orders","pit_pause","pit_result"]
var live:=DEFAULTS.duplicate(true)
var damaged:=false

static func allowed(group:String,i:int,n:int) -> bool:
	if n==-1: return DEFAULTS[group][i]==-1
	match group:
		"rig": return n in PAD and n!=JOY_BUTTON_Y # Retry
		"ring": return n in PAD and n not in [JOY_BUTTON_A,JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_RIGHT]
		"ok": return n in [JOY_BUTTON_LEFT_STICK,JOY_BUTTON_RIGHT_STICK,JOY_BUTTON_LEFT_SHOULDER,JOY_BUTTON_RIGHT_SHOULDER]
	if not ((n>=KEY_A and n<=KEY_Z) or (n>=KEY_0 and n<=KEY_9) or (n>=KEY_KP_0 and n<=KEY_KP_9)):
		return n==KEY_SPACE and group=="cut"
	if group=="fight": return n not in [KEY_C,KEY_G,KEY_R,KEY_F,KEY_M,KEY_P]
	if n in [KEY_G,KEY_J,KEY_L,KEY_M,KEY_N,KEY_P,KEY_R,KEY_Y]: return false
	return group=="cut" or n not in [KEY_C,KEY_H,KEY_I,KEY_S]

static func valid(values:Dictionary) -> bool:
	for group in DEFAULTS:
		var row=values.get(group)
		if not row is Array or row.size()!=DEFAULTS[group].size(): return false
		for i in row.size():
			var n=row[i]
			if not n is int or not allowed(group,i,n): return false
			if n>=0 and row.count(n)>1: return false
	return true

func restore(path:String) -> void:
	live=DEFAULTS.duplicate(true)
	var file:=path+SUFFIX
	damaged=FileAccess.file_exists(file)
	if not damaged: return
	var reader:=FileAccess.open(file,FileAccess.READ)
	if not reader or reader.get_length()>4096: return
	var data:=JSON.new()
	if data.parse(reader.get_as_text())!=OK or not data.data is Dictionary: return
	var values:Dictionary=data.data
	if values.get("version")!=1: return
	for group in DEFAULTS:
		var row=values.get(group)
		if not row is Array: return
		for i in row.size():
			if not row[i] is float or row[i]<-1 or row[i]>KEY_KP_9 or row[i]!=floor(row[i]): return
			row[i]=int(row[i])
	if valid(values):
		for group in DEFAULTS: live[group]=values[group]
		damaged=false

func apply(path:String,values:Dictionary) -> bool:
	if not valid(values): return false
	var file:=ProjectSettings.globalize_path(path+SUFFIX)
	var temp:=file+".tmp"
	var data:=values.duplicate(true)
	data["version"]=1
	var writer:=FileAccess.open(temp,FileAccess.WRITE)
	if not writer: return false
	writer.store_string(JSON.stringify(data))
	writer.flush()
	var ok:=writer.get_error()==OK
	writer.close()
	if not ok or DirAccess.rename_absolute(temp,file)!=OK:
		DirAccess.remove_absolute(temp)
		return false
	live=values.duplicate(true)
	damaged=false
	return true

static func caption(group:String,n:int) -> String:
	if n<0: return "—"
	if group in ["rig","ring","ok"]: return PAD[n]
	if n>=KEY_KP_0 and n<=KEY_KP_9: return "N%d"%(n-KEY_KP_0)
	if n==KEY_SPACE: return "SPC"
	return String.chr(n)

func tag(group:String,i:int) -> String:
	return caption(group,live[group][i])

func aim_hint(pad:=false) -> String:
	if pad: return "AIM    /    %s   %s"%[tag("ring",4),tag("ring",5)]
	return "AIM    /    %s    •    %s    %s"%[tag("fight",4),tag("ring",4),tag("ring",5)]

func flips() -> String:
	return "%s or %s"%[tag("cut",6),tag("cut",7)]

func hint(tag_name:String,fallback:String,pad:=false) -> String:
	if pad:
		if tag_name=="motor": return "%s twice to cut the motor. %s pulls left."%[tag("rig",2),tag("rig",5)]
		if tag_name=="hunt": return "Cut both arms. Bank the exposed motor."
		return fallback
	if live.cut!=DEFAULTS.cut:
		if tag_name=="motor": return "Cut the motor with %s. Pull left with %s."%[tag("cut",3),tag("cut",8)]
		if tag_name=="hunt": return "Cut %s, then %s. Bank the exposed motor."%[tag("cut",1),tag("cut",4)]
	return fallback

func dispatch(ui,e:InputEvent) -> bool:
	var pad:=e is InputEventJoypadButton
	if not pad and not e is InputEventKey: return false
	if not e.pressed or (not pad and (e.echo or e.ctrl_pressed or e.alt_pressed or e.meta_pressed)): return false
	var k:int=e.button_index if pad else e.keycode
	if k<0: return false
	if ui.screen=="play":
		var i:int=live["rig" if pad else "cut"].find(k)
		if i<0: return false
		if not pad: ui.activate(i if i<8 else i+2)
		elif i<2:
			if ui.focus<0 and i==0: ui.focus=0
			ui.advance_focus(-1 if i==0 else 1)
		elif i==2:
			if ui.focus<0:
				ui.focus=2
				ui.advance_focus(1)
			else: ui.activate(ui.focus)
		else: ui.activate([6,7,10,11][i-3])
		return true
	if ui.screen=="arena":
		var i:int=live["ring" if pad else "fight"].find(k)
		if i<0: return false
		var arena=ui.pit_view
		if i<4: arena.hit(330+i)
		else: arena.aim(1+posmod(arena.pit.target-1+(-1 if pad and i==4 else 1),3))
		return true
	if ui.screen in SAFE_MENUS and k==live["ok" if pad else "pick"][0]:
		if ui.menu_key<0: ui.advance_menu(1)
		elif ui.open_buttons().has(ui.menu_key): ui.activate(ui.menu_key)
		return true
	return false
