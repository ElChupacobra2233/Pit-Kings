"""Clocking Out at Dawn. A station duet and two independent, original cues.

Run python3 tests/reunion_audio.py [--check] with NumPy and SciPy.
Append --listen dawn.wav for a stereo listening mix. Refresh the
lossless copies for the standalone build after changing a recording:
    for key in daybreak lfunseal lfclasp; do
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
from freight_audio import echo, glow
from line_audio import loop
from platform_audio import nylon, reed, steam
from terminus_audio import settle
from workbench_music import bowed, filtered, room, tube

EIGHTH = .3
BAR = EIGHTH * 6


def lfunseal(rng):
    """Last axle, brake shoe, slide bolts and the last of the payroll tape."""
    t = grid(BAR)
    y = .267*noise(rng,t,51,202)*glow(t,.24,.32)
    for i,when in enumerate((0,.109,.364,.518)):
        place(y,when,slam(rng,92+32*(i%2),.071),.54-.069*i)
        place(y,when,metal(171+57*(i%2),.089),.23)
    # A singing brake settles onto the clock's A as the air bleeds out.
    p = phase(878+129*np.exp(-t/.223)+9*osc(6.31*t))
    y += (.199*osc(p+.092*osc(1.412*p))+.083*osc(1.013*p))*glow(t,.255,.156)
    y += .214*noise(rng,t,574,3640)*glow(t,.404,.271)*(.79+.09*osc(14*t))
    for when,hz in [(.542,197),(.854,153)]:
        for i,offset in enumerate((0,.051,.072,.086)):
            place(y,when+offset,metal(hz*(3.05-.51*i),.018),.211)
        y += .127*noise(rng,t,311,1520)*glow(t,when+.07,.044)
        place(y,when+.103,slam(rng,hz*.38,.092),1.017)
        place(y,when+.119,metal(hz,.091),.538)
        place(y,when+.148,metal(hz*3.11,.044),.339)
    # The perforations catch twice in the sprocket before the paper gives.
    peel = glow(t,1.229,.067)+.74*glow(t,1.421,.103)
    y += (.071*noise(rng,t,872,3980)+.087*noise(rng,t,272,692))*peel
    for dt in (.0,.038,.069,.095,.185,.216,.242,.264,.288,.304,.318):
        u = grid(.028)
        grain = noise(rng,u,1141,7144)*fade(u,.0006,.027)
        place(y,1.17+dt,grain,.107)
        place(y,1.17+dt,metal(496+376*dt,.006),.12)
    place(y,1.507,slam(rng,156,.024),.24)
    return echo(rng,y,.54,.43)*fade(t,.003,.149)


def lfclasp(rng):
    """Two different palms meet. The six crews answer in a D6 whistle chord."""
    y = np.zeros_like(grid(2.223))
    place(y,0,slam(rng,118,.054),.921)
    place(y,.003,metal(369,.081),.46)
    place(y,.034,slam(rng,176,.049),.68)
    for i,when in enumerate((.052,.079,.107)):
        place(y,when,metal(799-i*91,.022),.201-.032*i)
    # The grip motor takes the load. Two palms ring together, then six
    # whistles breathe through the same chord as the station clock.
    t = grid(.269)
    p = phase(125+233*glow(t,.062,.079))
    place(y,.051,osc(p+.084*osc(3*p))*fade(t,.055,.179),.159)
    for j,note in enumerate((62,66,69)):
        place(y,.099+.016*j,tube(note,.992,.42),.142)
    for i,note in enumerate((50,62,57,54,71,66)):
        call = steam(rng,note,1.228+.062*(i%3))
        place(y,.237+i*.044,call,.082+.014*(i%2))
    y = echo(rng,y,.861,.66)
    # Nell's original Morse distress shutter has a new answer. O (---), K (-.-).
    for tick,units,note in [(0,3,78),(4,3,78),(8,3,78),(14,3,81),(18,1,81),(20,3,83)]:
        u = grid(.057*units)
        p = freq(note)*u
        ping = (osc(p)+.193*osc(2*p))*fade(u,.009,.021)
        place(y,.32+.057*tick,ping,.137)
        place(y,.32+.057*tick,metal(1174,.007),.078)
    return y*fade(grid(len(y)/SR),.00038,.264)


def felt(rng,note,duration,force=.77):
    """A wool hammer touches two piano wires. Higher partials decay first."""
    t = grid(duration)
    p = freq(note)*(t+.000063*force*(1-np.exp(-t/.013)))
    y = noise(rng,t,261,1160)*np.exp(-t/.017)*.086
    for i,weight in enumerate((1,.42,.25,.215,.089,.044,.028),1):
        q = i*p*np.sqrt(1+.000096*i*i)
        voice = osc(q)+.68*osc(q*1.00126+.086)
        y += weight*voice*np.exp(-t*(.617+.077*i*i))*force**(.23*i)
    return y*fade(t,.0059,min(.42,duration*.41))


def cable(rng,note,duration,scoop):
    """A long, bowed suspension cable with a slight portamento into the note."""
    t = grid(duration)
    env = fade(t,min(.113,duration*.29),min(.324,duration*.34))**.52
    pitch = 1+.0042*osc(4.853*t)*(1-np.exp(-t/.29))+.001*noise(rng,t,2,13)
    p = phase(freq(note)*(pitch+scoop*np.exp(-t/.046)))
    y = osc(p)+.52*osc(2.001*p+.096)+.29*osc(3.004*p+.232)
    y += env*(.14*osc(3.997*p)+.065*osc(5.014*p))+.027*noise(rng,t,362,1870)
    return y*env*(.91+.092*osc(1.41*t))


# Eighteen bars of 6/8. One bar of space before the hands meet at 1.800.
# The first two lines exchange Porter's F# D B and the yard's F# A B.
# Each row is bass, upper voices and (eighth, note, duration in eighths).
BARS = [
    (33,[50,52,57,59],[(.5,54,1),(2,62,1.5),(4,59,2)]),
    (38,[50,54,57,64],[(0,66,1),(1,69,1),(2,71,2.7),(5,69,.92)]),
    (37,[49,52,57,62],[(0,76,2.61),(3,74,.93),(4,73,1.94)]),
    (35,[50,54,59,62],[(0,66,1.4),(1.5,74,1.5),(3,71,2.8)]),
    (33,[50,52,55,59],[(0,69,2.4),(2.5,67,.54),(3,64,1.55),(5,61,.86)]),
    (30,[50,54,57,62],[(0,62,1),(1,66,.9),(2,69,.99),(3,71,1.44),(5,69,1)]),
    (31,[50,54,59,62],[(0,71,1.48),(1.5,74,1.32),(3,78,1.92),(5,76,.93)]),
    (40,[50,55,59,66],[(0,79,1.9),(2,78,1),(3,76,2),(5,74,1)]),
    (33,[49,52,55,64],[(0,73,1.2),(1.5,76,1.36),(3,74,.93),(4,69,2)]),
    (35,[50,54,57,61],[(0,54,1),(1,57,.96),(2,59,2.92),(5,62,1)]),
    (33,[49,54,57,61],[(0,61,1.91),(2,66,1),(3,69,1.93),(5,73,.95)]),
    (31,[47,50,54,57],[(0,71,1.6),(2,69,1),(3,67,1.8),(5,62,.97)]),
    (33,[46,50,55,64],[(0,70,2),(2,69,.95),(3,65,1),(4,64,1.84)]),
    (30,[50,54,57,64],[(0,66,.92),(1,69,.99),(2,71,1.6),(4,74,1.9)]),
    (31,[50,55,59,62],[(0,76,1.48),(1.5,78,1.2),(3,79,1.4),(4.5,78,.53),(5,76,1)]),
    (35,[50,54,57,61],[(0,78,1.48),(1.5,74,1.46),(3,71,1.98),(5,69,1)]),
    (38,[50,54,59,64],[(0,74,3.77),(4,69,.96),(5,66,.92)]),
    (31,[50,55,59,62],[(0,64,2.4),(3,62,2.7)]),
]


def daybreak(rng):
    bass,keys,strings,lead,answer,clock = [np.zeros(round(BAR*len(BARS)*SR)) for _ in range(6)]
    for bar,(root,chord,notes) in enumerate(BARS):
        def put(bus,slot,x,gain,lag=0):
            place(bus,bar*BAR+slot*EIGHTH+lag,x,gain,True)
        sparse = bar in (0,4,12,17)
        put(bass,0,nylon(rng,root,2.51),.169 if bar==0 else .236,.02)
        if bar in (2,5,7,10,13,14,15):
            put(bass,3,nylon(rng,root+7,1.236),.149,.009)
        for j,note in enumerate(chord):
            put(strings,-.27,bowed(rng,note,2.29),.043 if sparse else .074,.014*j)
        pattern = [0,None,2,None,3,None] if sparse else [0,1,3,2,1,3]
        if bar in (2,6,10,14): pattern = [1,3,2,0,1,None]
        for i,k in enumerate(pattern):
            if k is None: continue
            delay = .019 if i%3==1 else .006
            put(keys,i,felt(rng,chord[k],1.628,.63),.082 if i%3==0 else .058,delay)
        for i,(slot,note,length) in enumerate(notes):
            d = length*EIGHTH
            if bar in (0,3,17):
                put(lead,slot,tube(note,d+.72,.78),.179 if bar else .159)
            elif 5<=bar<9:
                put(lead,slot,reed(rng,note,d+.082,.023 if not i else .006),.135,.027)
            elif 9<=bar<16:
                put(lead,slot,cable(rng,note,d+.125,-.059 if not i else -.013),.183,.012)
            else:
                put(lead,slot,felt(rng,note,d+.69),.159,.033)
            if bar in (6,7,13,14,15,16) and length>1.24:
                put(answer,slot,felt(rng,note-12,d+.845),.111,.046)
        if bar in (1,5,9,13):
            for i,note in enumerate((66,74,71)):
                put(answer,[1,2,3.5][i],tube(note+12,.973,.47),.054,.029)
        if 4<bar<16 and bar!=12:
            # Two axles, then a light pawl on the return stroke.
            for slot,gain in [(0,.12),(.41,.069),(3,.087),(3.37,.061)]:
                put(clock,slot,slam(rng,101 if slot<3 else 155,.044),gain)
            for slot in (2,5): put(clock,slot,metal(661+slot*57,.028),.045)
    hall = room(rng,keys+1.19*lead+answer+strings+.53*clock)
    high = filtered(np.roll(lead,round(EIGHTH*SR)),231,1470,True)
    mid = bass+keys+strings+lead+answer+clock+1.83*hall+.154*high
    side = .32*(answer-keys)+.18*(lead-strings)+.65*hall-.11*high
    return filtered(np.tanh(.22*mid/rms(mid)),37,2920,True),filtered(side,120,2760,True)


def render(check):
    mono,side = daybreak(np.random.default_rng(72501))
    clips = {}
    for name,raw,target in [('daybreak',mono,-17),('lfunseal',lfunseal(np.random.default_rng(72502)),-28),
                            ('lfclasp',lfclasp(np.random.default_rng(72503)),-27)]:
        pcm = settle(loop(raw,target)) if name=='daybreak' else master(raw,target,-6)
        path = OUT/(name+'.wav')
        if not check:
            with wave.open(str(path),'wb') as f:
                f.setparams((1,2,SR,len(pcm),'NONE','not compressed'))
                f.writeframes(pcm.tobytes())
        with wave.open(str(path),'rb') as f:
            assert f.getparams()[:4]==(1,2,SR,len(pcm))
            data = np.frombuffer(f.readframes(len(pcm)),'<i2')
        assert np.max(abs(data.astype(int)-pcm))<=1, f'Stale {path.name}'
        y = data/32768
        clips[name] = y
        db = decibels(rms(y))
        peak = decibels(np.max(abs(resample_poly(y,4,1))))
        print(f'{path.name:14} {len(y)/SR:6.3f}s  {db:.2f} dBFS  {peak:.2f} dBTP')
        assert y[0]==y[-1]==0 and abs(y.mean())<.001
        assert abs(db-target)<.14 and peak<=-5.99
    y = clips['daybreak']
    assert len(y)==714420 and not np.any(y[:20]) and not np.any(y[-20:])
    assert len(clips['lfunseal'])==round(BAR*SR)==39690 and rms(clips['lfclasp'][:220])>.063
    # Read back the shutter's keyed carrier through the steam and reflections.
    symbols = ''
    t = grid(.057)
    for tick in range(24):
        note = 78 if tick<13 else 81 if tick<20 else 83
        first = round((.32+.057*tick)*SR)
        x = clips['lfclasp'][first:first+len(t)]
        tone = np.hanning(len(t))*np.exp(2j*np.pi*freq(note)*t)
        symbols += '1' if abs(np.dot(x,tone))*4/len(t)>.014 else '0'
    assert symbols=='111011101110001110101110', symbols
    return clips,side


def listen(path,clips,side):
    """Same event times and levels as the game, with stereo width and playback gain."""
    from scipy.ndimage import maximum_filter1d, uniform_filter1d

    mono = clips['daybreak']
    width = side*(.235*rms(mono)/rms(side))*fade(grid(len(mono)/SR),.005,.005)
    mix = np.column_stack((mono-width,mono+width))*10**(-18/20)
    for name,when,pan in [('lfunseal',0,-.21),('lfclasp',BAR,-.042)]:
        cue = clips[name][:,None]*10**(-4/20)*np.sqrt([1-pan,1+pan])
        start = round(when*SR)
        mix[start:start+len(cue)] += cue
    peak = maximum_filter1d(np.max(abs(mix),axis=1),SR//8)
    gain = uniform_filter1d(np.minimum(6.92,.68/np.maximum(.001,peak)),SR//16)
    out = resample_poly(mix*gain[:,None],48000,SR,axis=0)
    assert len(out)==1555200 and .6<np.corrcoef(out.T)[0,1]<.98
    assert np.max(abs(resample_poly(out,4,1,axis=0)))<.8
    with wave.open(path,'wb') as f:
        f.setparams((2,2,48000,len(out),'NONE','not compressed'))
        f.writeframes(np.rint(out*32767).astype('<i2').tobytes())


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='verify the audio without writing')
    parser.add_argument('--listen',metavar='FILE.wav',help='write a separate stereo listening copy')
    args = parser.parse_args()
    recording = render(args.check)
    if args.listen:
        listen(args.listen,*recording)
