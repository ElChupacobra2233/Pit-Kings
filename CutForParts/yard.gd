## Persistent Iron Valley campaign rules. Resolve one receipt before starting a new job.
extends RefCounted

var cash: int = 0
var unlocked: int = 0
var pending: int = -1
var levels: Array = [0,0,0]
var installed: Array = []
var seen: Array = []
var cleared: Array = []
var best: Array = []
var contracts: Array
var designs: Array
var wins: Array = []
var built: Array = []
var mod: int = -1
var deal: int = 0
var paid: int = 0
var premium: int = 0
var wanted: int = -1
var plans: Array
var rank: int = 1
var high: int = 0
var expansion: int = 0
var spins: int = 0
var pots: int = 0
var seed: int
var gear: Array
var relics: Array
var rack: Array = []
var fit: Array = []
var callsign := ""
var paint := 0
var builds: Array = []
var fresh: Array = []
var cups: Array = []
var cup_bounties: Array = []
# A recorded tournament win opens the radio trail. Route 1 is the crew
# depot, 2 is the pit broadcast. A route never grants a second purse.
var viper_win := false
var route := 0
var linked := false
var tier: int = -1
var bout: int = 0
const Fabrication = preload("res://fabrication.gd")
var _fabrication: Dictionary
var line: Dictionary
var delivery: Dictionary
var foreman: Dictionary
var manifests: Array
var dispatch: Dictionary
var trip_result: Dictionary
var _trade: Dictionary
var capacity: int
var spares: Array = []
var spare_serial: int = 0
var recovery: Dictionary = {}
const MAX_SERIAL := 9007199254740991

func _init() -> void:
    var econ: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://economy.json"))
    _fabrication = econ.fabrication
    manifests = econ.manifests
    for trip in manifests:
        for i in trip.jobs.size(): trip.jobs[i] = int(trip.jobs[i])
    _trade = econ.trade
    capacity = int(_trade.capacity)
    designs = econ.designs
    contracts = econ.contracts
    for d in designs: d.price = int(d.price)
    for c in contracts: c.bounty = int(c.bounty)
    plans = econ.plans
    for plan in plans: plan.cost = int(plan.cost)
    gear = econ.gear
    relics = econ.relics
    for item in gear:
        for i in range(2): item.costs[i] = int(item.costs[i])
    for r in relics: r.price = int(r.price)
    restore({})

func _whole(value, fallback: int = 0) -> int:
    if value is int: return value
    if value is float and is_finite(value) and value == floor(value) and absf(value) <= 9007199254740991.0:
        return int(value)
    return fallback

func _array_item(source, index: int):
    if source is Array and index >= 0 and index < source.size(): return source[index]
    return null

