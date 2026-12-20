## Station roster. All warnings have a text label independent of sound.
extends RefCounted

const PANEL:=Color("#0a192efa")
const FADE:=Color("#081629dc")
const EDGE:=Color("#426080")
const PLUM:=Color("#df98ff")
const ENCORE=preload("res://homecoming.gd")
const RING=preload("res://rail_ring_layout.gd")

static func dock(ui) -> void:
	var box:Rect2=ui.terminus.DOCK
	var ready:bool=ui.rail_series.cleared==3
	var color:Color=ui.AQUA if ready else ui.GOLD
	var here:bool=ui.active(900)
	ui.plate(Rect2(box.position+Vector2(0,4),box.size),ui.INK)
	ui.plate(box,ui.SNOW if here else color)
	ui.plate(box.grow(-2),ui.STEEL if here else PANEL)
	ui.icon("porter" if ready else "marr",box.position+Vector2(40,38),66)
	ui.text(1116,154,ui.prompt("T    /    LAST FREIGHT","L3  ›  R3   LAST FREIGHT"),21,color,ui.TITLE,0,200)
	var title:String=ui.terminus.home_title(ui) if ready else ui.rail_series.offer(ui.yard,ui.rail_series.cleared).name.to_upper()
	ui.text(1116,187,title,27,ui.SNOW,ui.TITLE,0,201)

static func card(ui,f,i:int) -> void:
	var r:Rect2=f.card(i)
	var p:=r.position
	var info:Dictionary=ui.rail_series.offer(ui.yard,i)
	var active:bool=i==f.selected
	var c:Color=ui.AQUA if info.cleared else ui.GOLD if info.open else ui.FOG
	var edge:Color=ui.SNOW if ui.active(910+i) else c if active else EDGE
	ui.pit_view.frame(r,edge,Color("#17334a") if active else PANEL,910+i)
	if active: ui.box(p.x+3,p.y+10,5,126,c)
	RING.thumb(ui.pit_view,i,0,p+Vector2(72,78),122)
	if not info.open: ui.box(p.x+11,p.y+24,120,108,Color(ui.INK,.69))
	var tag:="CLEARED" if info.cleared else "OPEN" if info.open else "LOCKED"
	ui.text(p.x+144,p.y+40,"0%d     /     %s"%[i+1,tag],20,c,ui.TITLE)
	ui.text(p.x+144,p.y+83,info.name.to_upper(),33,ui.SNOW,ui.TITLE,0,204)
	ui.text(p.x+144,p.y+116,ui.freight.data.terminus[i].role,18,ui.FOG,ui.TITLE,0,204)

static func radio(ui,f,row:Dictionary,o:Dictionary) -> void:
	var x:=1128
	var done:bool=o.cleared
	var c:Color=ui.AQUA if done else ui.GOLD
	ui.pit_view.frame(Rect2(922,123,411,529),EDGE,PANEL)
	ui.box(1040,155,166,152,ui.INK)
	ui.icon("porter" if done else "marr",Vector2(x-2,231),175)
	ui.draw_texture_rect(ui.sprites.marr_radio,Rect2(x-122,133,244,203),false)
	ui.text(x,359,"PORTER  7" if done else "GABLE MARR",29,c,ui.TITLE,1)
	var line:String=row.reply if done else row.taunt
	ui.draw_multiline_string(ui.UI,Vector2(944,396),line,HORIZONTAL_ALIGNMENT_CENTER,368,21,4,ui.SNOW)
	ui.box(947,506,364,2,ui.STEEL)
	ui.text(x,543,"LOCKED" if not o.open else "PATCH    /    FIGHT TIP",21,PLUM,ui.TITLE,1)
	var tip:String=row.tip if o.open else o.reason
	if ui.yard.tier>=0: tip="Finish your active cup before taking on Marr."
	if ui.notice: tip=ui.notice
	ui.draw_multiline_string(ui.UI,Vector2(944,579),tip,HORIZONTAL_ALIGNMENT_CENTER,368,19,3,ui.SNOW)

