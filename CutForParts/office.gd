## The journal is always optional. File operations run only in Options,
## from the yard. Keep staging entirely separate from active transactions.
extends RefCounted

const Transfer := preload("res://save_transfer.gd")
const Layout := preload("res://office_layout.gd")
const OPEN := Rect2(817,24,167,52)
var journal:=preload("res://journal.gd").new()
var options:=false
var message:=""
var warning:=false
var previous:=false
var store
var staged:ConfigFile
var wire:=""
var prior:=""
var undo:=false
var picker:FileDialog

func _display(ui,s:String,bad:=false) -> void:
	message=s
	warning=bad
	ui.queue_redraw()

func _clear() -> void:
	staged=null
	wire=""
	prior=""
	undo=false
	message=""
	warning=false

func open(ui,settings:=false) -> void:
	if ui.screen not in ["lot","office"] or ui.yard.pending>=0: return
	_clear()
	options=settings
	store=ui.profile_store
	previous=FileAccess.file_exists(ui.profile_path+".before-import")
	ui.walking_site=-1
	ui.destination=Vector2(-1,-1)
	ui.walking=false
	ui.set_screen("office")
	ui.menu_key=505 if settings else 504
	ui.sound("toggle")

func leave(ui) -> void:
	_clear()
	ui.enter_lot()

func _current(ui) -> String:
	# Capture live progress even when autosave is unavailable. A transfer is
	# also the recovery route when the player runs out of local storage.
	var snapshot:ConfigFile=ui.profile_snapshot()
	snapshot.set_value("championships","stamps",ui.pit_view.belts.rules.dump())
	return Transfer.encode(snapshot)

func _valid_context(ui) -> bool:
	return ui.screen=="office" and options and ui.yard.pending<0

func _finish_picker(ui) -> void:
	if is_instance_valid(picker):
		picker.queue_free()
		picker=null
	ui.queue_redraw()

func browse(ui,writing:bool) -> void:
	if not writing and ui.profile_store.newer: return
	if not _valid_context(ui) or is_instance_valid(picker) or staged: return
	picker=FileDialog.new()
	picker.access=FileDialog.ACCESS_FILESYSTEM
	picker.file_mode=FileDialog.FILE_MODE_SAVE_FILE if writing else FileDialog.FILE_MODE_OPEN_FILE
	picker.title="Export a Pit Kings save" if writing else "Choose a Pit Kings save"
	picker.add_filter("*"+Transfer.SUFFIX,"Pit Kings save")
	picker.display_mode=FileDialog.DISPLAY_LIST
	if not writing: picker.add_filter("*.json","JSON")
	picker.use_native_dialog=false
	picker.transient=true
	picker.exclusive=true
	picker.min_size=Vector2i(560,360)
	ui.add_child(picker)
	var folder:=OS.get_system_dir(OS.SYSTEM_DIR_DOWNLOADS)
	if not folder.is_absolute_path() or not DirAccess.dir_exists_absolute(folder):
		folder=OS.get_environment("USERPROFILE" if OS.get_name()=="Windows" else "HOME")
		if folder.is_absolute_path() and DirAccess.dir_exists_absolute(folder.path_join("Downloads")):
			folder=folder.path_join("Downloads")
	if not folder.is_absolute_path() or not DirAccess.dir_exists_absolute(folder): folder=OS.get_user_data_dir()
	picker.current_dir=folder
	if writing:
		var stamp:=Time.get_datetime_string_from_system().replace(":","")
		picker.current_file="Pit-Kings-"+ui.pit_view.callsign().replace(" ","-")+"-"+stamp+Transfer.SUFFIX
	picker.canceled.connect(_finish_picker.bind(ui),CONNECT_ONE_SHOT)
	picker.file_selected.connect(_chosen.bind(ui,writing),CONNECT_ONE_SHOT)
	picker.popup_centered_ratio(.86)

func _chosen(path:String,ui,writing:bool) -> void:
	_finish_picker(ui)
	if not _valid_context(ui): return
	if writing: export_file(ui,path)
	else: preview_file(ui,path)

func export_file(ui,path:String) -> bool:
	if not _valid_context(ui) or staged: return false
	var text:=_current(ui)
	if text.is_empty() or Transfer.decode(text)==null:
		_display(ui,"Could not verify this game for export.",true)
		return false
	if not path.to_lower().ends_with(Transfer.SUFFIX):
		path+=Transfer.SUFFIX
		if FileAccess.file_exists(path):
			_display(ui,"A copy with this name exists. Choose another name.",true)
			return false
	# A failed export must also preserve an existing user-selected copy.
	var temp:=path+".tmp."+str(OS.get_process_id())
	var file:=FileAccess.open(temp,FileAccess.WRITE)
	var saved:=false
	if file:
		saved=file.store_string(text)
		file.flush()
		saved=saved and file.get_error()==OK
		file.close()
		if saved and _read(temp)==text:
			saved=DirAccess.rename_absolute(ProjectSettings.globalize_path(temp),ProjectSettings.globalize_path(path))==OK
		else: saved=false
		if not saved: DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
	if saved:
		_display(ui,"Exported a verified copy to "+path.get_file()+".")
		ui.sound("install")
	else: _display(ui,"Export failed. Choose another folder or check available space.",true)
	return saved

