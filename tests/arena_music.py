"""Pit Kings. Rebuild the original "Scrap Circuit" score and five combat cues.

Run with Python, NumPy and SciPy. Every voice is synthesized directly here.
The 20 bars at 150 BPM loop on a 32 second grid, 8820 samples per quarter.
Refresh the lossless browser copy after any score change:
    ffmpeg -nostdin -y -i CutForParts/audio/arena.wav -c:a flac -compression_level 8 \
        -map_metadata -1 -fflags +bitexact -flags:a +bitexact web/music/arena.flac
"""
from pathlib import Path
import wave
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

SR = 22050
Q = 8820 / SR
N = 80 * 8820
OUT = Path(__file__).resolve().parents[1] / "CutForParts" / "audio"


def grid(d):
    return np.arange(round(d * SR)) / SR


def osc(cycles):
    return np.sin(2 * np.pi * cycles)


def phase(freq):
    return np.cumsum(freq) / SR


def freq(m):
    return 440 * 2 ** ((m - 69) / 12)


def fade(t, a=.0008, b=.021):
    return (osc(.25 * np.minimum(t/a, 1)) *
            osc(.25 * np.minimum(t[::-1]/b, 1))) ** 2


def bp(x, lo, hi):
    return sosfilt(butter(3, [lo, hi], btype='bandpass', output='sos', fs=SR), x)


def hiss(t, lo, hi):
    a = bp(rng.standard_normal(len(t)), lo, hi)
    return a / a.std()


def place(track, when, signal, level, wrap=False):
    i = round(when*SR)
    if wrap:
        i %= len(track)
    n = min(len(signal), len(track)-i)
    if n > 0:
        track[i:i+n] += signal[:n]*level
    if wrap and n < len(signal):
        track[:len(signal)-n] += signal[n:]*level


def impact(hz=53, length=.28, crack=.24):
    t = grid(length)
    p = phase(hz + 269*np.exp(-t/.013) + 63*np.exp(-t/.034))
    x = np.tanh((1.36 + .76*np.exp(-t/.03))*osc(p))
    x += .24 * osc(2.011*p) * np.exp(-t/.049)
    x += crack * hiss(t,950,5150) * np.exp(-t/.007)
    return x * fade(t,.00052,.039) * np.exp(-t*2.83/length)


def press(hz, length, close=False):
    t = grid(length)
    x = hiss(t,1560,6970)*.61*np.exp(-t/.006)
    # Inharmonic eigenmodes with two close fundamentals for a beating ring.
    for ratio, weight, tail in [(1,1,.39),(1.016,.67,.34),(2.274,.53,.23),
                                (3.718,.25,.16),(6.714,.14,.09)]:
        if ratio*hz > 8730:
            continue
        p = hz * ratio * (t + (.0003 if close else .00001)*(1-np.exp(-t/.007)))
        x += osc(p)*weight*np.exp(-t/(tail*length))
    return x*fade(t,.00052,.021)


def clap():
    t = grid(.226)
    z = osc(phase(178+152*np.exp(-t/.013)))*np.exp(-t/.063)
    n = hiss(t, 771, 5510)
    for time, v in [(0,.85),(.009,.61),(.023,.49)]:
        z += v*n*np.exp(-((t-time)/.006)**2)
    z += .81*hiss(t,1350,6810)*np.exp(-t/.088)
    return np.tanh(z*1.38)*fade(t,.0005,.029)


def hat(d):
    t = grid(d)
    y = .88*hiss(t,4350,8510)
    for hz in [3803,4470,6731,8290]:
        y += .16*osc(t*hz)
    return y*np.exp(-t*3.3/d)*fade(t,.00041,.016)


def motor(m, d, accent):
    t = grid(d)
    p = phase(freq(m)*(1 + .046*np.exp(-t/.016)))
    # Clean sub octave and gated growl in parallel.
    z = .77*osc(p)+.40*osc(2*p)+.31*osc(3*p)*np.exp(-t/.052)
    index = (.068+.144*accent)*np.exp(-t/.091)
    z += .69*osc(2.01*p + index*osc(5*p))+.38*osc(1.987*p)
    return np.tanh(1.49*z)*fade(t,.003,.021)*(.51+.49*np.exp(-t/.09))


