@tool
extends EditorPlugin

# Imported SVG textures are raster-only in a pack. The paint booth needs five
# original swatches on each plate, so include the editable fighter paths too.
class Enamel extends EditorExportPlugin:
	func _get_name() -> String:
		return "PitKingsEnamel"

	func _export_begin(_features:PackedStringArray,_debug:bool,_path:String,_flags:int) -> void:
		for family in 7:
			for piece in ["head","arm","motor","leg","claw"]:
				var key:="f%d_%s.svg"%[family,piece]
				add_file("res://enamel/"+key+".txt",FileAccess.get_file_as_bytes("res://art/"+key),false)

var exporter:=Enamel.new()

func _enter_tree() -> void:
	add_export_plugin(exporter)

func _exit_tree() -> void:
	remove_export_plugin(exporter)
