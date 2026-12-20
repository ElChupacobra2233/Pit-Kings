## Sponsor posters and trophy case. All prize art is original SVG with a
## transparent silhouette. A lowered saturation never replaces lock text.
extends RefCounted

const BACK := Rect2(1087,19,246,55)
const REFIT := Rect2(881,19,186,55)
const PLAY := Rect2(702,676,604,72)
const PANEL := Color("#0a162af9")
const QUOTES := [
	"A dent tells me nothing. Bring me the arm.",
	"Dock whistle in seven. I don’t pay overtime.",
	"I paid for the whole crowd to see that last hit."
]
const TROPHY_LINES := [
	"“Three arms. Barely a scratch on the threads.”",
	"“I’ve seen fuses last longer than those three.”",
	"“The lights went out. The crowd didn’t.”"
]
const OBJECTIVE := ["Break the arm at 90%","Break the claw at 90%","Break either limb at 90%"]
const FINISH := ["Win with at least 75% HP","Win in seven turns or less","Win with Overdrive"]
const RETURN := Rect2(307,601,228,70)
const AGAIN := Rect2(824,601,229,70)
const EXTRA := Rect2(556,601,247,70)

static func tier_rect(i:int) -> Rect2:
	return Rect2(27+440*i,113,426,230)

static func rival_rect(i:int) -> Rect2:
	return Rect2(702,415+85*i,604,75)

static func controls() -> Dictionary:
	var result:={473:PLAY}
	for i in 3: result[474+i]=tier_rect(i)
	for i in 3: result[477+i]=rival_rect(i)
	result[472]=REFIT
	result[471]=BACK
	return result

static func result_controls(b) -> Dictionary:
	var result:={482:AGAIN,480:RETURN}
	if b.rules.progress().success and b.next_open()>=0: result[481]=EXTRA
	else: result[483]=EXTRA
	return result

static func opening(v) -> void:
	var n:=0
	for i in 3:
		if v.belts.rules.belt(i): n+=1
	var r:Rect2=v.belts.OPEN
	v.frame(r,v.GOLD,v.STEEL,470)
	v.label(r.position.x+19,55,v.ui.prompt("C    CHAMPIONSHIPS","VIEW   BELTS"),22,v.SNOW)
	v.label(r.end.x-18,55,"%d / 3"%n,21,v.GOLD,2)

static func checkmark(v,point:Vector2,earned:bool,col:Color) -> void:
	var ui=v.ui
	ui.draw_circle(point,17,v.INK,true,-1,true)
	ui.draw_arc(point,15,0,TAU,28,col if earned else v.FRAME,3,true)
	if earned:
		var pts:=PackedVector2Array([point+Vector2(-8,0),point+Vector2(-2,6),point+Vector2(9,-6)])
		ui.draw_polyline(pts,col,4,true)

