## Run this headlessly from the source project and against an exported pack.
## Compare every mip level to a fresh SVG raster. The packed case must never
## reach the SVG path when constructing a playable texture.
extends SceneTree

var errors := 0

func check(valid:bool, label:String):
	if valid: return
	push_error(label)
	errors += 1

func _initialize():
	var painter=load("res://enamel.gd").new()
	var reference=load("res://enamel.gd").new()
	var packed:=FileAccess.file_exists("res://enamel/f0_head.svg.txt")
	check(packed or not OS.get_cmdline_args().has("--main-pack"),"Packed sources available")
	var total:=0
	for family in painter.stock.size():
		for slot in ["head","arm","motor","leg","claw"]:
			var key:="f%d_%s"%[family,slot]
			var stock=load("res://art/%s.svg"%key)
			check(painter.texture(key,family,0,stock)==stock,"Original plate "+key)
			for color in range(1,painter.coats.size()):
				if total==painter.LIMIT:
					painter.texture("f0_head",0,1,null)
				var id:="%s-%d"%[key,color]
				var texture=painter.texture(key,family,color,stock)
				check(texture!=stock and texture.get_size()==Vector2(painter.BOARD),"Painted "+id)
				check(painter.texture(key,family,color,stock)==texture,"Cache hit "+id)
				if packed:
					var image:Image=painter.packed_image(id)
					var original:Image=reference.raster(key,family,color)
					check(image!=null and original!=null,"Packed plate and SVG "+id)
					if image and original:
						image.generate_mipmaps()
						original.generate_mipmaps()
						check(image.get_data()==original.get_data(),"Exact mip chain "+id)
				total+=1
				if total==painter.LIMIT+1:
					check(painter._textures.has("f0_head-1"),"Keep the active bay while painting the next")
	check(total==175,"All 35 plates in five alternate colors")
	check(painter._textures.size()<=painter.LIMIT,"Bounded plate cache")
	check(painter._source.is_empty()==packed,"Use the intended rendering path")
	print("Paint %s. %d plates, %d failures."%["pack" if packed else "source",total,errors])
	quit(1 if errors else 0)
