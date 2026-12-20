## Choose one concrete lead from the live yard. This never settles a job or bout.
extends RefCounted

const DATA := "res://journal.json"
var pages: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DATA))

func lead(y,belts) -> String:
	if y.tier>=0:
		if y.tier==0 and y.bout==1 and not y.rack[3][3]: return "claw"
		return "resume"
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
	return "endless"

func page(ui) -> Dictionary:
	var y=ui.yard
	var v=ui.pit_view
	var tag:=lead(y,v.belts.rules)
	var card:Dictionary=pages[tag].duplicate()
	card.tag=tag
	if tag=="resume":
		var rival:Dictionary=v.pit.cups[y.tier].bouts[y.bout]
		card.index=card.index.format({"bout":y.bout+1})
		card.title=rival.name.to_upper()
		card.art="f%d_head"%rival.parts[0]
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
	var tag:=lead(y,v.belts.rules)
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
		"endless": ui.run_rush()

static func totals(y,belts) -> Array:
	var parts:=0
	var trophies:=0
	for row in y.rack: parts+=row.count(true)
	for i in 3:
		if belts.count(i)==3: trophies+=1
	return [y.cleared.count(true),y.installed.count(true),parts,trophies]