static func draw(ui,f) -> void:
	if f.arrival:
		reunion(ui,f)
		return
	var v=ui.pit_view
	var id:int=f.selected
	var offer:Dictionary=ui.rail_series.offer(ui.yard,id)
	var line:Dictionary=ui.freight.data.terminus[id]
	RING.stage(v)
	ui.box(0,0,1360,800,Color(ui.INK,.16))
	ui.box(0,0,1360,99,PANEL)
	ui.box(0,98,1360,2,EDGE)
	ui.text(28,65,"LAST FREIGHT",49,ui.SNOW,ui.TITLE)
	ui.text(342,60,"%d / 3   CLEARED"%ui.rail_series.cleared,26,ui.AQUA,ui.TITLE)
	if not f.buttons(ui).has(906):
		var message:="CAR 7    /    TRACK CLEAR" if ui.rail_series.cleared==3 else "CAR 7    /    NO PURSE OR SALVAGE"
		ui.text(1027,60,message,21,ui.FOG,ui.TITLE,2,410)
	else:
		ui.button(f.HOME,("VIEW   " if ui.pad_mode else "R    ")+f.home_title(ui),906,ui.AQUA,ui.INK,24)
	ui.button(f.LEAVE,"B    YARD" if ui.pad_mode else "ESC    YARD",901,ui.STEEL,ui.SNOW,24)
	ui.mute_button(f.MUTE)
	for i in 3: card(ui,f,i)
	var enter:=0.0 if ui.reduced else 56.0*(1-smoothstep(0.0,.38,ui.t-f.opened))
	v.rail.plate_set=id
	v.draw_machine(offer.parts,Vector2(721+enter,590),-1,1.08,true)
	v.rail.plate_set=-1
	var caption:String=["MOVING PLATE","FREIGHT RAM","OVERDRIVE JAM"][id]
	if id==0 and offer.memory: caption="REMEMBERS YOUR "+RING.TARGET[offer.memory]
	if f.advance_offer: caption=line.result
	elif not offer.open: caption="SIGNAL LOCKED"
	ui.plate(Rect2(454,601,400,48),FADE)
	ui.text(654,634,caption,26,ui.GOLD if not f.advance_offer else ui.AQUA,ui.TITLE,1,386)
	radio(ui,f,line,offer)
	ui.box(0,663,1360,139,ui.INK)
	ui.box(0,663,1360,2,EDGE)
	ui.button(f.RADIO,"R3   PATCH" if ui.pad_mode else "K    PATCH",903,ui.STEEL,ui.SNOW,25)
	ui.button(f.REFIT,"Y   GARAGE" if ui.pad_mode else "G    GARAGE",904,ui.STEEL,ui.SNOW,25)
	if not ui.rail_series.reel().is_empty():
		ui.button(f.WATCH,"X   LAST FIGHT" if ui.pad_mode else "H   LAST FIGHT",905,v.METAL,PLUM,25)
	else:
		ui.text(693,718,"CHOOSE A RIVAL",22,ui.FOG,ui.TITLE,1)
		ui.text(693,748,"D-PAD    /    LB + RB" if ui.pad_mode else "1   2   3    /    ARROWS",22,ui.SNOW,ui.TITLE,1)
	var caption_key:="A   " if ui.pad_mode else "ENTER    "
	ui.button(f.MAIN,caption_key+f.command(ui),902,ui.AQUA if f.advance_offer else ui.GOLD,ui.INK,29)

static func reunion(ui,f) -> void:
	var story:Dictionary=ui.freight.data.reunion
	var reply:String=story.depot if ui.yard.route==1 else story.pit
	ENCORE.draw(ui,f)
	ui.text(31,59,story.title,46,ui.SNOW,ui.TITLE)
	ui.text(629,51,"IRON VALLEY    /    DAWN",27,ui.GOLD,ui.TITLE)
	ui.text(30,719,story.arrival,47,ui.AQUA,ui.TITLE,0,452)
	for i in 7: ui.roll.Layout.stamp(ui,i,Vector2(514+58*i,704),51,true)
	ui.text(30,765,"“"+reply+"”",26,ui.SNOW,ui.UI,0,861)
	ui.mute_button(f.MUTE)
	ui.button(f.LEAVE,"B    YARD" if ui.pad_mode else "ESC    YARD",901,ui.STEEL,ui.SNOW,24)
	ui.button(f.MAIN,"A    PLATFORM" if ui.pad_mode else "ENTER    PLATFORM",902,ui.GOLD,ui.INK,29)
