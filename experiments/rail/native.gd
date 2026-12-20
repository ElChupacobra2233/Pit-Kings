# Run with node experiments/rail/compare.cjs --native.
extends SceneTree
const Last = preload("res://last_freight.gd")
const Ring = preload("res://last_freight_pit.gd")

func _init() -> void:
    var source := FileAccess.open(OS.get_cmdline_user_args()[0],FileAccess.READ)
    var p := Ring.new()
    var fights := 0
    var turns := 0
    while source.get_position()<source.get_length():
        var row: Dictionary = JSON.parse_string(source.get_line())
        if not p.begin(row.bout,row.fit,row.v,row.memory):
            printerr("Bad start ",row)
            quit(1)
            return
        var d := Last._header(p,3,"PORTER-7")
        for step in row.steps:
            if not p.aim(step[0]) or not p.act(step[1]):
                printerr("Bad command at exchange ",p.turn+1," in ",row)
                quit(1)
                return
            Last._append(d,p)
            if d.stamp!=step[2]:
                printerr("Different outcome at exchange ",p.turn," in ",row)
                quit(1)
                return
            turns += 1
        if not p.done or p.won!=row.won:
            printerr("Different ending ",row)
            quit(1)
            return
        fights += 1
    print("MIRROR ",fights," ",turns)
    quit()
