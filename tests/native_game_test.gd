# Run from the source root.
# godot --headless --path CutForParts --script ../tests/native_game_test.gd
extends SceneTree

var m
var issues := 0
var path := "user://cfp-test-%d-%d.cfg"%[OS.get_process_id(),Time.get_ticks_usec()]
var routes

func _initialize():
	go.call_deferred()

func check(value:bool, message:String):
	if value: return
	printerr("Failed: ",message)
	issues+=1

func press(key,down:=true):
	var e = InputEventKey.new()
	e.keycode=key
	e.pressed=down
	m._input(e)

func gamepad(key):
	var e = InputEventJoypadButton.new()
	e.button_index=key
	e.pressed=true
	m._input(e)

func click(p):
	var e = InputEventMouseButton.new()
	e.button_index=MOUSE_BUTTON_LEFT
	e.position=p
	e.pressed=true
	m._input(e)

func clear_current_profile():
	for file in [path,path+".bak"]:
		if FileAccess.file_exists(file): DirAccess.remove_absolute(ProjectSettings.globalize_path(file))

func reload_game():
	if m: m.free()
	m=load("res://main.tscn").instantiate()
	m.profile_path=path
	m.pit_profile_path=path+".v5"
	m.previous_profile_path=path+".old"
	m.overdrive_profile_path=path+".older"
	m.legacy_profile_path=path+".legacy"
	root.add_child(m)
	m.set_process(false)
	await process_frame

func tick(count:int):
	for n in count: m._process(1.0/120.0)

func play_route(route,mouse:bool):
	for f in route.flips: press(KEY_Q if f==0 else KEY_E)
	for k in route.order.size():
		var id=int(route.order[k])
		if mouse: click(m.rig.parts[id].mark+m.BOARD)
		else: press(KEY_1+id)
		for frame in 630:
			if m.rig.balls.is_empty(): break
			if route.pulse and k==route.pulse[0] and frame==route.pulse[1]:
				click(m.LEFT.get_center() if route.pulse[2]==-1 else m.RIGHT.get_center())
			tick(1)
			if frame%50==0: await process_frame

func solve(ix:int):
	await play_route(routes[ix],ix%2==0)
	tick(210)
	await process_frame
	check(m.rig.done and m.rig.won and m.screen=="choice","Job %d must end in a win with one pending part"%ix)

