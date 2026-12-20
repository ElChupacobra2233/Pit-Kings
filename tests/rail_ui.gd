## Controller, mouse, keyboard and film transport against a disposable late
## profile. Use tests/last_shift.gd to exercise the unlocks without overrides.
extends "scene_case.gd"

const ROUTES:=[
	[[3,0,1,0],"A1 B3 A2 B4 A3 B3 B4 B1",69],
	[[2,2,1,1],"C3 C2 B2 B4 B1 B1 B4",71],
	[[3,0,1,3],"C3 C3 C2 B4 B1 B3 B4 B1",43]
]

func seed_yard():
	var rack:=[]
	for i in 4: rack.append([true,true,true,true,true,true,true])
	var y=game.yard
	y.restore({"seed":74,"cash":2300,"paint":4,"callsign":"TIN-7","fit":[3,0,1,0],"unlocked":17,
		"expansion":3,"line":{"stage":3},"route":2,"viper_win":true,"linked":true,
		"cleared":[true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true],
		"installed":[true,true,true,true,true,true],"dispatch":{"active":-1,"legs":[3,3,3,3,3,3]},
		"rack":rack})
	check(game.save_profile(),"Write disposable profile")

func fight(i:int):
	var route:Array=ROUTES[i]
	var y=game.yard
	var v=game.pit_view
	for n in 4:
		if route[0][n]!=y.fit[n]: check(y.mount(n,route[0][n]),"Fit slot %d"%n)
	check(game.save_profile(),"One profile before rival %d"%i)
	var before:Dictionary=y.dump()
	key(KEY_1+i)
	advance(66)
	await shot("platform-%d"%i)
	pad(JOY_BUTTON_A)
	var p=v.pit
	check(game.screen=="arena" and v.rail.active(v) and p.bout==i and p.settled,"Begin guard %d"%i)
	if not v.rail.active(v): return
	advance(92)
	if i==0:
		pad(JOY_BUTTON_START)
		await shot("pause")
		pad(JOY_BUTTON_A)
		check(p.turn==0 and v.rail.warned_turn==0,"Resume without spending a move")
	var signals:=[]
	for code in route[1].split(" "):
		var s:="_BAC".find(code[0])
		var a:=int(code[1])-1
		if s!=p.target: click(340+s)
		var state:Dictionary=v.rail.showing(v)
		signals.append(state)
		var turn:int=p.turn
		if state.cue.hot: await shot("%s-%d"%[state.cue.kind,turn])
		var r:Dictionary=p.preview(a)
		check(r.enabled and p.target==s,"Planned counter "+code)
		if turn%2: click(330+a)
		else: key(KEY_1+a)
		key(KEY_2)
		check(p.turn==turn+1 and p.last.taken==r.taken and p.last.dealt==r.damage and p.last.joint_damage==r.joint,"Forecast and input lock")
		if p.done:
			check(game.rail_series.cleared==i+1,"Milestone banked before victory animation")
			check(y.dump()==before,"KO did not pay or alter equipment")
		advance(51)
		check(v.rail.showing(v)==state,"Signal remains on impact")
		if p.last.broken>0: await shot("broken-%d"%i)
		if p.done:
			advance(37)
			await shot("floor-%d"%i)
		advance(80)
	check(p.won and p.hp==route[2] and game.screen=="pit_result","Exact KO HP")
	await shot("result-%d"%i)
	var saved:Dictionary=game.rail_series.reel()
	var milestone:Dictionary=game.rail_series.dump()
	check(saved.bout==i and saved.event==1 and v.film.last.is_empty(),"Separate event tape")
	click(448)
	check(game.screen=="replay" and v.film.speed==.5,"Review the final strike")
	advance(151)
	await shot("review-%d"%i)
	check(v.rail.showing(v)==signals.back(),"Final blow shows the original warning")
	pad(JOY_BUTTON_B)
	check(is_same(p,v.pit) and game.screen=="pit_result","Back to live result")
	key(KEY_ENTER)
	check(game.screen=="terminus" and v.pit.cups.size()==3 and game.terminus.advance_offer,"Restore paid roster")
	advance(65)
	await shot("won-%d"%i)
	key(KEY_H)
	check(game.screen=="replay" and v.pit.turn==0,"See last fight on platform")
	for j in signals.size():
		pad(JOY_BUTTON_RIGHT_SHOULDER)
		check(v.pit.turn==j+1 and v.rail.showing(v)==signals[j],"Film signal %d"%j)
	pad(JOY_BUTTON_B)
	check(v.pit.cups.size()==3 and game.screen=="terminus" and game.rail_series.dump()==milestone and y.dump()==before,"Viewing made no progress")
	if i<2:
		key(KEY_ENTER)
		check(game.terminus.selected==i+1 and game.screen=="terminus","Next points to the next guard")
		await launch()
		check(game.rail_series.reel()==saved and game.rail_series.dump()==milestone,"Film and progress retained")
		key(KEY_T)

