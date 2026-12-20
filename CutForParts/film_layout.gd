## Fight room layout and non-interactive replay HUD. Hotspots are shared by
## drawing, controller focus and pointer hit tests to keep them in sync.
extends RefCounted

const NAVY := Color("#0b172af8")
const BLUE := Color("#122941")
const BACK := Rect2(1120,20,208,54)
const SPAR := Rect2(48,650,765,83)
const WATCH := Rect2(890,295,409,61)
const FAVORITE := Rect2(890,629,409,61)
const PIN := Rect2(890,370,409,58)
const SCREEN := {
	465:Rect2(449,695,240,76), 464:Rect2(234,695,200,76), 466:Rect2(704,695,200,76),
	463:Rect2(28,695,191,76), 467:Rect2(919,695,194,76), 468:Rect2(1128,695,204,76),
	462:Rect2(600,94,160,42)
}
const TIMELINE := Rect2(31,641,1298,46)
const PROMPT := {460:Rect2(375,456,293,66),461:Rect2(693,456,293,66)}

static func cup(i:int) -> Rect2:
	return Rect2(48+258*i,182,249,59)

static func rival(i:int) -> Rect2:
	return Rect2(48,273+113*i,327,101)

static func controls(f,screening:bool) -> Dictionary:
	if screening: return SCREEN
	if f.confirm_pin: return PROMPT
	var result:={457:SPAR}
	for i in 3: result[454+i]=rival(i)
	for i in 3: result[451+i]=cup(i)
	if not f.last.is_empty():
		result[458]=WATCH
		if f.pinned!=f.last: result[461]=PIN
	if not f.pinned.is_empty(): result[459]=FAVORITE
	result[470]=Rect2(771,20,325,54)
	result[450]=BACK
	return result

static func room(v,f) -> void:
	var ui=v.ui
	var p=v.pit
	var col:Color=v.CUP_COLORS[f.selected]
	v.backdrop("pit")
	ui.box(0,0,1360,800,Color("#061224ae"))
	ui.box(0,0,1360,95,v.INK)
	ui.box(0,92,1360,3,v.CYAN)
	v.label(28,63,"FIGHT ROOM",45,v.CYAN)
	v.detail(311,55,ui.prompt("Spar or study your last fight.","LB  RB   Cup    /    D-pad + A   Select"),20,v.FOG,0,430)
	v.belts.Layout.opening(v)
	ui.button(BACK,ui.prompt("ESC    GARAGE","B    GARAGE"),450,v.STEEL,v.SNOW,23)
	v.frame(Rect2(22,115,817,654),v.FRAME,NAVY)
	v.label(48,161,"FREE SPARRING",30,v.SNOW)
	v.detail(811,157,"No prizes or damage to your cup run.",18,v.FOG,2,452)
	for i in 3:
		var allowed:bool=v.yard.cup_open(i)
		var active:bool=i==f.selected
		var tag:String=ui.prompt(["Q","W","E"][i]+"    ","")+p.cups[i].name.to_upper()
		if not allowed: tag+="  /  LOCKED"
		ui.button(cup(i),tag,451+i,col if active else BLUE,v.INK if active else (v.SNOW if allowed else v.FOG),22 if allowed else 18)
	var matchups:Array=p.cups[f.selected].bouts
	for i in 3:
		var r:=rival(i)
		var sel:bool=f.opponent==i
		var y:=r.position.y
		v.frame(r,col if sel else v.FRAME,Color("#1c3951") if sel else v.METAL,454+i)
		v.label(66,y+61,"0%d"%(i+1),29,col if sel else v.FOG)
		v.part_thumb(0,matchups[i].parts[0],Vector2(144,y+51),73)
		v.label(194,y+46,matchups[i].name.to_upper(),26,v.SNOW,0,165)
		v.label(194,y+76,"OPENS  /  "+p.moves[matchups[i].pattern[0]].to_upper(),17,col,0,165)
	var enemy:Dictionary=matchups[f.opponent]
	var stats:Dictionary=p.stats(enemy.parts)
	ui.plate(Rect2(404,273,409,323),Color("#060f20d9"))
	ui.draw_line(Vector2(432,556),Vector2(785,556),col,3)
	v.draw_machine(enemy.parts,Vector2(615,549),-1,.726,true)
	v.label(609,584,"%d HP      /      %d POWER      /      %d GUARD"%[stats.hp+enemy.boost[0],stats.power+enemy.boost[1],stats.guard+enemy.boost[2]],20,v.SNOW,1,390)
	v.detail(430,630,f.message if f.message else "Spar with your current fighter. Full repairs after every round.",18,v.GOLD if f.message else v.FOG,1,750)
	ui.button(SPAR,ui.prompt("ENTER    /    ","START    /    ")+v.callsign()+"   VS   "+enemy.name.to_upper(),457,col,v.INK,30)
	_card(v,f,0)
	_card(v,f,1)
	if f.confirm_pin:
		ui.box(0,0,1360,800,Color("#040d20dd"))
		v.frame(Rect2(329,249,702,317),v.GOLD,NAVY)
		v.label(680,334,"REPLACE PINNED FIGHT?",44,v.SNOW,1)
		v.detail(680,392,"This replaces the saved film against "+f.preview[1].name+".",20,v.FOG,1,616)
		ui.button(PROMPT[460],"CANCEL",460,v.STEEL,v.SNOW,22)
		ui.button(PROMPT[461],"REPLACE",461,v.GOLD,v.INK,22)