static func board(v,b) -> void:
	var ui=v.ui
	var p=v.pit
	v.backdrop("pit")
	ui.box(0,0,1360,800,Color("#031025aa"))
	ui.box(0,0,1360,94,v.INK)
	ui.box(0,92,1360,3,v.GOLD)
	v.label(28,62,"CHAMPIONSHIPS",44,v.GOLD)
	v.detail(378,56,ui.prompt("Three rival stamps earn a belt.","LB  RB   Cup    /    D-pad + A   Select"),21,v.SNOW)
	ui.button(BACK,ui.prompt("C    FIGHT ROOM","B    FIGHT ROOM"),471,v.STEEL,v.SNOW,23)
	ui.button(REFIT,ui.prompt("G    REFIT","Y    REFIT"),472,v.STEEL,v.SNOW,23)
	for i in 3:
		var rect:=tier_rect(i)
		var center:=rect.get_center()
		var l:=rect.position.x
		var r:=rect.end.x
		var tint:Color=v.CUP_COLORS[i]
		var selected:bool=b.tier==i
		var unlocked:bool=v.yard.cups[i]>0
		var n:int=b.rules.count(i)
		v.frame(rect,tint if selected else v.FRAME,Color("#142f48") if selected else PANEL,474+i)
		if selected: ui.box(l+12,115,401,4,tint)
		ui.plate(Rect2(l+18,131,39,35),tint if selected else v.STEEL)
		v.label(l+38,156,ui.prompt(["Q","W","E"][i],str(i+1)),20,v.INK if selected else v.SNOW,1)
		v.label(l+72,157,b.rules.BELTS[i].to_upper(),26,v.SNOW)
		var state:String="EARNED" if n==3 else ("%d / 3"%n if unlocked else "LOCKED")
		v.label(r-19,156,state,21,tint if unlocked else v.FOG,2)
		var rise:float=sin(ui.t*2.4)*2 if selected and not ui.reduced else 0.0
		if n==3:
			for j in 5:
				ui.draw_circle(center+Vector2(0,9),50+j*12,Color(tint,.033),true,-1,true)
		b.plate(v,i,center+Vector2(0,10+rise),312 if selected else 284,Color.WHITE if selected or unlocked else Color(.6,.67,.76))
		v.label(center.x,325,p.cups[i].name.to_upper(),21,tint,1)
	var offer:Dictionary=b.rules.offer(v.yard,b.tier,b.rival)
	var col:Color=v.CUP_COLORS[b.tier]
	v.frame(Rect2(28,361,633,412),v.FRAME,PANEL)
	ui.draw_texture_rect(ui.sprites["rival%d"%b.tier],Rect2(51,382,138,138),false)
	v.label(210,408,"SPONSOR    /    "+p.cups[b.tier].name.to_upper(),20,col)
	v.label(210,453,offer.sponsor.to_upper(),39,v.SNOW)
	ui.paragraph(211,485,QUOTES[b.tier],420,18,v.FOG)
	ui.box(55,534,576,2,v.FRAME)
	var fitted:=0
	for f in v.yard.fit:
		if (b.tier==0 and f==0) or (b.tier!=0 and f>=4): fitted+=1
	var build:String="%s    /    %d fitted"%[offer.gear,fitted]
	for row in 3:
		var y:=570+51*row
		v.label(57,y,["BUILD","CUT","FINISH"][row],21,col)
		v.detail(175,y,[build,OBJECTIVE[b.tier],FINISH[b.tier]][row],22,v.SNOW,0,462)
	var status:String="Ready   /   Only counter hits keep a joint at 90%."
	if not offer.open: status="Win the %s cup to enter."%p.cups[b.tier].name
	elif v.yard.tier>=0: status="Finish or withdraw from your current cup first."
	elif not offer.eligible: status="Refit in the garage, then press F and C to return."
	ui.plate(Rect2(52,697,584,52),Color("#112d3e"))
	v.detail(344,731,status,18,v.CYAN if offer.eligible else v.GOLD,1,552)
	v.frame(Rect2(677,361,655,412),v.FRAME,PANEL)
	v.label(700,398,"SELECT RIVAL",24,col)
	v.label(1309,397,"STAMPS   %d / 3"%b.rules.count(b.tier),22,v.FOG,2)
	for j in 3:
		var r:=rival_rect(j)
		var y:=r.position.y
		var rival:Dictionary=p.cups[b.tier].bouts[j]
		var chosen:bool=b.rival==j
		var cleared:bool=b.rules.stamped(b.tier,j)
		v.frame(r,col if chosen else v.FRAME,Color("#1b3952") if chosen else v.METAL,477+j)
		v.label(723,y+47,str(j+1),26,col if chosen else v.FOG)
		v.part_thumb(0,rival.parts[0],Vector2(789,y+37),66)
		v.label(849,y+47,rival.name.to_upper(),29,v.SNOW,0,253)
		v.label(1239,y+44,"STAMPED" if cleared else ("OPEN" if offer.open else "LOCKED"),18,col if cleared else v.FOG,2)
		checkmark(v,Vector2(1269,y+37),cleared,col)
	var caption:String=ui.prompt("ENTER    /    GARAGE","A    /    GARAGE")
	if offer.eligible: caption=ui.prompt("ENTER    /    ","A    /    ")+("REMATCH" if offer.stamped else "CHALLENGE")+"    "+p.cups[b.tier].bouts[b.rival].name.to_upper()
	ui.button(PLAY,caption,473,col if offer.eligible else v.STEEL,v.INK if offer.eligible else v.SNOW,25)