func go():
	routes=JSON.parse_string(FileAccess.get_file_as_string("res://../tests/routes.json"))
	if not routes:
		printerr("Missing tests/routes.json")
		quit(1)
		return
	await reload_game()
	check(m.voices.size()==10 and m.sprites.size()>=36 and m.clips.size()>=12,"Missing art or sound")
	for k in ["lot","lot1","lot2","lot3","viper_head","viper_arm","viper_body","viper_claw","viper_motor"]:
		check(m.sprites.has(k),"Missing art "+k)
	for i in 7: check(m.sprites.has("worker%d"%i),"Missing walk frame %d"%i)
	for k in ["sever","weld","crash","step","chain","jackpot","expand","roar","unlock","plan","forge","punch","smash","guard","bell","champ"]:
		check(m.clips.has(k),"Missing sound "+k)
	for k in ["yard","rush","titans","arena"]: check(ResourceLoader.exists("res://audio/"+k+".wav"),"Missing music "+k)
	check(m.screen=="lot" and m.nearest_site()==0,"Fresh start in the scrapyard")
	press(KEY_W)
	press(KEY_D)
	tick(90)
	press(KEY_W,false)
	press(KEY_D,false)
	check(m.walker.y==515 and m.nearest_site()==1,"Walk across and into the yard")
	gamepad(JOY_BUTTON_A)
	check(m.screen=="yard","Controller workshop interaction")
	press(KEY_ESCAPE)
	click(Vector2(850,420))
	tick(110)
	check(m.screen=="orders","Auto-walk to dispatch")
	press(KEY_ESCAPE)
	click(Vector2(1190,420))
	tick(100)
	check(m.screen=="expand","Auto-walk to expansion site")
	await process_frame
	click(m.EXPAND_BUY.get_center())
	check(m.screen=="expand" and m.yard.expansion==0,"Cannot expand without cash")
	press(KEY_ESCAPE)
	click(Vector2(163,688))
	tick(250)
	check(m.screen=="lot" and m.walker==Vector2(163,682),"Ground click walks to boundary")
	click(m.HUB_STORY.get_center())
	check(m.screen=="play" and not m.rig.rush,"Campaign shortcut")
	for j in m.rig.jobs:
		check(m.UI.get_multiline_string_size(j.story,HORIZONTAL_ALIGNMENT_LEFT,343,16).y<=63,"Story overflow")
	click(m.PAUSE.get_center())
	check(m.screen=="manual","Pause")
	await process_frame
	press(KEY_ESCAPE)
	click(m.SOUND.get_center())
	check(m.muted,"Sound off")
	click(m.SOUND.get_center())
	check(not m.muted,"Sound restored")
	gamepad(JOY_BUTTON_DPAD_RIGHT)
	gamepad(JOY_BUTTON_A)
	check(m.rig.cuts==2,"Gamepad cut")
	press(KEY_J)
	tick(40)
	check(m.rig.balls.size()==1,"Order map pauses a fall")
	click(m.job_rect(1).get_center())
	check(m.screen=="orders","Locked order is unavailable")
	press(KEY_ESCAPE)
	press(KEY_R)
	press(KEY_4)
	press(KEY_3)
	press(KEY_6)
	tick(850)
	await process_frame
	check(not m.rig.won and m.screen=="result" and m.yard.cash==0,"Loss with zero cash")
	click(m.AGAIN.get_center())
	check(m.screen=="manual","Open help on loss")
	press(KEY_R)
	var income=0
	for ix in 18:
		check(m.rig.job==ix,"Sequential selection")
		m.hover=m.BOARD+m.rig.parts[1].mark
		m.queue_redraw()
		await process_frame
		await solve(ix)
		var slot = m.order.relic
		income+=m.rig.score
		if ix==0:
			press(KEY_R)
			press(KEY_Y)
			press(KEY_J)
			press(KEY_N)
			press(KEY_G)
			press(KEY_L)
			check(m.yard.pending==slot and m.screen=="choice","No bypass while unsettled")
			await reload_game()
			check(m.screen=="choice" and m.yard.cash==income,"Recover pending choice")
		# Sell every Arc coil. The last job cannot trigger the train yet.
		if m.yard.installed[slot] or slot==0:
			income+=m.yard.relics[slot].price
			click(m.SELL.get_center())
		else: click(m.INSTALL.get_center())
		await process_frame
		check(m.yard.pending==-1 and m.screen=="result","Receipt resolved")
		check(m.yard.cash==income,"No duplicated payout")
		if ix==2:
			press(KEY_Y)
			check(m.screen=="yard","Open shop")
			await process_frame
			press(KEY_ESCAPE)
		# Install and Next overlap. A repeat at the same point must not skip
		# results, but another deliberate click must advance to the next job.
		if m.yard.installed[slot] and m.sale_value==0:
			click(m.OKAY.get_center())
			check(m.screen=="result","Receipt ignored a repeat click")
		tick(48)
		click(m.OKAY.get_center())
	check(not m.yard.complete() and m.screen=="orders" and m.yard.count()==5,"Show replay options")
	await process_frame
	click(m.job_rect(0).get_center())
	check(m.rig.job==0,"Replay missing relic")
	await solve(0)
	click(m.INSTALL.get_center())
	check(m.screen=="ending" and m.yard.complete(),"Trigger final train after completing town")
	tick(240)
	await process_frame
	click(m.CLOSE_YARD.get_center())
	click(m.RESULT_YARD.get_center())
	check(m.screen=="yard" and m.yard.count()==6,"Complete panorama")
	await process_frame
	click(m.YARD_ORDERS.get_center())
	click(m.job_rect(10).get_center())
	press(KEY_Y)
	var start=m.yard.cash
	var paid=0
	for i in 3:
		for k in 2:
			# Leave time to read the new quote before deliberately buying level 2.
			if k: tick(66)
			paid+=m.yard.cost(i)
			click(m.upgrade_rect(i).get_center())
			check(m.yard.levels[i]==k+1,"Purchase %d level %d"%[i,k+1])
		click(m.upgrade_rect(i).get_center())
	check(m.yard.cash==start-paid,"All six purchases and price cap")
	click(m.CLOSE_YARD.get_center())
	check(m.rig.cuts==3,"Equipping does not change existing job")
	press(KEY_R)
	check(m.rig.cuts==5 and m.rig.pulses==3 and m.rig.rescues==2,"Equip after restart")
	await reload_game()
	check(m.rig.job==10 and m.yard.complete() and m.yard.cash==start-paid,"Reload job and wallet")
	check(m.rig.cuts==5 and m.rig.pulses==3 and m.rig.rescues==2,"Reload upgrades")
	m.free()
	m=null
	clear_current_profile()
	await overdrive()
	await night_market()
	await pit_kings()
	await profile_migration()
	print("Native UI: 18 wins, replay, receipt restore, ending, purchases, hub, upgrade migration, Overdrive, jackpot, expansions, losses, controls, six Night Market wins, fabrication, equipped mods, garage, three cups, nine knockouts and saves. %d failures."%issues)
	m.free()
	clear_current_profile()
	quit(1 if issues else 0)

