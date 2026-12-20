"""Night Market soundtrack and effects. Original synthesis with no sampled audio.

Run with Python, NumPy and SciPy. The 16 bars of "Steel Cathedral" loop at
140 BPM. All instrument tails and sends wrap around the downbeat.
"""
from pathlib import Path
import wave
import numpy as np
from scipy.signal import butter, resample_poly, sosfilt

OUT = Path(__file__).resolve().parents[1] / "CutForParts" / "audio"
SR = 22050
BEAT = 9450 / SR
N = 64 * 9450
rng = np.random.default_rng(97243)


def grid(duration, oversample=1):
    return np.arange(round(SR * duration) * oversample) / (SR * oversample)


def tone(p):
    return np.sin(2 * np.pi * p)


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def phase(f):
    return np.cumsum(f) / SR


def gate(t, attack=.001, release=.02):
    return (tone(.25 * np.minimum(t/attack, 1)) *
            tone(.25 * np.minimum(t[::-1]/release, 1))) ** 2


def band(x, lo, hi, order=3):
    return sosfilt(butter(order, [lo, hi], fs=SR, btype='bandpass', output='sos'), x)


def noise(t, lo, hi):
    a = band(rng.standard_normal(len(t)), lo, hi)
    return a / np.std(a)


def put(bus, seconds, signal, level, loop=False):
    pos = round(seconds*SR)
    if loop:
        pos %= len(bus)
    n = min(len(signal), len(bus)-pos)
    if n > 0:
        bus[pos:pos+n] += level * signal[:n]
    if loop and n < len(signal):
        bus[:len(signal)-n] += level * signal[n:]


def hammer(f, d=.25):
    t = grid(d)
    z = tone(phase(f + 182*np.exp(-t/.026) + 96*np.exp(-t/.0045)))
    z = np.tanh(1.9*z)*np.exp(-t/(d*.325))
    z += noise(t, 830, 4560)*np.exp(-t/.006)*.29
    return z * gate(t,.0007,.036)


def snare():
    t = grid(.284)
    p = phase(186 + 136*np.exp(-t/.015))
    z = (tone(p)+.46*tone(1.36*p))*np.exp(-t/.057)
    z += noise(t,1490,7300)*np.exp(-t/.066)*.94
    z += noise(t,620,3380)*np.exp(-((t-.022)/.008)**2)*.48
    return np.tanh(z*1.6)*gate(t,.0007,.024)


def bell(f, d, form=0):
    t = grid(d)
    z = noise(t, 1430, 5380)*np.exp(-t/.004)*.46
    harmonics = ([1,1.027,2.74,3.92,6.27], [1,2.006,3.003,4.01,5.994])[form]
    for r, db in zip(harmonics, [1,.56,.35,.23,.12]):
        if f*r < 8900:
            z += db * tone(t*f*r) * np.exp(-t*(2.3+.61*r)/d)
    return z*gate(t,.0008,.03)


def cymbal(d):
    t = grid(d)
    z = noise(t,4200,8860)*.72 + noise(t,6400,8210)*.4
    for n in (3762,4937,5573,7427):
        z += .14*tone(t*n)
    return z * np.exp(-t*3.15/d) * gate(t,.0005,.014)


def strings(note, d, open_chord=False):
    # Two offset power chords. Oversampled twin amp followed by cabinet filters.
    t = grid(d, 3)
    p = hz(note) * (t + .001*(1-np.exp(-t/.014)))
    y = np.zeros_like(t)
    for detune, offset in [(1,0),(.995,.0078)]:
        a = (p-offset*hz(note))*detune
        o = tone(a) + .63*tone(1.499*a) + .41*tone(2.002*a) + .20*tone(3.004*a)
        o += (.18*tone(5*a)+.13*tone(7.003*a))*np.exp(-t/.047)
        o = np.tanh(2.9*(o+.066))
        o = np.tanh(.9*o + 17.0*np.diff(o, prepend=0))
        y += o * gate(np.maximum(0,t-offset),.0021,.023)
    y = resample_poly(y, 1, 3)
    y = .59*band(y,125,3720) + .17*band(y,670,1700)
    t = grid(d)
    sustain = .66 if open_chord else .14
    return y * (sustain+(1-sustain)*np.exp(-t/.071)) * gate(t,.001,.026)