func loss_and_retry():
	var state:Dictionary=game.yard.dump()
	var v=game.pit_view
	key(KEY_ENTER)
	var p=v.pit
	for i in 12:
		if p.done: break
		# Deliberately take the dangerous matchup and strike the plated body.
		key(KEY_1+(p.intent+2)%3)
		advance(132)
	check(game.screen=="pit_result" and not p.won,"A lost attempt ends at the platform decision")
	await shot("loss")
	var series=game.rail_series
	var film:Dictionary=series.reel()
	check(series.cleared==0 and series.memory==1 and film.get("event")==1,"Turnstile remembers a body attempt")
	check(v.film.last.is_empty() and state==game.yard.dump(),"A loss is unpaid and writes a separate reel")
	if game.screen!="pit_result": return
	pad(JOY_BUTTON_Y)
	check(game.screen=="replay" and v.film.speed==.5,"Watch a loss in slow motion")
	pad(JOY_BUTTON_B)
	pad(JOY_BUTTON_X)
	check(game.screen=="arena" and v.pit.turn==0 and v.pit.cue().slot==1,"Retry with the remembered plate")
	advance(130)
	pad(JOY_BUTTON_START)
	key(KEY_R)
	check(game.screen=="arena" and v.pit.turn==0,"Retry from pause")
	key(KEY_ESCAPE)
	click(336)
	await launch()
	check(game.rail_series.reel()==film and game.yard.dump()==state,"Both retries leave the loss intact")
	key(KEY_T)

func run():
	await launch()
	key(KEY_T)
	check(game.screen=="lot" and not game.open_buttons().has(900),"Hidden before last repair")
	seed_yard()
	await launch()
	await shot("lot")
	key(KEY_I)
	await shot("journal")
	check(game.office.journal.page(game).tag=="terminus","Journal selects the first rival")
	key(KEY_ENTER)
	check(game.screen=="terminus","Enter the platform")
	if game.screen!="terminus":
		finish("Failed to reach the platform")
		return
	key(KEY_ESCAPE)
	pad(JOY_BUTTON_LEFT_STICK)
	pad(JOY_BUTTON_RIGHT_STICK)
	check(game.screen=="terminus" and game.terminus.controller,"L3 then R3 from the yard")
	key(KEY_3)
	key(KEY_ENTER)
	check(game.terminus.selected==0 and game.screen=="terminus","No jump to the final fight")
	key(KEY_ENTER)
	key(KEY_1)
	advance(43)
	key(KEY_ESCAPE)
	click(336)
	check(game.screen=="terminus" and game.rail_series.memory==0 and game.rail_series.reel().is_empty(),"Leaving a paused fight discards it")
	await loss_and_retry()
	for i in 3: await fight(i)
	if game.screen=="terminus":
		key(KEY_R)
		check(game.terminus.arrival,"The seventh crew returns")
		advance(80)
		check(not game.terminus.clasped,"Leave the door open until contact")
		await shot("signal")
		pad(JOY_BUTTON_B)
		check(game.screen=="lot" and not game.terminus.arrival,"Leaving early without waiting")
		pad(JOY_BUTTON_BACK)
		check(game.screen=="roll" and game.roll.crew==6,"Porter joins the six")
		await shot("all-home")
		pad(JOY_BUTTON_A)
		check(game.terminus.arrival,"Crew card plays the reunion")
		advance(164)
		await shot("ready")
		advance(50)
		check(not game.terminus.clasped,"No early contact cue")
		advance(3)
		check(game.terminus.clasped,"Hands meet at 1.8 seconds")
		await shot("clasp")
		advance(192)
		await shot("dawn")
		key(KEY_ENTER)
		check(game.screen=="terminus" and not game.terminus.arrival,"Return to the platform")
		key(KEY_F2)
		key(KEY_R)
		check(game.terminus.clasped and game.reduced,"No waiting with reduced motion")
		await shot("reduced")
		key(KEY_ESCAPE)
		key(KEY_F2)
		key(KEY_G)
		key(KEY_Q)
		check(game.pit_view.pit.cup==0 and game.yard.tier==0 and not game.pit_view.pit.settled,"Subsequent ordinary cup can settle")
	finish("Three guards, 69, 71 and 43 HP, event film, controls and ordinary cup")
