## Campaign state only. Give advice from the parts still available on this run.
extends RefCounted

const PULL_RECT := Rect2(226,381,192,66)

static func cut_rect(mark:Vector2) -> Rect2:
	return Rect2(mark+Vector2(-45,29),Vector2(90,27))

## The first 0.4 seconds take 1.6 seconds to play. Never change a physics step.
## A pulse or a second cut immediately restores ordinary speed.
static func pull_now(ui) -> bool:
	var r=ui.rig
	return r.job==0 and ui.introductory_job() and r.ready and r.field<=0 \
		and r.cuts==2+ui.active_levels[0] and r.balls.size()==1 \
		and r.balls[0].id==3 and r.balls[0].age<.4

static func cut_prompt(ui) -> String:
	if not ui.pad_mode: return "CUT  "+ui.bindings.tag("cut",3)
	if ui.focus<0: return ui.bindings.tag("rig",2)+"   AIM"
	if ui.focus==3: return ui.bindings.tag("rig",2)+"   CUT"
	return "MOTOR"

static func pad_selection(ui) -> String:
	var b=ui.bindings
	return "%s or %s selects a joint. Press %s to cut it. Pull with %s or %s."%[b.tag("rig",0),b.tag("rig",1),b.tag("rig",2),b.tag("rig",5),b.tag("rig",6)]

static func hint(ui) -> String:
	var r=ui.rig
	var name:String=ui.part_name(r.needed).to_lower()
	if pull_now(ui):
		if ui.pad_mode: return "Pull LEFT now with %s. Steer the motor away from the shredder."%ui.bindings.tag("rig",5)
		return "Pull LEFT now! Tap the gold button, press %s or use pad %s."%[ui.bindings.tag("cut",8),ui.bindings.tag("rig",5)]
	if not r.balls.is_empty():
		if r.field>0: return "Magnet pulling. The side bins pay out. The center shredder eats parts."
		if r.ready: return "Pull left or right to steer into a side bin. Avoid the shredder in the middle."
		return "No pulses left. Tap a bumper or press %s to flip it under the falling part."%ui.flip_keys()
	if ui.pad_mode and ui.introductory_job() and r.ready and r.selectable(3):
		var b=ui.bindings
		if ui.focus<0: return "Press %s once to select the motor. Press it again to cut. Get ready to pull left with %s."%[b.tag("rig",2),b.tag("rig",5)]
		if ui.focus==3: return "Motor selected. Press %s to cut, then %s to pull left as it falls."%[b.tag("rig",2),b.tag("rig",5)]
		return "Find motor 4 with %s or %s. Press %s to cut, then %s to pull left."%[b.tag("rig",0),b.tag("rig",1),b.tag("rig",2),b.tag("rig",5)]
	if r.captured:
		var left:int=ui.order.target-r.score
		var cuts:String="%d cuts"%r.cuts if r.cuts!=1 else "1 cut"
		if left>0: return "Target caught. Earn $%d more with %s left. Check joint prices before cutting."%[left,cuts]
		if ui.pad_mode and r.cuts>0: return "Goal met. Use %s to finish. %s"%[cuts,pad_selection(ui)]
		return "Goal met. Use %s to finish the job. Extra salvage goes into your wallet."%cuts
	if not r.parts.any(func(p): return p.alive and p.name==r.needed):
		return "The %s is gone. Retry this order to get another shot."%name
	if ui.pad_mode and r.ready: return pad_selection(ui)
	if ui.introductory_job() and r.ready:
		return "Cut joint %s. Pull left as the motor falls. Then use your remaining cuts to finish."%ui.bindings.tag("cut",3)
	if not r.ready:
		return "No pulses left. Flip with %s before you cut the marked %s."%[ui.flip_keys(),name]
	return "Aim for a marked %s. Pull it into a side bin during the fall. Flip with %s."%[name,ui.flip_keys()]

static func retry(ui) -> String:
	if ui.introductory_job() and ui.pad_mode: return "%s to select, %s to cut, then %s to pull left."%[ui.bindings.tag("rig",2),ui.bindings.tag("rig",2),ui.bindings.tag("rig",5)]
	if ui.introductory_job(): return "Cut %s first. Pull LEFT as soon as the motor drops."%ui.bindings.tag("cut",3)
	if ui.rig.captured: return "A loose claw pays extra if you cut it before its arm."
	if ui.rig.needed=="Claw": return "Cut a marked claw before its arm. Steer it into a side bin."
	return "Flip with %s. Pull toward a side bin during the fall."%ui.flip_keys()
