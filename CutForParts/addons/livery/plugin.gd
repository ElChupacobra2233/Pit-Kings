@tool
extends EditorPlugin

# The paint booth can decode a ready-made plate without replaying the SVG.
# Keep the exact source paths as a fallback for unsupported board sizes.
class Enamel extends EditorExportPlugin:
	const Painter = preload("res://enamel.gd")

	func _get_name() -> String:
		return "PitKingsEnamel"

	func _export_begin(_features:PackedStringArray,_debug:bool,_path:String,_flags:int) -> void:
		var painter:=Painter.new()
		for family in painter.stock.size():
			for piece in ["head","arm","motor","leg","claw"]:
				var key:="f%d_%s"%[family,piece]
				_pack_plate(painter,key,family)

	func _pack_plate(painter:Painter,key:String,family:int) -> void:
		var svg:=FileAccess.get_file_as_bytes("res://art/%s.svg"%key)
		add_file("res://enamel/%s.svg.txt"%key,svg,false)
		for color in range(1,painter.coats.size()):
			var image:=painter.raster(key,family,color)
			if not image or image.get_size()!=Painter.BOARD or image.get_format()!=Image.FORMAT_RGBA8:
				push_warning("Keeping only the SVG for "+key)
				continue
			var pixels:=image.get_data().compress(FileAccess.COMPRESSION_ZSTD)
			add_file(Painter.packed_path("%s-%d"%[key,color]),pixels,false)

var exporter:=Enamel.new()

func _enter_tree() -> void:
	add_export_plugin(exporter)

func _exit_tree() -> void:
	remove_export_plugin(exporter)
