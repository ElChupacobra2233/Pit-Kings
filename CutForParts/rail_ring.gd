## The service track shares the arena clock, posing and film transport.
## Its machine roster and bout records never enter an ordinary cup.
extends RefCounted

const Rules = preload("res://last_freight.gd")
const Layout = preload("res://rail_ring_layout.gd")
var original = null
var before:Dictionary={}
var first:=false
var warned_turn:=-1
var plate_set:=-1

func prepare(ui) -> void:
	if ui.sprites.has("freight_pit"): return
	for key in ["freight_pit","freight_crowd","freight_voltage"]:
		ui.sprites[key]=load("res://art/"+key+".png")
	for i in 3:
		for part in ["head","motor","arm","claw","leg"]:
			ui.load_art("lf%d_%s"%[i,part])
	for key in ["lf0_plate","lf1_ram","lf2_press","lf2_siphon","marr","marr_radio"]:
		ui.load_art(key)

func active(v) -> bool:
	return v.pit is Rules.Ring

func fight(v,id:int) -> bool:
	var ui=v.ui
	if ui.screen!="terminus" or original!=null or not ui.terminus.ready(ui.yard): return false
	if v.belts.active or v.film.practice or not v.film.return_to.is_empty(): return false
	var match_pit=ui.rail_series.start(ui.yard,id,ui.yard.rules())
	if not match_pit: return false
	prepare(ui)
	original=v.pit
	v.pit=match_pit
	before={}
	first=false
	warned_turn=-1
	v.enter_ring()
	return true

func signal_turn(v) -> void:
	if original==null or v.ui.screen!="arena" or v.pit.done or warned_turn==v.pit.turn: return
	var cue:Dictionary=v.pit.cue()
	warned_turn=v.pit.turn
	if cue.hot: v.ui.sound("lf"+cue.kind)
	elif not v.pit.turn: v.ui.sound("bell")

func snapshot(p) -> Dictionary:
	return {"cue":p.cue(),"energy":p.energy,"intent":p.intent}

func showing(v) -> Dictionary:
	# In a film the playhead labels the strike most recently seen. Keep the
	# tell the fighter responded to, even when stepping through the film.
	if v.ui.screen=="replay" and v.pit.turn and not v.film.event_before.is_empty(): return v.film.event_before
	if v.turn_time<v.TURN_DURATION and not before.is_empty(): return before
	return snapshot(v.pit)

func record(v,prior:Dictionary) -> void:
	before=prior
	var series=v.ui.rail_series
	series.record(v.pit)
	if v.pit.done:
		first=series.finish(v.yard,v.pit)
		v.ui.save_profile()

func leave(v,retry:=false) -> void:
	if original==null or v.ui.screen not in ["pit_result","pit_pause"]: return
	var id:int=v.pit.bout
	var advanced:bool=first and v.pit.won
	v.ui.rail_series.cancel()
	v.pit=original
	original=null
	first=false
	before={}
	v.break_time=-1
	v.turn_time=v.TURN_DURATION
	v.ui.terminus.return_from_bout(v.ui,id,advanced and not retry)
	if retry: fight(v,id)

func hit(v,id:int) -> void:
	if v.ui.screen!="pit_result": return
	match id:
		448: v.film.watch(v,v.ui.rail_series.reel(),true)
		335: leave(v,not v.pit.won)
		336: leave(v,v.pit.won)

func advice(v) -> String:
	var p=v.pit
	if p.bout==0:
		var where:String=["body","body","arm","claw"][v.ui.rail_series.memory]
		return "Turnstile remembers the %s. Aim elsewhere next time."%where
	if p.won:
		return "The Auditor is on the last car." if p.bout==1 else "Check on Porter 7 at the platform."
	if p.bout==1: return "Sever the arm or spend Overdrive on impact."
	return "Save full charge. Counter the press." if p.phase else "Cut the claw or counter at full charge."
