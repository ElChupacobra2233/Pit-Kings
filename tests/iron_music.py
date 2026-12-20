"""Scored original audio for Cut for Parts: Iron Valley. Standard mono PCM16.

Run with Python + numpy and scipy. Each instrument is synthesized here.
The soundtrack is 48 quarter notes at 105 BPM with circular tails and delay.
"""
from pathlib import Path
import wave
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

OUT = Path(__file__).resolve().parents[1] / 'CutForParts' / 'audio'
SR = 22050
B = 12600 / SR
TAU = np.pi * 2
rng = np.random.default_rng(630226)


def grid(seconds):
    return np.arange(round(seconds * SR)) / SR


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def tone(cycles):
    return np.sin(TAU * cycles)


def phase(freq):
    return np.cumsum(freq) / SR


def noise(t, lo, hi):
    ig = butter(3, (lo, hi), btype='bandpass', fs=SR, output='sos')
    x = sosfilt(ig, rng.standard_normal(len(t)))
    return x / max(x.std(), .001)


def attack(t, seconds):
    return np.sin(.5 * np.pi * np.minimum(1, t / seconds)) ** 2


def gate(t, early, late):
    return attack(t, early) * attack(t[::-1], late)


def put(dst, start, x, gain=1., wrap=False):
    """Wrap the musical tails around the same clock as the next downbeat."""
    i = round(start * SR)
    if wrap:
        i %= len(dst)
    n = min(len(x), len(dst) - i)
    dst[i:i+n] += gain * x[:n]
    if wrap and n < len(x):
        dst[:len(x)-n] += gain * x[n:]


def keys(midi, length, edge=.62):
    # Hammered tine. The FM index falls away faster than the note.
    t = grid(length)
    p = hz(midi) * t
    y = tone(p + edge * .16 * tone(1.997*p) * np.exp(-t/.052))
    y += .28 * tone(2.003*p + .10) * np.exp(-t/.32)
    y += .14 * tone(3.001*p) * np.exp(-t/.18)
    y += .18 * tone(.995*p)
    return gate(t, .004, min(.15, length*.30)) * y * np.exp(-t / (length * .42))


def bed(notes, length):
    t = grid(length)
    y = np.zeros_like(t)
    for j, midi in enumerate(notes):
        p = t * hz(midi)
        r = rng.uniform(size=3)
        # Three independently detuned voices. The upper partials open a little per bar.
        y += (.65 * tone(p*.998 + r[0]) + .32 * tone(1.003*p + r[1])
              + .15 * tone(2.002*p + r[2]) + .08 * tone(3*p + .3))
    return (y * gate(t,.29,.39) * (.89 + .11*tone(t/1.28)) / len(notes)**.5)


def bass(midi, duration):
    t = grid(duration)
    p = phase(hz(midi) * (1 + .04*np.exp(-t/.018)))
    bright = np.exp(-t/.094)
    y = tone(p) + (.31+.2*bright)*tone(2*p + .01)
    y += (.16+.14*bright)*tone(3*p) + .095*bright*tone(4*p)
    return np.tanh(1.24*y) * gate(t,.008,.056) * (.54+.46*np.exp(-t/.14))


def kick():
    t = grid(.30)
    p = phase(51 + 125*np.exp(-t/.016) + 27*np.exp(-t/.057))
    h = .09 * noise(t, 320, 2600) * np.exp(-t/.007)
    return (np.tanh(1.27*tone(p))*np.exp(-t/.084)+h) * gate(t,.001,.04)


def rim():
    t = grid(.235)
    note = tone(phase(194+150*np.exp(-t/.007)))*np.exp(-t/.043)
    body = noise(t, 420, 2930)*np.exp(-t/.068)
    hiss = noise(t, 2400, 6100)*np.exp(-t/.033)
    return gate(t,.0015,.029) * (note+.65*body+.39*hiss)


def tick(amp=.45):
    t = grid(.13)
    z = noise(t, 3800, 7900)*np.exp(-t/(.011+.018*amp))
    # The ticking layer is a gently resonant chain, offset against the clocks.
    return gate(t,.0005,.024) * (z + .4*tone(2131*t)*np.exp(-t/.018))


def tap(midi):
    t = grid(.19)
    p = hz(midi) * t
    y = (.81 * tone(p) + .43 * tone(p*2.77)*np.exp(-t/.033) +
         .35 * tone(p * 1.013) + .17 * noise(t, 800, 3500)*np.exp(-t/.014))
    return gate(t,.001,.026) * np.exp(-t/.043) * y


