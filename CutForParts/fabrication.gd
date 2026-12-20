## Pure sorting and quotes. Yard commits stock only while settling a real shift.
extends RefCounted

static func researched(y, family: int) -> bool:
    if family>=4: return y.wins[family-4]>0
    var known := 0
    for row in y.rack:
        if row[family]: known += 1
    return known>=2

static func priority(y) -> Dictionary:
    var f: Dictionary = y.foreman
    var q := {}
    if f.mode=="part": q = y.recipe(f.slot,f.family)
    elif f.mode=="project": q = y.project_quote()
    return {"mode":f.mode,"plate":q.get("plate",0),"winding":q.get("winding",0)}

# Compare the unfilled fractions using integers. Equal fractions favor the
# larger shortage, then the emptier bin, then the player's saved switch.
static func predict(line: Dictionary, plan: Dictionary, which: int, gain: Array = [0,0]) -> int:
    if plan.get("mode","off")=="off": return line.gates[which]
    var p: int = line.stock[0]+gain[0]
    var w: int = line.stock[1]+gain[1]
    var a := maxi(0,plan.plate-p)
    var b := maxi(0,plan.winding-w)
    var d: int = a*plan.winding-b*plan.plate
    if d==0: d = a-b
    if d==0: d = w-p
    if d==0: return line.gates[which]
    return 0 if d>0 else 1

static func route(caught, line: Dictionary, limit: int, plan: Dictionary = {}) -> Dictionary:
    if not limit or not caught is Array or caught.is_empty() or caught.size()>6: return {}
    var count := {"Arm":2, "Motor":1, "Claw":2, "Head":1}
    var shift := ""
    for part in caught:
        if not part is String or count.get(part,0)==0: return {}
        count[part] -= 1
        shift += part[0]
    var gates: Array = line.gates.duplicate()
    var used := [false,false]
    var gain := [0,0]
    var overflow := [0,0]
    var path := []
    path.resize(shift.length())
    path.fill(-1)
    # Give fixed outputs priority. Mixed parts can fall back to the other bin.
    for mixed in [false,true]:
        for i in shift.length():
            var s := shift[i]
            if (s=="C" or s=="H")!=mixed: continue
            # A pair of claws shares one setting for the whole delivery.
            var which := int(s=="H")
            if mixed and not used[which]:
                gates[which] = predict(line,plan,which,gain)
                used[which] = true
            var wanted: int = gates[which] if mixed else int(s=="M")
            var bin := wanted
            if mixed and line.stock[bin]+gain[bin]>=limit: bin = 1-bin
            if line.stock[bin]+gain[bin]>=limit:
                overflow[wanted] += 1
            else:
                path[i] = bin
                gain[bin] += 1
    return {"mode":plan.get("mode","off"), "gates":gates,
        "shift":shift, "path":path, "gain":gain, "overflow":overflow, "full":overflow[0]+overflow[1]}

static func _quote(y, plate: int, winding: int, cost: int, reason: String) -> Dictionary:
    if reason.is_empty():
        if y.line.stock[0]<plate or y.line.stock[1]<winding: reason = "stock"
        else: reason = "cash" if y.cash<cost else "ready"
    return {"plate":plate, "winding":winding, "cost":cost, "reason":reason, "ready":reason=="ready"}

static func recipe(y, slot: int, family: int) -> Dictionary:
    if slot<0 or slot>3 or family<0 or family>6: return {}
    var db: Dictionary = y._fabrication
    var boss := family>=4
    var scale := int(db.boss_scale) if boss else 1
    var stock: Array = db.materials[slot]
    var reason := ""
    if y.rack[slot][family]: reason = "owned"
    elif y.pending!=-1 or y.tier!=-1: reason = "locked"
    elif not y.expansion: reason = "conveyor"
    elif boss and y.expansion<2: reason = "smelter"
    elif not researched(y,family): reason = "boss" if boss else "model"
    return _quote(y,int(stock[0])*scale,int(stock[1])*scale,int(db.cost)*scale,reason)

static func project(y) -> Dictionary:
    var stage: int = y.line.stage
    if stage>=y._fabrication.stages.size(): return {}
    var part: Dictionary = y._fabrication.stages[stage]
    var reason := ""
    if y.pending!=-1 or y.tier!=-1: reason = "locked"
    elif y.expansion<=stage: reason = ["conveyor","smelter","airship"][stage]
    var q := _quote(y,int(part.plate),int(part.winding),int(part.cost),reason)
    q.stage = stage
    q.name = part.name
    return q
