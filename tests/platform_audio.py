"""Window Lights. A station waltz, six calls and the last train home.

Generate the original recordings with NumPy and SciPy, using
    python3 tests/platform_audio.py
Verify without writing by appending --check. Refresh the lossless web copies:
    for key in platform homesix; do
        ffmpeg -nostdin -y -i CutForParts/audio/$key.wav -c:a flac -compression_level 8 \
            -map_metadata -1 -fflags +bitexact -flags:a +bitexact web/music/$key.flac
    done
"""
import argparse
import wave

import numpy as np
from scipy.signal import resample_poly

from arena_music import OUT, SR, fade, freq, grid, osc, phase, place
from breaker_audio import decibels, master, metal, noise, rms, slam
from line_audio import loop
from workbench_music import bowed, filtered, room, tube


def steam(rng, note, duration):
    """A single whistle chamber. Pitch and harmonic balance follow boiler pressure."""
    t = grid(duration)
    air = fade(t,min(.066,duration*.31),min(.24,duration*.41))**.48
    breath = noise(rng,t,9,38)
    p = phase(freq(note)*(1-.107*(1-air)+.006*breath+.004*osc(4.83*t)))
    y = osc(p)+air*(.34*osc(2*p)+.168*osc(3*p)+.093*osc(5*p))
    y += .167*osc(p*1.017+.093)+.113*noise(rng,t,421,2180)
    return y*air*(.92+.043*breath)


def roll0(rng):
    """Nell. The shutter spells SOS with three short, three long, three short flashes."""
    y = np.zeros_like(grid(.682))
    for ticks,note,duration in [((0,2,4),78,1),((8,12,16),81,3),((22,24,26),78,1)]:
        for tick in ticks:
            t = grid(.023*duration)
            p = phase(freq(note)*(1-.077*np.exp(-t/.007)))
            pulse = (osc(p)+.26*osc(2*p))*fade(t,.003,.008)
            place(y,tick*.023,pulse,.54)
            place(y,tick*.023,metal(1276,.004),.47)
    place(y,0,slam(rng,192,.019),.47)
    place(y,.616,slam(rng,273,.015),.42)
    return y


def roll1(rng):
    """Rill. Two little valve yips, a pump rod and air bubbling through the bilge."""
    y = np.zeros_like(grid(.465))
    for i,when in enumerate((0,.195)):
        t = grid(.142+i*.051)
        p = phase(218+(278-i*92)*np.exp(-((t-.05)/.038)**2))
        yip = osc(p)+.61*osc(2.009*p)+.29*osc(3*p)
        yip += .29*noise(rng,t,280,1520)
        place(y,when,yip*fade(t,.026,.082),.54)
        place(y,when,slam(rng,102,.047),.74)
    for i,when in enumerate((.127,.162,.323,.362,.395)):
        t = grid(.063)
        bubble = osc(phase(506+61*i+8380*t))*fade(t,.003,.047)
        place(y,when,bubble,.32)
    return y


def roll2(rng):
    """Kiln Hands. The furnace door opens, then hot clinker spits against enamel."""
    t = grid(.479)
    y = .42*noise(rng,t,138,668)*np.exp(-((t-.155)/.111)**2)
    y += .36*noise(rng,t,545,2960)*np.exp(-((t-.073)/.068)**2)
    place(y,0,slam(rng,98,.078),1.1)
    place(y,.008,metal(371,.074),.69)
    for when in rng.uniform(.041,.311,17):
        place(y,when,metal(rng.uniform(1350,2670),.005),.26)
    for i,when in enumerate((.151,.225)):
        place(y,when,metal(freq(62+i*7),.076),.76)
    return y


def roll3(rng):
    """Night Riveters. Two pairs of taps from the underside of a bridge girder."""
    y = np.zeros_like(grid(.455))
    for i,when in enumerate((0,.071,.213,.269)):
        gain = [1,.73,.83,1.06][i]
        place(y,when,slam(rng,106-i*6,.035),gain*1.17)
        place(y,when,metal(235 if i<2 else 318,.038),gain*.67)
        place(y,when+.003,metal(949-35*i,.028),gain*.45)
    place(y,.061,filtered(y,235,1440),.173)
    return y