func overdrive():
	var old:=ConfigFile.new()
	old.set_value("iron","yard",{"cash":8000,"unlocked":4})
	old.set_value("iron","job",4)
	old.save(path+".older")
	var digest:=FileAccess.get_sha256(path+".older")
	await reload_game()
	check(m.screen=="lot" and m.next_job==4 and m.yard.cash==8000,"Migrate previous campaign")
	check(FileAccess.file_exists(path),"Write new save at startup")
	m.yard.seed=3
	click(Vector2(170,423))
	tick(55)
	check(m.screen=="play" and m.rig.rush and m.order.machine==3,"Start Overdrive from station")
	check(m.chain_possible(),"Full chain available")
	press(KEY_1+m.order.links[0])
	check(not m.chain_possible(),"Cutting a linked part first breaks the chain")
	press(KEY_R)
	check(m.yard.seed==3 and m.order.fuse==1 and m.chain_possible(),"Restart preserves fusion rig")
	press(KEY_L)
	press(KEY_E)
	check(m.rig.rush and m.screen=="play" and m.yard.seed==3,"Leave and reenter preserves rig")
	await process_frame
	click(m.rig.parts[m.order.fuse].mark+m.BOARD)
	tick(60)
	check(m.rig.balls.size()==3 and m.rig.cuts==2,"One fuse triggers three linked parts")
	await process_frame
	tick(520)
	press(KEY_6)
	tick(600)
	press(KEY_5)
	tick(950)
	await process_frame
	check(m.rig.won and m.rig.jackpot and m.screen=="result","Jackpot win")
	check(m.yard.cash==8570 and m.yard.rank==2 and m.yard.high==1,"Jackpot payout and record")
	check(m.yard.pots==1 and m.yard.spins==1 and m.yard.seed!=3,"Lifetime counters and new seed")
	var next=m.yard.seed
	click(m.OKAY.get_center())
	check(m.rig.rush and m.screen=="play" and m.active_rank==2 and m.yard.seed==next,"Next fusion rig")
	click(m.TO_LOT.get_center())
	var cash=m.yard.cash
	for i in 3:
		click(Vector2(1190,420))
		tick(285)
		cash-=m.yard.plans[i].cost
		click(m.EXPAND_BUY.get_center())
		check(m.screen=="lot" and m.yard.expansion==i+1 and m.yard.cash==cash,"Expand %d"%i)
		await process_frame
	press(KEY_ENTER)
	click(m.EXPAND_BUY.get_center())
	check(m.yard.expansion==3 and m.yard.cash==cash,"Maxed lot spends no cash")
	await reload_game()
	check(m.screen=="lot" and m.next_job==4 and m.yard.expansion==3,"Lot reload and campaign selection")
	check(m.yard.rank==2 and m.yard.cash==cash and m.yard.seed==next,"Persisted Overdrive")
	click(m.HUB_RUSH.get_center())
	check(m.order.rate==195 and m.rig.rush,"Streak and building bonuses")
	m.yard.seed=6
	press(KEY_R)
	for key in [KEY_5,KEY_1,KEY_6]:
		press(key)
		tick(650)
	check(m.screen=="result" and not m.rig.won,"Overdrive loss")
	check(m.yard.rank==1 and m.yard.high==1 and m.yard.cash==cash,"Loss resets streak only")
	check(m.yard.spins==2 and m.yard.pots==1 and m.yard.seed!=6,"Loss rerolls")
	click(m.AFTER_LOT.get_center())
	press(KEY_C)
	check(m.screen=="play" and not m.rig.rush and m.rig.job==4 and m.rig.jobs.size()==18,"Return to campaign")
	check(FileAccess.get_sha256(path+".older")==digest,"Previous profile unchanged")

