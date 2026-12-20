## Draw every ticket, stop, seal and portrait from the same board state.
extends RefCounted

const DEPOT:=preload("res://art/dispatch.png")
const TICKET:=preload("res://art/dispatch_card.svg")
const SEALS:=preload("res://art/crew_seals.svg")
const RECEIVER:=preload("res://art/marr_radio.svg")
const RELIEF:=preload("res://art/crew_home.svg")
const PANEL:=Color("#0c2035")
const RAIL:=Color("#44617d")
const AQUA_DARK:=Color("#0b373e")
const GOLD_DARK:=Color("#513410")

static func stamp(ui,i:int,center:Vector2,w:float,lit:bool) -> void:
	var src:=Rect2(88*i,88 if lit else 0,88,88)
	ui.draw_texture_rect_region(SEALS,Rect2(center-Vector2.ONE*w*.5,Vector2.ONE*w),src)

static func dock(ui,r) -> void:
	var rect:Rect2=r.DOCK
	var x:=rect.position.x
	var y:=rect.position.y
	var w:=rect.size.x
	var id:int=r.suggested(ui.yard)
	var job:int=ui.yard.trip_job()
	var ink:Color=ui.GOLD if job>=0 else ui.AQUA
	ui.plate(Rect2(x,y+4,w,76),ui.INK)
	ui.plate(rect,ui.SNOW if ui.active(800) else ink)
	ui.plate(rect.grow(-2),ui.STEEL if ui.active(800) else ui.INK)
	stamp(ui,id,Vector2(x+43,y+38),70,ui.terminus.finale(ui))
	ui.text(x+86,y+31,ui.prompt("R    /    ROLL CALL","VIEW   /   ROLL CALL"),23,ink,ui.TITLE)
	var note:="7 / 7 HOME" if ui.terminus.finale(ui) else "%d / 6 HOME"%ui.yard.crews_home()
	if job>=0: note=ui.yard.manifests[id].crew.to_upper()+"    /    %02d"%(job+1)
	ui.text(x+86,y+62,note,27,ui.SNOW,ui.TITLE,0,w-98)

static func portrait(ui,i:int) -> Texture2D:
	return ui.sprites["porter" if i==6 else "crew%d"%i]

static func face(ui,i:int,rect:Rect2,tint:=Color.WHITE) -> void:
	ui.draw_texture_rect(portrait(ui,i),rect,false,tint)
	if i<6 and ui.yard.dispatch.legs[i]==3:
		var src:=Rect2(256*(i%3),256*floori(i/3.0),256,256)
		ui.draw_texture_rect_region(RELIEF,rect,src)

static func radio(ui,i:int,at:Vector2,width:float,tune:=1.0) -> void:
	var s:=width/384.0
	var rect:=Rect2(at+Vector2(32,32)*s,Vector2(256,256)*s)
	for j in 16:
		var col:=Color("#102040").lerp(Color("#55c9d7"),float(j)/15)
		ui.box(rect.position.x,rect.position.y+16*s*j,rect.size.x,16*s+1,col)
	face(ui,i,rect)
	# A single, brief sweep as a new voice comes in. No permanent redraw.
	if tune<1:
		var band:=rect.size.y*tune
		ui.box(rect.position.x,rect.position.y+band,rect.size.x,rect.size.y-band,Color("#13506587"))
		ui.box(rect.position.x,rect.position.y+band,rect.size.x,3,Color("#b9fffeb0"))
	ui.draw_texture_rect(RECEIVER,Rect2(at,Vector2(384,320)*s),false)

static func ticket(ui,r,i:int) -> void:
	var dst:Rect2=r.card(i)
	var p:=dst.position
	var here:bool=r.crew==i
	var n:int=ui.yard.dispatch.legs[i]
	var lit:Color=ui.AQUA if n==3 else ui.GOLD
	ui.draw_texture_rect_region(TICKET,dst,Rect2(232 if here else 0,0,232,206))
	face(ui,i,Rect2(p+Vector2(59,22),Vector2(114,114)),Color.WHITE if here or n==3 else Color("#c3d1dc"))
	ui.text(p.x+116,p.y+163,ui.yard.manifests[i].crew.to_upper(),28,ui.GOLD if here else ui.SNOW,ui.TITLE,1,196)
	for j in n: ui.box(p.x+60+j*40,p.y+174,32,10,lit)
	var number:=p+Vector2(37,48)
	ui.draw_circle(number,20,ui.GOLD if here else ui.FOG,true,-1,true)
	ui.draw_circle(number,18,ui.INK,true,-1,true)
	ui.text(number.x,number.y+8,str(i+1),25,ui.SNOW,ui.TITLE,1)
	if n==3 or ui.yard.dispatch.active==i:
		var s:=p+Vector2(192,48)
		ui.draw_circle(s,22,lit,true,-1,true)
		ui.draw_circle(s,19,ui.INK,true,-1,true)
		if n==3:
			ui.draw_polyline(PackedVector2Array([s+Vector2(-11,-1),s+Vector2(-3,7),s+Vector2(11,-8)]),lit,5,true)
		else:
			ui.draw_colored_polygon(PackedVector2Array([s+Vector2(-6,-10),s+Vector2(11,0),s+Vector2(-6,10)]),lit)
	if ui.active(810+i) or ui.active(830+i):
		ui.draw_rect(dst.grow(-4),ui.SNOW,false,2)