static func arena(v,b,busy:bool) -> void:
	var ui=v.ui
	var data:Dictionary=b.rules.progress()
	var col:Color=v.CUP_COLORS[b.tier]
	var help:String=OBJECTIVE[b.tier]+"    /    "+FINISH[b.tier]
	if not data.possible:
		var explain:String=data.reason
		if v.pit.done: explain+="   /   Try another run."
		else: ui.button(b.RESET,ui.prompt("R    RETRY TRIAL","X    RETRY TRIAL"),484,v.STEEL,v.SNOW,18)
		v.detail(43,644,"Trial missed    /    "+explain,19,v.FIRE,0,988)
	else:
		if busy and not v.pit.last.is_empty() and v.pit.last.broken>0: help="Clean break!    /    "+FINISH[b.tier]
		v.detail(35,644,help,18,v.SNOW,0,755)
		v.detail(1321,644,data.detail,19,col,2,510)

static func result(v,b) -> void:
	var ui=v.ui
	var p=v.pit
	var current:Dictionary=b.rules.progress()
	var tint:Color=v.CUP_COLORS[b.tier] if current.success else v.FIRE
	var elapsed:float=ui.t-v.result_time
	ui.box(0,0,1360,800,Color(v.INK,.82))
	v.frame(Rect2(256,82,848,633),tint,PANEL)
	v.label(680,140,p.cups[b.tier].name.to_upper()+"    /    "+p.enemy.name.to_upper(),25,tint,1)
	var title:="BELT WON" if b.completed else ("STAMP EARNED" if b.award else ("TRIAL CLEARED" if current.success else "TRIAL MISSED"))
	v.label(680,211,title,65,v.SNOW,1)
	var message:String=TROPHY_LINES[b.tier]
	if not b.completed:
		if not current.success: message=current.reason+"   /   "+OBJECTIVE[b.tier]+"   •   "+FINISH[b.tier]
		elif b.award: message="Stamp %d of 3   /   "%b.rules.count(b.tier)+current.detail
		else: message="You already have this stamp."
	if b.completed:
		if not ui.reduced:
			for i in 44:
				var x:=fposmod(i*137.17,221)
				var pos:=Vector2(15+x+(1104 if i%2 else 0),fposmod(i*78+elapsed*141,740.0)+25)
				ui.diamond(pos,4+i%6,tint if i%3 else v.SNOW)
		for j in 7: ui.draw_circle(Vector2(680,357),110+j*10,Color(tint,.025),true,-1,true)
		var scale:float=1.0 if ui.reduced else .74+.26*smoothstep(0,.4,elapsed)+.08*v.beat(elapsed,.38,.18,.23)
		b.plate(v,b.tier,Vector2(680,358),594*scale)
	else:
		var y:=355
		for i in 3:
			var x:=472+i*209
			var done:bool=b.rules.stamped(b.tier,i)
			var match_info:Dictionary=p.cups[b.tier].bouts[i]
			v.frame(Rect2(x-91,259,182,191),v.CUP_COLORS[b.tier] if done else v.FRAME,v.METAL)
			v.part_thumb(0,match_info.parts[0],Vector2(x,y-34),89,not done)
			v.label(x,y+38,match_info.name.to_upper(),22,v.SNOW if done else v.FOG,1,167)
			checkmark(v,Vector2(x,y+65),done,v.CUP_COLORS[b.tier])
	v.detail(680,514,message,22,tint,1,755)
	v.detail(680,558,"Trial results never spend parts or change your cup record.",18,v.FOG,1,759)
	ui.button(RETURN,"BELTS",480,v.STEEL,v.SNOW,23)
	if current.success and b.next_open()>=0: ui.button(EXTRA,ui.prompt("N   NEXT RIVAL","X   NEXT RIVAL"),481,tint,v.INK,23)
	else: ui.button(EXTRA,ui.prompt("G   REFIT","Y   REFIT"),483,v.STEEL,v.SNOW,23)
	ui.button(AGAIN,ui.prompt("ENTER   RETRY","A   RETRY"),482,v.STEEL,v.SNOW,23)