def bass(note, d):
    t = grid(d)
    p = phase(hz(note)*(1+.041*np.exp(-t/.016)))
    y = tone(p) + .68*tone(2*p) + .39*tone(3*p) + .11*tone(5*p)
    return np.tanh(1.34*y)*gate(t,.003,.026)*(.66+.34*np.exp(-t/.08))


def horn(note, d, scoot=0):
    t = grid(d)
    p = phase(hz(note)*(1+scoot*np.exp(-t/.021)+.004*tone(t*5.4)*np.minimum(t/.16,1)))
    z = tone(p+.092*tone(p)*np.exp(-t/.19)) + .28*tone(p*1.006)
    z += .38*tone(2*p) + .29*tone(3*p) + .12*tone(4.01*p) + .067*tone(5*p)
    return z*gate(t,.009,.047)*(.74+.26*np.exp(-t/.116))


def titans():
    # Bass roots and an intentionally syncopated, sung line in D minor.
    # Phrases are (offset in sixteenths, MIDI note, sounding sixteenths).
    roots = [38,34,36,33,38,41,34,33,31,34,38,33,34,36,38,33]
    lead = [
        [(0,69,2),(3,74,3),(6,77,4),(11,76,2),(13,74,3)],
        [(0,70,5),(6,65,2),(8,67,2),(10,69,2),(12,70,3)],
        [(0,67,2),(3,72,3),(6,76,4),(11,74,2),(13,72,3)],
        [(0,73,6),(7,69,2),(10,64,3),(14,67,2)],
        [(0,69,2),(3,74,3),(6,77,4),(11,76,2),(13,74,3)],
        [(0,72,5),(6,69,2),(8,72,4),(12,76,2),(14,77,2)],
        [(0,79,3),(3,77,3),(6,74,5),(12,70,4)],
        [(0,73,3),(4,73,2),(6,76,6),(13,69,3)],
        [(0,62,6),(8,67,3),(11,69,2),(13,70,3)],
        [(0,65,6),(8,70,3),(11,72,2),(13,74,3)],
        [(0,69,2),(3,74,3),(6,77,7),(14,74,2)],
        [(0,76,3),(4,73,3),(8,69,2),(10,73,2),(12,76,4)],
        [(0,77,6),(6,74,3),(10,70,2),(12,74,4)],
        [(0,76,6),(6,72,3),(10,67,2),(12,72,4)],
        [(0,77,3),(3,79,3),(6,81,6),(12,79,2),(14,77,2)],
        [(0,76,3),(4,73,3),(8,69,2),(10,64,2),(12,61,2),(14,64,2)]]
    drums, heavy, sub, top, tines, duck = [np.zeros(N) for _ in range(6)]
    for i,root in enumerate(roots):
        def tap(bus,slot,z,amp,delay=0):
            put(bus,BEAT*(4*i+.25*slot)+delay,z,amp,True)
        halfway = i in (8,9)
        fill = i in (3,7,11,15)
        if halfway:
            kicks = [0,3,6,10,12]
        elif i>=12:
            kicks = [0,2,4,6,8,10,12,14] if i<15 else [0,3,6,8,11]
        else:
            kicks = [0,3,6,8,11,14] if i%2==0 else [0,2,6,8,10,13]
        for j in kicks:
            tap(drums,j,hammer(51),.62 if j%4==0 else .46)
            t=grid(.154)
            tap(duck,j,gate(t,.002,.024)*np.exp(-t/.062),.43)
        for j in ([8] if halfway else [4,12]):
            tap(drums,j,snare(),.363,.006)
            tap(drums,j,bell(384,.22),.12,.009)
        if i%4==0:
            tap(drums,0,cymbal(1.32),.112)
        for j in range(0,16,1 if i>=10 else 2):
            opened = j in (6,14)
            tap(drums,j,cymbal(.242 if opened else .064),
                .084 if opened else .049 if j%2==0 else .019,.0015)
        if fill:
            for j,n in enumerate([180,149,118,96]):
                tap(drums,12+j,hammer(n,.211),.28)
                tap(drums,12+j,bell(n*2.7,.192),.145)
            t=grid(1.4*BEAT)
            tap(drums,10.35,noise(t,1600,6700)*gate(t,.58,.064),.066)
        for j in ([0,6,12] if halfway else [2,10]):
            tap(drums,j,bell(798 if j==2 else 578,.135),.079,.003)
        pattern = [(0,3),(3,2),(6,2),(8,3),(11,2),(14,2)]
        if i%2==1: pattern=[(0,2),(2,2),(5,1),(6,2),(8,4),(12,2),(14,2)]
        if halfway: pattern=[(0,4),(6,2),(8,1),(10,1),(12,4)]
        if i>=12: pattern=[(0,6),(6,2),(8,2),(10,2),(12,4)]
        for j,ln in pattern:
            if fill and j>=12:
                continue
            wide = ln>=3 and j%4==0
            tap(heavy,j,strings(root if root>=36 else root+12,BEAT*(ln-.07)/4,wide),
                .244 if wide else .184,.002)
            tap(sub,j,bass(root,BEAT*(ln-.07)/4),.36,.007)
        if i>=4:
            triad = [0,7,12,15 if root in (31,38) else 16,19,12,7,12]
            for j,interval in enumerate(triad):
                tap(tines,2*j+1,bell(hz(root+24+interval),.232,1),.089)
        for j,m,ln in lead[i]:
            tap(top,j,horn(m,BEAT*(ln-.13)/4,-.059 if ln>=4 else .018),
                .178 if m<=74 else .153,.006)
            if i>=8 or ln>=4:
                tap(top,j,horn(m-12,BEAT*(ln-.055)/4,-.031),.106,.012)
    echo = sum(g*np.roll(top+tines,round(SR*BEAT*d)) for d,g in [(.75,.203),(1.5,.093),(2.25,.055)])
    room = sum(g*np.roll(heavy+.69*drums,round(SR*d)) for d,g in [(.021,.122),(.037,.074),(.063,.063),(.108,.054)])
    return drums+(1-duck)*(heavy+sub+top+tines+room+echo)