static func stops(ui,i:int,dst:Rect2) -> void:
	var y=ui.yard
	var n:int=y.dispatch.legs[i]
	var span:=(dst.size.x+12)/3
	for j in 3:
		var done:=j<n
		var job:int=y.manifests[i].jobs[j]
		var info=ui.rig.jobs[job]
		var tag:String=ui.PART_NAMES[info.deck] if info.needed=="Head" else info.needed
		var spot:=Rect2(dst.position+Vector2(j*span,0),Vector2(span-12,dst.size.y))
		var color:Color=ui.AQUA if done else (ui.GOLD if n==j else ui.FOG)
		ui.plate(spot,color,5)
		ui.plate(spot.grow(-2),AQUA_DARK if done else (GOLD_DARK if j==n else PANEL),4)
		var cx:=spot.get_center().x
		ui.text(cx,spot.position.y+29,("OK" if done else "JOB")+"  %02d"%(job+1),23,color,ui.TITLE,1,span-22)
		ui.text(cx,spot.end.y-14,tag.to_upper(),23,ui.AQUA if done else ui.SNOW,ui.TITLE,1,span-22)

static func center_copy(ui,center:float,y:float,copy:String,width:float,size:int) -> void:
	ui.draw_multiline_string(ui.UI,Vector2(center-width*.5,y),copy,HORIZONTAL_ALIGNMENT_CENTER,width,size,3,ui.SNOW)

static func clue(ui,r) -> void:
	var y=ui.yard
	ui.text(1140,397,"PORTER  7",45,ui.SNOW,ui.TITLE,1)
	var home:bool=ui.terminus.finale(ui)
	ui.text(1140,433,"CAR  7   /   RETURNED" if home else "CAR  7   /   SEALED",25,ui.AQUA if home else ui.GOLD,ui.TITLE,1)
	var copy:="Seven on the books. None in the yard. Someone sold Car 7 with the crew inside."
	if home: copy="Six whistles. Mine made seven. You can strike the last shift off the books."
	center_copy(ui,1140,472,copy,384,20)
	var need_tin:bool=y.line.stage<3
	var need_relay:bool=not y.relay_unlocked()
	for j in 2:
		var x:=955+192*j
		var ready:bool=not (need_tin if j==0 else need_relay)
		ui.plate(Rect2(x,554,178,72),AQUA_DARK if ready else ui.STEEL)
		ui.text(x+89,583,"TIN" if j==0 else "RELAY",23,ui.FOG,ui.TITLE,1)
		var detail:String="READY" if ready else ("%d / 3"%y.line.stage if j==0 else "OFFLINE")
		ui.text(x+89,614,detail,26,ui.AQUA if ready else ui.GOLD,ui.TITLE,1)
	var caption:="SORTING LINE" if need_tin else ("PATCH RADIO" if need_relay else "LAST FREIGHT")
	if home: caption="REUNION"
	ui.text(1140,665,"Meet Nell and Porter on the platform." if home else "One crew still missing.",20,ui.FOG,ui.UI,1,389)
	ui.button(r.PRIMARY,("A    " if ui.pad_mode else "ENTER    ")+caption,802,ui.GOLD,ui.INK,30)

static func readout(ui,r) -> void:
	var i:int=r.crew
	var y=ui.yard
	var age:float=1.0 if ui.reduced else clampf((ui.t-r.tuned)/.24,0,1)
	radio(ui,i,Vector2(1006,127),270,age)
	if i==6:
		clue(ui,r)
		return
	var info=y.manifests[i]
	var n:int=y.dispatch.legs[i]
	var active:int=y.dispatch.active
	var status:="INCOMING"
	var copy:String=info.brief
	var hint:="Win the three jobs in order."
	var action:="START"
	if n==3:
		var split:PackedStringArray=info.slip.split("  /  ",false,1)
		status=split[0]
		copy=split[1]
		hint="Payroll slip recovered."
		action="NEXT CREW"
		if y.crews_home()==6:
			hint="All seven crews are home." if ui.terminus.finale(ui) else "Six crews home. One seal still dark."
			action="CHECK CAR 7"
	elif y.tier>=0:
		status="CUP IN PROGRESS"
		hint="Finish the cup to track a crew."
		action="RESUME CUP"
	else:
		if active==i:
			status="TRACKING    /    %d OF 3"%n
			action="CONTINUE"
			hint="Park to pause. Keep every stop."
		else:
			if n>0:
				status="PARKED    /    %d OF 3"%n
				action="RESUME"
			if active>=0:
				action="SWITCH"
				hint="Switch crews. Keep completed stops."
		action+="    /    JOB %02d"%(info.jobs[n]+1)
	ui.text(1140,397,info.crew.to_upper(),45,ui.SNOW,ui.TITLE,1,384)
	ui.text(1140,433,status,25,ui.AQUA if n==3 else ui.GOLD,ui.TITLE,1,384)
	center_copy(ui,1140,472,copy,384,20)
	stops(ui,i,Rect2(953,548,374,76))
	ui.text(1140,665,hint,20,ui.FOG,ui.UI,1,390)
	ui.button(r.PRIMARY,("A    " if ui.pad_mode else "ENTER    ")+action,802,ui.AQUA if n==3 else ui.GOLD,ui.INK,30)