def roll4(rng):
    """Bell Riggers. One ring means hurry. Bell hum, prime, tierce, quint and nominal."""
    t = grid(.635)
    y = .11*noise(rng,t,750,2940)*np.exp(-t/.018)
    for ratio,level,decay in [(.498,.54,.37),(1,.88,.32),(1.009,.56,.31),
                              (1.203,.42,.21),(1.506,.28,.23),(2.006,.84,.233),(2.68,.48,.152),(3.446,.38,.099),(4.179,.33,.092)]:
        p = freq(69)*ratio*(t+.00014*(1-np.exp(-t/.009)))
        y += level*osc(p)*np.exp(-t/decay)
    place(y,0,slam(rng,204,.021),.66)
    return y*fade(t,.0008,.173)


def roll5(rng):
    """Boiler Choir. Three pipes begin speaking one after another."""
    t = grid(.544)
    y = .26*noise(rng,t,441,2490)*np.exp(-((t-.056)/.057)**2)
    place(y,0,metal(528,.022),.82)
    for i,note in enumerate((54,57,62)):
        place(y,.062*i,steam(rng,note,.49-.046*i),.49)
    return y


def nylon(rng, note, length, finger=.214):
    """Open nylon strings. Pick and bridge positions suppress different partials."""
    t = grid(length)
    p = phase(freq(note)*(1+.013*np.exp(-t/.027)+.00069*osc(t*4.32)))
    y = .128*noise(rng,t,543,2170)*np.exp(-t/.014)
    for i in range(1,14):
        colour = osc(.5*i*finger)*osc(.073*i)/(.28*i**1.83)
        stiff = i*np.sqrt(1+.000046*i*i)
        y += colour*osc(p*stiff)*np.exp(-t*(.87+i*.29))
    y = y+.162*filtered(y,128,288)
    return y*fade(t,.012 if note<48 else .0041,min(.31,.38*length))


def reed(rng, note, length, scoop=0):
    """Two concertina reeds on the same button. The bellows soften the attack."""
    t = grid(length)
    env = fade(t,min(.061,length*.28),min(.235,length*.35))**.68
    wobble = .004*osc(t*5.37)*(1-np.exp(-t/.208))
    p = phase(freq(note)*(1+wobble-scoop*np.exp(-t/.047)+.0011*noise(rng,t,2,16)))
    y = osc(p)+.49*osc(1.005*p+.16)+.41*osc(2.002*p+.091)
    y += .192*osc(2.997*p)+.114*osc(4.998*p)
    y += .035*noise(rng,t,621,1610)*np.exp(-t/.137)
    return y*env*(.87+.105*osc(t*1.22+.092)+.056*osc(4.66*t+.03))


def arrival(rng):
    """A steam locomotive coasts past in the middle distance."""
    t = grid(6.58)
    grow = np.exp(-((t-3.79)/1.61)**2)
    y = .118*noise(rng,t,56,268)*grow
    y += .046*noise(rng,t,744,2784)*np.exp(-((t-4.67)/.84)**2)
    for i in range(8):
        when = .32+i*.579+i*i*.025
        gain = .27+.73*np.exp(-((when-3.56)/1.67)**2)
        for dt,hz in [(0,96),(.102+i*.002,121)]:
            place(y,when+dt,slam(rng,hz,.054),.41*gain)
            place(y,when+dt,metal(334 if not dt else 276,.059),.31*gain)
        u = grid(.417)
        hiss = noise(rng,u,266,1460)*fade(u,.047,.34)
        place(y,when-.064,hiss,.094*gain)
    # The pressure drops after a long then a short blast. A brake shoe sings.
    for when,length in [(1.11,1.27),(2.703,.48)]:
        for i,note in enumerate((47,54,59.07)):
            place(y,when+i*.026,steam(rng,note,length),.203-.028*i)
    q = phase(1074-37*t+6*osc(4.6*t))
    y += .039*osc(q+.18*osc(1.419*q))*np.exp(-((t-4.51)/.273)**2)
    return y*fade(t,.42,.624)