func night_market():
	m.free()
	m=null
	clear_current_profile()
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path+".older"))
	var legacy=ConfigFile.new()
	legacy.set_value("iron","yard",{"cash":57,"unlocked":1})
	legacy.set_value("iron","job",1)
	legacy.save(path+".legacy")
	var digest=FileAccess.get_sha256(path+".legacy")
	await reload_game()
	check(m.next_job==1 and m.yard.cash==57 and m.yard.wins.count(0)==6,"Import legacy campaign")
	check(FileAccess.get_sha256(path+".legacy")==digest,"Leave legacy profile intact")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path+".legacy"))
	for k in ["market","dealer"]: check(m.sprites.has(k),"Missing art "+k)
	for i in 6: check(m.sprites.has("plan%d"%i),"Missing blueprint %d"%i)
	for i in 3:
		check(m.sprites.has("rival%d"%i),"Missing owner %d"%i)
		for k in ["body","head","arm","motor","claw","shell"]:
			check(m.sprites.has("boss%d_%s"%[i,k]),"Missing boss %d %s"%[i,k])
	gamepad(JOY_BUTTON_RIGHT_SHOULDER)
	check(m.screen=="night" and m.night_tab==0,"Controller shortcut")
	press(KEY_ESCAPE)
	click(m.HUB_MARKET.get_center())
	click(m.hunt_rect(1).get_center())
	check(m.screen=="night" and m.night_tab==0,"Boss progression locked")
	press(KEY_2)
	click(m.hunt_rect(5).get_center())
	check(m.screen=="night" and m.night_tab==1,"Duel progression locked")
	press(KEY_3)
	click(m.plan_rect(0).get_center())
	check(m.night_tab==2 and m.yard.mod==-1 and m.yard.cash==57,"Cannot build a missing blueprint")
	press(KEY_L)
	m.yard.spins=3
	m.yard.seed=6
	press(KEY_O)
	for key in [KEY_5,KEY_1,KEY_6]:
		press(key)
		tick(650)
	await process_frame
	check(m.yard.wanted==0 and m.yard.spins==4 and m.yard.bounty(0)==600,"Fourth run offers double bounty")
	press(KEY_N)
	check(m.screen=="night" and m.night_tab==0,"Keyboard shortcut")
	var routes4=JSON.parse_string(FileAccess.get_file_as_string("res://../tests/duels.json"))
	var seed0=m.yard.seed
	for i in 6:
		var cash=m.yard.cash
		var bounty=m.yard.bounty(i)
		click(m.tab_rect(0 if i<3 else 1).get_center())
		await process_frame
		click(m.hunt_rect(i).get_center())
		check(m.screen=="play" and m.rig.battle==i,"Start contract %d"%i)
		if m.screen!="play" or m.rig.battle!=i: return
		if i==0:
			for key in [KEY_1,KEY_6,KEY_3]: press(key)
			tick(850)
			await process_frame
			check(m.screen=="result" and not m.rig.won and m.yard.wanted==0 and cash==m.yard.cash,"Failed hunt keeps double bounty")
			click(m.NIGHT_RETRY.get_center())
			check(m.screen=="manual","Hunt instructions")
			await process_frame
			press(KEY_ESCAPE)
			click(m.NIGHT_ACTION.get_center())
			check(m.screen=="play" and m.rig.battle==0,"Restart hunt")
		if i<3:
			press(KEY_1+m.rig.core)
			check(m.rig.cuts==3 and m.armor_left()==2,"No cut spent on a locked core")
		else: check(m.rig.ghost.size()==3 and m.order.target==m.rig.ghost[2]+1,"Owner target")
		await play_route(routes4[i],i%2==0)
		tick(500)
		await process_frame
		check(m.screen=="result" and m.rig.won and m.night_first and m.yard.wins[i]==1,"First win %d"%i)
		check(m.yard.cash==cash+m.rig.score+bounty and m.yard.wanted==-1,"Bounty payout %d"%i)
		check(m.yard.seed==seed0 and m.yard.spins==4,"No Overdrive progress from fights")
		click(m.NIGHT_ACTION.get_center())
		check(m.screen=="night" and m.night_tab==2,"Open Black Market")
		await process_frame
	var wallet=m.yard.cash
	for i in 6:
		wallet-=m.yard.price(i)
		click(m.plan_rect(i).get_center())
		check(m.yard.built[i] and m.yard.mod==i and m.yard.cash==wallet,"Build prototype %d"%i)
	tick(66) # Deliberate unequip after the new build has registered.
	click(m.plan_rect(5).get_center())
	check(m.yard.mod==-1 and m.yard.cash==wallet,"Unequip at no cost")
	click(m.plan_rect(0).get_center())
	check(m.yard.mod==0 and m.yard.cash==wallet,"Swap at no cost")
	await reload_game()
	check(m.yard.mod==0 and m.yard.built.count(true)==6 and m.yard.wins.count(1)==6,"Saved blueprints")
	press(KEY_O)
	check(m.rig.rush and m.rig.pulses==2,"Prototype active on Overdrive")
	press(KEY_L)
	press(KEY_C)
	check(not m.rig.rush and m.rig.pulses==1 and m.rig.job==1,"Campaign unchanged")

	press(KEY_N)
	gamepad(JOY_BUTTON_DPAD_RIGHT)
	gamepad(JOY_BUTTON_A)
	check(m.screen=="play" and m.rig.battle==0 and m.rig.pulses==2,"Controller selects an equipped hunt")
	await play_route(routes4[0],false)
	tick(500)
	check(m.screen=="result" and m.rig.won and not m.night_first and m.yard.wins[0]==2,"Rematch rewards")
	click(m.NIGHT_RETRY.get_center())
	check(m.screen=="play" and m.rig.battle==0 and m.night_bounty==0,"Rematch button")
	press(KEY_N)
	press(KEY_2)
	click(m.hunt_rect(3).get_center())
	check(m.order.board==2 and m.night_bounty==0,"Second board pays full salvage")
	await play_route({"order":[4,3,0],"pulse":[],"flips":[1]},true)
	tick(500)
	check(m.rig.won and m.night_bank==710 and m.yard.fresh==[[2,3]],"Collect Viper arm on board two")
	await reload_game()
	press(KEY_N)
	press(KEY_2)
	click(m.hunt_rect(3).get_center())
	check(m.order.board==3 and m.yard.wins[3]==2 and m.yard.rack[2][3],"Persist board and new part")