func restore(data: Dictionary) -> void:
    for key in ["wins", "built", "installed", "seen", "cleared", "best", "levels"]:
        var result: Array = []
        var source = data.get(key, [])
        if not source is Array: source = []
        var n: int = 3 if key == "levels" else (6 if key in ["wins","built","installed","seen"] else 18)
        for i in range(n):
            var val = source[i] if i < source.size() else 0
            if key == "levels": result.append(clampi(_whole(val),0,2))
            elif key in ["wins","best"]: result.append(maxi(_whole(val),0))
            else: result.append(val if val is bool else _whole(val)!=0)
        set(key,result)
    unlocked = clampi(_whole(data.get("unlocked")),0,17)
    cash = maxi(_whole(data.get("cash")),0)
    pending = _whole(data.get("pending"),-1)
    if pending < -1 or pending > 5: pending = -1
    rank = maxi(1,_whole(data.get("rank"),1))
    high = maxi(rank-1,_whole(data.get("high")))
    expansion = clampi(_whole(data.get("expansion")),0,3)
    _load_line(data.get("line"))
    spins = maxi(0,_whole(data.get("spins")))
    pots = clampi(_whole(data.get("pots")),0,spins)
    seed = clampi(_whole(data.get("seed"),randi_range(1,20000000)),1,20000000)
    mod = _whole(data.get("mod"),-1)
    deal = clampi(_whole(data.get("deal")),0,5)
    wanted = _whole(data.get("wanted"),-1)
    if wanted < 0 or wanted > 2 or not available(wanted): wanted = -1
    for i in 6:
        if wins[i] <= 0: built[i] = false
    if mod < 0 or mod > 5 or not built[mod]: mod = -1
    rack = []
    fresh = []
    fit = []
    for slot in 4:
        var row := []
        var stored = _array_item(data.get("rack"), slot)
        for family in 7:
            var starter := family==0 or (slot==2 and family==1) or (slot==0 and family==3)
            var has_part = _array_item(stored, family)
            row.append(starter or (has_part is bool and has_part))
        rack.append(row)
    # Previous profiles record the required part only, never the optional extra drops.
    if not data.get("rack") is Array:
        var jobs: Array = JSON.parse_string(FileAccess.get_file_as_string("res://orders.json"))
        for i in 18:
            if cleared[i]:
                var slot: int = ["Head","Motor","Arm","Claw"].find(jobs[i].needed)
                rack[slot][int(jobs[i].machine)] = true
        for i in 3:
            if wins[i]>0: rack[0 if i==1 else 1][4+i] = true
    for slot in 4:
        var family := _whole(_array_item(data.get("fit"),slot))
        fit.append(family if family>=0 and family<7 and rack[slot][family] else 0)
    var tag = _callsign(data.get("callsign"))
    callsign = "" if tag == null else tag
    paint = _whole(data.get("paint"))
    if paint < 0 or paint > 5: paint = 0
    builds = []
    for i in 3: builds.append(_preset(_array_item(data.get("builds"),i)))
    cups = []
    for i in 3:
        var count_won := maxi(0,_whole(_array_item(data.get("cups"),i)))
        cups.append(count_won if i==0 or cups[i-1]>0 else 0)
    cup_bounties = []
    for i in 3:
        var offered = _array_item(data.get("cup_bounties"),i)
        cup_bounties.append(cups[i]>0 and offered is bool and offered)
    retire()
    var saved_tier := _whole(data.get("tier"),-1)
    var saved_bout := _whole(data.get("bout"),-1)
    if cup_open(saved_tier) and saved_bout in [0,1,2]:
        tier = saved_tier
        bout = saved_bout
    paid = 0
    premium = 0
    _load_spares(data)
    _load_foreman(data.get("foreman"))
    _load_dispatch(data.get("dispatch"))
    viper_win = rack[3][3] and data.get("viper_win") is bool and data.viper_win
    var channel := _whole(data.get("route"))
    route = channel if lift_ready() and channel in [1,2] else 0
    linked = relay_unlocked() and data.get("linked") is bool and data.linked

func dump() -> Dictionary:
    return {"dispatch":dispatch.duplicate(true),
        "foreman":foreman.duplicate(),"line":line.duplicate(true),"viper_win":viper_win,"route":route,"linked":linked,
        "spares":spares.duplicate(true),"spare_serial":spare_serial,
        "callsign":callsign,"paint":paint,"builds":builds.duplicate(true),
        "rack":rack.duplicate(true),"fit":fit.duplicate(),"cups":cups.duplicate(),"cup_bounties":cup_bounties.duplicate(),"tier":tier,"bout":bout,
        "wins":wins.duplicate(),"built":built.duplicate(),"deal":deal,"mod":mod,"wanted":wanted,
        "seed":seed,"rank":rank,"high":high,"expansion":expansion,"spins":spins,"pots":pots,
        "unlocked":unlocked,"cash":cash,"pending":pending,"levels":levels.duplicate(),
        "installed":installed.duplicate(),"seen":seen.duplicate(),"cleared":cleared.duplicate(),"best":best.duplicate()}

# A won replay has already advanced the trip before its relic choice.
# complete() is temporarily false on that receipt, even after a reload.
func _load_dispatch(raw) -> void:
    trip_result = {}
    var zero := []
    zero.resize(manifests.size())
    zero.fill(0)
    dispatch = {"active":-1,"legs":zero}
    if unlocked!=17 or cleared.count(true)!=18 or installed.count(true)!=6: return
    if not raw is Dictionary or not raw.get("legs") is Array or raw.legs.size()!=manifests.size(): return
    var legs := []
    for value in raw.legs:
        var n := _whole(value,-1)
        if n<0 or n>3: return
        legs.append(n)
    dispatch.legs = legs
    var active := _whole(raw.get("active"),-1)
    if active>=0 and active<legs.size() and legs[active]<3: dispatch.active = active

