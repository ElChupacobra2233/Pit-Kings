## Contents overlay for the original 900 x 672 conveyor illustration.
extends RefCounted

const FLOOR := preload("res://art/line_shop.png")
const COLD := Color("#70e4ff")
const WARM := Color("#ff9945")
const HULL := Color("#142b42")
const RIM := Color("#476782")
const DARK := Color("#081a2b")
const FIRE := Color("#ff9774")
const BIN := ["PLATES","WINDINGS"]
const ICON := ["line_plate","line_winding"]
const COLOR := [COLD,WARM]
const ON := Color("#e5faff")

static func frame(ui,r:Rect2,color:Color=RIM,surface:Color=HULL) -> void:
	ui.plate(Rect2(r.position+Vector2(0,5),r.size),ui.INK,15)
	ui.plate(r,color,15)
	ui.plate(r.grow(-2),surface,14)

static func dock(ui,f) -> void:
	var r:Rect2=f.DOCK
	var y=ui.yard
	frame(ui,r,ui.SNOW if ui.active(700) else RIM,ui.STEEL if ui.active(700) else DARK)
	ui.text(496,669,ui.prompt("F    SORTING LINE","L3  ›  X    LINE"),25,ui.GOLD,ui.TITLE,0,147)
	for i in 2:
		var x:=684+i*108
		ui.icon(ICON[i],Vector2(x,658),48)
		ui.text(x+26,669,str(y.line.stock[i]),28,ui.SNOW,ui.TITLE)
		if not y.delivery.is_empty() and y.delivery.gain[i]:
			ui.text(x+58,667,"+%d"%y.delivery.gain[i],19,COLOR[i],ui.TITLE)
		elif y.line.stock[i]==y.line_cap():
			ui.box(x+23,677,32,3,COLOR[i])

static func tin(ui,stage:int,center:Vector2,size:float) -> void:
	ui.icon("foreman0" if stage==0 else "foreman",center,size)
	if stage in [1,2]: ui.icon("foreman%d"%stage,center,size)

static func status(ui,f) -> String:
	var y=ui.yard
	if f.tip_time>0: return f.tip
	if f.page=="catalogue": return "Choose a blueprint to see what it needs."
	if f.page=="priority": return "Tin routes mixed parts as they arrive."
	if f.page=="receipt": return "Stock updated. Your progress is saved." if ui.storage_ok else "Stock updated for this session."
	if y.tier>=0: return "Finish your tournament to change the line."
	if not f.delivery.is_empty() and f.elapsed<9:
		var d:Dictionary=f.delivery
		var message:="Last shift    +%s   /   +%s"%[f.amount(d.gain[0],0),f.amount(d.gain[1],1)]
		if d.full: message+="   /   %d lost to full bins"%d.full
		return message
	if y.foreman.mode!="off": return "Predicted routes. Moving a gate turns auto off."
	if y.line.stock.has(y.line_cap()): return "Full bin. Spend stock before the next shift."
	if ui.pad_mode: return "Up or down picks a gate. Left or right routes it."
	return "Set the gates, then win a shift to fill your bins."

static func header(ui,f) -> void:
	for i in 3:
		var p:=Vector2(24+i*13,70)
		ui.draw_line(p,p+Vector2(13,-40),ui.GOLD,7,true)
	ui.text(82,72,"SORTING LINE",53,ui.SNOW,ui.TITLE,0,286)
	ui.box(380,31,2,44,RIM)
	ui.text(405,60,status(ui,f),21,ui.GOLD if f.tip_time>0 else ui.FOG,ui.UI,0,458)
	ui.text(1041,67,"$%d"%ui.yard.cash,44,ui.GOLD,ui.TITLE,2,162)
	ui.button(f.MUTE,ui.prompt("M","ON") if not ui.muted else "OFF",22,ui.STEEL,ui.SNOW,23)
	ui.button(f.BACK,("B" if ui.pad_mode else "ESC")+("    YARD" if f.page=="workshop" else "    BACK"),701,ui.STEEL,ui.SNOW,23)