func exchange(winning:bool):
	var view=m.pit_view
	var pit=view.pit
	for turn in 30:
		if pit.done: break
		var move:int=3 if pit.energy==3 else (pit.intent+2)%3
		if not winning: move=(pit.intent+1)%3
		if turn%2: click(view.move_rect(move).get_center())
		else: press(KEY_1+move)
		press(KEY_1)
		check(pit.turn==turn+1,"Input locked during animation")
		tick(46)
		await process_frame
		tick(84)
		await process_frame
	check(m.screen=="pit_result" and pit.done and pit.won==winning,"Bout resolved")

func pit_kings():
	m.free()
	m=null
	clear_current_profile()
	var prev=ConfigFile.new()
	prev.set_value("iron","yard",{"cash":1800,"wins":[1],"levels":[2,2,2]})
	prev.save(path+".old")
	var digest=FileAccess.get_sha256(path+".old")
	await reload_game()
	check(m.yard.cash==1800 and m.yard.rack[1][4] and not m.yard.rack[0][4],"v4 boss core imported")
	check(FileAccess.get_sha256(path+".old")==digest,"v4 profile left intact")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path+".old"))
	for k in ["pit","garage"]: check(m.sprites.has(k),"Missing "+k)
	for i in 7:
		for part in ["head","motor","arm","leg","claw"]:
			check(m.sprites.has("f%d_%s"%[i,part]),"Missing fighter art %d %s"%[i,part])
	var view=m.pit_view
	gamepad(JOY_BUTTON_LEFT_SHOULDER)
	check(m.screen=="garage","Controller enters garage")
	press(KEY_ESCAPE)
	click(m.HUB_PIT.get_center())
	check(m.screen=="garage","Mouse enters garage")
	click(view.cup_rect(1).get_center())
	check(m.screen=="garage" and m.yard.tier==-1,"Cup locked")
	press(KEY_1)
	click(view.family_rect(4).get_center())
	check(m.yard.fit[0]==0 and m.notice!="","Missing part shows salvage source")
	click(view.family_rect(3).get_center())
	gamepad(JOY_BUTTON_RIGHT_SHOULDER)
	gamepad(JOY_BUTTON_RIGHT_SHOULDER)
	click(view.family_rect(1).get_center())
	check(m.yard.fit==[3,0,1,0] and view.callsign()=="FANG JACK","Select starting extras")
	await process_frame
	press(KEY_Q)
	check(m.screen=="arena" and m.yard.tier==0,"Keyboard enters first cup")
	press(KEY_4)
	check(view.pit.turn==0 and m.notice!="","Overdrive unavailable before three charges")
	press(KEY_ESCAPE)
	check(m.screen=="pit_pause","Pause bout")
	await process_frame
	press(KEY_ENTER)
	check(m.screen=="arena","Resume bout")
	await exchange(false)
	check(m.yard.tier==-1 and m.yard.cash==1800,"Loss retires series without payment")
	click(view.PRIMARY.get_center())
	check(m.screen=="arena" and m.yard.tier==0,"Free rematch")
	gamepad(JOY_BUTTON_B)
	click(view.SECONDARY.get_center())
	check(m.screen=="garage" and m.yard.tier==-1,"Withdraw")
	press(KEY_L)
	press(KEY_N)
	click(m.hunt_rect(0).get_center())
	await play_route({"order":[1,4,3,2,0],"pulse":[],"flips":[]},false)
	tick(500)
	await process_frame
	check(m.screen=="result" and m.rig.won and m.yard.fresh.size()==3,"New boss parts on victory")
	click(view.FRESH_BUTTON.get_center())
	check(m.screen=="garage","New part card enters garage")
	for i in 4:
		click(view.slot_rect(i).get_center())
		click(view.family_rect(4).get_center())
	check(m.yard.fit==[4,4,4,4],"Built a Crownjaw from salvage")
	var cash=m.yard.cash
	await reload_game()
	press(KEY_G)
	check(m.yard.fit==[4,4,4,4],"Garage fit persisted")
	view=m.pit_view
	for cup in 3:
		click(view.cup_rect(cup).get_center())
		for bout in 3:
			check(m.screen=="arena" and m.yard.tier==cup and m.yard.bout==bout,"Enter cup %d bout %d"%[cup,bout])
			if m.screen!="arena": return
			await exchange(true)
			if bout==2:
				cash+=view.pit.cups[cup].prize
				check(m.yard.cups[cup]==1 and m.yard.tier==-1,"Cup awarded once")
				click(view.SECONDARY.get_center())
			elif bout==0:
				click(view.SECONDARY.get_center())
				click(view.family_rect(0).get_center())
				check(m.yard.fit==[4,4,4,4],"Build locked between bouts")
				await reload_game()
				view=m.pit_view
				press(KEY_G)
				press([KEY_Q,KEY_W,KEY_E][cup])
			else: press(KEY_ENTER)
			check(cash==m.yard.cash,"Final prize paid once")
	await reload_game()
	check(m.yard.cups==[1,1,1] and m.yard.cash==cash and m.yard.tier==-1,"Trophies persisted")
	check(m.yard.cup_bounties==[true,true,true],"One rematch bounty per cup")