def laser(m,d,colour=1):
    # Formant pluck on the off-beats.
    t = grid(d)
    p = phase(freq(m)*(1+.049*np.exp(-t/.014)))
    z = osc(p+colour*.184*osc(p*2)*np.exp(-t/.052))
    z += .36*osc(2.006*p) + .198*osc(3.986*p)*np.exp(-t/.031)
    return z*fade(t,.0015,.024)*np.exp(-t*2.45/d)


def siren(m,d,slide=0):
    # Bright detuned PWM-style lead. Open the filter as the note blooms.
    t = grid(d)
    p = phase(freq(m)*(1+slide*np.exp(-t/.022)+.005*osc(6.08*t)*np.minimum(1,t/.13)))
    z = .89*osc(p) + .42*osc(1.006*p) + .23*osc(.993*p)
    for harmonic in range(2, min(10, int(8750/freq(m)))):
        pulse = (.52+.42*osc(t*1.92+harmonic*.35))
        z += 1.35*osc(harmonic*p)*pulse/harmonic
    z += .23*osc(2*p+.151*osc(p)*np.exp(-t/.06))
    return np.tanh(1.04*z)*fade(t,.004,.036) * (.71+.29*np.exp(-t/.092))


def brass(m,d):
    t = grid(d)
    p = phase(freq(m)*(1-.068*np.exp(-t/.016)))
    z = np.zeros(len(t))
    for ratio in [1,1.499,2.003]:
        x = p*ratio
        z += .68*osc(x+.117*osc(x)*np.exp(-t/.202))+.26*osc(2.003*x)+.14*osc(3*x)
    return np.tanh(z)*fade(t,.009,.037)*(.64+.36*np.exp(-t/.094))