def yard():
    # 4+4+4 bars in D / B minor. Sparse pickups answer the first motif.
    roots = [35,31,38,33,35,31,30,33,40,31,35,33]
    chord = [
        [50,54,57,61],[47,54,57,62],[45,52,54,59],[49,52,57,59],
        [50,54,57,61],[47,50,54,57],[45,52,57,62],[49,52,57,64],
        [50,55,59,66],[50,54,57,59],[50,54,57,61],[52,57,59,62]]
    # Each entry is (beat, note, approximate length in beats).
    lead = [
        [(.5,66,.82),(1.5,69,.55),(2.25,71,1.28),(3.5,69,.60)],
        [(0,66,1.6),(2,62,.84),(2.75,64,.49),(3.5,66,.67)],
        [(.0,69,1.1),(1.5,66,.79),(2.5,64,.66),(3,62,1.0)],
        [(.5,61,.78),(1.25,64,1.0),(3,57,.76)],
        [(.5,66,.74),(1.5,69,.56),(2.25,71,1.22),(3.5,74,.72)],
        [(.25,71,.96),(1.5,69,.67),(2.25,66,1.28)],
        [(0,64,.79),(.75,66,1.33),(2.25,69,.71),(3,74,1.22)],
        [(.5,73,.96),(1.5,69,1.21),(3.25,64,.71)],
        [(0,67,1.72),(2,66,.79),(2.75,64,.84),(3.5,62,.94)],
        [(.75,59,.78),(1.5,62,.69),(2.25,66,1.24),(3.5,69,.78)],
        [(0,71,1.42),(1.5,69,.83),(2.5,66,1.51)],
        [(.5,64,1.15),(1.75,62,.62),(2.5,61,1.09),(3.75,64,.56)]]
    drums, low, pad, upper, glint = [np.zeros(48*12600) for _ in range(5)]
    # Slight sixteenth note swing, independent subtle velocity differences.
    for i, (root, notes, line) in enumerate(zip(roots, chord, lead)):
        def at(buf, beat, source, gain, lag=0.):
            swing = .012 if abs(beat*2 - round(beat*2)) > .1 else 0
            put(buf, (4*i + beat)*B + swing + lag, source, gain, True)

        at(pad, -.16, bed(notes, 4.68*B), .155)
        for beat, m, length in line:
            at(upper, beat, keys(m,length*B+.152), rng.uniform(.18,.215))
        for j in range(8):
            if i in (3,7,11) and j > 5:
                continue
            short = (j % 2 == 0)
            at(drums, j/2, tick(.2 if short else .72),
               (.026 if short else .049)*rng.uniform(.79,1.06),.005)
            if j in (2,6):
                at(drums, j/2, rim(), .133 if i != 8 else .08, .011)
        kicks = [0, 1.75, 2.5] if i%2==0 else [0,2,3.5]
        if i in (3,7,11): kicks=[0,2,2.75]
        if i==8: kicks=[0,2.5]
        for b in kicks:
            at(drums,b,kick(),.42 if b==0 else .33)
        for b,offset,length,a in [(0,0,.76,.33),(.99,7,.36,.168),(1.5,12,.42,.179),
                                  (2,0,.48,.29),(2.75,7,.35,.169),(3.5,0,.40,.21)]:
            pitch = root+offset
            if b==3.5 and i==11: pitch=37
            if root>=38 and offset>0: pitch-=12
            if i in (7,11) and b==2.75: continue
            at(low,b,bass(pitch,B*length),a,.029)
        if 3<=i<=10:
            for j,b in enumerate([.75,1.75,2.50,3.25]):
                at(glint,b,keys(notes[[0,2,1,3][j]]+12,.265,.42),.052)
        if i%2==1:
            for j,b in enumerate([1.75,2.5,3.25]):
                at(drums,b,tap([74,71,69][j]),.093)
        if i in (3,7,11):
            for j,b in enumerate([3,3.5,3.75]):
                at(drums,b,tap([52,50,45][j]),.165)
            t=grid(.71)
            at(pad,2.75,noise(t,900,3400)*gate(t,.51,.21),.015)
    texture = pad + glint + upper
    for d, gain in [(.75,.24),(1.5,.11),(2.25,.064)]:
        texture += gain * np.roll(upper + glint, round(B*d*SR))
    for d in [0.023,.039,.062,.087,.109,.141,.186,.211,.247,.272]:
        texture += .064 * np.exp(-d/.233) * np.roll(pad+upper,round(SR*d))
    # One gentle compressor pump per beat gives the hammer space.
    pulse = np.arange(len(drums))%12600 / SR
    duck = 1 - .17 * np.exp(-pulse/.091) * attack(pulse,.006)
    return drums+low+texture*duck


def install():
    t = grid(.8)
    lock = tone(phase(92+1200*np.minimum(1,t/.235)**1.6)) * np.exp(-t/.14)
    y = .37 * lock * gate(t,.013,.045)
    for i,m in enumerate([50,57,62,66,69,76]):
        put(y, .059*i, keys(m, .46), .72-i*.044)
    put(y,.281,tap(90),.37)
    return y


