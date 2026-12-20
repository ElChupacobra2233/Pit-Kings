## Main controls keep the same hit regions for mouse, keyboard and controller.
extends RefCounted
const NAVY:=Color("#091b2b")
const PANEL:=Color("#112a40")
const EDGE:=Color("#3c5976")
const RECTS:={
	501:Rect2(252,62,314,68),502:Rect2(580,62,306,68),503:Rect2(900,62,208,68),
	504:Rect2(280,391,800,80),
	505:Rect2(252,158,276,69),512:Rect2(542,158,276,69),506:Rect2(832,158,276,69),
	507:Rect2(280,439,392,82),508:Rect2(688,439,392,82),
	509:Rect2(252,617,420,85),510:Rect2(688,617,420,85),
	511:Rect2(280,541,800,57)
}

static func controls(o) -> Dictionary:
	var ids:Array=[509,510] if o.staged else ([505,512,506,507,508] if o.options else [504])
	if not o.staged:
		if o.options and o.previous: ids.append(511)
		if o.store and o.store.newer:
			ids.erase(508)
			ids.erase(511)
		ids.append_array([501,502,503])
	var result:={}
	for id in ids: result[id]=RECTS[id]
	return result

static func _frame(ui,r:Rect2) -> void:
	ui.plate(r,EDGE,13)
	ui.plate(r.grow(-2),PANEL,12)

static func _button(ui,id:int,caption:String,color:Color=Color.TRANSPARENT,size:=29) -> void:
	var active:bool=color.a>0
	ui.button(RECTS[id],caption,id,color if active else ui.STEEL,ui.INK if active else ui.SNOW,size)

static func draw(ui,o) -> void:
	ui.draw_lot()
	ui.box(0,0,1360,800,Color("#030b18d8"))
	ui.plate(Rect2(222,22,916,756),EDGE,21)
	ui.plate(Rect2(225,25,910,750),NAVY,20)
	for i in 41:
		var a:=Vector2(243+i*21,31)
		ui.draw_colored_polygon(PackedVector2Array([a,a+Vector2(11,0),a+Vector2(4,9),a+Vector2(-7,9)]),ui.GOLD)
	if o.staged:
		_compare(ui,o)
		return
	_button(ui,501,ui.prompt("JOURNAL    /    I","LB    /    JOURNAL"),ui.AQUA if not o.options else Color.TRANSPARENT)
	_button(ui,502,ui.prompt("OPTIONS    /    O","RB    /    OPTIONS"),ui.AQUA if o.options else Color.TRANSPARENT)
	_button(ui,503,ui.prompt("ESC    BACK","B    BACK"))
	if o.options: _options(ui,o)
	else: _journal(ui,o)
	var note:String=o.message
	var color:Color=ui.RED if o.warning else ui.FOG
	if not note:
		if not ui.storage_ok:
			color=ui.RED
			note=ui.profile_store.warning() if ui.profile_store.newer else "Saving unavailable. Export a copy before quitting."
		else: note="Progress saves on this computer." if o.options else ui.prompt("K or Y   Radio     /     F or X   Sorting line","Y   Radio     /     X   Sorting line")
		if ui.storage_ok and not o.options and ui.terminus.ready(ui.yard):
			note+=ui.prompt("     /     T   Last Freight","     /     R3   Last Freight")
	ui.text(680,697,note,21,color,ui.UI,1,830)
	ui.text(680,743,ui.prompt("Tab or D-pad to choose    /    Enter or A to select","D-pad to choose    /    A to select"),19,ui.FOG,ui.UI,1,877)

static func _journal(ui,o) -> void:
	var card:Dictionary=o.journal.page(ui)
	_frame(ui,Rect2(252,158,856,340))
	ui.text(286,204,card.index,24,ui.AQUA,ui.TITLE,0,562)
	ui.text(284,269,card.title,58,ui.SNOW,ui.TITLE,0,560)
	ui.text(287,314,card.goal,23,ui.SNOW,ui.UI,0,569)
	ui.text(287,354,card.hint,23,ui.SNOW,ui.UI,0,569)
	var center:=Vector2(976,273)
	for i in 7: ui.draw_circle(center,56+i*8,Color(ui.GOLD,.026),true,-1,true)
	var key:String=card.art
	if key.begins_with("f"):
		ui.pit_view.part_thumb(3 if key.ends_with("claw") else 0,int(key[1]),center,172)
	else:
		if key=="motor": key="robot_motor"
		var art:Texture2D=ui.sprites[key]
		var dims:=art.get_size()
		dims*=172/maxf(dims.x,dims.y)
		ui.draw_texture_rect(art,Rect2(center-dims*.5,dims),false)
	_button(ui,504,card.action+"    ›",ui.GOLD,32)
	var counts:Array=o.journal.totals(ui.yard,ui.pit_view.belts.rules)
	for i in 4:
		var x:=359+214*i
		if i: ui.box(x-106,534,2,94,EDGE)
		ui.text(x,563,["JOBS","TOWN","PARTS","BELTS"][i],22,ui.FOG,ui.TITLE,1)
		ui.text(x,622,"%d / %d"%[counts[i],[18,6,28,3][i]],45,ui.SNOW,ui.TITLE,1)

