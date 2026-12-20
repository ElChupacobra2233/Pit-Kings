## Ring damage is a visual reconstruction of a committed turn. No physics state
## or random draws feed back into combat. Rendering twice gives the same pose.
extends RefCounted

const INK := Color("#07101d")
const RUST := Color("#7b312b")
const HOT := Color("#ff7041")
const CORE := Color("#ffda67")
const ARC := Color("#79f7ff")
const STEEL := Color("#8196ab")
const TIME_TO_FLOOR := .49
const SHOULDER := Vector2(121,161)
const PALM := Vector2(264,217)

static func scar(ui, transform:Transform2D, point:Vector2, fraction:float) -> void:
	ui.draw_set_transform_matrix(transform.translated_local(point))
	var crack := PackedVector2Array([Vector2(-16,-18),Vector2(-4,0),Vector2(6,-5),Vector2(15,17)])
	ui.draw_polyline(crack,INK,8,true)
	ui.draw_polyline(crack,HOT if fraction<.5 else STEEL,3,true)
	if fraction<.5:
		ui.draw_line(Vector2(-4,0),Vector2(-16,8),INK,6,true)
		ui.draw_line(Vector2(-4,0),Vector2(-16,8),CORE,2,true)

static func socket(ui, transform:Transform2D, joint:Vector2, elapsed:float) -> void:
	ui.draw_set_transform_matrix(transform.translated_local(joint))
	for i in 4:
		ui.draw_circle(Vector2.ZERO,[29,24,20,15][i],[INK,STEEL,RUST,INK][i],true,-1,true)
	for i in 6:
		ui.draw_circle(Vector2.from_angle(i*TAU/6)*22,2.5,INK,true,-1,true)
	for i in 3:
		var wiggle := 0.0 if ui.reduced else sin(elapsed*6+i)*4.0
		var tip := Vector2(18+i*8+wiggle,50+i%2*19)
		var line := PackedVector2Array([Vector2(i*8-8,-4),Vector2(i*12,24),
			Vector2(24+i*9,36),tip])
		ui.draw_polyline(line,INK,9,true)
		ui.draw_polyline(line,[HOT,ARC,CORE][i],4,true)
		ui.draw_line(tip,tip+Vector2(-2,8),CORE,3,true)
	ui.draw_set_transform(Vector2.ZERO)
	if ui.reduced: return
	var origin := transform*joint
	for i in 9:
		var age := fposmod(elapsed+i*.13,1.1)
		var center := origin+Vector2(14*sin(age*5+i)+26*age,-97*age)
		ui.draw_circle(center,6+18*age,Color(Color("#788997"),.36*(1-age/1.1)),true,-1,true)
	for i in 8:
		var age := fposmod(elapsed+.043*i,.68)
		if age>.22: continue
		var speed := Vector2.from_angle(2.35*i)*(151+i*28)
		var pos := origin+speed*age+Vector2(0,900*age*age)
		ui.draw_line(pos,pos+speed*.037,Color(CORE,1-age/.23),3,true)

# Analytic ballistic arc followed by two smaller bounces. The initial shoulder
# position matches the rival's lunge. Detached equipment stays on the floor.
static func debris(view, elapsed:float) -> void:
	var pit=view.pit
	var ui=view.ui
	var slot:int=pit.severed
	if slot<0 or elapsed<0: return
	var arm:bool=slot==2
	var anchor:=Vector2(202,198) if arm else PALM
	var start:=Vector2(837,394) if arm else Vector2(765,423)
	var end:=Vector2(1135,529) if arm else Vector2(1140,541)
	var t:=clampf(elapsed/TIME_TO_FLOOR,0,1)
	var pos:=start.lerp(end,t)
	pos.y-=4*t*(1-t)*171.0
	var angle:float=t*(5.91 if arm else 5.95)
	var bounce:=maxf(0,elapsed-TIME_TO_FLOOR)
	pos.x+=minf(1,bounce/.24)*71
	if bounce<.16:
		pos.y-=26*4*(bounce/.16)*(1-bounce/.16)
	else:
		var u:=clampf((bounce-.16)/.08,0,1)
		pos.y-=6*4*u*(1-u)
	angle+=minf(1,bounce/.24)*.62
	ui.draw_set_transform(Vector2(pos.x,593),0,Vector2(1,.16))
	ui.draw_circle(Vector2.ZERO,87 if arm else 59,Color(INK,.68),true,-1,true)
	var mat:=Transform2D(angle,Vector2(-.74,.74),0,pos).translated_local(-anchor)
	if arm: view.part_sprite(2,pit.enemy.parts[2],mat,Color.WHITE)
	view.part_sprite(3,pit.enemy.parts[3],mat,Color.WHITE)
	ui.draw_set_transform(Vector2.ZERO)
	if ui.reduced or bounce<=0 or bounce>.2: return
	for i in 15:
		var velocity:=Vector2((i-7)*53,-(i%5+1)*70)
		var at:=Vector2(end.x,592)+velocity*bounce+Vector2(0,1210*bounce*bounce)
		if at.y<600: ui.draw_line(at,at+velocity*.03,CORE,3,true)

static func floor_hit(ui, player:bool, elapsed:float) -> void:
	if elapsed<0 or elapsed>.3 or ui.reduced: return
	var at:=Vector2(241 if player else 1119,577)
	var fade:=1.0-elapsed/.3
	for i in 22:
		var dir:=Vector2.from_angle(-PI*(i+.5)/22)
		var v:=dir*(280+53*(i%5))
		var point:=at+v*elapsed+Vector2(0,780*elapsed*elapsed)
		if point.y<593: ui.draw_line(point,point+v*.036,Color(HOT if i%3 else CORE,fade),4,true)
	ui.draw_set_transform(at,0,Vector2(1,.15))
	ui.draw_arc(Vector2.ZERO,33+elapsed*743,0,TAU,54,Color(CORE,fade),8,true)
	ui.draw_set_transform(Vector2.ZERO)
