## Fresh arrival and repeated purchases through the native game input.
extends "scene_case.gd"

func tap(id:int,twice:=false) -> void:
	var e:=InputEventMouseButton.new()
	e.position=game.open_buttons()[id].get_center()
	e.button_index=MOUSE_BUTTON_LEFT
	e.double_click=twice
	e.pressed=true
	game._input(e)

func run():
	await launch()
	key(KEY_ENTER)
	check(game.screen=="play" and not game.rig.rush and game.rig.job==0,"Enter on first arrival starts the highlighted job")
	key(KEY_L)
	key(KEY_E)
	check(game.rig.rush,"E always opens the nearby station")
	key(KEY_L)
	key(KEY_RIGHT)
	advance(87)
	var release:=InputEventKey.new()
	release.keycode=KEY_RIGHT
	release.pressed=false
	game._input(release)
	advance(3)
	key(KEY_ENTER)
	check(game.screen=="yard","After walking Enter opens the nearby shop")
	if game.screen!="yard":
		finish("Reached wrong station")
		return
	var y=game.yard
	y.cash=11000
	# The left edge of the station overlaps the first gear card.
	key(KEY_ESCAPE)
	var edge:=InputEventMouseButton.new()
	edge.position=Vector2(350,256)
	edge.button_index=MOUSE_BUTTON_LEFT
	edge.pressed=true
	game._input(edge)
	advance(12)
	edge.double_click=true
	game._input(edge)
	check(game.screen=="yard" and y.cash==11000,"Station double tap cannot purchase gear")
	advance(60)
	var balance:int=y.cash
	for i in 3:
		var cost:int=y.cost(i)
		balance-=cost
		await shot("before-"+str(i))
		tap(60+i)
		advance(8)
		tap(60+i,i==0)
		check(y.levels[i]==1 and y.cash==balance,"One $%d purchase, got level %d and $%d"%[cost,y.levels[i],y.cash])
		if i==0: await shot("receipt")
		advance(77)
		balance-=y.cost(i)
		tap(60+i)
		check(y.levels[i]==2 and y.cash==balance,"An intentional later purchase still works")
		advance(66)
	await launch()
	check(game.yard.cash==balance and game.yard.levels==[2,2,2],"Six prices persisted")
	key(KEY_Y)
	var buyer=game.yard
	buyer.levels=[0,0,0]
	buyer.cash=3200
	key(KEY_TAB)
	key(KEY_ENTER)
	advance(7)
	pad(JOY_BUTTON_A)
	check(buyer.cash==2650 and buyer.levels[0]==1,"Mixed double confirm buys one level")
	advance(76)
	pad(JOY_BUTTON_A)
	check(buyer.cash==1000 and buyer.levels[0]==2,"A later controller press buys the next level")
	key(KEY_ESCAPE)
	buyer.cash=3600
	buyer.wins[0]=1
	key(KEY_N)
	key(KEY_3)
	var price:int=buyer.price(0)
	tap(220)
	advance(9)
	tap(220,true)
	check(buyer.mod==0 and buyer.built[0] and buyer.cash==3600-price,"A double tap at the forge keeps the prototype equipped")
	advance(74)
	tap(220)
	check(buyer.mod==-1 and buyer.cash==3600-price,"Deliberate unequip remains free")
	key(KEY_L)
	buyer._load_spares({"spares":[
		{"id":71,"slot":2,"family":0,"condition":68,"fresh":false},
		{"id":72,"slot":2,"family":0,"condition":77,"fresh":false}
	]})
	key(KEY_G)
	key(KEY_S)
	advance(9)
	key(KEY_S)
	check(game.screen=="spares" and buyer.spares.size()==2 and buyer.cash==3600-price,"The shortcut that opens spares must not sell the first item on a double press")
	advance(66)
	key(KEY_S)
	check(buyer.spares.size()==1 and game.open_buttons().has(356),"Deliberate sale")
	if game.open_buttons().has(356):
		var pocket:int=buyer.cash
		tap(356)
		advance(9)
		tap(354,true)
		check(buyer.cash==pocket and buyer.spares[0].condition==68,"Next Spare never also pays for repair")
		advance(66)
		tap(354)
		check(buyer.cash<pocket and buyer.spares[0].condition==100,"Intentional repair")
	finish("Fresh Enter, three upgrades, prototype and spare inputs by mouse, keyboard and controller")
