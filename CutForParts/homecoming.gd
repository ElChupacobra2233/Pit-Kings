## The two metal arms are painted at contact. The shoulder bolts stay fixed
## as each fist draws back, meets the other and recoils under the air brake.
extends RefCounted

const ORIGIN:=Vector2(0,86)
const ZOOM:=1360.0/1200.0

static func arm(ui,bolt:Vector2,src:Rect2,pivot:Vector2,angle:float) -> void:
	ui.draw_set_transform(ORIGIN+bolt*ZOOM,angle,Vector2.ONE*ZOOM)
	ui.draw_texture_rect_region(ui.sprites.reunion_arms,Rect2(-pivot,src.size),src)

static func effect(ui,src:Rect2,at:Vector2,pivot:Vector2,z:float,alpha:=1.0) -> void:
	ui.draw_set_transform(ORIGIN+at*ZOOM,0,Vector2.ONE*z*ZOOM)
	ui.draw_texture_rect_region(ui.sprites.reunion_air,Rect2(-pivot,src.size),src,Color(1,1,1,alpha))

static func bump(t:float,a:float,b:float,c:float) -> float:
	return smoothstep(a,b,t)-smoothstep(b,c,t)

static func pose(ui,dt:float) -> void:
	var left:=0.0
	var right:=0.0
	if not ui.reduced:
		var kick:=bump(dt,.025,.105,.305)
		left=(-.115-.115*smoothstep(-1.16,-.39,dt))*(1.0-pow(clampf(1+dt/.34,0,1),1.8))-kick*.03
		right=(.07+.085*smoothstep(-1.26,-.46,dt))*(1.0-pow(clampf(1+dt/.45,0,1),1.8))+kick*.04
	arm(ui,Vector2(274,448),Rect2(0,0,320,320),Vector2(50,264),left)
	arm(ui,Vector2(649,452),Rect2(320,0,192,320),Vector2(137,268),right)
	if ui.reduced or dt>=0:
		var glint:=1.0 if ui.reduced else .58+.42*smoothstep(0,.10,dt)+.15*bump(dt,0,.12,.48)
		effect(ui,Rect2(64,0,176,192),Vector2(537,216),Vector2(88,96),glint)

static func air(ui,t:float) -> void:
	# The seven signal lamps come on one at a time.
	var phase:=t*PI/3
	for i in 7:
		var light:=.26+.14*sin(phase-.45*i)+.4*bump(t,.10+.16*i,.24+.16*i,.56+.16*i)
		effect(ui,Rect2(0,0,64,64),Vector2(81+i*35,67+i*3.77),Vector2(32,32),.9,light)
	effect(ui,Rect2(0,64,64,64),Vector2(287,232),Vector2(32,32),1.4,.12+.05*sin(phase-.45))
	var steam:=Rect2(240,0,192,192)
	var nozzle:=Vector2(144,156)
	for i in 2:
		var q:=fposmod(t/6+i*.5+.09,1)
		effect(ui,steam,Vector2(476-25*q,514-51*q),nozzle,.94,.68*pow(sin(PI*q),2))
		q=fposmod(q+.13,1)
		effect(ui,steam,Vector2(1166-10*q,143-48*q),nozzle,.72,.52*pow(sin(PI*q),2))
	for i in 8:
		var q:=fposmod(t/6+.125*i,1)
		var x:=472+i*13-61*q if i%2 else 63+21*sin(i*3+q*2.9)
		var y:=512-196*q if i%2 else 412-171*q
		effect(ui,Rect2(0,128,64,64),Vector2(x,y),Vector2(32,32),.26+.06*sin(q*6+i),.72*pow(sin(PI*q),2))

static func draw(ui,f) -> void:
	var t:float=ui.t-f.opened
	ui.draw_texture_rect(ui.sprites.reunion,Rect2(ORIGIN,Vector2(1360,567)),false)
	pose(ui,t-f.CONTACT)
	if not ui.reduced: air(ui,t)
	ui.draw_set_transform(Vector2.ZERO)
	ui.box(0,0,1360,83,ui.INK)
	ui.box(0,83,1360,3,ui.GOLD)
	ui.box(0,653,1360,3,ui.GOLD)
	ui.box(0,656,1360,144,ui.INK)
