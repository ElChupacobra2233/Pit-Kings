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

static func hint(ui) -> String:
	var r=ui.rig
	var name:String=ui.part_name(r.needed).to_lower()
	if pull_now(ui):
		return "Pull LEFT now! Tap the gold button, press A or use the left bumper."
	if not r.balls.is_empty():
		if r.field>0: return "Magnet pulling. The side bins pay out. The center shredder eats parts."
		if r.ready: return "Pull left or right to steer into a side bin. Avoid the shredder in the middle."
		return "No pulses left. Tap a bumper or press Q or E to flip it under the falling part."
	if r.captured:
		var left:int=ui.order.target-r.score
		var cuts:String="%d cuts"%r.cuts if r.cuts!=1 else "1 cut"
		if left>0: return "Target caught. Earn $%d more with %s left. Check joint prices before cutting."%[left,cuts]
		return "Goal met. Use %s to finish the job. Extra salvage goes into your wallet."%cuts
	if not r.parts.any(func(p): return p.alive and p.name==r.needed):
		return "The %s is gone. Retry this order to get another shot."%name
	if ui.introductory_job() and r.ready:
		return "Cut joint 4. Pull left as the motor falls. Then use your remaining cuts to finish."
	if not r.ready:
		return "No pulses left. Flip a bumper with Q or E before you cut the marked %s."%name
	return "Aim for a marked %s. Pull it into a side bin during the fall. Flip bumpers with Q or E."%name

static func retry(ui) -> String:
	if ui.introductory_job(): return "Cut 4 first. Pull LEFT as soon as the motor drops."
	if ui.rig.captured: return "A loose claw pays extra if you cut it before its arm."
	if ui.rig.needed=="Claw": return "Cut a marked claw before its arm. Steer it into a side bin."
	return "Flip a bumper with Q or E. Pull toward a side bin during the fall."