# One bar of 3/4 per row, at 72 beats a minute. The melody uses eighths.
# The first three pitches are the yard's F# A B. The quiet answer in bar
# three is Porter 7's F# D B, played on the metal tubes under the clock.
BARS = [
    (38,[50,54,57,64],[(0,66,1),(1,69,1),(2,71,3.3)]),
    (37,[49,54,57,62],[(0,69,1.65),(2,66,1),(3,62,2)]),
    (35,[50,54,59,61],[(0,66,1),(1,74,1.5),(3,71,3)]),
    (31,[50,55,59,62],[(0,69,2),(2,67,1),(4,66,2)]),
    (30,[50,54,57,62],[(0,57,1),(1,62,1),(2,64,1),(3,66,2)]),
    (40,[50,55,59,64],[(0,64,1.6),(2,67,1),(3,71,1.2),(5,69,1)]),
    (31,[50,54,59,62],[(0,74,2),(2,71,2),(4,67,1.5)]),
    (33,[49,55,57,64],[(1,61,1),(2,64,1),(3,69,1.6),(5,70,1)]),
    (35,[50,54,59,62],[(0,66,1),(1,69,1),(2,71,2),(4,74,1.7)]),
    (31,[50,55,59,66],[(0,76,2),(2,74,1),(3,71,2),(5,69,1)]),
    (33,[50,54,57,62],[(0,69,1.6),(2,66,1),(3,62,2.4)]),
    (33,[49,52,57,59],[(0,64,1),(1,66,1.4),(3,64,2)]),
]
EIGHTH = 5/12


def platform(rng):
    bass,strings,lead,tubes,train = [np.zeros(30*SR) for _ in range(5)]
    for bar,(root,chord,notes) in enumerate(BARS):
        def put(bus,slot,wave,gain,lag=0):
            sway = .017 if slot%2 else 0
            place(bus,(bar*6+slot)*EIGHTH+sway+lag,wave,gain,True)
        put(bass,0,nylon(rng,root,2.16),.258,.018)
        if bar in (1,4,6,9,11):
            put(bass,4,nylon(rng,root+7,.991),.166)
        # The thumb holds the downbeat. A gentle upstroke answers it.
        pattern = [0,2,1,3,2,1] if bar%2==0 else [1,2,3,2,0,2]
        if bar in (2,3,10): pattern = [0,None,2,None,1,None]
        if bar==11: pattern = [0,None,None,2,None,None]
        for i,j in enumerate(pattern):
            if j is None: continue
            put(strings,i,nylon(rng,chord[j],1.43,.18+.02*j),.106 if i else .074,.009)
        for j,note in enumerate(chord[1:]):
            if bar in (0,1,4,5,8,9):
                put(strings,2,nylon(rng,note,1.31),.052,.026+j*.012)
            put(strings,0,bowed(rng,note,2.75),.078 if bar>=6 else .053)
        for i,(slot,note,dur) in enumerate(notes):
            if bar in (2,3,7,11):
                put(tubes,slot,tube(note,dur*EIGHTH+.38,.81),.187,.018)
            else:
                voice = reed(rng,note,dur*EIGHTH+.106,.053 if not i else .009)
                put(lead,slot,voice,.201 if note<74 else .158,.029+(.02 if i else 0))
            if bar in (8,9):
                put(strings,slot,nylon(rng,note-12,1.178),.084,.037)
        if bar in (4,5,7,8):
            # A tiny escapement follows the hand across the station clock.
            for slot in [0,2,4]:
                put(strings,slot,metal(1446 if not slot else 1017,.014),.033,.011)
        if bar in (1,6,10):
            for slot,note in zip([4,4.5,5],chord[1:]):
                put(tubes,slot,tube(note+12,.747,.5),.068)
    place(train,1.91,arrival(rng),.187,True)
    place(train,24.01,arrival(rng),.119,True)
    hall = room(rng,strings+1.53*lead+1.33*tubes+1.48*train)
    repeat = filtered(np.roll(lead+tubes,round(EIGHTH*SR)),229,1381,True)
    return filtered(bass+strings+lead+tubes+train+1.48*hall+.141*repeat,37,3210,True)


