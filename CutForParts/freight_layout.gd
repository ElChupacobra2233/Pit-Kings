## Original two-piece doors over a single paint plate. Source clipping keeps
## the struts against the jambs even when the camera is zoomed for the stop.
extends RefCounted
const LIFT := preload("res://art/lift.png")
const LEFT := preload("res://art/lift_left.png")
const RIGHT := preload("res://art/lift_right.png")
const PANEL := Color("#0b1e31")
const EDGE := Color("#46647d")

static func dock(ui,f) -> void:
	var step:String=ui.yard.freight_step()
	var done:=step in ["depot","pit"]
	var r:Rect2=f.DOCK
	var p:=r.position
	var col:Color=ui.NIGHT_PINK if step=="pit" else (ui.AQUA if done else ui.GOLD)
	ui.plate(Rect2(p+Vector2(0,4),r.size),ui.INK)
	ui.plate(r,ui.SNOW if ui.active(600) else col)
	ui.plate(r.grow(-2),ui.STEEL if ui.active(600) else PANEL)
	ui.icon("porter" if done else "dealer",p+Vector2(39,38),65)
	ui.text(p.x+85,p.y+28,ui.prompt("K    /    ","L3  ›  Y    /    ")+("PORTER 7" if done else "PATCH"),21,col,ui.TITLE)
	ui.text(p.x+85,p.y+61,f.data[step].title,27,ui.SNOW,ui.TITLE,0,201)
	for i in 6:
		var a:=float(i%3)/2 if ui.reduced else .5+.5*cos(ui.t*5.5+i*1.4)
		var h:=3+7*a
		ui.box(p.x+287-i*6,p.y+22-h,3,2*h,col)

static func _halo(ui,p:Vector2,r:float,col:Color) -> void:
	for i in range(10,0,-1):
		ui.draw_circle(p,.1*r*i,Color(col,col.a*(11-i)/54))

static func _scene(ui,f) -> void:
	var revealing:bool=f.page=="reveal"
	var t:float=f.time-f.HATCH
	var ramp:=1.0 if f.page in ["evidence","choice","depot","pit"] else 0.0
	if revealing:
		ramp=smoothstep(1.65,4.3,t) if not ui.reduced else (1.0 if t>=2.15 else 0.0)
	var zoom:=1.015*(1.0 if ui.reduced else 1.0+.066*ramp)
	var j:=maxf(0,1-absf(t-4.31)*6) if revealing and not ui.reduced else 0.0
	ui.draw_set_transform(Vector2(680,390+6*j*cos(80*t))-Vector2(672,420)*zoom,0,Vector2.ONE*zoom)
	ui.draw_texture(LIFT,Vector2.ZERO)
	var d:=roundi(104*ramp)
	var w:=190-d
	if d<104:
		ui.draw_texture_rect_region(LEFT,Rect2(482,250,w,328),Rect2(d,0,w,328))
		ui.draw_texture_rect_region(RIGHT,Rect2(672+d,250,w,328),Rect2(0,0,w,328))
	var beat:=0.0
	if revealing and not ui.reduced:
		for when in [.98,1.43,2.15]: beat+=maxf(0,1-3*absf(when-t))
	_halo(ui,Vector2(672,166),70+50*beat,Color("#ff9c254d"))
	if (revealing and t>=2.15) or ramp>=1.0:
		var bright:bool=revealing and t<3 and not ui.reduced
		_halo(ui,Vector2(663,440),100 if bright else 45,Color("#56fdfca8"))
		if bright: _halo(ui,Vector2(663,440),30,Color("#d7ffffef"))
	if not ui.reduced and revealing and t>=-.7 and t<5:
		for i in 28:
			var age:=t+.7-i%6*.078
			if age<0 or age>=2.5: continue
			var s:=1 if i%2 else -1
			var p:=Vector2(672+s*(179+age*(57+i%5*12)),534-(49+i%11*9)*age)
			_halo(ui,p,12+43*age,Color(ui.FOG,.24*(1-age/2.5)))
	if not ui.reduced:
		for i in 32:
			var u:=fposmod(i*.29+ui.t*(.08+i%3*.024),1.0)
			ui.draw_circle(Vector2(278+i*293%795+15*sin(ui.t+i),602-u*440),1+(i%3)*.5,Color(ui.GOLD if i%2 else ui.AQUA,.52))
	ui.draw_set_transform(Vector2.ZERO)