static func gate(ui,f,which:int,bin:int) -> void:
	var y:=280+which*162
	var t:float=2 if ui.reduced else f.gate_time[which]
	var phase:=clampf(t/.18,0.0,1.0)
	var offset:=(62*pow(1-phase,3)-7*sin(PI*phase))*(1 if bin==0 else -1)
	var highlighted:bool=f.focus==which
	for j in 3:
		if ui.active(702+which*3+j): highlighted=true
	for i in 2:
		var x:=121+706*i
		var col:Color=COLOR[i]
		if bin==i:
			if t<.55:
				var power:=1-t/.55
				ui.draw_circle(Vector2(x,y),33+27*power,Color(col,power*.28),true,-1,true)
				for u in ([391] if which else [224,244,264,391]):
					var a:=maxf(0,1-absf((t-(u-(y-104))/970.0-.11)/.09))
					if a>0:
						var p:=Vector2(x,u+117)
						ui.draw_polyline(PackedVector2Array([p+Vector2(-17,-9),p,p+Vector2(17,-9)]),Color(ON,a),4,true)
			ui.draw_arc(Vector2(x,y),32,0,TAU,48,col,3,true)
		ui.draw_texture_rect(ui.sprites[ICON[i]],Rect2(x-25,y-25,50,50),false,Color.WHITE if bin==i else Color(1,1,1,.25))
	var paddle:=Rect2((611 if bin else 157)+offset,y-48,-180 if bin else 180,96)
	ui.draw_texture_rect(ui.sprites.line_gate,paddle,false)
	var r:=Rect2(337,y-47,274,94)
	ui.plate(r.grow(7),ui.INK)
	ui.plate(r,ui.SNOW if highlighted else COLOR[bin])
	ui.plate(r.grow(-3),ui.STEEL if highlighted else HULL)
	ui.plate(Rect2(349,y-25,40,50),RIM)
	ui.plate(Rect2(351,y-23,36,46),DARK)
	ui.text(369,y+12,"A" if ui.pad_mode and f.focus==which else str(which+1),32,ui.SNOW,ui.TITLE,1)
	ui.icon("robot_head" if which else "robot_claw",Vector2(437,y),76)
	ui.text(485,y-1,"HEADS" if which else "CLAWS",32,ui.SNOW,ui.TITLE)
	ui.text(485,y+30,BIN[bin],24,COLOR[bin],ui.TITLE,0,120)

static func bin_draw(ui,f,i:int) -> void:
	var y=ui.yard
	var x:=235+478*i
	var stock:int=y.line.stock[i]
	var cap:int=y.line_cap()
	var col:Color=COLOR[i]
	var pulse:=0.0
	if not ui.reduced and f.previous_drop>=0 and not f.delivery.is_empty() and f.delivery.path[f.previous_drop]==i:
		pulse=maxf(0,1-(f.elapsed-f.DELAY*(1+f.previous_drop))/.24)
	ui.icon("robot_motor" if i else "robot_arm",Vector2(x-112,539),47)
	ui.text(x-57,551,"MOTORS" if i else "ARMS",29,ui.SNOW,ui.TITLE)
	ui.text(x+126,549,"FIXED",23,col,ui.TITLE,2)
	if pulse>0: ui.draw_circle(Vector2(x-92,653),46+8*pulse,Color(col,pulse*.28),true,-1,true)
	ui.icon(ICON[i],Vector2(x-92,653),96+pulse*9)
	ui.text(x+41,638,BIN[i],30,col,ui.TITLE,1,160)
	ui.text(x+41,680,"%d  /  %d"%[stock,cap],37,ui.SNOW,ui.TITLE,1)
	for j in cap:
		var step:=244.0/cap
		ui.box(round(x-122+step*j),700,round(step)-2,11,col if j<stock else ui.STEEL)

static func priority_name(ui,f) -> String:
	var a:Dictionary=ui.yard.foreman
	match a.mode:
		"part": return "AUTO   /   "+f.part_name(ui,4*a.family+a.slot)
		"project": return "AUTO   /   AIRLIFT"
		"balance": return "AUTO   /   BALANCE"
	return "MANUAL   /   AUTO SETUP"

static func costs(ui,q:Dictionary) -> void:
	for i in 2:
		var x:=1118+i*102
		var n:int=q.plate if i==0 else q.winding
		var have:bool=ui.yard.line.stock[i]>=n
		var r:=Rect2(x,274,94,53)
		ui.plate(r,RIM if have else FIRE)
		ui.plate(r.grow(-2),DARK)
		ui.icon(ICON[i],Vector2(x+25,300),45)
		ui.text(x+68,312,str(n),32,ui.SNOW if have else FIRE,ui.TITLE,1)

