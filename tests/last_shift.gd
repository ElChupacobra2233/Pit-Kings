## Ordinary controls from a blank save to the last crew. No fixture money,
## direct unlocks, commissioned transfers or changes to the ruling.
extends "roll_call.gd"

const GUARDS:=[
	["A1 B3 A4 B3 B3 B4 B1 B3",56],
	["C3 C2 B2 B4 B1 B1 B4",33],
	["C3 C3 C2 B2 B1 B3 B4 B1 B3",26]
]

func sample(name:String) -> void:
	for arg in OS.get_cmdline_user_args():
		if not arg.begins_with("--sample-dir="): continue
		var folder:=arg.trim_prefix("--sample-dir=")
		var out:=folder.path_join(name+".pitking.json")
		if not folder.is_absolute_path() or not DirAccess.dir_exists_absolute(folder) or FileAccess.file_exists(out):
			check(false,"Use an existing absolute folder and a fresh filename for the sample")
			return
		key(KEY_I)
		key(KEY_O)
		check(game.office.export_file(game,out),"Export "+name)
		key(KEY_ESCAPE)
		check(game.screen=="lot","Return to the yard")

func bring_tin():
	await clock_in()
	key(KEY_T)
	check(game.screen=="lot" and not game.terminus.ready(game.yard),"Tin still needs the signal")
	key(KEY_G)
	key(KEY_4)
	click(313)
	key(KEY_L)
	for i in 3:
		radio("race" if i==0 else "resume")
		key(KEY_ENTER)
		bout(1)
	radio("signal")
	key(KEY_ENTER)
	advance(1040)
	check(game.freight.page=="evidence","The lift reaches the payroll press")
	key(KEY_ENTER)
	click(604)
	check(game.yard.route==2 and game.yard.relay_unlocked(),"Broadcast the evidence")
	key(KEY_ENTER)
	check(game.screen=="link","Go straight to the relay")
	pad(JOY_BUTTON_A)
	key(KEY_L)
	await launch()
	check(game.yard.fit==[0,0,3,3] and game.yard.rules()==2,"Miner pair and Viper arms")
	check(game.terminus.ready(game.yard) and not game.yard.crews_home(),"Arena before any return trips")
	print("Arrival at the service track. $%d, stock %s, %s, %s."%[game.yard.cash,game.yard.line.stock,game.yard.cups,game.yard.fit])

func guard(id:int):
	var y=game.yard
	var wallet:int=y.cash
	var profile:Dictionary=y.dump()
	var old:Dictionary=game.pit_view.film.last.duplicate(true)
	check(game.screen=="terminus" and game.terminus.selected==id,"Next rival")
	key(KEY_ENTER)
	var p=game.pit_view.pit
	if game.screen!="arena" or p.cup!=3:
		check(false,"Failed to start guard %d"%id)
		return
	advance(98)
	for code in GUARDS[id][0].split(" "):
		var target:="_BAC".find(code[0])
		if target!=p.target: click(340+target)
		check(p.target==target,"Target at "+code)
		var forecast:Dictionary=p.preview(int(code[1])-1)
		if p.cue().hot and p.turn>=2: await shot("stop-%d-%d"%[id,p.turn])
		key(KEY_1+int(code[1])-1)
		check(forecast.taken==p.last.taken and not p.last.penalty,"Clean exchange "+code)
		advance(132)
	check(game.screen=="pit_result" and p.won and p.hp==GUARDS[id][1],"Exact health after "+p.enemy.name)
	check(y.cash==wallet and y.dump()==profile and game.pit_view.film.last==old,"Ordinary cups and earnings stay intact")
	check(game.rail_series.cleared==id+1,"Sequential clear")
	await launch()
	check(game.pit_view.film.last==old and game.rail_series.reel().bout==id,"Both fights survive a restart")
	click(900)
	if id==2:
		click(905)
		key(KEY_H)
		advance(339)
		check(game.screen=="replay" and game.pit_view.pit.done,"Full final exchange")
		key(KEY_ESCAPE)
		check(game.screen=="terminus" and game.rail_series.cleared==3,"Review remains separate")

func run():
	await bring_tin()
	if errors:
		finish("Could not reach the old line")
		return
	sample("Last-Freight")
	await shot("all-open")
	key(KEY_I)
	key(KEY_ENTER)
	for i in 3:
		await guard(i)
		if errors: break
	if errors:
		finish("Service track failed")
		return
	await shot("sealed")
	key(KEY_R)
	check(game.screen=="roll" and game.roll.crew==0,"Find the missing crews after defeating Marr")
	var before:int=game.yard.cash
	for crew in 6:
		key(KEY_1+crew)
		key(KEY_ENTER)
		for leg in 3:
			await stop(crew,leg,crew==5 and leg==2)
			if errors: break
		if errors: break
	check(game.yard.crews_home()==6 and game.yard.cash==before+12320,"Only ordinary return wages")
	key(KEY_L)
	sample("Seventh-Car")
	await launch()
	var snapshot:Dictionary=game.yard.dump()
	key(KEY_I)
	check(game.office.journal.page(game).tag=="reunion","Journal signs off the seventh crew")
	key(KEY_ENTER)
	advance(302)
	check(game.terminus.arrival and game.screen=="terminus","See the crossing")
	await shot("reunion")
	key(KEY_ESCAPE)
	key(KEY_R)
	key(KEY_7)
	key(KEY_ENTER)
	check(game.screen=="terminus" and game.terminus.arrival,"Seventh seal rejoins Porter")
	key(KEY_ENTER)
	key(KEY_L)
	check(game.screen=="lot" and game.yard.dump()==snapshot,"Repeat the ending without changing the yard")
	print("Seven crews. $%d, stock %s, %s spares."%[game.yard.cash,game.yard.line.stock,game.yard.spares.size()])
	finish("From a fresh yard through 36 orders, six contracts, two cups, Tin, relay and three guards")