func _read(path:String) -> String:
	var file:=FileAccess.open(path,FileAccess.READ)
	if not file or file.get_length()>Transfer.MAX_BYTES: return ""
	var text:=file.get_buffer(file.get_length()).get_string_from_ascii()
	if text.length()!=file.get_length(): return ""
	return text

func preview_file(ui,path:String,previous_copy:=false) -> bool:
	if ui.profile_store.newer: return false
	if not _valid_context(ui) or staged: return false
	var text:=_read(path)
	var incoming:=Transfer.decode(text)
	if not incoming:
		_display(ui,"Invalid or incomplete save. Your game is unchanged.",true)
		return false
	var current:=_current(ui)
	if current.is_empty():
		_display(ui,"Could not protect this save. Import canceled.",true)
		return false
	# Motion and audio stay with the device, including on Undo.
	ui.profile_store.stamp(incoming)
	incoming.set_value("iron","silent",ui.muted)
	incoming.set_value("iron","reduced",ui.reduced)
	if current==Transfer.encode(incoming):
		_display(ui,"This save is already loaded.")
		return false
	staged=incoming
	prior=current
	wire=text
	undo=previous_copy
	ui.menu_key=509
	ui.queue_redraw()
	return true

func confirm(ui) -> bool:
	if not _valid_context(ui) or not staged: return false
	if ui.profile_store.newer:
		open(ui,true)
		return false
	var incoming:=Transfer.decode(wire)
	if not incoming or _current(ui)!=prior or (undo and _read(ui.profile_path+".before-import")!=wire):
		open(ui,true)
		_display(ui,"The save changed. Review it again before importing.",true)
		return false
	ui.profile_store.stamp(incoming)
	incoming.set_value("iron","silent",ui.muted)
	incoming.set_value("iron","reduced",ui.reduced)
	var ok:bool=ui.profile_store.write(ui.profile_path,incoming,prior)
	if not ok:
		open(ui,true)
		ui.storage_ok=false
		if not ui.profile_store.newer: _display(ui,"Import canceled. Check storage and other open copies.",true)
		return false
	_clear()
	ui.apply_import(incoming)
	if ui.yard.pending<0:
		open(ui,true)
		_display(ui,"Save loaded. You can undo the import here.")
	ui.sound("install")
	return true

func buttons() -> Dictionary:
	return Layout.controls(self)

func activate(ui,id:int) -> void:
	if is_instance_valid(picker): return
	if id==500 and ui.screen=="lot": open(ui)
	if ui.screen!="office" or not buttons().has(id): return
	match id:
		501: open(ui)
		502: open(ui,true)
		503: leave(ui)
		504: journal.follow(ui)
		505: ui.activate(22)
		506:
			ui.reduced=not ui.reduced
			ui.save_profile()
			ui.sound("toggle")
		507: browse(ui,true)
		508: browse(ui,false)
		509: open(ui,true)
		510: confirm(ui)
		511: preview_file(ui,ui.profile_path+".before-import",true)
		512: ui.controls.open(ui)
	ui.queue_redraw()

func input(ui,e:InputEvent) -> bool:
	if is_instance_valid(picker): return true
	if e is InputEventMouse: return false
	var k:=-1
	if e is InputEventKey and e.pressed and not e.echo: k=e.keycode
	elif e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_A: k=KEY_ENTER
			JOY_BUTTON_B,JOY_BUTTON_BACK: k=KEY_ESCAPE
			JOY_BUTTON_LEFT_SHOULDER: k=KEY_I
			JOY_BUTTON_Y: k=KEY_K
			JOY_BUTTON_RIGHT_STICK: k=KEY_T
			JOY_BUTTON_X: k=KEY_C if options else KEY_F
			JOY_BUTTON_RIGHT_SHOULDER: k=KEY_O
			JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_UP: k=KEY_LEFT
			JOY_BUTTON_DPAD_RIGHT,JOY_BUTTON_DPAD_DOWN: k=KEY_RIGHT
	if k<0: return true
	if k in [KEY_ESCAPE,KEY_L]: activate(ui,509 if staged else 503)
	elif k in [KEY_TAB,KEY_LEFT,KEY_UP,KEY_RIGHT,KEY_DOWN]:
		var back:bool=k in [KEY_LEFT,KEY_UP] or (e is InputEventKey and k==KEY_TAB and e.shift_pressed)
		ui.advance_menu(-1 if back else 1)
	elif k in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]:
		var fallback:=509 if staged else (505 if options else 504)
		if ui.menu_key==512 and e is InputEventJoypadButton: ui.controls.open(ui,true)
		else: activate(ui,ui.menu_key if ui.menu_key>=0 else fallback)
	elif not staged:
		if k==KEY_C and options: ui.controls.open(ui,e is InputEventJoypadButton)
		elif k==KEY_F and not options:
			leave(ui)
			ui.workshop.open(ui)
			ui.workshop.pad=e is InputEventJoypadButton
		elif k==KEY_T and not options and ui.terminus.ready(ui.yard):
			leave(ui)
			ui.terminus.open(ui,-1,e is InputEventJoypadButton)
		elif k==KEY_K and (not options or e is InputEventJoypadButton):
			leave(ui)
			ui.freight.open(ui)
		elif k==KEY_I: open(ui)
		elif k==KEY_O: open(ui,true)
		elif k==KEY_M: ui.activate(22)
		elif k==KEY_F2:
			ui.reduced=not ui.reduced
			ui.save_profile()
			ui.sound("toggle")
	return true