func start_trip(index) -> bool:
    if not complete() or tier!=-1 or unlocked!=17: return false
    var i := _whole(index,-1)
    if i<0 or i>=manifests.size() or dispatch.legs[i]==3 or dispatch.active==i: return false
    dispatch.active = i
    trip_result = {}
    return true

func park_trip(expected) -> bool:
    if pending!=-1 or tier!=-1 or dispatch.active<0 or dispatch.active!=_whole(expected,-1): return false
    dispatch.active = -1
    trip_result = {}
    return true

func trip_job() -> int:
    var id: int = dispatch.active
    if id<0 or pending!=-1 or tier!=-1: return -1
    return manifests[id].jobs[dispatch.legs[id]]

func crews_home() -> int:
    return dispatch.legs.count(3)

func _line_pair(raw, limit: int, fallback: Array) -> Array:
    if not raw is Array or raw.size()!=2: return fallback
    var a := _whole(raw[0],-1)
    var b := _whole(raw[1],-1)
    return [a,b] if a>=0 and b>=0 and a<=limit and b<=limit else fallback

func _load_line(raw) -> void:
    var data: Dictionary = raw if raw is Dictionary else {}
    var stage := _whole(data.get("stage"))
    line = {"stock":_line_pair(data.get("stock"),line_cap(),[0,0]),
        "gates":_line_pair(data.get("gates"),1,[0,1]) if expansion else [0,1],
        "stage":stage if stage>=0 and stage<=expansion else 0}
    delivery = {}

func line_cap() -> int:
    return int(_fabrication.capacity[expansion])

func _choice(mode, s, f) -> Dictionary:
    if line.stage<2 or not mode is String: return {}
    var slot := _whole(s,-2)
    var family := _whole(f,-2)
    if mode=="part":
        if slot<0 or slot>3 or family<0 or family>6: return {}
        if rack[slot][family]: return {"mode":"balance","slot":-1,"family":-1}
        if not Fabrication.researched(self,family): return {}
    else:
        if mode not in ["off","balance","project"] or slot!=-1 or family!=-1: return {}
        if mode=="project" and line.stage==3: mode = "balance"
    return {"mode":mode,"slot":slot,"family":family}

func _load_foreman(raw) -> void:
    var data: Dictionary = raw if raw is Dictionary else {}
    foreman = _choice(data.get("mode"),data.get("slot"),data.get("family"))
    if foreman.is_empty(): foreman = {"mode":"off","slot":-1,"family":-1}

func set_auto(mode, slot=-1, family=-1) -> bool:
    if pending!=-1 or tier!=-1: return false
    var next := _choice(mode,slot,family)
    if next.is_empty() or next.mode!=mode or next==foreman: return false
    foreman = next
    return true

# Each prediction assumes that shape arrives alone against today's stock.
func gate_preview() -> Array:
    var plan := Fabrication.priority(self)
    return [Fabrication.predict(line,plan,0),Fabrication.predict(line,plan,1)]

func set_gate(index, target) -> bool:
    if not expansion or pending!=-1 or tier!=-1: return false
    var which := _whole(index,-1)
    var bin := _whole(target,-1)
    if which not in [0,1] or bin not in [0,1]: return false
    if foreman.mode=="off" and line.gates[which]==bin: return false
    foreman = {"mode":"off","slot":-1,"family":-1}
    line.gates[which] = bin
    return true

func recipe(slot, family) -> Dictionary:
    return Fabrication.recipe(self,_whole(slot,-1),_whole(family,-1))

func project_quote() -> Dictionary:
    return Fabrication.project(self)

func _spend(q: Dictionary) -> void:
    line.stock[0] -= q.plate
    line.stock[1] -= q.winding
    cash -= q.cost

# Re-quote on the action. A stale socket or stage cannot spend again.
func fabricate(slot, family) -> bool:
    var s := _whole(slot,-1)
    var f := _whole(family,-1)
    var q := recipe(s,f)
    if not q.get("ready",false): return false
    _spend(q)
    rack[s][f] = true
    _load_foreman(foreman)
    return true

func restore_stage(expected) -> bool:
    var q := project_quote()
    if not q.get("ready",false) or _whole(expected,-1)!=q.stage: return false
    _spend(q)
    line.stage += 1
    _load_foreman(foreman)
    return true