static func _options(ui,o) -> void:
	_button(ui,505,ui.prompt("M    SOUND    /    ","SOUND    /    ")+("OFF" if ui.muted else "ON"),Color.TRANSPARENT,24)
	_button(ui,512,ui.prompt("C   CONTROLS   /   PAD X","X    CONTROLS"),Color.TRANSPARENT,24)
	_button(ui,506,ui.prompt("F2    MOTION    /    ","MOTION    /    ")+("LOW" if ui.reduced else "FULL"),Color.TRANSPARENT,24)
	_frame(ui,Rect2(252,253,856,376))
	if ui.profile_store.newer:
		ui.text(281,316,"NEWER SAVE PROTECTED",43,ui.GOLD,ui.TITLE)
		ui.text(282,362,"Open a newer build to resume your latest progress.",23,ui.SNOW)
		ui.text(282,401,"Export copies only the yard open in this session.",23,ui.SNOW)
		_button(ui,507,"EXPORT COPY",ui.GOLD)
		ui.text(884,490,"IMPORT LOCKED",26,ui.FOG,ui.TITLE,1)
		ui.text(680,580,"Autosave and Undo are disabled in this session.",20,ui.FOG,ui.UI,1)
		return
	ui.text(281,316,"PORTABLE SAVE",43,ui.AQUA,ui.TITLE)
	ui.text(282,362,"Export a copy for another computer or browser.",23,ui.SNOW)
	ui.text(282,401,"Import a file to compare it with your current game.",23,ui.SNOW)
	_button(ui,507,"EXPORT COPY",ui.GOLD)
	_button(ui,508,"IMPORT FILE")
	if o.previous: _button(ui,511,"UNDO LAST IMPORT",Color.TRANSPARENT,23)
	else: ui.text(680,580,"The file holds your yard, fighter builds, belts and replays.",20,ui.FOG,ui.UI,1)

static func _sorting(ui,d:Dictionary,x:int) -> void:
	ui.box(x-178,462,356,2,EDGE)
	if not d.expansion:
		ui.text(x,518,"Conveyor offline",22,ui.FOG,ui.UI,1)
		return
	var a:Dictionary=d.foreman
	var g:Array=d.line.gates
	var mode:String="Claw to %s    /    Head to %s"%["winding" if g[0] else "plate","winding" if g[1] else "plate"]
	if a.mode=="balance": mode="Auto    /    Balance"
	elif a.mode=="project": mode="Auto    /    Airlift"
	elif a.mode=="part": mode="Auto    /    "+ui.workshop.part_name(ui,4*int(a.family)+int(a.slot))
	var stock:Array=d.line.stock
	var totals:String="%s   ·   %s   ·   Tin %d/3"%[ui.workshop.amount(stock[0],0),ui.workshop.amount(stock[1],1),d.line.stage]
	ui.text(x,497,totals,21,ui.SNOW,ui.UI,1,376)
	ui.text(x,534,mode,19,ui.FOG,ui.UI,1,376)

static func _compare(ui,o) -> void:
	ui.text(680,112,"UNDO LAST IMPORT?" if o.undo else "REPLACE YOUR SAVE?",52,ui.SNOW,ui.TITLE,1)
	ui.text(680,154,"Controls, sound and motion stay on this computer.",20,ui.FOG,ui.UI,1)
	for i in 2:
		var x:=458+i*444
		var d:Dictionary=o.staged.get_value("iron","yard") if i else ui.yard.dump()
		var fighter:String=d.callsign if d.callsign else ui.pit_view.auto_name(d.fit)
		var parts:=0
		for row in d.rack: parts+=row.count(true)
		_frame(ui,Rect2(x-206,178,412,380))
		var tag:String=("PREVIOUS" if o.undo else "FROM FILE") if i else "CURRENT"
		ui.text(x,213,tag,24,ui.AQUA if i else ui.GOLD,ui.TITLE,1)
		ui.text(x,257,fighter,41,ui.SNOW,ui.TITLE,1,373)
		var builds:=0
		for bay in d.builds:
			if bay.has("fit"): builds+=1
		var coat:String=ui.pit_view.roster.enamel.coats[d.paint].name
		var note:String=coat+"   /   "+str(builds)+(" build" if builds==1 else " builds")
		ui.text(x,297,note,20,ui.FOG,ui.UI,1,378)
		ui.text(x,347,"$%d"%d.cash,40,ui.SNOW,ui.TITLE,1,370)
		ui.text(x,396,"%d / 18 jobs     ·     %d / 28 parts"%[d.cleared.count(true),parts],21,ui.SNOW,ui.UI,1,378)
		var cups:int=d.cups[0]+d.cups[1]+d.cups[2]
		var detail:String="%s   /   Bout %d"%[ui.pit_view.pit.cups[d.tier].name,d.bout+1] if d.tier>=0 else ("1 cup won" if cups==1 else "%d cups won"%cups)
		if d.pending>=0: detail="Unclaimed relic"
		ui.text(x,437,detail,23,ui.FOG,ui.UI,1,376)
		_sorting(ui,d,x)
	ui.text(680,595,"This replaces your progress. You can undo it in Options.",22,ui.SNOW,ui.UI,1,856)
	_button(ui,509,"KEEP CURRENT",ui.AQUA)
	_button(ui,510,"REPLACE SAVE")
