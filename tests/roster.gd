## Native keyboard, pointer, virtual keyboard and controller roster regression.
## Runs from the source tree or against the exported PCK using an external script.
extends "scene_case.gd"

func type_tag(tag:String):
	key(KEY_N)
	key(KEY_DELETE)
	for c in tag: key(c.unicode_at(0))
	key(KEY_ENTER)
	check(game.yard.callsign==tag,"Keyboard name "+tag)

func run():
	await launch()
	key(KEY_G)
	key(KEY_B)
	check(game.screen=="builds","Open roster")
	var y=game.yard
	var view=game.pit_view
	pad(JOY_BUTTON_Y)
	pad(JOY_BUTTON_A) # Q
	pad(JOY_BUTTON_DPAD_RIGHT)
	pad(JOY_BUTTON_A) # W
	pad(JOY_BUTTON_X)
	pad(JOY_BUTTON_DPAD_UP)
	pad(JOY_BUTTON_A) # 2
	await shot("letters")
	pad(JOY_BUTTON_START)
	check(y.callsign=="Q2","Virtual keyboard")
	type_tag("RIVET-01")
	key(KEY_RIGHT)
	pad(JOY_BUTTON_X)
	check(y.builds[0].paint==1,"Save paint")
	await shot("first")
	pad(JOY_BUTTON_B)
	click(313)
	click(303)
	click(311)
	click(360)
	type_tag("COLD SNAP")
	click(365)
	key(KEY_2)
	key(KEY_S)
	check(y.builds[1].fit==[3,0,1,0] and y.builds[1].paint==2,"Alternate fighter")
	key(KEY_1)
	key(KEY_S)
	await shot("replace")
	key(KEY_ENTER)
	check(y.builds[0].callsign=="RIVET-01","Safe cancel default")
	click(374)
	check(y.callsign=="RIVET-01" and y.fit==[0,0,0,0],"Load previous fighter")
	pad(JOY_BUTTON_RIGHT_SHOULDER)
	pad(JOY_BUTTON_RIGHT_SHOULDER)
	key(KEY_3)
	type_tag("NIGHT FREIGHT")
	key(KEY_S)
	check(game.storage_ok,"Persist roster")
	await shot("full")
	for paint in 6:
		click(363+paint)
		check(y.paint==paint,"Paint selection")
		await shot("coat%d"%paint)
	key(KEY_TAB) # A previous navigation focus must not eat a load shortcut.
	key(KEY_2)
	key(KEY_ENTER)
	check(y.paint==2 and y.callsign=="COLD SNAP","Recall all properties")
	key(KEY_ESCAPE)
	await shot("garage")
	await launch()
	y=game.yard
	view=game.pit_view
	check(y.builds.size()==3 and y.builds[2].callsign=="NIGHT FREIGHT" and y.paint==2 and y.callsign=="COLD SNAP","Resume roster")
	key(KEY_G)
	key(KEY_Q)
	for i in 65: game._process(1.0/120)
	await shot("ring")
	check(view.callsign()=="COLD SNAP","Custom name in ring")
	key(KEY_ESCAPE)
	click(336)
	key(KEY_B)
	key(KEY_1)
	key(KEY_S)
	click(381)
	check(y.builds[0].callsign=="COLD SNAP","Confirmed overwrite")
	# Explicitly exercise packed SVG access even when the display is headless.
	var enamel=view.roster.enamel
	for family in 7:
		for part in ["arm","leg","head","motor","claw"]:
			var k:="f%d_%s"%[family,part]
			var stock=game.sprites[k]
			var painted=enamel.texture(k,family,family%5+1,stock)
			check(painted!=stock and painted.get_width()==630,"Unpainted "+k)
	check(enamel._textures.size()<=enamel.LIMIT,"Artwork cache bound")
	finish("Roster UI: 3 presets, 6 paints, all 35 plates, keyboard, controller, pointer, overwrite, load and resume")