# Stamped metal tape shells, shared with the full cards' enamel palette.
static func _cassette(v,at:Vector2,favorite:bool) -> void:
	var ui=v.ui
	var tint:Color=v.VIOLET if favorite else v.CYAN
	ui.draw_set_transform(at,.05 if favorite else -.05,Vector2.ONE)
	var r:=Rect2(-75,-43,150,86)
	ui.plate(r.grow(4),v.INK)
	ui.plate(r,v.FRAME)
	ui.plate(r.grow(-3),BLUE)
	ui.plate(Rect2(-65,-33,130,16),v.STEEL)
	for i in 6:
		var x:float=-54+i*9
		ui.draw_line(Vector2(x,-30),Vector2(x-4,-21),tint,4)
	ui.plate(Rect2(-62,-9,124,38),v.INK)
	for side in [-1,1]:
		ui.cog(Vector2(side*42,10),14,v.FOG,.12,7)
		ui.draw_arc(Vector2(side*42,10),16,0,TAU,30,v.FRAME,2)
	ui.box(-20,7,40,6,v.FRAME)
	ui.box(-20,7,13 if favorite else 32,6,tint)
	if favorite:
		var star:=PackedVector2Array()
		for i in 10:
			star.append(Vector2(44,-23)+Vector2.UP.rotated(i*PI/5)*(12 if i%2==0 else 6))
		ui.draw_colored_polygon(star,tint)
	ui.draw_set_transform(Vector2.ZERO)

static func _card(v,f,i:int) -> void:
	var ui=v.ui
	var y:=115 if i==0 else 465
	var data:Dictionary=f.last if i==0 else f.pinned
	var details:Dictionary=f.preview[i]
	var title:="LAST FIGHT" if i==0 else "PINNED FIGHT"
	var tint:Color=v.CYAN if i==0 else v.VIOLET
	v.frame(Rect2(864,y,467,336 if i==0 else 304),v.FRAME,NAVY)
	v.label(891,y+45,title,28,tint)
	if details.is_empty():
		# A short empty state explains exactly how to make the first tape.
		_cassette(v,Vector2(1094,y+128),i==1)
		v.detail(1095,y+213,"Finish a cup bout to record it." if i==0 else "Pin a fight to keep it here.",20,v.SNOW,1,430)
		if i==0: v.detail(1095,y+253,"Wins and losses both count.",17,v.FOG,1)
		return
	var who:String=data.callsign if data.callsign else v.auto_name(data.fit)
	v.label(1296,y+44,("WIN" if details.won else "LOSS")+"    /    %d TURNS"%details.turns,19,v.CYAN if details.won else v.FIRE,2)
	v.draw_machine(data.fit,Vector2(955,y+145),1,.245,true,data.paint)
	v.label(1023,y+98,who,27,v.SNOW,0,284)
	v.label(1023,y+134,"VS    "+details.name,23,v.FOG,0,272)
	if i==0:
		ui.button(WATCH,ui.prompt("R    WATCH LAST FIGHT","X    WATCH LAST FIGHT"),458,tint,v.INK,23)
		if f.pinned!=f.last: ui.button(PIN,ui.prompt("P    PIN THIS FIGHT","Y    PIN THIS FIGHT"),461,v.STEEL,v.SNOW,21)
		else: v.label(1094,y+289,"PINNED",22,v.VIOLET,1)
	else:
		ui.button(FAVORITE,ui.prompt("V    WATCH PINNED FIGHT","WATCH PINNED FIGHT"),459,tint,v.INK,23)
		var note:="Body knockout" if details.slot<0 and details.won else "Pinned until replaced"
		if details.slot>=0: note="%s removed   /   %d%% condition"%[v.SLOTS[details.slot].capitalize(),details.condition]
		v.detail(1095,y+268,note,17,v.FOG,1)

