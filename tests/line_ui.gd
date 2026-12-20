## Workshop proof through real cuts, duels, the first tournament and a relaunch.
extends "freight_ui.gd"

func shift(order:Array,first:=false):
	advance(103)
	check(game.screen=="play","Shift open")
	for i in order:
		key(KEY_1+i)
		if first and i==3:
			advance(18)
			key(KEY_A)
		advance(780)
	check(game.rig.won and game.rig.settled,"Shift won")
	if game.screen=="choice":
		key(KEY_S if game.yard.installed[game.yard.pending] else KEY_I)
	key(KEY_L)
	check(game.screen=="lot","Back to lot")

func duel(n:int):
	key(KEY_N)
	if n==3: key(KEY_2)
	click(210+n)
	shift([0,2,1] if n else [1,4,3])

func double_click(at:Vector2):
	for i in 2:
		var e=InputEventMouseButton.new()
		e.position=at
		e.pressed=true
		e.button_index=MOUSE_BUTTON_LEFT
		e.double_click=i>0
		game._input(e)
		advance(9)

func project_proof():
	# A separate late save fixture exercises every stage without changing the
	# playing profile or rolling back any costs between consecutive purchases.
	var y=game.yard
	y.expansion=3
	y.cash=7000
	for i in 3:
		var q=y.project_quote()
		if q.is_empty():
			check(false,"Missing stage "+str(i))
			return
		y.line.stock=[q.plate,q.winding]
		key(KEY_F)
		advance(84)
		await shot("restore%d"%i)
		if i==2:
			key(KEY_T)
			double_click(Vector2(975,386))
			check(y.line.stage==2 and y.cash==5400 and y.foreman.mode=="balance","Balance never double-clicks through to Restore")
			key(KEY_T)
			double_click(Vector2(554,484))
			check(y.foreman.mode=="project","Priority never double-clicks through to a manual gate")
			key(KEY_T)
			pad(JOY_BUTTON_A)
			advance(13)
			pad(JOY_BUTTON_A)
			check(game.workshop.page=="workshop" and y.cash==5400,"Priority confirm cannot buy the suggested part")
		var money:int=y.cash
		pad(JOY_BUTTON_Y)
		pad(JOY_BUTTON_Y)
		check(y.line.stage==i+1 and y.cash==money-q.cost and y.line.stock==[0,0],"One stage and payment")
		check(game.workshop.page=="receipt","Stage receipt")
		advance(81)
		await shot("tin%d"%i)
		pad(JOY_BUTTON_B)
		if i==1:
			pad(JOY_BUTTON_LEFT_STICK)
			pad(JOY_BUTTON_DPAD_DOWN)
			pad(JOY_BUTTON_DPAD_DOWN)
			await shot("auto")
			pad(JOY_BUTTON_A)
			check(y.foreman.mode=="project","Target airlift")
		key(KEY_ESCAPE)
	check(y.foreman.mode=="balance","Tin balances after repair")
	await launch()
	key(KEY_F)
	check(game.yard.foreman.mode=="balance" and game.yard.line.stage==3,"Restored Tin and plan persisted")
	await shot("clocked")
	click(702)
	check(game.yard.foreman.mode=="off","Manual takeover")
	key(KEY_Y)
	check(game.yard.cash==2200,"No rebuy after final repair")

func run():
	await launch()
	key(KEY_F)
	check(game.screen=="expand" and game.yard.line.stock==[0,0],"Locked workshop leads to expansion")
	key(KEY_ESCAPE)
	key(KEY_C)
	shift([3,0,2],true)
	for n in [2,3,1]:
		radio(game.yard.freight_step())
		key(KEY_ENTER)
		bout(n)
	check(game.yard.tier<0 and game.yard.rack[3][3],"Ratchet claw salvaged")
	key(KEY_F)
	click(93)
	advance(328)
	await shot("conveyor")
	click(700)
	check(game.screen=="line" and game.yard.expansion==1,"Dock opened")
	advance(12)
	check(not game.workshop.busy(),"Idle is quiet")
	await shot("empty")
	pad(JOY_BUTTON_DPAD_DOWN)
	pad(JOY_BUTTON_DPAD_RIGHT)
	advance(12)
	check(game.yard.line.gates==[1,1],"Pad directs claws to windings")
	await shot("gate")
	pad(JOY_BUTTON_B)
	await launch()
	pad(JOY_BUTTON_LEFT_STICK)
	pad(JOY_BUTTON_X)
	check(game.screen=="line" and game.yard.line.gates==[1,1],"Keys and persisted gates")
	click(702)
	click(705)
	key(KEY_2)
	check(game.yard.line.gates==[0,1],"Manual switches in both directions")
	key(KEY_L)
	duel(0)
	check(game.yard.line.stock==[2,1],"Hunt yield")
	duel(3)
	check(game.yard.line.stock==[5,3],"Contract yield")
	key(KEY_C)
	shift([0,1,2])
	check(game.yard.line.stock==[7,4],"Job yield")
	key(KEY_F)
	advance(39)
	var y=game.yard
	var money:int=y.cash
	check(game.workshop.selection==14,"Recommend Viper arm")
	await shot("delivery")
	key(KEY_X)
	await shot("catalogue")
	click(754)
	click(709)
	check(y.cash==money and not y.rack[2][3],"Second tap cannot buy through the blueprint grid")
	advance(188)
	pad(JOY_BUTTON_X)
	pad(JOY_BUTTON_A)
	advance(13)
	pad(JOY_BUTTON_A)
	check(y.cash==money and not y.rack[2][3],"Double A selects a recipe without spending")
	key(KEY_X)
	key(KEY_ENTER)
	advance(13)
	key(KEY_SPACE)
	check(y.cash==money and not y.rack[2][3],"Enter then Space cannot spend through the catalogue")
	check(game.workshop.page=="workshop" and y.line.stock==[7,4],"Browsing does not spend")
	var old=y.fit.duplicate()
	# A distinct gate command ends the repeat. Space can toggle it back
	# immediately, even when three inputs arrive in the same frame.
	key(KEY_1)
	key(KEY_SPACE)
	check(y.line.gates==[0,1] and y.cash==money,"Switch and Space must both register")
	key(KEY_ENTER)
	key(KEY_Y)
	check(game.workshop.page=="receipt" and y.rack[2][3] and y.line.stock==[0,2] and y.cash==money-150,"Blueprint paid once")
	await shot("part")
	click(715)
	check(game.screen=="garage" and game.pit_view.slot==2 and game.menu_key==313 and y.fit==old,"Garage preview without replacing equipment")
	await shot("garage")
	key(KEY_ENTER)
	check(y.fit[2]==3,"Confirm the previewed Viper arm explicitly")
	await launch()
	check(game.yard.line.stock==[0,2] and game.yard.cash==money-150 and game.yard.rack[2][3],"Durable stock and part")
	key(KEY_F)
	check(game.workshop.delivery.is_empty(),"No repeat notification on reload")
	key(KEY_L)
	await project_proof()
	finish("Earned stock to Viper arm, build preview, Tin stages and automatic sorter")
