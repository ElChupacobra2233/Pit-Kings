# Replay the browser's progression, including locked attempts and reloads.
extends SceneTree
const Pit := preload("res://pit.gd")
const Yard := preload("res://yard.gd")
const Transfer := preload("res://save_transfer.gd")
var yard := Yard.new()
var pit := Pit.new()

func _op(op:Array) -> bool:
    var cmd:String=op[0]
    if cmd=="load":
        yard.restore(op[1])
        return true
    if cmd=="again": return yard.resolve_bout(pit)
    if cmd in ["win","wrong","lose"]:
        var v:=yard.rules()
        if not pit.start(yard.tier,yard.bout,yard.fit,3-v if cmd=="wrong" else v): return false
        if not pit.aim(int(op[1])): return false
        while not pit.done and pit.turn<45:
            var move:=3 if pit.energy==3 and pit.target==1 else (pit.intent+2)%3
            if not pit.act(2 if cmd=="lose" else move): return false
        return yard.resolve_bout(pit)
    if cmd=="retire":
        yard.retire()
        return true
    return yard.callv(cmd,op.slice(1))

func _initialize() -> void:
    var suite:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0]))
    for op in suite.ops:
        var ok:=_op(op)
        print("RAIL "+JSON.stringify([ok,yard.freight_step(),yard.rules(),yard.dump(),yard.recovery]))
    for row in suite.wires:
        var cfg:=Transfer.decode(row[0])
        if (cfg!=null)!=row[1] or (cfg!=null and Transfer.encode(cfg)!=row[0]):
            push_error("Invalid routing on transfer")
            quit(1)
            return
    quit()