func mount(slot: int, family: int) -> bool:
    if tier != -1 or pending != -1 or slot < 0 or slot >= 4 or family < 0 or family >= 7: return false
    if not rack[slot][family]: return false
    fit[slot] = family
    return true

# Empty selects the automatic ring name. Check the original characters before
# uppercasing so non-ASCII input cannot expand into a different valid name.
func _callsign(value):
    if not value is String: return null
    for c in value:
        if not "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 -".contains(c): return null
    var tag: String = value.strip_edges().to_upper()
    return tag if tag.length() <= 14 else null

func brand(value, color) -> bool:
    if tier != -1 or pending != -1: return false
    var tag = _callsign(value)
    var shade := _whole(color,-1)
    if tag == null or shade < 0 or shade > 5: return false
    callsign = tag
    paint = shade
    return true

# Presets reference only permanent unlocks. Revalidate the whole build before
# applying any slot, and keep independent arrays for each bay and active fit.
func _preset(source) -> Dictionary:
    if not source is Dictionary or not source.get("fit") is Array or source.fit.size()!=4: return {}
    var tag = _callsign(source.get("callsign"))
    var shade := _whole(source.get("paint"),-1)
    if tag == null or shade < 0 or shade > 5: return {}
    var parts := []
    for slot in 4:
        var family := _whole(source.fit[slot],-1)
        if family < 0 or family >= 7 or not rack[slot][family]: return {}
        parts.append(family)
    return {"fit":parts,"callsign":tag,"paint":shade}

func store_build(index) -> bool:
    var i := _whole(index,-1)
    if tier != -1 or pending != -1 or i < 0 or i >= 3: return false
    var saved := _preset({"fit":fit,"callsign":callsign,"paint":paint})
    if saved.is_empty(): return false
    builds[i] = saved
    return true

func load_build(index) -> bool:
    var i := _whole(index,-1)
    if tier != -1 or pending != -1 or i < 0 or i >= 3: return false
    var saved := _preset(builds[i])
    if saved.is_empty(): return false
    fit = saved.fit
    callsign = saved.callsign
    paint = saved.paint
    return true

func cup_open(i: int) -> bool:
    return i >= 0 and i < 3 and (i == 0 or cups[i-1] > 0)

func enter(i: int) -> bool:
    if tier != -1 or pending != -1 or not cup_open(i): return false
    tier = i
    bout = 0
    recovery = {}
    fresh = []
    return true

func retire() -> void:
    tier = -1
    bout = 0

func lift_ready() -> bool:
    return cleared[0] and viper_win and expansion>0

func relay_unlocked() -> bool:
    return route>0 and lift_ready()

func set_route(channel: int) -> bool:
    if not lift_ready() or tier!=-1 or pending!=-1 or channel not in [1,2] or channel==route: return false
    route = channel
    return true

func switch_link() -> bool:
    if not relay_unlocked() or tier!=-1 or pending!=-1: return false
    linked = not linked
    return true

func rules() -> int:
    return 2 if linked and relay_unlocked() else 1

# The clues can be found in any order. Never reroll a live cup or abandon
# an unpaid receipt when following the radio.
func freight_step() -> String:
    if tier>=0:
        return "ratchet" if tier==0 and bout==1 and not rack[3][3] else "resume"
    if not cleared[0]: return "motor"
    if not rack[3][3]: return "claw"
    if not viper_win: return "fit" if fit[3]!=3 else "race"
    if expansion==0: return "conveyor" if cash>=plans[0].cost else "purse"
    return ["signal","depot","pit"][route]

# Calculate on the original cut. A clean final can earn a broadcast fee
# with a full bin. Retiring, rewinding or changing routes can't claim it.
func tender_bonus(pit) -> int:
    if route!=2 or not pit.won or pit.bout!=2 or pit.severed not in [2,3] or pit.condition<90: return 0
    return floori(pit.cups[pit.cup].prize/10.0)

func resolve_bout(pit) -> bool:
    if pending != -1 or tier < 0 or pit == null or not pit.done or pit.settled: return false
    if pit.cup != tier or pit.bout != bout or pit.parts != fit or pit.rules != rules(): return false
    pit.settled = true
    recovery = {}
    if pit.won:
        if fit[3]==3: viper_win = true
        _recover(pit)
    if not pit.won:
        retire()
    elif bout < 2:
        bout += 1
    else:
        cash += int(pit.cups[tier].prize) + tender_bonus(pit)
        cups[tier] += 1
        # Each cup sponsors one repeat win against its matching rival. No stacking.
        cup_bounties[tier] = true
        retire()
    return true

