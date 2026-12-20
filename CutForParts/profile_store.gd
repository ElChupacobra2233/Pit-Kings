## Keep the previous distinct, verified snapshot. A damaged primary is never
## rotated over the backup, and older versions are read-only migration sources.
extends RefCounted

const VERSION := 6
const HEADER := "; Pit Kings v6 "
const Yard = preload("res://yard.gd")
var recovered := false
var blocked := false
var _path := ""
var _observed = null
var _checker := Yard.new()

func _read(path: String):
	if not FileAccess.file_exists(path): return null
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		blocked = true
		return null
	return file.get_as_text()

func _valid(cfg: ConfigFile, current: bool) -> bool:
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
	if not current: return true
	if cfg.get_value("iron", "version", 0) != VERSION: return false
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

func _decode(raw, current: bool) -> ConfigFile:
	if raw == null or raw.is_empty(): return null
	if current:
		# A comment keeps the file readable by ConfigFile while detecting partial
		# writes and accidental edits before invoking its parser.
		var end: int = raw.find("\n")
		if end < 0 or raw.left(end) != HEADER + raw.substr(end+1).sha256_text(): return null
	elif not raw.contains("[iron]") or not raw.contains("yard"):
		return null
	var cfg := ConfigFile.new()
	if cfg.parse(raw) != OK or not _valid(cfg, current): return null
	return cfg

func read(path: String, older: Array) -> ConfigFile:
	_path = path
	recovered = false
	blocked = false
	var skipped := false
	for source in [path, path+".bak"] + older:
		var raw = _read(source)
		if source == path: _observed = raw
		if raw == null: continue
		var cfg := _decode(raw, source == path or source == path+".bak")
		if cfg != null:
			recovered = skipped or source == path+".bak"
			return cfg
		skipped = true
	# In a fresh profile, saving is fine. If every copy failed, play in memory
	# without replacing the only evidence of the player's progress.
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

func write(path: String, cfg: ConfigFile, before_import: String = "") -> bool:
	if blocked or path != _path or not _valid(cfg, true): return false
	var primary = _read(path)
	var backup = _read(path+".bak")
	# Don't overwrite a newer save from another running copy of the game.
	if blocked or primary != _observed: return false
	var content := cfg.encode_to_text()
	var next := HEADER + content.sha256_text() + "\n" + content
	if primary != next and _decode(primary, true) != null:
		if backup != primary and not _replace(path+".bak", primary): return false
	elif _decode(backup, true) == null:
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
