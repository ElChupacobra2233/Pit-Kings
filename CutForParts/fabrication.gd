## Pure sorting and quotes. Yard commits stock only while settling a real shift.
extends RefCounted

static func route(caught, line: Dictionary, limit: int) -> Dictionary:
    if not limit or not caught is Array or caught.is_empty() or caught.size()>6: return {}
    var count := {"Arm":2, "Motor":1, "Claw":2, "Head":1}
    var shift := ""
    for part in caught:
        if not part is String or count.get(part,0)==0: return {}
        count[part] -= 1
        shift += part[0]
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
            var wanted: int = line.gates[int(s=="H")] if mixed else int(s=="M")
            var bin := wanted
            if mixed and line.stock[bin]+gain[bin]>=limit: bin = 1-bin
            if line.stock[bin]+gain[bin]>=limit:
                overflow[wanted] += 1
            else:
                path[i] = bin
                gain[bin] += 1
    return {"shift":shift, "path":path, "gain":gain, "overflow":overflow, "full":overflow[0]+overflow[1]}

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
    elif boss and not y.wins[family-4]: reason = "boss"
    elif not boss:
        var known := 0
        for row in y.rack:
            if row[family]: known += 1
        if known<2: reason = "model"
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
