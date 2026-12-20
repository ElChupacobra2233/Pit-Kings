## A trade is bound to a serial number, never to a list index. After a sale
## the receipt stays open until dismissed so a double tap cannot sell again.
extends RefCounted

const OPEN := Rect2(657,20,198,54)
const BACK := Rect2(286,594,181,66)
const REPAIR := Rect2(483,594,267,66)
const SELL := Rect2(765,594,309,66)
const PREV := Rect2(287,191,66,56)
const NEXT := Rect2(552,191,66,56)
const DARK := Color("#081528")
const PANEL := Color("#102640")
const LINE := Color("#365875")
const PALE := Color("#adcadb")
const WHITE := Color("#fffdf1")
const MINT := Color("#53f3e4")
const GOLD := Color("#ffc143")
const GRADE := ["COMMON","RARE","LEGENDARY"]
const COLORS := [MINT,Color("#d294ff"),GOLD]

var serial := 0
var sold := 0
var buyer := ""
var message := ""
var welded_at := -10.0
var opened_with_s := -1.0

func open(ui) -> void:
	if ui.yard.tier!=-1 or ui.yard.pending>=0:
		ui.notice="Finish the cup before trading spares."
		return
	ui.set_screen("spares")
	select(ui,0)

func select(ui,step:int) -> void:
	opened_with_s=-1.0
	message=""
	sold=0
	welded_at=-10.0
	var items:Array=ui.yard.spares
	var index:=items.size()-1
	if step:
		for i in items.size():
			if items[i].id==serial: index=posmod(i+step,items.size())
	serial=0 if items.is_empty() else items[index].id
	ui.sound("toggle")

func buttons(ui) -> Dictionary:
	var result:={351:BACK}
	if sold>0:
		if not ui.yard.spares.is_empty(): result[356]=REPAIR
	elif serial:
		if ui.yard.spares.size()>1:
			result[352]=PREV
			result[353]=NEXT
		if ui.yard.quote(serial).get("cost",0)>0: result[354]=REPAIR
		result[355]=SELL
	return result

func hit(ui,id:int) -> void:
	if not buttons(ui).has(id): return
	var q:Dictionary=ui.yard.quote(serial)
	match id:
		351:
			ui.set_screen("garage")
			ui.sound("toggle")
		352,353: select(ui,-1 if id==352 else 1)
		354:
			if ui.yard.repair(serial):
				welded_at=ui.t
				message="Bench tested. Ready for full price."
				ui.sound("weld")
				ui.save_profile()
				ui.menu_key=-1
			else: message="Need $%d more for repair."%(q.cost-ui.yard.cash)
		355:
			if not ui.yard.sell(serial): return
			sold=q.price
			buyer=q.buyer
			serial=0
			ui.menu_key=-1
			ui.save_profile()
			ui.sound("sell")
		356:
			select(ui,0)
			ui.menu_key=-1

func draw(v) -> void:
	var ui=v.ui
	var yard=v.yard
	v.backdrop("garage")
	ui.box(0,0,1360,800,Color("#040922bf"))
	v.frame(Rect2(250,94,860,612),LINE,DARK)
	v.label(286,153,"SPARE PARTS",43,WHITE)
	v.label(699,151,"%d / %d   IN STOCK"%[yard.spares.size(),yard.capacity],21,PALE,2)
	v.label(1071,151,"$%d"%yard.cash,34,GOLD,2,390)
	ui.box(285,170,788,2,LINE)
	ui.button(BACK,ui.prompt("BACK","B    BACK"),351,LINE,WHITE,23)
	if not serial:
		var more:bool=not yard.spares.is_empty()
		ui.cog(Vector2(680,310),86,MINT if sold else LINE,.46)
		v.label(680,321,"$" if sold else "?",37,WHITE,1)
		v.label(680,461,"SOLD   +$%d"%sold if sold else "NO SPARES YET",45,GOLD,1)
		v.detail(680,508,buyer+" took the spare. Your fitted parts are safe." if sold else "Tear off a part you already own, then win the bout.",22,WHITE,1,757)
		if more: ui.button(REPAIR,ui.prompt("N   NEXT SPARE","NEXT SPARE"),356,MINT,DARK,24)
		return
	var item:Dictionary
	var row:=0
	for i in yard.spares.size():
		if yard.spares[i].id==serial:
			row=i
			item=yard.spares[i]
	if item.is_empty(): return
	var q:Dictionary=yard.quote(serial)
	var ink:Color=COLORS[item.rarity]
	if yard.spares.size()>1:
		ui.button(PREV,ui.prompt("<","LB"),352,LINE,WHITE,25)
		ui.button(NEXT,ui.prompt(">","RB"),353,LINE,WHITE,25)
	v.label(453,229,"PART   %02d / %02d"%[row+1,yard.spares.size()],24,PALE,1)
	v.frame(Rect2(286,265,332,302),LINE,PANEL)
	for r in [84,108,128]:
		ui.draw_arc(Vector2(452,407),r,0,TAU,72,Color(ink,.16),2,true)
	v.part_thumb(item.slot,item.family,Vector2(452,403),228)
	var age:float=ui.t-welded_at
	if age<.54 and not ui.reduced:
		var origin:=Vector2(400+age*193,388)
		for k in 26:
			var vel:=Vector2.from_angle(k*2.4)*(100+k%6*57)
			var start:=origin+vel*fposmod(age+.015*k,.29)
			ui.draw_line(start,start+vel*.045,WHITE if k%2 else GOLD,3,true)
	v.label(312,547,"CONDITION",21,PALE)
	v.label(591,547,"%d%%"%item.condition,24,ink,2)
	ui.box(312,557,279,4,LINE)
	ui.box(312,557,2.79*item.condition,4,ink)
	v.label(651,219,GRADE[item.rarity]+"    /    #%04d"%item.id,22,ink)
	v.label(651,268,"%s %s"%[v.pit.families[item.family].to_upper(),v.SLOTS[item.slot].to_upper()],39,WHITE,0,416)
	ui.icon("rival%d"%item.rarity,Vector2(701,345),100)
	v.label(776,327,q.buyer.to_upper()+" OFFERS",21,PALE,0,297)
	v.label(776,377,"$%d"%q.price,44,GOLD)
	ui.box(651,412,422,2,LINE)
	if q.cost:
		v.detail(651,451,"Repaired price",20,WHITE)
		v.label(1073,451,"$%d"%q.restored,25,WHITE,2)
		v.detail(651,493,"Extra profit after fee",20,PALE)
		v.label(1073,493,"+$%d"%(q.restored-q.cost-q.price),25,MINT,2)
		ui.button(REPAIR,ui.prompt("R    REPAIR  $%d","REPAIR  $%d")%q.cost,354,MINT if yard.cash>=q.cost else LINE,DARK if yard.cash>=q.cost else WHITE,23)
	else:
		v.label(651,457,"FULLY RESTORED",28,MINT)
	v.detail(651,551,message if message else "Only the spare leaves your garage.",17,GOLD if message else PALE,0,424)
	ui.button(SELL,ui.prompt("S    SELL  +$%d","SELL  +$%d")%q.price,355,GOLD,DARK,25)