static func card(ui,f,is_part:bool) -> void:
	var y=ui.yard
	var stage:int=y.line.stage
	var tint:Color=ui.GOLD if is_part else ui.AQUA
	var all:bool=f.missing(y).is_empty()
	var q:Dictionary=y.recipe(f.slot(),f.family()) if is_part else y.project_quote()
	var complete:bool=all if is_part else stage==3
	var focus:bool=f.focus==(3 if is_part else 2)
	var dy:=346 if is_part else 0
	ui.draw_set_transform(Vector2(0,dy))
	frame(ui,Rect2(944,104,392,326),ui.SNOW if focus else RIM)
	ui.box(963,177,354,2,RIM)
	ui.box(963,104,354,4,tint)
	var center:=Vector2(1033,257)
	if is_part:
		ui.button(Rect2(962,118,230,52),"X    BLUEPRINTS",712,ui.STEEL,tint,26)
		ui.button(Rect2(1206,118,52,52),ui.prompt("<","LB"),710,ui.STEEL,ui.SNOW,24 if ui.pad_mode else 32)
		ui.button(Rect2(1266,118,52,52),ui.prompt(">","RB"),711,ui.STEEL,ui.SNOW,24 if ui.pad_mode else 32)
		ui.draw_circle(center,70,DARK,true,-1,true)
		ui.draw_arc(center,69,0,TAU,64,RIM,3,true)
		ui.pit_view.part_thumb(f.slot(),f.family(),center,119)
	else:
		ui.text(963,156,"FOREMAN TIN",34,tint,ui.TITLE)
		for j in 3: ui.box(1195+j*18,132,12,24,tint if j<stage else RIM)
		ui.text(1316,155,"%d / 3"%stage,28,ui.SNOW,ui.TITLE,2)
		tin(ui,stage,center,150)
	var title:String=f.part_name(ui,f.selection) if is_part else ("ON DUTY" if complete else q.name.to_upper())
	ui.text(1215,221,title,32,ui.SNOW,ui.TITLE,1,201)
	if complete:
		ui.text(1215,267,"Every part is" if is_part else "Repairs complete.",20,ui.FOG,ui.UI,1,195)
		ui.text(1215,296,"in the garage." if is_part else "Ready for a shift.",20,ui.FOG,ui.UI,1,195)
	else:
		ui.text(1215,251,f.explain(ui,q.reason,not is_part),18,ui.FOG,ui.UI,1,201)
		costs(ui,q)
	var id:=709 if is_part else 708
	var label:="ALL PARTS BUILT" if is_part else "FOREMAN RESTORED"
	var ready:bool=not complete and q.ready
	if not complete:
		var key:String="A" if ui.pad_mode else "ENTER"
		if ui.pad_mode and f.focus in [0,1,2]: key=""
		if not is_part: key="Y"
		label=("" if key.is_empty() else key+"    ")+("FABRICATE" if is_part else "RESTORE")+"    $%d"%q.cost
		if q.reason=="owned": label="IN THE GARAGE"
	ui.button(f.RESTORE,label,id,tint if ready else ui.STEEL,ui.INK if ready else ui.FOG,29)
	ui.draw_set_transform(Vector2.ZERO)

static func receipt(ui,f) -> void:
	var q:Dictionary=f.ticket
	var stage:int=ui.yard.line.stage
	var color:Color=ui.AQUA if q.project else ui.GOLD
	var pop:=0.0 if ui.reduced else sin(clampf(f.pressed/.23,0,1)*PI)*12
	frame(ui,Rect2(290,164,780,480),color)
	ui.text(680,227,"FOREMAN TIN     /     REPAIR %d OF 3"%stage if q.project else "NEW PART    /    GARAGE",31,color,ui.TITLE,1)
	ui.box(335,246,690,2,RIM)
	if q.project: tin(ui,stage,Vector2(455,389),245+pop)
	else: ui.pit_view.part_thumb(f.slot(),f.family(),Vector2(455,389),218+pop)
	var n:String=["","FRAME FITTED","SWITCHGEAR LIVE","AIRLIFT COMPLETE"][stage] if q.project else f.part_name(ui,f.selection)
	ui.text(605,323,n,48,ui.SNOW,ui.TITLE,0,420)
	var words:Array=["On the rack. Fit it when you’re ready.","Your current build is unchanged."]
	if q.project:
		words=[[],["“That’s my back sorted.","Now, about my back pay.”"],["“I can run those gates for you.”","Use Auto Setup on the line."],["“Lift’s clear. I’ve got the yard.”","Foreman Tin is back on shift."]][stage]
	for i in 2: ui.text(605,378+32*i,words[i],23,ui.SNOW if i==0 else ui.FOG,ui.UI,0,429)
	ui.text(605,477,"−%d PLATES     −%d WINDINGS     −$%d"%[q.plate,q.winding,q.cost],24,color,ui.TITLE,0,420)
	ui.button(f.DISMISS,("B" if ui.pad_mode else "ESC")+"    BACK TO LINE",714)
	ui.button(f.CONFIRM,("A" if ui.pad_mode else "ENTER")+("    YARD" if q.project else "    OPEN GARAGE"),715,color,ui.INK,24)

