#!/usr/bin/env bash
set -eo pipefail
node tests/preview.cjs Cut_for_Parts_Pit_Kings.html --record | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s 1360x800 -r 30 -i - -an -c:v libx264 -threads 4 -crf 18 -preset veryfast -pix_fmt yuv420p tests/clip.mp4
python3 - <<'PY'
import wave, json, array, math
data=[0]*(960*800)
for t,k in [[0,'arena']]+json.load(open('tests/audio.json')):
 with wave.open('CutForParts/audio/'+k+'.wav','rb') as f:
  assert f.getnchannels()==1 and f.getsampwidth()==2
  samples=array.array('h',f.readframes(f.getnframes()))
  step=f.getframerate()/24000
  gain=.24 if k=='arena' else .27 if k=='hit' else .38 if k=='step' else .65
  start=round(t*24000)
  for i in range(min(len(data)-start,int((len(samples)-1)/step))):
   j=int(i*step)
   blend=i*step-j
   v=samples[j]*(1-blend)+samples[j+1]*blend
   data[i+start]+=round(v*gain)
with wave.open('tests/mix.wav','wb') as w:
 w.setparams((1,2,24000,len(data),'NONE','not compressed'))
 w.writeframes(array.array('h',[round(31900*math.tanh(v/31900)*min(1,i/900,(len(data)-i)/9400)) for i,v in enumerate(data)]).tobytes())
PY
ffmpeg -loglevel error -y -i tests/clip.mp4 -i tests/mix.wav -c:v copy -c:a aac -b:a 96k -movflags +faststart Cut_for_Parts_Pit_Kings.mp4