static func draw(ui,r) -> void:
	var y=ui.yard
	ui.box(0,0,1360,800,ui.INK)
	ui.draw_texture(DEPOT,Vector2(0,96))
	for j in 3:
		var at:=Vector2(20+j*10,75)
		ui.draw_line(at,at+Vector2(23,-54),ui.GOLD,5,true)
	ui.text(76,66,"ROLL CALL",53,ui.SNOW,ui.TITLE)
	var home:bool=ui.terminus.finale(ui)
	ui.text(396,60,"7 / 7 HOME" if home else "%d / 6 HOME"%y.crews_home(),35,ui.AQUA,ui.TITLE,1)
	var line:="Six crews home. One car still sealed." if y.crews_home()==6 else "Bring each crew home in three jobs."
	ui.text(668,56,"All seven crews are home." if home else line,22,ui.FOG,ui.UI,1,358)
	ui.mute_button(r.MUTE)
	if r.can_park(y): ui.button(r.PARK,"X    PARK" if ui.pad_mode else "P    PARK",820+r.crew,ui.STEEL,ui.SNOW,29)
	ui.button(r.LEAVE,"B    YARD" if ui.pad_mode else "ESC    YARD",801,ui.STEEL,ui.SNOW,29)
	for i in 6: ticket(ui,r,i)
	for i in 7:
		var point:Vector2=r.seal(i).get_center()
		stamp(ui,i,point,72,home or (i<6 and y.dispatch.legs[i]==3))
		if ui.active(830+i) or r.crew==i:
			ui.draw_arc(point,41,0,TAU,32,ui.SNOW if ui.active(830+i) else ui.GOLD,2,true)
	readout(ui,r)

static func result(ui,r) -> void:
	var i:int=r.receipt.id
	var y=ui.yard
	var info=y.manifests[i]
	var home:bool=r.receipt.returned
	var ink:Color=ui.AQUA if home else ui.GOLD
	ui.box(0,0,1360,800,Color(ui.INK,.84))
	ui.plate(Rect2(333,70,694,660),ink,24)
	ui.plate(Rect2(336,73,688,654),PANEL,22)
	var status:="HOME" if home else "%d OF 3 STOPS"%r.receipt.leg
	ui.text(680,143,info.crew.to_upper()+"    /    "+status,46,ink,ui.TITLE,1,620)
	ui.text(680,188,"Salvage +$%d     ·     Sale +$%d     ·     Wallet $%d"%[ui.rig.score,ui.sale_value,y.cash],20,ui.SNOW,ui.UI,1,645)
	radio(ui,i,Vector2(373,220),235)
	var lead:String
	var tag:String
	var copy:String
	if home:
		var split:PackedStringArray=info.slip.split("  /  ",false,1)
		lead="PAYROLL SLIP    /    %d OF 6"%y.crews_home()
		tag=split[0]
		copy=split[1]
	else:
		var next:int=y.trip_job()
		if next<0: return
		var job=ui.rig.jobs[next]
		lead="NEXT    /    JOB %02d"%(next+1)
		tag=job.name.to_upper()
		copy=job.goal+" and bank $%d."%job.target
	ui.text(792,253,lead,24,ui.AQUA,ui.TITLE,1,377)
	ui.text(792,305,tag,40,ui.GOLD,ui.TITLE,1,377)
	center_copy(ui,792,348,copy,370,20)
	stops(ui,i,Rect2(397,443,566,77))
	ui.button(ui.AGAIN,"REPLAY",41)
	ui.button(ui.OKAY,"ROLL CALL" if home else "NEXT STOP",40,ink,ui.INK,24)
	ui.button(ui.RESULT_YARD,"SCRAPYARD",23)
	ui.button(ui.RESULT_ORDERS,"ORDERS",24)
	ui.button(ui.AFTER_LOT,"BACK TO LOT",90,ui.STEEL,ui.SNOW,20)
