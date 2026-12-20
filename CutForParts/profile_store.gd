## Keep the previous distinct, verified snapshot. A damaged primary is never
## rotated over the backup, and older versions are read-only migration sources.
extends RefCounted

const VERSION := 7
const HEADER := "; Pit Kings v7 "
const Transfer = preload("res://save_transfer.gd")
const Yard = preload("res://yard.gd")
var recovered := false
var blocked := false
var newer := false
var temporary := false
var _migration := {}
var _path := ""
var _observed = null
var _checker := Yard.new()
# Optional fields omitted by a stock loadout must also be listed here.
var _yard_fields: Dictionary = _checker.dump()
const BAY_FIELDS := ["fit","callsign","paint"]

func warning() -> String:
	if temporary: return "Newer save protected. Temporary game only."
	if recovered: return "Newer save protected. Backup open read-only."
	return "Newer save protected. Autosave is off."

# An absent minimum reader means the first v7 build. The portable format
# carries the same guard so a future Undo cannot bypass the local lock.
func stamp(cfg: ConfigFile) -> void:
	if cfg.get_value("iron","version",0)>VERSION or cfg.get_value("iron","reader",1)>Transfer.READER: return
	cfg.set_value("iron","version",VERSION)
	if Transfer.READER>1: cfg.set_value("iron","reader",Transfer.READER)

func _read(path: String):
	if not FileAccess.file_exists(path): return null
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		blocked = true
		return null
	return file.get_as_text()

func _valid(cfg: ConfigFile, version: int) -> bool:
	var data = cfg.get_value("iron", "yard", {})
	if not data is Dictionary or not data.get("cash") is int or data.cash < 0: return false
	var job = cfg.get_value("iron", "job", 0)
	if not job is int or job < 0 or job >= 18: return false
	for key in ["silent", "reduced"]:
		if not cfg.get_value("iron", key, false) is bool: return false
	if data.get("pending", -1) != -1:
		var score = cfg.get_value("receipt", "score", 0)
		var caught = cfg.get_value("receipt", "caught", [])
		if not score is int or score < 0 or not caught is Array: return false
		if not cfg.get_value("receipt","campaign_replay",false) is bool: return false
		for piece in caught:
			if not piece is String: return false
	if version < 6: return true
	var reader=cfg.get_value("iron","reader",1)
	if not reader is int or reader<1 or reader>Transfer.READER: return false
	if cfg.get_value("iron", "version", 0) != version or _foreign(data): return false
	_checker.restore(data)
	# Compare the required v6 fields after normalisation. Newly added fields
	# can take migration defaults, but existing progress must round trip.
	var clean := _checker.dump()
	for key in ["cash","seed","pending","unlocked","levels","installed","seen","cleared","best",
			"wins","built","mod","deal","wanted","rank","high","expansion","spins","pots",
			"rack","fit","cups","tier","bout","spares","spare_serial"]:
		if not data.has(key) or typeof(data[key]) != typeof(clean[key]) or data[key] != clean[key]: return false
	for key in ["callsign","paint","builds","cup_bounties","viper_win","route","linked","line","foreman","dispatch"]:
		if data.has(key) and (typeof(data[key]) != typeof(clean[key]) or data[key] != clean[key]): return false
	return job <= clean.unlocked

func _decode(raw, version: int) -> ConfigFile:
	if raw == null or raw.is_empty(): return null
	if version >= 6:
		# A comment keeps the file readable by ConfigFile while detecting partial
		# writes and accidental edits before invoking its parser.
		var end: int = raw.find("\n")
		if end < 0 or raw.left(end) != "; Pit Kings v%d " % version + raw.substr(end+1).sha256_text(): return null
	elif not raw.contains("[iron]") or not raw.contains("yard"):
		return null
	var cfg := ConfigFile.new()
	if cfg.parse(raw) != OK: return null
	if version>=6 and (str(cfg.get_value("iron","reader",1)).to_int()>Transfer.READER or _foreign(cfg.get_value("iron","yard",{}))):
		newer = true
		blocked = true
	return cfg if _valid(cfg,version) else null

# Later builds can add Yard fields without moving the storage key.
func _foreign(data) -> bool:
	if data is Dictionary:
		for key in data:
			if not _yard_fields.has(key): return true
		if data.get("builds") is Array:
			for bay in data.builds:
				if bay is Dictionary:
					for key in bay:
						if key not in BAY_FIELDS: return true
	return false

func _encode(cfg: ConfigFile) -> String:
	var content := cfg.encode_to_text()
	return HEADER + content.sha256_text() + "\n" + content

# A newer primary, backup or import history is not file damage. Reject
# replacement even when an older, otherwise usable copy exists beside it.
func _future(raw, version: int, undo: bool = false) -> bool:
	if raw == null: return false
	if undo:
		var parser := JSON.new()
		if parser.parse(raw) != OK or not parser.data is Dictionary:
			var revision: int = raw.find('"reader":')
			if revision>=0 and raw.substr(revision+9).get_slice(",",0).to_int()>Transfer.READER: return true
			var start: int = raw.find('"version":')
			return start>=0 and raw.substr(start+10).get_slice(",",0).to_int()>version
		var envelope: Dictionary = parser.data
		var profile = envelope.get("profile")
		return str(envelope.get("transfer",1)).to_int()>1 or (profile is Dictionary and (
			str(profile.get("reader",1)).to_int()>Transfer.READER or
			str(profile.get("version",0)).to_int()>version or _foreign(profile.get("yard"))))
	if raw.begins_with("; Pit Kings v") and raw.trim_prefix("; Pit Kings v").get_slice(" ",0).to_int()>version: return true
	# Also protect a newer schema inside an older or damaged header.
	var revision: int = raw.find("\nreader=")
	if revision>=0 and raw.substr(revision+8).get_slice("\n",0).to_int()>Transfer.READER: return true
	var pos: int = raw.find("\nversion=")
	return pos>=0 and raw.substr(pos+9).get_slice("\n",0).to_int()>version

