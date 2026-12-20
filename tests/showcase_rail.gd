## Direct a single native session. The incoming snapshot was just earned by
## tests/last_shift.gd on a fresh copy. Ordinary receipts pay for all six trips.
extends RefCounted

const LENGTH:=1656
const SHOTS:={
	45:"01-Platform",98:"02-Turnstile",142:"03-Plate",201:"04-Lost-Arm",
	399:"05-Gate",457:"06-Boxcar",632:"07-Ram",648:"08-Overdrive",
	790:"09-Wreck",845:"10-Marr",972:"11-Jammed",994:"12-Claw",
	1092:"13-Press",1242:"14-Knockout",1300:"15-Homeward",
	1390:"16-Porter",1482:"17-Greeting",1502:"18-Home"
}
const BOUTS:=[
	["A1 B3 A4 B3 B3 B4 B1 B3",56,75,105,39,420],
	["C3 C2 B2 B4 B1 B1 B4",33,480,503,44,815],
	["C3 C3 C2 B2 B1 B3 B4 B1 B3",26,874,895,40,1275]
]

static func run(m,save_path:String) -> void:
	var ui=m.game
	var data:String=m.get_script().resource_path.get_base_dir().path_join("routes.json")
	m.routes=JSON.parse_string(FileAccess.get_file_as_string(data))
	m.key(KEY_I)
	m.key(KEY_O)
	if not ui.office.preview_file(ui,save_path) or not ui.office.confirm(ui):
		m.check(false,"The earned departure could not be imported")
		return
	m.key(KEY_ESCAPE)
	m.skip(120)
	var y=ui.yard
	m.check(y.cash==8285 and ui.rail_series.cleared==0 and y.fit==[0,0,3,3],"Earned starter build")
	m.key(KEY_T)
	for i in 3:
		var row:Array=BOUTS[i]
		m.check(ui.screen=="terminus" and ui.terminus.selected==i,"Step to the next car")
		await m.take_to(row[2])
		m.key(KEY_ENTER)
		var p=ui.pit_view.pit
		if ui.screen!="arena" or p.cup!=3 or p.bout!=i:
			m.check(false,"Start the selected Last Freight bout")
			return
		var moves:PackedStringArray=row[0].split(" ")
		for j in moves.size():
			var code:=moves[j]
			var aim:="_BAC".find(code[0])
			if p.target!=aim: m.button(340+aim)
			if j==0: m.pointer(Vector2(-5,-5))
			var at:int=row[3]+j*row[4]
			var move:=int(code[1])-1
			if m.frame<at-6: await m.take_to(at-6)
			m.button(330+move,false)
			await m.take_to(at)
			m.key(KEY_1+move)
			m.check(p.turn==j+1 and p.target>0 and not p.last.penalty,"Clean strike "+code)
			await m.take_to(at+33)
		m.check(p.won and p.hp==row[1] and y.cash==8285 and ui.rail_series.cleared==i+1,"Exact earned knockout")
		await m.take_to(row[5])
		m.key(KEY_ENTER)
		m.key(KEY_ENTER)
	m.check(ui.screen=="roll" and y.crews_home()==0,"The press has stopped. Bring the crews in.")
	await m.take_to(1320)
	for i in 6:
		m.key(KEY_1+i)
		m.key(KEY_ENTER)
		for j in 3:
			m.haul(y.manifests[i].jobs[j])
			m.next_stop()
		m.check(y.crews_home()==i+1 and ui.screen=="roll","Crew aboard")
		m.skip(46)
		await m.take_to(1330+i*10)
	m.key(KEY_7)
	m.check(y.cash==20605 and ui.roll.crew==6,"All seven seals")
	await m.take_to(1440)
	m.key(KEY_ENTER)
	await m.take_to(LENGTH)
	m.check(ui.terminus.clasped and ui.terminus.arrival and y.cash==20605,"Daybreak")