def roar():
    # Gearbox shifting down, two alarm horns and a de-pressurizing actuator.
    t=grid(1.62)
    rev=63+39*np.exp(-((t-.31)/.23)**2)+29*np.exp(-((t-.85)/.33)**2)-17*t
    p=phase(rev*(1+.018*tone(21*t)))
    teeth=.149*tone(3.01*p)+.071*tone(8.02*p)+.047*tone(11*p)
    y=np.tanh(1.61*(tone(p+teeth)+.59*tone(1.505*p+teeth)+.67*tone(2.007*p)))
    y*=gate(t,.18,.66)*(.81+.12*tone(14*t+.032*tone(t*9)))
    y+=noise(t,140,1260)*.32*gate(t,.19,.58)
    y+=noise(t,1300,5400)*.25*np.exp(-((t-1.11)/.157)**2)
    for i,start in enumerate([.02,.115,.77,.884]):
        put(y,start,hammer(69-i*6,.33),1.32)
        put(y,start,bell(283-i*33,.38),.45)
    for n in [38,45]:
        put(y,.097,horn(n,1.14,.22),.36)
    return y


def unlock():
    t=grid(.694)
    y=.81*noise(t,610,3750)*np.exp(-t/.073)
    y+=tone(phase(1380*np.exp(-t/.063)+67))*np.exp(-t/.087)*.7
    for i,s in enumerate([.00,.054,.102]):
        put(y,s,hammer(83-13*i,.257),1.1-.24*i)
        put(y,s,bell(366+197*i,.241),.61)
    for i,m in enumerate([62,69,74,81]):
        put(y,.174+.051*i,bell(hz(m),.34,1),.71)
    return y


