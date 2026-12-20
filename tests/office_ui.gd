## Drive the Journal from a new profile through a real salvage job, a cup,
## a refit and a conveyor. Transfer files live next to the temporary save.
extends "scene_case.gd"

const Transfer:=preload("res://save_transfer.gd")
var old_file:=path+"-old"+Transfer.SUFFIX
var new_file:=path+"-new"+Transfer.SUFFIX
var invalid:=path+"-invalid"+Transfer.SUFFIX
var receipt:=path+"-receipt"+Transfer.SUFFIX

func page() -> String:
	return game.office.journal.page(game).tag

func strike(n:int):
	key(KEY_1+n-1)
	advance(131)

func win_bout():
	for i in 18:
		var p=game.pit_view.pit
		if p.done: break
		strike(4 if p.energy==3 and (p.target==1 or p.severed>0) else 1+(p.intent+2)%3)
	check(game.screen=="pit_result" and game.pit_view.pit.won,"Real tournament win")

func write_bytes(file:String,text:String):
	var f:=FileAccess.open(file,FileAccess.WRITE)
	f.store_string(text)
	f.close()

func run():
	await launch()
	await shot("yard")
	var o=game.office
	key(KEY_I)
	check(game.screen=="office" and page()=="motor" and game.menu_key==504,"Start on First Light")
	await shot("first")
	key(KEY_O)
	check(o.options,"Settings shortcut")
	await shot("options")
	check(o.export_file(game,old_file),"Export clean profile")
	var original:=FileAccess.get_file_as_string(old_file)
	check(not o.preview_file(game,old_file) and not o.staged,"Same file skipped")
	if not shots.is_empty():
		click(508)
		await process_frame
		check(o.picker and o.picker.visible,"Visible file picker")
		await shot("browse")
		key(KEY_G)
		check(game.screen=="office","Suppress gameplay keys while choosing")
		o.picker.canceled.emit()
		await process_frame
		check(not o.picker,"Canceled picker")
	key(KEY_ESCAPE)
	pad(JOY_BUTTON_LEFT_STICK)
	pad(JOY_BUTTON_RIGHT_SHOULDER)
	pad(JOY_BUTTON_LEFT_SHOULDER)
	pad(JOY_BUTTON_A)
	check(game.screen=="play" and game.rig.job==0,"Start from journal")
	key(KEY_4)
	advance(18)
	key(KEY_A)
	advance(680)
	check(game.rig.captured and game.rig.score==200 and not game.rig.done,"Motor and remaining cuts")
	await shot("caught")
	key(KEY_1)
	advance(780)
	key(KEY_3)
	advance(780)
	check(game.screen=="choice" and game.yard.cash>=200,"Live payout")
	var value:int=game.yard.cash
	write_bytes(receipt,Transfer.encode(game.profile_snapshot()))
	check(Transfer.decode(FileAccess.get_file_as_string(receipt))!=null,"Pending receipt can transfer")
	key(KEY_I)
	check(game.yard.installed[0],"I installs at a receipt")
	key(KEY_L)
	click(500)
	check(page()=="claw","Viper lead")
	await shot("claw")
	click(504)
	check(game.screen=="arena" and game.yard.bout==0,"Enter Scrapyard")
	win_bout()
	key(KEY_ESCAPE)
	key(KEY_L)
	key(KEY_I)
	check(page()=="claw" and o.journal.page(game).action=="FACE RATCHET","Resume targets the claw")
	await shot("ratchet")
	key(KEY_ENTER)
	click(343)
	strike(3)
	strike(1)
	check(game.pit_view.pit.severed==3 and game.pit_view.pit.condition==90,"Hint takes the actual claw")
	win_bout()
	key(KEY_ESCAPE)
	key(KEY_L)
	key(KEY_I)
	check(page()=="resume","Finish held cup before refitting")
	await shot("resume")
	key(KEY_ENTER)
	win_bout()
	key(KEY_ESCAPE)
	key(KEY_L)
	key(KEY_I)
	check(page()=="fit" and game.yard.rack[3][3] and game.yard.cash==value+1200,"Fit lead follows the purse")
	await shot("fit")
	key(KEY_ENTER)
	check(game.screen=="garage" and game.pit_view.slot==3 and game.menu_key==313,"Inspect the right model")
	check(game.yard.fit[3]==0,"No automatic loadout changes")
	key(KEY_ENTER)
	key(KEY_L)
	key(KEY_I)
	check(game.yard.fit[3]==3 and page()=="conveyor","Earn expansion lead")
	await shot("conveyor")
	key(KEY_ENTER)
	click(93)
	check(game.yard.expansion==1 and game.yard.cash==value+450,"Build once")
	key(KEY_I)
	check(page()=="hunt","Hunt lead after expansion")
	await shot("hunt")
	key(KEY_O)
	check(o.export_file(game,new_file),"Export campaign save")
	var full:Dictionary=game.yard.dump()
	var reel:Dictionary=game.pit_view.film.last.duplicate(true)
	check(not reel.is_empty(),"Has final KO")
	var disk:=FileAccess.get_file_as_bytes(path)
	for damaged in ["not a save",original.left(-1),"x".repeat(Transfer.MAX_BYTES+1)]:
		write_bytes(invalid,damaged)
		check(not o.preview_file(game,invalid) and not o.staged and game.yard.dump()==full,"Reject damaged transfer")
		check(FileAccess.get_file_as_bytes(path)==disk,"No write after bad file")
	await shot("invalid")
	check(o.preview_file(game,old_file),"Compare real profiles")
	check(game.menu_key==509,"Keep is the default")
	await shot("compare")
	key(KEY_ENTER)
	check(not o.staged and game.yard.dump()==full and FileAccess.get_file_as_bytes(path)==disk,"Default action cancels")
	key(KEY_M)
	key(KEY_F2)
	check(o.preview_file(game,old_file),"Restage current file")
	pad(JOY_BUTTON_DPAD_RIGHT)
	pad(JOY_BUTTON_A)
	check(game.yard.cash==0 and game.yard.cups[0]==0 and game.pit_view.film.last.is_empty(),"Apply and clear previews")
	check(game.muted and game.reduced and game.office.previous,"Keep device settings, expose undo")
	await shot("loaded")
	# Normal saves and reboots must not evict explicit Undo.
	key(KEY_ESCAPE)
	key(KEY_M)
	await launch()
	o=game.office
	key(KEY_I)
	key(KEY_O)
	click(511)
	check(o.undo and o.staged!=null,"Undo survives reload")
	await shot("undo")
	click(510)
	check(game.yard.dump()==full and game.pit_view.film.last==reel and game.reduced and not game.muted,"Undo restores gear and film, keeps preferences")
	await launch()
	o=game.office
	key(KEY_I)
	key(KEY_O)
	check(o.preview_file(game,receipt),"Preview a valid pending receipt")
	click(510)
	check(game.screen=="choice" and game.rig.settled and game.yard.cash==value,"Claim at loaded receipt")
	var relic_price:int=game.yard.relics[0].price
	key(KEY_S)
	key(KEY_S)
	check(game.yard.cash==value+relic_price,"Only one payment")
	key(KEY_L)
	key(KEY_I)
	key(KEY_O)
	# Refuse to overwrite a different process that wrote during the preview.
	check(o.preview_file(game,new_file),"Review before stale write")
	var foreign:=FileAccess.get_file_as_string(path)+" "
	write_bytes(path,foreign)
	click(510)
	check(not game.storage_ok and FileAccess.get_file_as_string(path)==foreign and game.yard.cash==value+relic_price,"Stale writer blocked")
	check(o.export_file(game,invalid),"Emergency export remains available")
	await shot("stale")
	for file in [old_file,new_file,invalid,receipt,path+".before-import"]:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(file))
	finish("Journal and Options: real job to conveyor, file review, overwrite, undo, receipt, stale copy")
