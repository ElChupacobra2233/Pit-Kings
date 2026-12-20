from pathlib import Path
from base64 import b64encode
import json,sys
here=Path(__file__).resolve().parent
src=here.parent/'CutForParts'
def enc(f):
 typ={'.png':'image/png','.svg':'image/svg+xml','.wav':'audio/wav','.ttf':'font/ttf'}[f.suffix]
 return 'data:'+typ+';base64,'+b64encode(f.read_bytes()).decode('ascii')
assets={f.stem.replace('robot_',''):enc(f) for folder in ['audio','art'] for f in sorted((src/folder).iterdir()) if f.suffix in ('.svg','.png','.wav')}
html=(here/'page.html').read_text()
for key,v in dict(pitdata=(src/'pit.json').read_text(),pit=(here/'pit.js').read_text(),garage=(here/'garage.js').read_text(),orders=(src/'orders.json').read_text(),economy=(src/'economy.json').read_text(),yard=(here/'yard.js').read_text(),display=enc(src/'art/display.ttf'),ui=enc(src/'art/ui.ttf'),assets=json.dumps(assets),rig=(here/'rig.js').read_text(),overdrive=(here/'overdrive.js').read_text(),night=(here/'night.js').read_text(),game=(here/'game.js').read_text()).items():html=html.replace('@'+key+'@',v)
licenses='\n'.join(f.read_text() for f in sorted((src/'art').glob('OFL*.txt')))
html=html.replace('</html>','<!--\n'+licenses.replace('--','—')+'\n-->\n</html>')
out=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/'Cut_for_Parts_Pit_Kings.html'
out.write_text(html)
print(out, out.stat().st_size)