def forge():
    t=grid(.99)
    y=1.05*noise(t,173,1780)*np.exp(-t/.051)
    y+=.25*noise(t,2300,7740)*np.exp(-((t-.25)/.162)**2)
    put(y,0,hammer(58,.33),1.93)
    put(y,.024,bell(343,.711),.98)
    put(y,.043,bell(174,.805),.84)
    for i,m in enumerate([50,57,62,65,69,74,81,86]):
        put(y,.149+.052*i,bell(hz(m),.472,1),.74-.046*i)
    return y


def plan():
    y=np.zeros_like(grid(1.482))
    for s,m,d in [(0,62,.175),(.151,69,.158),(.294,74,.275),(.59,76,.166),(.741,78,.66)]:
        put(y,s,horn(m,d,-.036),.67)
        put(y,s+.021,bell(hz(m+12),.351,1),.42)
    for n in [50,57,62,66,69,74]:
        put(y,.748,horn(n,.653),.208)
    for j,n in enumerate([74,78,81,85,86,90,93]):
        put(y,.793+j*.058,bell(hz(n),.333,1),.37)
    for s in [0,.296,.749]:
        put(y,s,hammer(64,.264),.92)
    return y


def render(fn,rms_db,peak_db):
    y=fn()
    if fn==titans:
        assert len(y)==N
        y=band(np.r_[y[-SR:],y],35,9180,2)[SR:]
        y-=y.mean()
        # Anchor the boundary inside a quiet zero crossing before beat one.
        v=y[-880:-46]
        k=np.argmin(abs(v[:-1])+abs(v[1:])+3*abs(np.diff(v)))
        y=np.roll(y,879-k)
        for a in (y,y[::-1]):
            a[:125]-=a[0]*tone(.25*np.arange(124,-1,-1)/124)**2
            a[:5]*=[0,.17,.42,.74,.96]
    else:
        y=band(y,38,9000,2)*gate(grid(len(y)/SR),.0008,.028)
    y=np.tanh(.247*y/np.sqrt(np.mean(y*y)))
    y*=min(10**(rms_db/20)/np.sqrt(np.mean(y*y)),10**(peak_db/20)/np.max(abs(resample_poly(y,4,1))))
    path=OUT/(fn.__name__+'.wav')
    with wave.open(str(path),'wb') as f:
        f.setparams((1,2,SR,len(y),'NONE','not compressed'))
        f.writeframes(np.round(y*32767).astype('<i2').tobytes())
    with wave.open(str(path),'rb') as f:
        assert f.getparams()[:4]==(1,2,SR,len(y))
        samples=np.frombuffer(f.readframes(len(y)),dtype='<i2')/32768
    assert samples[0]==samples[-1]==0 and abs(np.mean(samples))<.0018
    peak=np.max(abs(resample_poly(samples,4,1)))
    assert peak<.7
    level=10*np.log10(np.mean(samples**2))
    print(f'{path.name:12} {len(y):7} frames  {len(y)/SR:6.3f}s  {level:5.1f} dBFS RMS  {20*np.log10(peak):5.1f} dBTP')
    if fn==titans:
        energy=10*np.log10(np.mean(samples.reshape((64,9450))**2,axis=1))
        print('Quarter note RMS dBFS',energy.min().round(1),'to',energy.max().round(1))
        print('Seam',np.round(np.r_[samples[-4:],samples[:4]]*32768).astype(int))
        assert np.ptp(energy)<9.5 and max(abs(samples[1]),abs(samples[-2]))<.008


if __name__=='__main__':
    OUT.mkdir(exist_ok=True,parents=True)
    for cfg in [(titans,-17,-4),(roar,-18,-5),(unlock,-18,-4),(forge,-18,-4),(plan,-17,-4)]:
        render(*cfg)