func _slot(path: String, version: int) -> Dictionary:
	var copies := [_read(path),_read(path+".bak"),_read(path+".before-import")]
	for i in copies.size():
		if _future(copies[i],version,i==2):
			newer = true
			blocked = true
	# Check both snapshots even when the primary is current and valid.
	return {"raw":copies,"primary":_decode(copies[0],version),"backup":_decode(copies[1],version)}

func _choose(copies: Dictionary) -> ConfigFile:
	# A compatible snapshot is safe to play and export. No member of
	# the protected slot can be replaced, even with explicit Undo.
	if not blocked or newer:
		if copies.primary: return copies.primary
		if copies.backup:
			recovered = true
			return copies.backup
	blocked = true
	temporary = newer
	return ConfigFile.new()

func read(path: String, older: Array, v6_path: String = "") -> ConfigFile:
	_path = path
	recovered = false
	blocked = false
	newer = false
	temporary = false
	_migration = {}
	var current := _slot(path,VERSION)
	_observed = current.raw[0]
	# Any current copy fences off older saves, including after corruption.
	# A completed v6 import also leaves a marker if both snapshots vanish.
	if blocked or current.raw != [null,null,null] or FileAccess.file_exists(path+".migrated"):
		return _choose(current)
	if not v6_path.is_empty():
		var old := _slot(v6_path,6)
		if blocked or old.raw != [null,null,null]:
			var cfg := _choose(old)
			if blocked: return cfg
			stamp(cfg)
			var other: ConfigFile = old.backup if not recovered and old.raw[0]!=old.raw[1] else null
			var backup := ""
			if other:
				stamp(other)
				backup = _encode(other)
			var undo: String = old.raw[2] if old.raw[2]!=null and Transfer.decode(old.raw[2])!=null else ""
			_migration = {"source":v6_path,"observed":old.raw,"backup":backup,"undo":undo}
			return cfg
	var skipped := false
	for source in older:
		var raw = _read(source)
		if raw == null: continue
		var cfg := _decode(raw,0)
		if cfg != null:
			recovered = skipped
			return cfg
		skipped = true
	blocked = blocked or skipped
	return ConfigFile.new()

func _replace(path: String, text: String) -> bool:
	var stage := path + ".tmp." + str(OS.get_process_id())
	var file := FileAccess.open(stage, FileAccess.WRITE)
	if file == null: return false
	var written := file.store_string(text)
	file.flush()
	var ok := written and file.get_error() == OK
	file.close()
	var temp := ProjectSettings.globalize_path(stage)
	if ok and _read(stage) == text:
		if DirAccess.rename_absolute(temp, ProjectSettings.globalize_path(path)) == OK: return true
	DirAccess.remove_absolute(temp)
	return false

# All destinations were absent at first read. Roll back only exact copies
# made by this attempt. Never edit the source, even on a failed migration.
func _promote(path: String, next: String) -> bool:
	if _slot(_migration.source,6).raw!=_migration.observed or blocked: return false
	var writes := {path:next}
	writes[path+".bak"] = _migration.backup if _migration.backup else next
	if _migration.undo: writes[path+".before-import"] = _migration.undo
	writes[path+".migrated"] = "6"
	var created := []
	for key in writes:
		if FileAccess.file_exists(key) or not _replace(key,writes[key]):
			for file in created:
				if _read(file)==writes[file]: DirAccess.remove_absolute(ProjectSettings.globalize_path(file))
			return false
		created.append(key)
	_migration = {}
	_observed = next
	return true

func write(path: String, cfg: ConfigFile, before_import: String = "") -> bool:
	if blocked or path != _path or not _valid(cfg, VERSION): return false
	var copies := _slot(path,VERSION)
	var primary = copies.raw[0]
	var backup = copies.raw[1]
	# Don't overwrite a newer save from another running copy of the game.
	if blocked or primary != _observed: return false
	stamp(cfg)
	var next := _encode(cfg)
	if not _migration.is_empty():
		return before_import.is_empty() and copies.raw==[null,null,null] and _promote(path,next)
	if primary != next and copies.primary:
		if backup != primary and not _replace(path+".bak", primary): return false
	elif not copies.backup:
		if not _replace(path+".bak", next): return false
	if primary != next:
		# Preserve an explicit undo across autosaves after a confirmed transfer.
		# Keep the old undo if the file system refuses the new primary.
		var undo_path := path + ".before-import"
		var previous = null
		if before_import:
			previous = _read(undo_path)
			if blocked or not _replace(undo_path,before_import): return false
		if not _replace(path, next):
			if before_import and _read(undo_path) == before_import:
				if previous == null: DirAccess.remove_absolute(ProjectSettings.globalize_path(undo_path))
				else: _replace(undo_path,previous)
			return false
	_observed = next
	return true
