## Choose one concrete lead from the live yard. This never settles a job or bout.
extends RefCounted

const DATA := "res://journal.json"
var pages: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DATA))

func lead(y,belts,rail=null) -> String:
	if y.tier>=0:
		if y.tier==0 and y.bout==1 and not y.rack[3][3]: return "claw"
		return "resume"
	if y.trip_job()>=0: return "crew"
	if rail and y.line.stage==3 and y.relay_unlocked():
		if rail.cleared<3: return "terminus"
		if not y.complete() or y.unlocked<17: return "campaign"
		return "crew" if y.crews_home()<6 else "reunion"
	if not y.cleared[0]: return "motor"
	if not y.rack[3][3]: return "claw"
	if y.expansion==0:
		if y.fit[3]!=3: return "fit"
		if y.cash<y.plans[0].cost: return "purse"
		return "conveyor"
	if y.wins[0]==0: return "hunt"
	if y.wins[3]==0: return "contract"
	for i in 3:
		if y.cups[i]>0 and belts.count(i)<3: return "belts"
	if not y.complete(): return "campaign"
	if y.cups[2]==0: return "garage"
	if y.unlocked==17 and y.crews_home()<6: return "crew"
	return "endless"

func page(ui) -> Dictionary:
	var y=ui.yard
	var v=ui.pit_view
	var tag:=lead(y,v.belts.rules,ui.rail_series)
	var card:Dictionary=pages[tag].duplicate()
	card.tag=tag
	card.hint=ui.bindings.hint(tag,card.hint,ui.pad_mode)
	if tag=="resume":
		var rival:Dictionary=v.pit.cups[y.tier].bouts[y.bout]
		card.index=card.index.format({"bout":y.bout+1})
		card.title=rival.name.to_upper()
		card.art="f%d_head"%rival.parts[0]
	elif tag=="terminus":
		var i:int=ui.rail_series.cleared
		card.index=card.index.format({"n":i})
		card.title=ui.rail_series.offer(y,i).name.to_upper()
		card.goal=ui.freight.data.terminus[i].tip
	elif tag=="crew":
		var id:int=ui.roll.suggested(y)
		var job:int=y.trip_job()
		card.art="crew%d"%id
		card.index=card.index.format({"home":y.crews_home()})
		card.title=y.manifests[id].crew.to_upper()
		if job>=0:
			card.goal="Next stop    /    "+ui.rig.jobs[job].name
			card.hint=ui.rig.jobs[job].goal+" and bank $%d."%ui.rig.jobs[job].target
	elif tag=="belts":
		for i in 3:
			if y.cups[i]>0 and v.belts.rules.count(i)<3:
				card.art="belt%d"%i
				card.title=v.belts.rules.BELTS[i].to_upper()
				break
	elif tag=="claw" and y.tier>=0:
		card.action="FACE RATCHET"
	elif tag=="claw":
		card.goal="Beat Tin Lizzy. Take Ratchet’s claw next."
		card.hint="On bout 2 aim for the claw, then win."
	return card

func follow(ui) -> void:
	var y=ui.yard
	var v=ui.pit_view
	var tag:=lead(y,v.belts.rules,ui.rail_series)
	ui.enter_lot()
	match tag:
		"motor": ui.reset_job(0)
		"claw","purse","resume": v.begin(maxi(y.tier,0))
		"fit":
			v.garage()
			v.slot=3
			ui.menu_key=313
		"conveyor": ui.visit(3)
		"hunt": ui.open_night(0)
		"contract": ui.open_night(1)
		"belts":
			for i in 3:
				if y.cups[i]>0 and v.belts.rules.count(i)<3:
					v.belts.select_cup(i)
					v.belts.open(v)
					break
		"campaign": ui.visit(2)
		"garage": v.garage()
		"crew": ui.roll.open(ui)
		"terminus": ui.terminus.open(ui)
		"reunion":
			ui.terminus.open(ui)
			ui.terminus.home_action(ui)
		"endless": ui.run_rush()

static func totals(y,belts) -> Array:
	var parts:=0
	var trophies:=0
	for row in y.rack: parts+=row.count(true)
	for i in 3:
		if belts.count(i)==3: trophies+=1
	return [y.cleared.count(true),y.installed.count(true),parts,trophies]