def homesix(rng):
    """A brass plaque drops into place. Six lit lamps lead the train home."""
    t = grid(2.7)
    y = .097*noise(rng,t,420,2390)*np.exp(-((t-.438)/.242)**2)
    place(y,0,slam(rng,99,.092),.75)
    place(y,.014,metal(322,.107),.56)
    for i,note in enumerate((50,54,57,62,66,71)):
        place(y,.051+i*.085,tube(note,.63,.98),.284)
        place(y,.042+i*.085,metal(1140+96*i,.014),.154)
    for when,note,length in [(.53,66,.233),(.788,69,.237),(1.03,71,.42),(1.54,74,.977)]:
        place(y,when,reed(rng,note,length,.054),.41)
        place(y,when+.023,tube(note-12,length+.14),.207)
    for i,note in enumerate([50,57,66]):
        place(y,1.463+i*.042,steam(rng,note,1.04),.252)
    for i,note in enumerate([38,50,54,57,62,64]):
        place(y,1.532+i*.013,nylon(rng,note,1.08),.167)
    place(y,1.52,metal(987,.174),.221)
    return (y+1.28*room(rng,y))*fade(t,.00042,.277)


def render(check):
    recipes = [platform,roll0,roll1,roll2,roll3,roll4,roll5,homesix]
    for i,fn in enumerate(recipes):
        raw = fn(np.random.default_rng(8180+i))
        target = -24
        if fn is platform:
            target = -17
            pcm = loop(raw,target)
            # First and last QOA slices stay quiet on the imported native loop.
            for edge in (pcm,pcm[::-1]):
                edge[:20] = 0
                edge[20:60] = np.rint(edge[20:60]*osc(np.linspace(0,.25,40))**2)
        else:
            if fn is homesix: target = -20
            pcm = master(raw,target,-6 if fn is homesix else -7)
        path = OUT/(fn.__name__+'.wav')
        if not check:
            with wave.open(str(path),'wb') as f:
                f.setparams((1,2,SR,len(pcm),'NONE','not compressed'))
                f.writeframes(pcm.tobytes())
        with wave.open(str(path),'rb') as f:
            assert f.getparams()[:4]==(1,2,SR,len(pcm))
            data = np.frombuffer(f.readframes(len(pcm)),'<i2')
        assert np.max(abs(data.astype(int)-pcm))<=1, f'Stale {path.name}'
        y = data/32768
        db = decibels(rms(y))
        peak = decibels(np.max(abs(resample_poly(y,4,1))))
        print(f'{path.name:14} {len(y)/SR:6.3f}s  {db:.1f} dBFS  {peak:.1f} dBTP')
        assert abs(db-target)<.18 and peak<=-5.52
        assert y[0]==y[-1]==0 and abs(y.mean())<.001
        if fn is platform:
            assert len(y)==round(len(BARS)*6*EIGHTH*SR)==30*SR
            assert not np.any(y[:20]) and not np.any(y[-20:])
        elif fn is not homesix:
            assert len(y)<.7*SR and rms(y[:round(.008*SR)])>.044
        if fn is roll0:
            # Check the keyed flashes, including the longer intervals between letters.
            steps = ''.join('1' if rms(y[round((i+.32)*.023*SR):round((i+.61)*.023*SR)])>.047
                            else '0' for i in range(27))
            assert steps=='10101'+'000'+'11101110111'+'000'+'10101', steps


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='verify audio without writing')
    render(parser.parse_args().check)