static func _cinema(ui,f) -> void:
	var t:float=f.time-f.HATCH
	var caption:=0 if t<0 else (1 if t<3.85 else (2 if t<4.94 else 3))
	ui.box(0,611,1360,190,Color("#040f20d9"))
	ui.text(680,668,f.data.captions[caption],26,ui.SNOW,ui.UI,1,1120)
	ui.box(498,696,364,4,ui.STEEL)
	ui.box(498,696,364*clampf(f.time/(f.HATCH+f.TRAVEL),0,1),4,ui.GOLD)
	ui.button(f.SKIP,ui.prompt("ENTER    SKIP","A    SKIP"),602,ui.STEEL,ui.SNOW,24)

static func draw(ui,f) -> void:
	_scene(ui,f)
	ui.box(0,0,1360,115,Color("#030e1c9e"))
	ui.button(f.LEAVE,ui.prompt("ESC    YARD","B    YARD"),601,ui.STEEL,ui.SNOW,26)
	ui.button(f.SOUND,ui.prompt("M   ","")+("OFF" if ui.muted else "ON"),22,ui.STEEL,ui.SNOW,22)
	if f.page=="reveal":
		_cinema(ui,f)
		return
	var routed:bool=f.page in ["depot","pit"]
	var choice:bool=f.page=="choice"
	var porter:bool=routed or choice or f.page=="evidence"
	var accent:Color=ui.NIGHT_PINK if f.page=="pit" else (ui.AQUA if porter else ui.GOLD)
	var card:Dictionary=f.data[f.page]
	ui.text(41,41,"LOWER RAIL     /     IRON VALLEY",20,accent,ui.TITLE)
	ui.text(40,94,"RETURN TO SENDER",51,ui.SNOW,ui.TITLE)
	var r:=Rect2(40,578,1280,193)
	ui.plate(Rect2(r.position+Vector2(0,6),r.size),ui.INK,14)
	ui.plate(r,accent,14)
	ui.plate(r.grow(-2),PANEL,13)
	for i in 8:
		var a:=Vector2(58+20*i,r.position.y+1)
		ui.draw_colored_polygon(PackedVector2Array([a,a+Vector2(10,0),a+Vector2(5,7),a+Vector2(-5,7)]),accent)
	var px:=Rect2(62,599,151,151)
	ui.plate(px,accent,12)
	ui.plate(px.grow(-2),ui.INK,12)
	ui.icon("porter" if porter else "dealer",px.get_center(),147)
	if porter and not ui.reduced and fmod(f.time,4.3)>4.15:
		ui.draw_texture_rect(ui.sprites.porter_lid,Rect2(64+59*147./256,601+89*147./256,82*147./256,82*147./256),false)
	var limit:=562 if choice else 643
	var who:="PORTER 7" if porter else "PATCH"
	ui.text(235,622,who+"    /    "+("ON AIR" if routed else card.title),28,accent,ui.TITLE,0,limit)
	ui.text(235,663,card.a,26,ui.SNOW,ui.UI,0,limit)
	ui.text(235,697,card.b,26,ui.SNOW,ui.UI,0,limit)
	ui.text(235,740,ui.bindings.hint(f.page,card.hint,ui.pad_mode),20,accent,ui.UI,0,limit)
	if choice:
		for i in 2:
			var b:Rect2=f.LEFT if i==0 else f.RIGHT
			var selected:bool=f.choice==i+1
			var fg:Color=ui.INK if selected else ui.SNOW
			ui.button(b,"",603+i,ui.AQUA if selected else ui.STEEL)
			ui.text(b.get_center().x,661,f.data.routes[i][0],29,fg,ui.TITLE,1,219)
			ui.text(b.get_center().x,706,f.data.routes[i][1],19,fg,ui.UI,1,210)
	elif routed:
		ui.button(f.CHANGE,ui.prompt("C    CHANGE LINE","X    CHANGE LINE"),605,ui.STEEL,ui.SNOW,21)
		ui.button(f.SHOW,ui.prompt("R    REPLAY","Y    REPLAY"),606,ui.STEEL,ui.SNOW,21)
		ui.button(f.RELAY,ui.prompt("","A   ")+card.action,602,accent,ui.INK,32)
	else:
		ui.text(922,631,"LIFT CHECK",20,ui.FOG,ui.TITLE)
		var steps:=[ui.yard.cleared[0],ui.yard.rack[3][3],ui.yard.viper_win,ui.yard.expansion>0]
		for i in 4: ui.box(1063+56*i,617,49,12,ui.AQUA if steps[i] else EDGE)
		ui.button(f.FOLLOW,ui.prompt("ENTER    ","A    ")+card.action,602,accent,ui.INK,27)