static func catalogue(ui,f) -> void:
	frame(ui,Rect2(46,105,1268,671))
	ui.text(68,153,"BLUEPRINTS",33,ui.GOLD,ui.TITLE)
	ui.text(1290,150,"GOLD    Ready        WHITE    Known        GREY    Locked        TEAL    Owned",20,ui.FOG,ui.UI,2)
	for j in 7:
		ui.text(152+j*176,194,ui.pit_view.pit.families[j].to_upper(),23,ui.SNOW,ui.TITLE,1,154)
	for i in 28:
		var rect:Rect2=f.tile(i)
		var q:Dictionary=ui.yard.recipe(i%4,i>>2)
		var locked:bool=q.reason in ["boss","smelter","model"]
		var color:Color=ui.AQUA if q.reason=="owned" else (ui.GOLD if q.ready else (RIM if locked else ui.SNOW))
		var selected:bool=ui.active(740+i) or f.cursor==i
		ui.plate(rect,color)
		ui.plate(rect.grow(-5 if selected else -1),ui.STEEL if selected else DARK)
		ui.pit_view.part_thumb(i%4,i>>2,rect.get_center()+Vector2(0,-14),80,locked)
		var label:String=ui.pit_view.SLOTS[i%4].to_upper()
		if q.reason=="owned": label+="   /   OWNED"
		elif q.ready: label+="   /   READY"
		elif locked: label+="   /   LOCKED"
		ui.text(rect.get_center().x,rect.end.y-12,label,20,ui.FOG if locked else color,ui.TITLE,1,156)

static func priority(ui,f) -> void:
	frame(ui,Rect2(324,129,712,550),ui.AQUA)
	ui.text(680,195,"FOREMAN TIN    /    GATE CONTROL",37,ui.AQUA,ui.TITLE,1)
	var a:Dictionary=ui.yard.foreman
	var current:=["off","balance","project","part"].find(a.mode)
	if current==3 and (a.slot!=f.slot() or a.family!=f.family()): current=-1
	for i in 4:
		var r:Rect2=f.buttons()[716+i]
		var lit:bool=f.auto_cursor==i or ui.active(716+i)
		var col:Color=ui.GOLD if lit else (ui.AQUA if current==i else RIM)
		ui.plate(r,col)
		ui.plate(r.grow(-3),ui.STEEL if lit else DARK)
		var title:String=["MANUAL","BALANCE BINS","FINISH AIRLIFT","MAKE    /    "+f.part_name(ui,f.selection)][i]
		if current==i: title+="     •     ACTIVE"
		ui.text(391,r.position.y+37,title,28,ui.AQUA if current==i else ui.SNOW,ui.TITLE,0,571)
		var detail:String=["Use my last two gate settings.","Send mixed parts to the emptier bin.","Favor what Tin still needs for his final repair.","Favor missing materials for this blueprint."][i]
		ui.text(391,r.position.y+71,detail,20,ui.FOG,ui.UI,0,576)

static func draw(ui,f) -> void:
	ui.box(0,0,1360,800,ui.INK)
	header(ui,f)
	if f.page=="catalogue":
		catalogue(ui,f)
		return
	ui.draw_texture(FLOOR,Vector2(24,104))
	var bins:Array=ui.yard.gate_preview()
	for i in 2:
		gate(ui,f,i,bins[i])
		bin_draw(ui,f,i)
	if f.automatic:
		ui.button(f.AUTO,("L3" if ui.pad_mode else "T")+"    "+priority_name(ui,f),713,DARK,ui.AQUA,24)
	card(ui,f,false)
	card(ui,f,true)
	if f.page!="workshop":
		ui.box(0,96,1360,704,Color(ui.INK,.85))
		if f.page=="receipt": receipt(ui,f)
		else: priority(ui,f)