def arena():
    # F-sharp minor. Four-bar call, two answers, half-time pit break, final lift.
    roots = [30,30,33,37,30,38,33,40,30,38,35,37,30,30,38,37,38,40,30,37]
    # offset, MIDI note, duration, with time counted in sixteenth notes
    hook = [
        [(0,66,2),(3,66,2),(6,69,2),(10,66,2),(12,73,3)],
        [(0,66,2),(3,66,2),(6,69,2),(10,71,2),(12,69,2),(14,68,2)],
        [(0,64,3),(4,69,2),(7,73,3),(11,69,2),(13,64,3)],
        [(0,68,3),(4,65,2),(6,61,4),(12,65,2),(14,68,2)],
        [(0,73,3),(3,78,3),(7,76,2),(9,73,3),(12,69,4)],
        [(0,74,3),(4,73,2),(6,69,2),(9,66,4),(14,69,2)],
        [(0,73,3),(3,76,3),(7,73,2),(9,69,3),(12,64,4)],
        [(0,68,2),(3,71,2),(6,76,4),(11,71,2),(13,68,3)],
        [(0,73,3),(3,78,3),(7,76,2),(9,73,3),(12,81,4)],
        [(0,78,3),(4,76,2),(6,74,2),(9,69,4),(14,73,2)],
        [(0,74,3),(3,78,3),(7,76,2),(9,74,3),(12,71,4)],
        [(0,73,5),(6,68,2),(8,65,3),(12,61,3)],
        [(0,54,3),(4,61,2),(6,66,2),(11,54,2),(14,61,2)],
        [(0,54,3),(4,61,2),(6,66,2),(10,69,3),(14,68,2)],
        [(0,62,3),(4,66,2),(6,69,4),(12,74,4)],
        [(0,73,3),(4,68,2),(7,65,2),(10,68,2),(12,73,3)],
        [(0,74,3),(3,78,3),(7,76,2),(9,74,3),(12,69,4)],
        [(0,76,3),(3,80,3),(7,78,2),(9,76,3),(12,71,4)],
        [(0,78,3),(3,81,3),(7,80,2),(9,78,3),(12,73,4)],
        [(0,77,3),(4,73,2),(6,68,3),(10,65,2),(12,61,2),(14,65,2)]]
    drums, low, synth, melody, side = [np.zeros(N) for _ in range(5)]
    for bar, root in enumerate(roots):
        def tap(bus, slot, sound, level, lag=0):
            place(bus, (bar*4+slot/4)*Q+lag, sound, level, True)
        half = 12<=bar<16
        fill = bar%4==3
        kicks = [0,3,6,11,14] if half else [0,4,8,12]
        if bar in (1,5,9,16,18):
            kicks += [7,14]
        if fill:
            kicks = [0,4,8,11,12,14]
        for n in kicks:
            tap(drums,n,impact(47,.302),.69 if n%4==0 else .46)
            t = grid(.189)
            tap(side,n,fade(t,.002,.026)*np.exp(-t/.071),.53)
        for n in ([8] if half else [4,12]):
            tap(drums,n,clap(),.316,.009)
            tap(drums,n,press(633,.171),.096,.012)
        if bar%4==0:
            tap(drums,0,hat(1.15),.132)
        for n in range(16):
            if n%2 and (half or bar<4):
                continue
            raised = n%4==2
            tap(drums,n,hat(.164 if raised else .065),
                .098 if raised else .038 if n%2==0 else .026, .003 if n%2 else 0)
        for n in ([2,7,10,14] if half else [3,11]):
            tap(drums,n,press(373 if half else 839,.13),.099,.006)
        if fill:
            for k in range(4):
                tap(drums,12+k,impact(186-28*k,.166),.298)
                tap(drums,12+k,press(504-81*k,.119),.123)
            t = grid(.599)
            tap(drums,10,hiss(t,1788,7911)*fade(t,.56,.07),.073)
        for n,ln in ([(0,3),(3,2),(6,2),(8,2),(11,2),(14,2)] if half or bar%2==0
                     else [(0,2),(2,2),(5,1),(6,2),(8,3),(11,2),(14,2)]):
            if fill and n>=12:
                continue
            m = root + (12 if n in (6,14) else 7 if n==11 and not half else 0)
            tap(low,n,motor(m,(ln-.1)*Q/4,n%4!=0),.364,.004)
        if bar<4 or half or bar>=16:
            for n in [0,6,12]:
                tap(synth,n,brass(root+12,.295 if n==0 else .187),.154,.003)
        if not half or bar>=14:
            third = 3 if root in [30,35] else 4
            for n,interval in enumerate([0,7,12,7,third,12,7,12]):
                tap(synth,2*n+1,laser(root+24+interval,.181),.093 if n%2 else .078)
        for n,m,ln in hook[bar]:
            tap(melody,n,siren(m,(ln-.068)*Q/4,-.058 if ln>2 else .024),.224,.004)
            if m>=71:
                tap(melody,n,siren(m-12,(ln-.064)*Q/4),.093,.011)
    echo = sum(g*np.roll(melody+.62*synth,round(SR*Q*d)) for d,g in [(.75,.233),(1.5,.115),(2.25,.044)])
    room = sum(g*np.roll(drums+.6*synth,round(SR*d)) for d,g in [(.021,.091),(.043,.064),(.088,.055)])
    return drums+(low+melody+synth+echo+room)*(1-side)


def punch():
    t = grid(.181)
    y = impact(94,.181,.55)*1.07
    y += .75*noise_burst(t,387,3100,.036)
    place(y,.005,press(701,.132,True),.56)
    place(y,.023,press(358,.146),.47)
    return y


def noise_burst(t,lo,hi,decay):
    return hiss(t,lo,hi)*np.exp(-t/decay)


def smash():
    t = grid(.479)
    y = 1.46*impact(52,.479,.61)
    y += .84*noise_burst(t,167,1870,.099)
    y += .47*noise_burst(t,1630,5450,.039)
    for i,when in enumerate([.002,.018,.043,.072,.13,.199,.287]):
        place(y,when,press([409,233,614,181,1175,733,1418][i],.189,True),.89*.73**i)
        place(y,when,impact(max(43,106-12*i),.157),.98*.74**i)
    return y


def guard():
    t = grid(.342)
    p = phase(336+821*(1-np.exp(-t/.052))+28*osc(67*t))
    y = (osc(p+.139*osc(2*p))+.53*osc(p*1.498))*np.exp(-t/.113)
    y += .31*noise_burst(t,2380,7190,.088)*(.54+.45*osc(54*t))
    place(y,.001,press(1088,.214),.80)
    place(y,.002,impact(143,.152),.72)
    place(y,.071,press(1661,.259),.42)
    return y


