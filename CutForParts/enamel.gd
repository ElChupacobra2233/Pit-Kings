## Repaint the enamel stops in the source art, keeping rivets, eyes, cable
## insulation and steel intact. The export plugin packs only fighter SVGs.
extends RefCounted

const LIMIT := 30
var coats:Array
var stock:Array
var _textures:={}
var _source:={}

func _init():
	var paint:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://pit.json")).paint
	coats=paint.coats
	stock=paint.stock

func texture(key:String, family:int, color:int, original:Texture2D) -> Texture2D:
	if color<=0 or color>=coats.size(): return original
	var code:="%s-%d"%[key,color]
	if _textures.has(code): return _textures[code]
	if not _source.has(key):
		var path:="res://art/%s.svg"%key
		if not FileAccess.file_exists(path): path="res://enamel/%s.svg.txt"%key
		if not FileAccess.file_exists(path):
			push_error("Missing paint source for "+key)
			return original
		var svg:=FileAccess.get_file_as_string(path)
		# A placeholder pass prevents a replacement matching another family stop.
		for i in stock[family].size():
			svg=svg.replace(stock[family][i],"@plate%d@"%i)
		_source[key]=svg
	var colored:String=_source[key]
	var palette:Array=coats[color].colors
	for i in palette.size(): colored=colored.replace("@plate%d@"%i,palette[i])
	var image:=Image.new()
	if image.load_svg_from_string(colored,1.5)!=OK: return original
	image.generate_mipmaps()
	var result:=ImageTexture.create_from_image(image)
	if _textures.size()>=LIMIT: _textures.erase(_textures.keys()[0])
	_textures[code]=result
	return result
