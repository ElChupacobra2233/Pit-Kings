## Every ticket, restoration and slip earned through the normal scene.
extends "tin_shift.gd"

func catch_order(n:int) -> void:
	check(game.rig.job==n and game.screen=="play","Route to job %d"%(n+1))
	var moves:Dictionary=jobs[n]
	var p:Array=moves.pulse
	advance(97)
	for i in moves.flips: key(KEY_Q if i==0 else KEY_E)
	for j in moves.order.size():
		key(KEY_1+int(moves.order[j]))
		if not p.is_empty() and j==p[0]:
			advance(int(p[1]))
			key(KEY_A if p[2]<0 else KEY_D)
		advance(780)
	check(game.screen=="choice" and game.rig.won and game.rig.settled,"Settle real win")

func stop(i:int,leg:int,load_receipt:bool):
	var job:int=game.yard.manifests[i].jobs[leg]
	var wallet:int=game.yard.cash
	catch_order(job)
	check(game.yard.cash==wallet+game.rig.score and game.yard.dispatch.legs[i]==leg+1,"Single stop and haul")
	if game.yard.pending<0: return
	var sale:int=game.yard.cash+game.yard.relics[game.yard.pending].price
	if load_receipt:
		await launch()
		check(game.screen=="choice" and game.yard.dispatch.legs[i]==leg+1,"Resume postgame receipt")
		key(KEY_R)
		check(game.screen=="choice","Cannot bypass a receipt")
	check(game.roll.receipt.get("id",-1)==i and game.roll.receipt.get("leg",0)==leg+1,"Correct postgame progress badge")
	if i==0 and leg==0: await shot("receipt")
	click(50)
	check(game.screen=="result" and game.yard.cash==sale,"One relic sale")
	if leg==2: await shot("returned-"+str(i))
	elif i==0: await shot("wages-"+str(leg))
	advance(46)
	if leg==2: click(40)
	else: pad(JOY_BUTTON_A)
	if leg==2:
		check(game.screen=="roll" and game.roll.crew==i and game.yard.dispatch.active==-1,"Reveal the slip")
		advance(41)
		await shot("slip-"+str(i))
	else: check(game.rig.job==game.yard.trip_job(),"Next stop in order")

# An optional playtest handoff goes through the normal transfer validator.
# It contains only the previous 18 jobs, so the first letter is still sealed.
func offer_sample() -> void:
	for arg in OS.get_cmdline_user_args():
		if not arg.begins_with("--sample="): continue
		var out:=arg.trim_prefix("--sample=")
		if not out.is_absolute_path() or not out.ends_with(".pitking.json") or FileAccess.file_exists(out):
			check(false,"Choose a new absolute .pitking.json path for the sample")
			return
		key(KEY_I)
		key(KEY_O)
		check(game.office.export_file(game,out),"Export the playtest yard")
		key(KEY_ESCAPE)
		check(game.screen=="lot","Resume from the exported yard")

func run():
	await launch()
	key(KEY_R)
	check(game.screen=="lot" and not game.open_buttons().has(800),"No board before town restoration")
	jobs=fixture("routes")
	for i in 17: haul(i)
	key(KEY_C)
	catch_order(17)
	key(KEY_S)
	check(game.screen=="ending" and game.open_buttons().has(804),"First departure reveals the distress call")
	advance(360)
	await shot("empty-train")
	click(804)
	check(game.screen=="roll" and game.yard.dispatch.active==-1,"Answer without starting a trip")
	key(KEY_ESCAPE)
	var cash:int=game.yard.cash
	check(game.yard.complete() and game.yard.crews_home()==0,"Open the board with salvage alone")
	await shot("lot")
	offer_sample()
	click(800)
	advance(35)
	check(game.screen=="roll" and game.roll.crew==0 and game.static_menu,"Station arrival")
	await shot("arrival")
	var quiet:bool=game.muted
	click(22)
	check(game.screen=="roll" and game.muted!=quiet,"Mute in the station")
	key(KEY_M)
	check(game.muted==quiet,"Restore sound without launching")
	key(KEY_7)
	check(game.roll.crew==0 and not game.open_buttons().has(836),"Porter still away")
	pad(JOY_BUTTON_DPAD_DOWN)
	check(game.roll.crew==3,"D-pad down")
	key(KEY_LEFT)
	check(game.roll.crew==5,"Ticket wraps")
	click(830)
	key(KEY_ENTER)
	key(KEY_4)
	key(KEY_3)
	key(KEY_6)
	advance(900)
	check(game.screen=="result" and not game.rig.won and game.yard.cash==cash and game.yard.trip_job()==0,"Loss neither pays nor advances")
	key(KEY_ENTER)
	await stop(0,0,true)
	key(KEY_L)
	await launch()
	key(KEY_I)
	check(game.office.journal.page(game).title=="LAMP GANG","Journal tracks the active trip")
	await shot("next-lead")
	key(KEY_ENTER)
	check(game.screen=="roll" and game.roll.crew==0,"Follow the journal to continue")
	key(KEY_L)
	pad(JOY_BUTTON_BACK)
	check(game.screen=="roll" and game.roll.crew==0 and game.yard.trip_job()==9,"Resume tracking")
	pad(JOY_BUTTON_X)
	check(game.yard.trip_job()==-1 and game.yard.dispatch.legs[0]==1,"Park keeps stops")
	key(KEY_ESCAPE)
	await launch()
	key(KEY_R)
	check(game.screen=="roll" and game.yard.trip_job()==-1,"Parked after restart")
	click(811)
	click(802)
	await stop(1,0,false)
	key(KEY_L)
	key(KEY_R)
	key(KEY_1)
	key(KEY_ENTER)
	check(game.yard.trip_job()==9 and game.yard.dispatch.legs[1]==1,"Switch without losing progress")
	await stop(0,1,false)
	await stop(0,2,true)
	for i in range(1,6):
		if i==1:
			click(802)
			click(802)
			check(game.screen=="roll" and game.yard.dispatch.active==-1,"Double NEXT CREW must never launch a shift")
			if game.screen!="roll":
				finish("Roll Call double-click check")
				return
		else: key(KEY_ENTER)
		check(game.roll.crew==i,"Select next crew")
		advance(32)
		await shot("crew-"+str(i))
		key(KEY_ENTER)
		var step:int=game.yard.dispatch.legs[i]
		for leg in range(step,3): await stop(i,leg,i==5 and leg==2)
	check(game.yard.crews_home()==6 and game.yard.cash==cash+12320,"Six crews with regular wages only")
	await launch()
	key(KEY_R)
	advance(32)
	check(game.screen=="roll" and game.roll.crew==6 and game.open_buttons().has(836),"Clue survives restart")
	await shot("car-seven")
	key(KEY_4)
	click(836)
	key(KEY_ENTER)
	check(game.screen=="expand","Car 7 directs a salvage player to the conveyor")
	print("Roll Call from $%d to $%d, legs %s."%[cash,game.yard.cash,str(game.yard.dispatch.legs)])
	finish("Six crews, all regular payouts, pending reloads, miss, park, switch and seventh seal")
