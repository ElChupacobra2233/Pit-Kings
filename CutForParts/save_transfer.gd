## A transfer stages a detached profile. The UI confirms and commits it through
## ProfileStore. Never parse a player-selected file as a native ConfigFile.
extends RefCounted

const Yard = preload("res://yard.gd")
const Tape = preload("res://tape.gd")
const Sponsors = preload("res://sponsors.gd")
const LastFreight = preload("res://last_freight.gd")
# Raise this before introducing values older games might erase.
const READER := 1
const MAX_BYTES := 65536
const SUFFIX := ".pitking.json"

# Match the web codec's sorted ASCII JSON. Adler-32 detects accidental damage.
static func _wire(p: Dictionary) -> String:
    var text := JSON.stringify(p)
    var a := 1
    var b := 0
    for i in text.length():
        a = (a + text.unicode_at(i)) % 65521
        b = (b + a) % 65521
    return JSON.stringify({"format":"pit-kings","transfer":1,"adler32":b*65536+a,"profile":p})

# Godot parses JSON numbers as floats. The same profile must be representable
# with exact integers in both ports, including the native ConfigFile.
static func _integers(data) -> bool:
    var keys: Array = range(data.size()) if data is Array else data.keys()
    for key in keys:
        var value = data[key]
        if value is Dictionary or value is Array:
            if not _integers(value): return false
        elif value is float:
            if not is_finite(value) or absf(value)>Yard.MAX_SERIAL or value!=floor(value): return false
            data[key] = int(value)
    return true

static func _profile(p: Dictionary) -> Dictionary:
    if not p.get("version") is int or not p.version in [6,7]: return {}
    if not p.get("job") is int or p.job<0 or p.job>=18: return {}
    if not p.get("muted") is bool or (p.get("reduced")!=null and not p.reduced is bool): return {}
    if not p.get("banked") is int or p.banked<0 or p.banked>Yard.MAX_SERIAL: return {}
    if not p.get("best") is bool or not p.get("discovery") is bool or not p.get("yard") is Dictionary: return {}
    var y := Yard.new()
    y.restore(p.yard)
    var yard := y.dump()
    # Fields added after v6 shipped take their Yard defaults only if absent.
    # Reject unknown keys and losses even inside individual builds and spares.
    if p.job>y.unlocked: return {}
    for key in ["cash","seed","pending","unlocked","levels","installed","seen","cleared","best",
            "wins","built","mod","deal","wanted","rank","high","expansion","spins","pots",
            "rack","fit","cups","tier","bout","spares","spare_serial"]:
        if not p.yard.has(key): return {}
    for key in p.yard:
        if not yard.has(key) or JSON.stringify(p.yard[key])!=JSON.stringify(yard[key]): return {}
    # The browser restores these counters with signed 32-bit arithmetic.
    for n in y.best+y.wins+[y.rank,y.high,y.spins,y.pots]:
        if n>2147483647: return {}
    for n in y.cups+[y.cash]:
        if n>Yard.MAX_SERIAL: return {}
    var sponsors := Sponsors.new()
    sponsors.restore(y,p.get("stamps"))
    var out := {"version":p.version,"job":p.job,"muted":p.muted,"reduced":p.get("reduced"),
        "banked":p.banked,"best":p.best,"discovery":p.discovery,"yard":yard,"stamps":sponsors.dump()}
    if p.has("reader"):
        if p.version!=7 or not p.reader is int or p.reader<1 or p.reader>READER: return {}
        out.reader=p.reader
    if p.has("lastFreight"):
        var series := LastFreight.new()
        series.load_profile(y,p.lastFreight)
        out.lastFreight = series.snapshot(y)
        if out.lastFreight.is_empty(): return {}
    if y.pending>=0:
        # Cash was already banked. Only a matching won job may present a choice.
        var jobs: Array = JSON.parse_string(FileAccess.get_file_as_string("res://orders.json"))
        var job: Dictionary = jobs[p.job]
        if y.pending!=job.relic or not y.cleared[p.job] or not y.seen[y.pending]: return {}
        if p.banked<job.target or p.banked>y.best[p.job] or y.unlocked<mini(17,p.job+1): return {}
        var caught = p.get("caught",[])
        if not caught is Array or caught.size()>6: return {}
        var available := ["Head","Motor","Arm","Arm","Claw","Claw"]
        for name in caught:
            if not name is String or not name in available: return {}
            available.erase(name)
        if not caught.is_empty() and not job.needed in caught: return {}
        out.caught = caught.duplicate()
        out.campaignReplay = p.get("campaignReplay",false)
        if not out.campaignReplay is bool: return {}
        if out.campaignReplay and (false in y.cleared or false in y.installed): return {}
    for key in ["lastBout","pinnedBout"]:
        if not p.has(key): continue
        var tape := Tape.validate(p[key])
        if tape.is_empty() or not y.cup_open(tape.cup): return {}
        for i in 4:
            if not y.rack[i][tape.fit[i]]: return {}
        out[key] = tape
    for key in p:
        if not out.has(key) or typeof(p[key])!=typeof(out[key]): return {}
        if key!="yard" and p[key]!=out[key]: return {}
    return out

