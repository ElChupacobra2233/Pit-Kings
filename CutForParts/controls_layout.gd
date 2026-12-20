## Shared draw and hit geometry for the control bench.
extends RefCounted

const EDGE:=Color("#35536a")
const INSET:=Color("#081a2b")
const TRAY:=Color("#132d45")
const COL:=548
const GAP:=43

static func button_rect(id:int) -> Rect2:
	match id:
		520,521: return Rect2(711+264*(id-520),46,250,59)
		547: return Rect2(694,510,COL,37)
		550,551,552,553,554: return Rect2(118+227*(id-550),680,216,62)
	return Rect2(118 if id<540 else 694,176+(id%10)*GAP,COL,37)

static func buttons(c) -> Dictionary:
	var ids:Array=[550] if c.capture>=0 else [520,521]
	if c.capture<0:
		ids.append_array(range(530,537 if c.pad else 540))
		ids.append_array(range(540,546 if c.pad else 545))
		ids.append_array([547,550,551])
		if not c.pad: ids.append_array([552,553])
		ids.append(554)
	elif c.optional(): ids.append(551)
	var result:={}
	for id in ids: result[id]=button_rect(id)
	return result

static func _row(ui,c,id:int) -> void:
	var r:=button_rect(id)
	var group:String=c.action(id)
	var i:int=c.index(id)
	var here:bool=c.capture==id
	var focused:bool=here or (c.capture<0 and ui.active(id))
	var value:int=c.draft[group][i]
	var edited:bool=value!=ui.bindings.live[group][i]
	var caption:String="PRESS NOW" if here else c.Map.caption(group,value)
	var ink:Color=ui.GOLD if here or edited else ui.AQUA
	ui.plate(r,Color("#275274") if focused else TRAY,5)
	if here or ui.menu_key==id: ui.draw_rect(r.grow(1),ui.GOLD if here else ui.SNOW,false,2)
	ui.text(r.position.x+18,r.position.y+26,c.Map.NAMES[group][i],21,ui.SNOW,ui.UI)
	var key:=Rect2(r.end.x-139,r.position.y+3,135,31)
	ui.plate(key,ink if here else ui.INK,5)
	ui.text(key.get_center().x,key.position.y+23,caption,21,ui.INK if here else ink,ui.TITLE,1,125)

static func draw(ui,c) -> void:
	ui.draw_lot()
	ui.box(0,0,1360,800,Color("#03111fd9"))
	ui.plate(Rect2(82,15,1196,770),EDGE,24)
	ui.plate(Rect2(85,18,1190,764),INSET,22)
	ui.text(118,91,"CONTROLS",56,ui.SNOW,ui.TITLE)
	ui.text(403,86,"LOCAL SETTINGS",21,ui.GOLD,ui.TITLE)
	for i in 2:
		var on:bool=i==int(c.pad)
		ui.button(button_rect(520+i),["KEYBOARD","GAMEPAD"][i],520+i,ui.AQUA if on else ui.STEEL,ui.INK if on else ui.SNOW,26)
	ui.text(118,153,"SALVAGE",29,ui.AQUA,ui.TITLE)
	ui.text(694,153,"PIT KINGS",29,ui.AQUA,ui.TITLE)
	ui.text(694,490,"PAUSE   /   RESULTS   /   ORDERS",24,ui.AQUA,ui.TITLE)
	for i in (7 if c.pad else 10): _row(ui,c,530+i)
	for i in (6 if c.pad else 5): _row(ui,c,540+i)
	_row(ui,c,547)
	if c.pad:
		ui.text(118,520,"PAD POSITIONS",23,ui.AQUA,ui.TITLE)
		ui.text(118,556,"A bottom   ·   B right   ·   X left   ·   Y top   ·   View = Select",20,ui.SNOW,ui.UI,0,543)
		ui.text(118,589,"LB / RB shoulders   ·   L3 / R3 stick clicks",20,ui.FOG)
	else:
		ui.text(694,422,"N0–N9 use the numpad. SPC means Space.",19,ui.FOG)
	ui.text(694,585,"Select first. "+("A always confirms." if c.pad else "Enter always confirms."),19,ui.FOG)
	ui.box(118,610,1124,2,EDGE)
	var hint:String=c.note
	if not hint and c.capture>=0: hint="Press a %s for %s. Esc or gamepad B cancels."%["pad button" if c.pad else "key",c.Map.NAMES[c.action(c.capture)][c.index(c.capture)]]
	if not hint:
		hint="D-pad to move. A to change. LB / RB switch tabs. Start still pauses." if c.pad else "Click a row or use arrows and Enter. A shared key swaps actions."
	ui.text(680,650,hint,22,ui.GOLD if c.warning else ui.SNOW,ui.UI,1,1100)
	if c.pad and c.capture<0:
		ui.text(790,701,"In the ring, use left or right",19,ui.FOG,ui.UI,1,418)
		ui.text(790,730,"and A to choose any move.",19,ui.FOG,ui.UI,1,418)
	var labels:=["CANCEL","DEFAULTS","LEFT HAND","RIGHT HAND","APPLY"]
	if c.capture>=0: labels[1]="X   CLEAR" if c.pad else "DEL   CLEAR"
	for id in buttons(c):
		if id<550: continue
		ui.button(button_rect(id),labels[id-550],id,ui.GOLD if id==554 else ui.STEEL,ui.INK if id==554 else ui.SNOW,24)