# A first copy is always restored into the permanent rack. The receipt keeps
# its as-found condition. Only subsequent copies become tradable items.
func _recover(pit) -> void:
    var slot: int = pit.severed
    var condition: int = pit.condition
    if slot not in [2,3] or condition < 1 or condition > 100: return
    var family: int = pit.enemy.parts[slot]
    if family < 0 or family >= _trade.rarity.size(): return
    var first: bool = not rack[slot][family]
    recovery = {"id":0,"slot":slot,"family":family,"condition":condition,
        "rarity":int(_trade.rarity[family]),"fresh":first}
    if not first and spares.size() >= capacity: return # Full bin. Never auto-sell.
    spare_serial = spare_serial % MAX_SERIAL + 1
    while _spare_index(spare_serial) >= 0:
        spare_serial = spare_serial % MAX_SERIAL + 1
    recovery.id = spare_serial
    if first:
        rack[slot][family] = true
        fresh.push_front([slot,family])
        _load_foreman(foreman)
    else:
        if route==1: recovery.condition = mini(100,condition+20)
        spares.append(recovery.duplicate())

func _load_spares(data: Dictionary) -> void:
    recovery = {}
    spares = []
    spare_serial = _whole(data.get("spare_serial"))
    if spare_serial < 0 or spare_serial > MAX_SERIAL: spare_serial = 0
    var stored = data.get("spares")
    if not stored is Array: return
    for p in stored.slice(0,capacity):
        if not p is Dictionary or not p.get("fresh") is bool or p.fresh: continue
        var id := _whole(p.get("id"))
        var slot := _whole(p.get("slot"),-1)
        var family := _whole(p.get("family"),-1)
        var condition := _whole(p.get("condition"))
        if id < 1 or id > MAX_SERIAL or _spare_index(id) >= 0: continue
        if slot not in [2,3] or family < 0 or family >= _trade.rarity.size() or not rack[slot][family]: continue
        if condition < 1 or condition > 100: continue
        spare_serial = maxi(spare_serial,id)
        spares.append({"id":id,"slot":slot,"family":family,"condition":condition,
            "rarity":int(_trade.rarity[family]),"fresh":false})

# Use the immutable item ID, never the list position. A stale button cannot
# sell the next item even if identical copies shift up after the first sale.
func _spare_index(id) -> int:
    if not id is int: return -1
    for i in spares.size():
        if spares[i].id == id: return i
    return -1

func _offer(part: Dictionary) -> Dictionary:
    var restored := int(_trade.restored[part.rarity][part.slot-2])
    var buyer: String = contracts[int(_trade.buyers[part.rarity])].name
    var base := int(_trade.scrap_percent)
    # Only a fully repaired and tested spare commands retail value.
    var rate := int(_trade.wholesale_percent) - base
    var price := restored if part.condition == 100 else floori(restored*(100*base + rate*part.condition)/10000.0)
    var cost := ceili((restored-price)*_trade.repair_percent/100.0)
    return {"buyer":buyer,"price":price,"cost":cost,"restored":restored}

func quote(id) -> Dictionary:
    var i := _spare_index(id)
    return {} if i < 0 else _offer(spares[i])

func repair(id) -> bool:
    var i := _spare_index(id)
    if i < 0 or tier != -1 or pending != -1: return false
    var fee: int = _offer(spares[i]).cost
    if fee <= 0 or cash < fee: return false
    cash -= fee
    spares[i].condition = 100
    return true

func sell(id) -> bool:
    var i := _spare_index(id)
    if i < 0 or tier != -1 or pending != -1: return false
    cash += int(_offer(spares[i]).price)
    spares.remove_at(i)
    return true

func _collect(rig) -> void:
    var job: Dictionary = rig.jobs[rig.job]
    for id in rig.caught_ids:
        var slot: int = [3,2,0,1,2,3][id]
        var family: int = job.machine
        if rig.battle >= 0 and rig.battle < 3: family = 4 + rig.battle
        elif job.has("models"): family = job.models[id]
        if rack[slot][family]: continue
        rack[slot][family] = true
        fresh.append([slot,family])
    if not fresh.is_empty(): _load_foreman(foreman)

