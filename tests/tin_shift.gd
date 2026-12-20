## A complete, earned save for testing return trips and the next underground
## tournament. No fixture money, direct yard mutations or solved save files.
extends "line_ui.gd"

var jobs:Array
var hunts:Array

func fixture(name:String) -> Array:
	var file:String=get_script().resource_path.get_base_dir().path_join(name+".json")
	return JSON.parse_string(FileAccess.get_file_as_string(file))

func haul(n:int,contract:=false) -> void:
	if contract:
		key(KEY_N)
		if n>=3: key(KEY_2)
		click(210+n)
	else:
		key(KEY_C)
		check(game.rig.job==n,"Open order %d"%(n+1))
	advance(96)
	var moves:Dictionary=hunts[n] if contract else jobs[n]
	var push:Array=moves.pulse
	for i in moves.flips: key(KEY_Q if i==0 else KEY_E)
	for j in moves.order.size():
		key(KEY_1+int(moves.order[j]))
		if not push.is_empty() and j==push[0]:
			advance(int(push[1]))
			key(KEY_A if push[2]<0 else KEY_D)
		advance(780)
	check(game.rig.won and game.rig.settled,"Collect haul %d"%n)
	if game.screen=="choice":
		key(KEY_S if game.yard.installed[game.yard.pending] else KEY_I)
	key(KEY_L)
	check(game.screen=="lot","Return after hauling %d"%n)

func restore(n:int,stock:Array):
	await launch()
	key(KEY_F)
	var y=game.yard
	var q:Dictionary=y.project_quote()
	check(q.stage==n and q.ready,"Enough material to repair Tin %d"%n)
	var paid:int=y.cash-q.cost
	await shot("waiting-"+str(n))
	key(KEY_Y)
	key(KEY_Y)
	check(y.line.stage==n+1 and y.line.stock==stock and y.cash==paid,"Pay once for stage %d"%n)
	advance(50)
	await shot("signed-"+str(n))
	key(KEY_ESCAPE)

func clock_in():
	jobs=fixture("routes")
	hunts=fixture("duels")
	await launch()
	haul(0)
	for i in [2,3,1]:
		radio(game.yard.freight_step())
		key(KEY_ENTER)
		bout(i)
	key(KEY_F)
	click(93)
	duel(0)
	duel(3)
	haul(1)
	key(KEY_F)
	advance(46)
	await shot("stamped")
	key(KEY_ENTER)
	key(KEY_ENTER)
	key(KEY_ENTER)
	check(game.yard.fit[2]==3 and game.yard.cash==2515,"Viper arm pressed and fitted")
	key(KEY_L)
	for i in [1,2,4]: haul(i,true)
	haul(2)
	haul(5,true)
	await restore(0,[1,6])
	click(704)
	key(KEY_ESCAPE)
	for i in 2:
		key(KEY_4)
		advance(493)
		click(93)
	for i in range(3,8): haul(i)
	await restore(1,[1,1])
	key(KEY_T)
	click(718)
	key(KEY_L)
	await launch()
	check(game.yard.foreman.mode=="project","Resume Tin's last repair")
	for i in range(8,18): haul(i)
	check(game.yard.line.stock==[16,16] and game.yard.complete(),"Iron Valley rebuilt")
	for i in 4: duel(0)
	await restore(2,[4,0])
	key(KEY_L)
	await launch()
	var y=game.yard
	check(y.foreman.mode=="balance" and y.line.stage==3 and y.cash==7085,"Browser and native career balance")
	print("Career end. Tin %d, stock %s, $%d, cups %s."%[y.line.stage,str(y.line.stock),y.cash,str(y.cups)])

func run():
	await clock_in()
	key(KEY_F)
	await shot("restored")
	finish("Earned Tin through a cup, 18 jobs, 6 contracts, 3 expansions and an installed Viper arm")