def sell():
    t = grid(.45)
    y = .24 * noise(t, 650, 2300) * np.exp(-t/.033)
    for s,m in [(0,48),(.021,59),(.055,66),(.078,47)]:
        put(y,s,tap(m),.85)
    for s,m in [(.085,85),(.131,90)]:
        put(y,s,keys(m,.322),.50)
        put(y,s,tap(m+.11),.28)
    return y


def buy():
    t = grid(.45)
    y = .19*noise(t,500,3800)*np.exp(-t/.036)
    for j,m in enumerate([54,64,54]):
        put(y,j*.035,tap(m),.87)
    for j,m in enumerate([66,74,78]):
        put(y,.09+j*.072,keys(m,.196),.57)
    return y


def train():
    t = grid(2.50)
    y = np.zeros_like(t)
    for i,m in enumerate([38,45,50,54,57,62,66,69,74]):
        put(y,i*.043,keys(m,2.02,.54),.6-.035*i)
    put(y,.014,bed([45,50,54,59,64],2.41),.42)
    for start,length in [(.24,.36),(.775,1.16)]:
        w=grid(length)
        # Three detuned whistle chambers. A steam swell precedes the horn.
        env=gate(w,.096,.23)
        horn = .25*noise(w,450,3000)*gate(w,.049,.185)
        for f,a in [(292.2,.9),(370.3,.51),(438.8,.77)]:
            p=phase(f*(.952+.048*env+.0035*tone(4.2*w)))
            horn+=a*env*(tone(p)+.24*tone(2*p)+.08*tone(3*p))
        put(y,start,horn,.37)
        put(y,start+.21,horn,.074)
        put(y,start+.38,horn,.026)
    for i in range(5):
        phase_t = grid(.185)
        chuff = noise(phase_t, 160,1350)*gate(phase_t,.018,.158)
        put(y,.37+i*.424,chuff,.13)
    return y


def render(make, rms_db, peak_db):
    z=make()
    eq=butter(2,33,btype='highpass',fs=SR,output='sos')
    if make is yard:
        assert len(z)==604800
        z=sosfilt(eq,np.r_[z[-SR:],z])[SR:]
        # Place the seam at a gradual zero crossing, keeping all delays circular.
        z-=z.mean()
        u=z[-960:-48]
        seam_index=np.argmin(np.abs(u[:-1])+np.abs(u[1:])+10*np.abs(np.diff(u)))-959
        z=np.roll(z,-seam_index)
        for i in range(2):
            if i: z=z[::-1]
            z[:220]-=z[0]*(1-attack(grid(220/SR),.009))
            if i: z=z[::-1]
    else:
        z=sosfilt(eq,z)
        z*=gate(grid(len(z)/SR),.001,.016)
    z=np.tanh(.215*z / np.sqrt(np.mean(z*z)))
    cap=10**(peak_db/20)/np.max(np.abs(resample_poly(z,4,1)))
    z*=min(cap,10**(rms_db/20)/np.sqrt(np.mean(z*z)))
    pcm=np.rint(z*32767).astype('<i2')
    f=OUT/(make.__name__+'.wav')
    with wave.open(str(f),'wb') as wf:
        wf.setparams((1,2,SR,len(z),'NONE','not compressed'))
        wf.writeframes(pcm.tobytes())
    with wave.open(str(f),'rb') as wf:
        assert wf.getparams()[:4]==(1,2,SR,len(z))
        v=np.frombuffer(wf.readframes(len(z)),'<i2')/32768
    peak=np.max(np.abs(resample_poly(v,4,1)))
    assert v[0]==v[-1]==0 and peak<.752 and abs(v.mean())<.002
    if make is yard:
        rms_db_by_beat=10*np.log10(np.mean(v.reshape(48,-1)**2,axis=1))
        print('Music dB per beat range:', rms_db_by_beat.min().round(2), rms_db_by_beat.max().round(2))
        print('Seam samples, PCM16:', pcm[-3:],pcm[:3])
        assert np.abs(v[1])<.005 and np.abs(v[-2])<.005 and np.ptp(rms_db_by_beat)<9
    print(f'{f.name:12} {f.stat().st_size:7} bytes  {len(v)/SR:6.3f}s  RMS {10*np.log10(np.mean(v*v)):5.1f} dBFS  peak {20*np.log10(peak):5.1f} dBTP')
    return f.stat().st_size


if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    size=sum(render(*args) for args in [(yard,-17,-4),(install,-18,-4),(sell,-20,-4),(buy,-19,-4),(train,-18,-4)])
    print('Combined bytes:',size)
    assert size < 1500000
