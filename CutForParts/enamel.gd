## Paint the SVG in the editor. Desktop builds can load the same pixels from
## the pack. Both paths generate mipmaps on demand and share the 30-plate cache.
@tool
extends RefCounted

const LIMIT := 30
const BOARD := Vector2i(630,600) # 420 × 400 fighter SVG at 150%.
const RGBA_BYTES := BOARD.x*BOARD.y*4
var coats:Array
var stock:Array
var _textures:={}
var _source:={}

func _init():
	var paint:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://pit.json")).paint
	coats=paint.coats
	stock=paint.stock

func raster(key:String, family:int, color:int) -> Image:
	if not _source.has(key):
		var path:="res://art/%s.svg"%key
		if not FileAccess.file_exists(path): path="res://enamel/%s.svg.txt"%key
		if not FileAccess.file_exists(path):
			push_error("Missing paint source for "+key)
			return null
		var svg:=FileAccess.get_file_as_string(path)
		# A placeholder pass prevents a replacement matching another family stop.
		for i in stock[family].size():
			svg=svg.replace(stock[family][i],"@plate%d@"%i)
		_source[key]=svg
	var colored:String=_source[key]
	var palette:Array=coats[color].colors
	for i in palette.size(): colored=colored.replace("@plate%d@"%i,palette[i])
	var image:=Image.new()
	if image.load_svg_from_string(colored,1.5)!=OK: return null
	return image

static func packed_path(code:String) -> String:
	return "res://enamel/%s.zst"%code

static func packed_image(code:String) -> Image:
	var path:=packed_path(code)
	if not FileAccess.file_exists(path): return null
	var bytes:=FileAccess.get_file_as_bytes(path)
	if bytes.is_empty(): return null
	var pixels:=bytes.decompress(RGBA_BYTES,FileAccess.COMPRESSION_ZSTD)
	if pixels.size()!=RGBA_BYTES: return null
	return Image.create_from_data(BOARD.x,BOARD.y,false,Image.FORMAT_RGBA8,pixels)

func texture(key:String, family:int, color:int, original:Texture2D) -> Texture2D:
	if color<=0 or color>=coats.size(): return original
	var code:="%s-%d"%[key,color]
	if _textures.has(code):
		# Protect textures referenced earlier in this draw. Loading a later
		# bay can evict a hit before the GPU consumes the queued rectangle.
		var hit:Texture2D=_textures[code]
		_textures.erase(code)
		_textures[code]=hit
		return hit
	var image:=packed_image(code)
	if not image: image=raster(key,family,color)
	if not image: return original
	image.generate_mipmaps()
	var result:=ImageTexture.create_from_image(image)
	if _textures.size()>=LIMIT: _textures.erase(_textures.keys()[0])
	_textures[code]=result
	return result