def bell():
    # Steel boxing bell. The second strike shares the resonating body.
    t = grid(1.235)
    y = np.zeros_like(t)
    for when,amp in [(0,.94),(.206,.73)]:
        a = .61*noise_burst(t,1030,7190,.009)+.44*osc(t*301)*np.exp(-t/.046)
        for hz,volume,tail in [(930,.96,.41),(935,.62,.299),(1547,.58,.25),
                              (2151,.39,.218),(3041,.29,.148),(4358,.27,.076)]:
            a += volume*osc(hz*t)*np.exp(-t/tail)
        place(y,when,a*fade(t,.00035,.038),amp)
    return y


def champ():
    t = grid(1.75)
    y = .17*hiss(t,681,4860)*fade(t,.223,.736)
    place(y,0,impact(46,.41,.24),1.24)
    place(y,0,hat(.81),.296)
    for n,m,d in [(0,54,.161),(.148,61,.154),(.299,66,.186),(.489,70,.205),
                  (.698,73,.17),(.874,78,.772)]:
        place(y,n,siren(m,d,-.028),.65)
        place(y,n+.014,brass(m-12,d),.39)
        place(y,n+.026,laser(m+12,.272,.59),.32)
    for i,m in enumerate([42,49,54,58,61,66,70]):
        place(y,.874+.009*i,siren(m,.728),.234)
    for i,m in enumerate([78,82,85,90,94]):
        place(y,.924+.104*i,laser(m,.304,.42),.31)
    place(y,.865,impact(58,.51),.97)
    place(y,.882,hat(.809),.337)
    return y


def render(fn, seed, target, peak):
    global rng
    rng = np.random.default_rng(seed)
    y = fn()
    if fn is arena:
        assert len(y)==N
        # Settle the filters with the end of the previous loop, then rotate
        # the entire mix to a quiet crossing just before the downbeat.
        y = bp(np.r_[y[-SR:], y],35,9110)[SR:]
        y -= y.mean()
        z = y[-434:-68]
        i = np.argmin(abs(z[1:])+abs(z[:-1])+6*abs(np.diff(z)))
        y = np.roll(y,433-i)
        for edge in [y, y[::-1]]:
            edge[:142] -= edge[0]*osc(np.linspace(.25,0,142))**2
            edge[:6] *= [0,.09,.21,.47,.71,.88]
    else:
        y = bp(y,38,8970)*fade(grid(len(y)/SR),.00064,.015)
    y = np.tanh(y*.268/np.sqrt(np.mean(y*y)))
    y *= min(10**(target/20)/np.sqrt(np.mean(y*y)),10**(peak/20)/max(abs(resample_poly(y,4,1))))
    path = OUT/(fn.__name__+'.wav')
    with wave.open(str(path),'wb') as f:
        f.setparams((1,2,SR,len(y),'NONE','not compressed'))
        f.writeframes(np.rint(y*32767).astype('<i2').tobytes())
    with wave.open(str(path),'rb') as f:
        assert f.getparams()[:4]==(1,2,SR,len(y))
        pcm = np.frombuffer(f.readframes(len(y)),'<i2')
    z = pcm/32768
    rms = 10*np.log10(np.mean(z*z))
    tp = 20*np.log10(max(abs(resample_poly(z,4,1))))
    print(f'{path.name:12} {len(z):7} frames   {len(z)/SR:6.3f}s  {rms:5.1f} dBFS RMS   {tp:5.1f} dBTP')
    assert abs(z.mean())<.0015 and tp<=peak+.03 and z[0]==z[-1]==0
    if fn is arena:
        beats = 10*np.log10(np.mean(z.reshape(80,8820)**2,axis=1))
        print('Quarter note range dBFS',beats.min().round(1),beats.max().round(1))
        print('PCM16 seam',pcm[-4:],pcm[:4])
        assert np.ptp(beats)<9 and max(abs(z[-2]),abs(z[1]))<.006


if __name__ == '__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    for k,opts in enumerate([(arena,-17,-4),(punch,-20,-5.5),(smash,-18,-5),
                             (guard,-19,-5.5),(bell,-19,-5),(champ,-17,-4)]):
        render(opts[0],52790+k,*opts[1:])