static func replay_top(v,f) -> void:
	var ui=v.ui
	v.label(680,40,"FIGHT REPLAY",30,v.VIOLET,1)
	var status:="OPENING" if v.pit.turn==0 else "TURN  %02d  /  %02d"%[v.pit.turn,f.reel.moves.size()]
	v.label(680,74,status,22,v.SNOW,1)
	ui.button(SCREEN[462],ui.prompt("ESC   BACK","B   BACK"),462,v.STEEL,v.SNOW,18)

static func replay_bar(v,f) -> void:
	var ui=v.ui
	var p=v.pit
	var total:int=f.reel.moves.size()
	var completed:float=p.turn+v.turn_time/v.TURN_DURATION-1
	var done:bool=p.done and v.turn_time>=v.TURN_DURATION
	var caption:String="OPENING    /    "+p.enemy.name.to_upper()+" LEADS WITH "+p.moves[p.intent].to_upper()
	if p.turn>0:
		caption="%s    •    %s      /      %d HIT      %d JOINT      %d TAKEN"%[p.moves[p.last.action].to_upper(),v.SLOTS[p.last.target].to_upper() if p.last.target!=1 else "BODY",p.last.dealt,p.last.joint_damage,p.last.taken]
	if done: caption="KNOCKOUT    /    "+(v.callsign() if p.won else p.enemy.name.to_upper())+" WINS"
	v.label(30,646,caption,22,v.GOLD if done else v.SNOW,0,987)
	v.label(1326,646,"%s    /    %s"%["PLAYING" if f.playing else ("FINISHED" if done else "PAUSED"),"0.5×" if f.speed<1 else "1×"],20,v.VIOLET,2)
	ui.box(31,664,1298,7,v.STEEL)
	ui.box(31,664,1298*completed/total,7,v.VIOLET)
	for i in total+1:
		var x:float=31+i*1298.0/total
		ui.draw_circle(Vector2(x,667),5,v.SNOW if i<=completed else v.FOG)
	ui.draw_circle(Vector2(31+1298*completed/total,667),10,v.VIOLET,true,-1,true)
	ui.button(SCREEN[463],"RESTART",463,v.STEEL,v.SNOW,23)
	ui.button(SCREEN[464],ui.prompt("←    PREVIOUS","LB   PREVIOUS"),464,v.STEEL,v.SNOW,23)
	ui.button(SCREEN[465],ui.prompt("SPACE    ","START    ")+("PAUSE" if f.playing else ("REPLAY" if done else "PLAY")),465,v.CYAN,v.INK,24)
	ui.button(SCREEN[466],ui.prompt("NEXT    →","NEXT   RB"),466,v.STEEL,v.SNOW,23)
	ui.button(SCREEN[467],ui.prompt("H    KO","X    KO"),467,v.GOLD,v.INK,23)
	ui.button(SCREEN[468],ui.prompt("S    ","Y    ")+("FULL SPEED" if f.speed<1 else "SLOW MO"),468,v.STEEL,v.SNOW,23)