func profile_migration():
	# Preserve a v5 profile with all trophies and a locked build in progress.
	var data:Dictionary=m.yard.dump()
	data.erase("spares")
	data.erase("spare_serial")
	data.erase("cup_bounties")
	data.tier=2
	data.bout=1
	var previous:=ConfigFile.new()
	previous.set_value("iron","yard",data)
	previous.set_value("iron","silent",true)
	previous.set_value("iron","job",0)
	previous.save(path+".v5")
	var old:=FileAccess.get_file_as_string(path+".v5")
	clear_current_profile()
	await reload_game()
	check(m.storage_ok and m.muted and m.yard.spares.is_empty(),"Migrate v5 settings")
	check(m.yard.tier==2 and m.yard.bout==1 and m.yard.fit==data.fit,"Migrate v5 locked build")
	check(m.yard.cash==data.cash and m.yard.cups==data.cups,"Migrate v5 trophies and wallet")
	m.reduced=true
	check(m.save_profile(),"Save motion preference")
	await reload_game()
	check(m.storage_ok and m.reduced,"Restore motion preference")
	var kept:=FileAccess.get_file_as_string(path+".bak")
	var broken:=FileAccess.open(path,FileAccess.WRITE)
	broken.store_string("[iron]\nyard={")
	broken.close()
	await reload_game()
	check(m.save_recovered and m.storage_ok and m.yard.cash==data.cash,"Recover backup at startup")
	check(m.yard.tier==2 and m.yard.bout==1,"Recovered cup progress")
	check(FileAccess.get_file_as_string(path+".bak")==kept,"Malformed primary cannot replace backup")
	check(FileAccess.get_file_as_string(path+".v5")==old,"v5 profile left intact")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path+".v5"))