static func encode(cfg: ConfigFile) -> String:
    if not cfg: return ""
    var yard = cfg.get_value("iron","yard",{})
    if not yard is Dictionary: return ""
    var p := {"version":cfg.get_value("iron","version",0),"yard":yard,
        "job":cfg.get_value("iron","job",0),"muted":cfg.get_value("iron","silent",false),
        "banked":cfg.get_value("receipt","score",0),"best":cfg.get_value("receipt","best",false),
        "discovery":cfg.get_value("receipt","discovery",false)}
    if cfg.has_section_key("iron","reader"): p.reader=cfg.get_value("iron","reader")
    if cfg.has_section_key("iron","reduced"): p.reduced = cfg.get_value("iron","reduced")
    if cfg.has_section_key("championships","stamps"): p.stamps = cfg.get_value("championships","stamps")
    if cfg.has_section_key("film","last"): p.lastBout = cfg.get_value("film","last")
    if cfg.has_section_key("film","pinned"): p.pinnedBout = cfg.get_value("film","pinned")
    if cfg.has_section_key("last_freight","state"): p.lastFreight = cfg.get_value("last_freight","state")
    if not yard.get("pending") is int: return ""
    if yard.pending!=-1:
        p.caught = cfg.get_value("receipt","caught",[])
        p.campaignReplay = cfg.get_value("receipt","campaign_replay",false)
    var clean := _profile(p)
    if clean.is_empty(): return ""
    var text := _wire(clean)
    return text if text.length()<=MAX_BYTES else ""

static func decode(text) -> ConfigFile:
    if not text is String or text.is_empty() or text.length()>MAX_BYTES: return null
    # Names cannot contain brackets. Bound input size and depth before parsing.
    var depth := 0
    var quoted := false
    for i in text.length():
        var c: int = text.unicode_at(i)
        if c<32 or c>126 or c==92: return null
        if c==34: quoted = not quoted
        if c==91 or c==123:
            if quoted: return null
            depth+=1
        if c==93 or c==125:
            if quoted: return null
            depth-=1
        if depth<0 or depth>8: return null
    if depth!=0 or quoted: return null
    var parser := JSON.new()
    if parser.parse(text)!=OK or not parser.data is Dictionary: return null
    var data = parser.data.get("profile")
    # Check the original bytes before migrating optional fields. Canonical
    # encoding also rejects duplicate keys and ambiguous numbers.
    if not data is Dictionary or not _integers(data) or _wire(data)!=text: return null
    var p := _profile(data)
    if p.is_empty(): return null
    var cfg := ConfigFile.new()
    cfg.set_value("iron","version",p.version)
    if p.has("reader"): cfg.set_value("iron","reader",p.reader)
    cfg.set_value("iron","job",p.job)
    cfg.set_value("iron","silent",p.muted)
    if p.reduced!=null: cfg.set_value("iron","reduced",p.reduced)
    cfg.set_value("iron","yard",p.yard)
    cfg.set_value("receipt","score",p.banked)
    cfg.set_value("receipt","best",p.best)
    cfg.set_value("receipt","discovery",p.discovery)
    if p.has("caught"):
        cfg.set_value("receipt","caught",p.caught)
        cfg.set_value("receipt","campaign_replay",p.campaignReplay)
    cfg.set_value("championships","stamps",p.stamps)
    if p.has("lastFreight"): cfg.set_value("last_freight","state",p.lastFreight)
    if p.has("lastBout"): cfg.set_value("film","last",p.lastBout)
    if p.has("pinnedBout"): cfg.set_value("film","pinned",p.pinnedBout)
    return cfg