func count() -> int:
    return installed.count(true)

func complete() -> bool:
    return pending == -1 and count() == 6 and cleared.count(true) == 18

func cost(i: int) -> int:
    if i < 0 or i > 2 or levels[i] >= 2: return 0
    return gear[i].costs[levels[i]]

func buy(i: int) -> bool:
    var price := cost(i)
    if pending >= 0 or price <= 0 or cash < price: return false
    cash -= price
    levels[i] += 1
    return true

func expand() -> bool:
    if pending >= 0 or expansion >= 3 or plans[expansion].cost > cash: return false
    cash -= plans[expansion].cost
    expansion += 1
    return true

func available(i: int) -> bool:
    return i>=0 and i<6 and (i%3==0 or wins[i-1]>0)

func price(i: int) -> int:
    if i < 0 or i > 5: return 0
    return int(designs[i].price*(0.75 if deal==i else 1.0))

func bounty(i: int) -> int:
    if i < 0 or i > 5: return 0
    if i == wanted: return 2 * contracts[i].bounty
    if wins[i] == 0 or (i >= 3 and cup_bounties[i-3]): return contracts[i].bounty
    return 0

func forge(i: int) -> bool:
    if pending != -1 or not available(i) or wins[i] <= 0: return false
    if not built[i]:
        var cost_now := price(i)
        if cash < cost_now: return false
        cash -= cost_now
        built[i] = true
    mod = -1 if mod==i else i
    return true

func loadout() -> Array:
    return [levels[0]+int(mod==2),levels[1]+int(mod in [0,4]),levels[2]+int(mod in [1,4])]

func finish(rig) -> bool:
    if rig == null or not (rig.done or rig.decided) or rig.settled or pending >= 0 or (rig.job != 18 and rig.job > unlocked): return false
    if rig.job == 18 and rig.battle >= 0 and not available(rig.battle): return false
    rig.settled = true
    paid = 0
    premium = 0
    fresh = []
    recovery = {}
    trip_result = {}
    # An actual catch can fill the selected socket before Tin routes this haul.
    if rig.won: _collect(rig)
    # caught_ids can include an attached claw. Count each physical landing once.
    delivery = {}
    if rig.won and expansion:
        delivery = Fabrication.route(rig.caught,line,line_cap(),Fabrication.priority(self))
        if delivery.has("gain"):
            for i in 2: line.stock[i] += delivery.gain[i]
    if rig.job == 18:
        var id: int = rig.battle
        deal = (deal + 1) % 6
        if rig.won:
            if mod == 3: premium = 100
            if mod == 5 and (rig.jackpot or (id>=0 and id<3)): premium = 250
            paid = rig.score + premium + bounty(id)
            cash += paid
        if id >= 0:
            if rig.won:
                if id >= 3 and wins[id] > 0: cup_bounties[id-3] = false
                wins[id] += 1
                if wanted == id: wanted = -1
            return rig.won
        spins += 1
        if rig.jackpot: pots += 1
        seed = (seed * 482801 + 36) % 20000000 + 1
        var unlocked_count := 3 if available(2) else (2 if available(1) else 1)
        wanted = (int(spins/4.0)-1)%unlocked_count if spins%4 == 0 else -1
        if rig.won:
            high = maxi(high,rank)
            rank += 1
        else: rank = 1
        return rig.won
    var index: int = rig.job
    best[index] = maxi(best[index],rig.score)
    if not rig.won: return false
    # Only the requested campaign job advances a trip. Its ordinary haul is
    # the only payout. The third leg permanently reveals that crew's slip.
    if dispatch.active>=0 and index==trip_job():
        var trip: int = dispatch.active
        dispatch.legs[trip] += 1
        var leg: int = dispatch.legs[trip]
        trip_result = {"id":trip,"leg":leg,"returned":leg==3}
        if leg==3: dispatch.active = -1
    cash += rig.score
    pending = int(rig.jobs[index].relic)
    unlocked = maxi(unlocked,mini(17,index+1))
    cleared[index] = true
    seen[pending] = true
    return true

func resolve(install: bool) -> bool:
    if pending < 0 or (install and installed[pending]): return false
    if install: installed[pending] = true
    else: cash += int(relics[pending].price)
    pending = -1
    return true
