"""Black Ledger. Last Freight score and hazard tells, all original synthesis.

Run python3 tests/terminus_audio.py [--check] with NumPy and SciPy.
After changing the score, refresh the browser's lossless copy with
    ffmpeg -nostdin -y -i CutForParts/audio/terminus.wav -c:a flac -compression_level 8 \
        -map_metadata -1 -fflags +bitexact -flags:a +bitexact web/music/terminus.flac
"""
import argparse
import wave

import numpy as np
from scipy.signal import resample_poly

from arena_music import OUT, SR, fade, freq, grid, osc, phase, place
from breaker_audio import decibels, master, metal, noise, rms, slam
from freight_audio import horn
from line_audio import loop
from workbench_music import bowed, filtered, pluck, room, tube


def lfplate(rng):
    """Turnstile. Steel shutter whips sideways, then the bolt catches."""
    t = grid(.26)
    y = .385*noise(rng,t,1010,5130)*np.exp(-((t-.039)/.028)**2)
    y += .177*osc(phase(783+7300*t))*fade(t,.009,.212)*np.exp(-t/.051)
    place(y,0,slam(rng,263,.025),.86)
    for i in range(4):
        place(y,.012*i,metal(924+i*171,.015),.47)
    place(y,.067,slam(rng,139,.038),1.1)
    place(y,.068,metal(486,.043),1.01)
    place(y,.073,metal(1469,.036),.83)
    return y


def lfram(rng):
    """Boxcar. Two short, low, rising bellows through a battered bull horn."""
    y = np.zeros_like(grid(.453))
    for i,when in enumerate([0,.173]):
        u = grid(.136+.123*i)
        gate = fade(u,.022,.049)
        p = phase((128+28*i)*(1-.132*np.exp(-u/.036)+.009*osc(24*u)))
        breath = .018*noise(rng,u,27,104)
        call = .119*noise(rng,u,240,1890)
        for ratio in (1,1.198,1.493):
            q = ratio*p+breath+.074*osc(3.11*p)
            call += osc(q)+.66*osc(q*2)+.41*osc(q*3)+.23*osc(q*5)
        place(y,when,np.tanh(call*.44)*gate,.93+i*.19)
        place(y,when,slam(rng,70,.042),.76)
        place(y,when+.004,metal(549,.047),.46)
        place(y,when+.006,metal(2174,.021),.32)
    return y


def lfsiphon(rng):
    """The Auditor. A descending, interrupted arc as the coil draws current."""
    t = grid(.382)
    p = phase(158+1119*np.exp(-t/.124)+54*osc(38*t))
    pulse = (.71+.29*osc(phase(13+41*t)))*fade(t,.006,.161)
    y = (.87*osc(p+.179*osc(1.98*p))+.42*osc(.503*p))*pulse
    y += .21*noise(rng,t,1630,4980)*pulse
    for when in [0,.017,.041,.105,.119,.178,.227,.231,.245]:
        place(y,when,metal(rng.uniform(960,2430),.008),.56)
    return y


def lfpress(rng):
    """The Auditor. Two bright ratchet teeth, a heavy stamp and escaping steam."""
    t = grid(.46)
    y = .194*noise(rng,t,611,3760)*np.exp(-((t-.266)/.081)**2)
    for i,when in enumerate([0,.091,.182]):
        place(y,when,metal(988-123*i,.035+.021*i),.93)
        place(y,when,metal(1661-122*i,.041),.59)
        place(y,when+.004,slam(rng,261-85*i,.031+.013*i),.88+.27*i)
    place(y,.204,metal(376,.076),.95)
    return y


def axe(rng, note, length, slide=None):
    """Two strings on a short-scale electric or one sliding under a steel bar."""
    t = grid(length)
    muted = slide is None
    drift = .033*np.exp(-t/.013)
    if not muted:
        drift += (2**(slide/12)-1)*np.exp(-(t/.064)**2)
        drift += .009*osc(5.48*t)*(1-np.exp(-t/.176))
    p = phase(freq(note)*(1+drift))
    y = .42*noise(rng,t,941,3121)*np.exp(-t/.014)
    for ratio in ([1,1.497] if muted else [1,.997]):
        q = p*ratio+.072*np.exp(-t/.012)+.043*osc(3.007*p)*np.exp(-t/.18)
        y += osc(q)+(.72*osc(q*2.002+.09)+.55*osc(q*3.006+.17))*np.exp(-t/.74)
        y += (.49*osc(q*5.024)+.36*osc(q*7.059))*np.exp(-t/.197)
    env = fade(t,.002,min(.059,length*.27))*np.exp(-t/(.14 if muted else .71))
    # Load the cone by pushing the mids through a two-stage drive.
    y = y + 1.04*filtered(y,493,2040)
    y = resample_poly(np.tanh(.94*y)*env,2,1)
    y = resample_poly(np.tanh(y*(3.6 if muted else 1.93)),1,2)
    cab = filtered(y,102,3360)
    return (cab+.22*filtered(cab,781,2230))*fade(t,.001,.008)


def drum(rng, snare):
    t = grid(.33)
    if snare:
        # A tensioned hide, a loose stave and the slap of wires on a body panel.
        p = phase(182+157*np.exp(-t/.011))
        body = (osc(p)+.61*osc(1.717*p))*np.exp(-t/.072)
        wire = noise(rng,t,758,5060)+.52*noise(rng,t,460,1470)
        body += .63*wire*(1+.42*osc(76*t))*np.exp(-t/.072)
        place(body,.012,metal(464,.064),.78)
    else:
        p = phase(51+246*np.exp(-t/.009)+44*np.exp(-t/.032))
        body = (1.46*osc(p)+.51*osc(2.023*p))*np.exp(-t/.122)
        body += .54*noise(rng,t,627,2810)*np.exp(-t/.011)
    return np.tanh(body*1.24)*fade(t,.00073,.037)


# Bass note, upper voices and lead line (sixteenth, MIDI pitch, sixteenths,
# optional bend from an offset in semitones). Four bars to each scene.
BARS = [
    # Roll call. Porter 7's three-note whistle comes back an octave lower.
    (35,[50,54,59],[(2,54,3),(6,62,3),(10,59,7)]),
    (35,[50,54,57],[(4,47,3),(8,50,1),(10,53,2,-1),(13,52,1),(14,50,3)]),
    (31,[50,54,59],[(3,55,4),(8,62,2),(10,59,6)]),
    (30,[49,52,58],[(2,49,3,-2),(6,48,1),(7,46,4),(14,54,2)]),
    # A chain of power chords against a bent steel tongue.
    (35,[50,54,59],[(0,59,3,-2),(5,62,1),(6,64,4),(10,65,2,-1),(13,64,1),(14,62,2)]),
    (35,[50,54,57],[(0,59,3),(3,54,2),(7,57,2),(10,59,5,-2)]),
    (31,[50,55,59],[(0,59,3),(5,62,1),(6,64,3),(10,66,3,-2),(14,67,3)]),
    (30,[49,52,58],[(2,66,2),(5,64,2),(7,61,4,-1),(13,58,1),(14,61,2)]),
    # Open up the riff and give the second half to the locomotive.
    (35,[47,54,62],[(0,71,4,-3),(5,69,1),(6,66,5),(12,64,1),(13,62,3)]),
    (38,[50,54,57],[(0,66,3),(4,64,1),(6,62,2),(9,57,2),(11,62,4,-3)]),
    (40,[50,55,59],[(0,52,3),(6,62,3),(10,59,4)]),
    (30,[49,52,58],[(0,58,3),(6,61,2),(9,66,3,-1)]),
    # The train passes through a cut. Three blows carry down the track.
    (35,[50,54,61],[(2,66,4),(6,74,4),(11,71,7)]),
    (33,[50,57,61],[(7,69,3),(12,66,5)]),
    (31,[50,55,59],[(2,66,3),(6,74,3),(10,71,5)]),
    (30,[49,52,58],[(0,70,4),(6,64,4),(11,61,3)]),
    # Chase. Long slides over double kicks and a climbing bass.
    (31,[50,55,59],[(0,71,6,-3),(7,69,3),(11,66,2),(14,67,2)]),
    (33,[49,52,57],[(0,69,5,-2),(6,64,2),(9,66,2),(12,64,2),(14,61,2)]),
    (35,[50,54,59],[(0,62,5,-1),(6,66,2),(8,69,2),(10,71,6,-2)]),
    (30,[49,52,58],[(0,70,4),(5,66,1),(6,64,2),(9,61,3),(14,58,2)]),
    # The ledger slams shut. The last seven clicks lead back to the downbeat.
    (35,[50,54,59],[(0,59,3,-2),(5,62,1),(6,64,4),(10,65,2,-1),(13,64,1),(14,62,2)]),
    (31,[50,54,59],[(0,59,3),(3,62,2),(6,67,3,-1),(10,66,5)]),
    (30,[49,52,58],[(0,54,3),(3,62,2),(6,59,4),(10,58,4)]),
    (35,[47,50,54],[(0,59,7,-1)]),
]


def terminus(rng):
    bass,guitar,lead,keys,sticks,kick,duck = [np.zeros(48*SR) for _ in range(7)]
    for bar,(root,chord,notes) in enumerate(BARS):
        def put(bus,slot,x,level,delay=0):
            swing = .023 if slot%2 else .006 if slot%4 else 0
            place(bus,bar*2+slot/8+swing+delay,x,level,True)
        intro = bar<4
        bridge = 12<=bar<16
        sparse = intro or bridge
        end = bar==23
        stop = bar==19
        # Each bogie hits a pair of joints in the rail. Air hoses spit on release.
        for slot in ([0,8] if sparse else [2,10] if not end else [3]):
            u = grid(.224)
            vent = noise(rng,u,810,4610)*fade(u,.012,.214)
            put(sticks,slot,vent,.045 if sparse else .024,.014)
            for after,hz in [(0,128),(.111,222)]:
                gain = .183 if sparse else .087
                put(sticks,slot,slam(rng,hz,.036),gain,after)
                put(sticks,slot,metal(hz*5.22,.034),gain*.77,after+.006)
        if bar in (0,4,8,16,20):
            put(sticks,0,metal(198,.213),.137)
            put(sticks,0,slam(rng,68,.18),.26)
            t = grid(1.24)
            cymbal = noise(rng,t,2870,6720)*np.exp(-t/.289)*fade(t,.006,.13)
            put(sticks,0,cymbal,.096 if bar else .056)
        # The brake drum alternates with the bright wheel flanges.
        for i in range(0, 8 if end or stop else 16, 2):
            if sparse and i%8==4: continue
            u = grid(.062 if i%4==0 else .098)
            hat = noise(rng,u,2360,6220)*np.exp(-u/.029)*fade(u,.001,.018)
            put(sticks,i,hat,.034 if i%4==0 else .055)
            if sparse or bar>=20:
                put(sticks,i,metal(319 if i%4 else 416,.031),.068 if i%4 else .049)
        if stop:
            put(sticks,4,drum(rng,True),.337,.014)
            put(sticks,14,drum(rng,True),.317)
            put(sticks,15,drum(rng,True),.182)
        elif bar in (3,11,15,22):
            for i,pitch in enumerate([167,139,111,92]):
                put(sticks,12+i,slam(rng,pitch,.075),.131+i*.051)
        else:
            for i in ([8] if sparse else [4] if end else [4,12]):
                put(sticks,i,drum(rng,True),.19 if sparse else .322,.014)
            if not sparse and bar%2 and not end:
                put(sticks,7,drum(rng,True),.072,.01)
        pattern = [0,6,10] if bar%2 else [0,3,8,10]
        if bar in (7,18,21): pattern = [0,3,6,9,14]
        if sparse: pattern = [0,10] if bar%2 else [0,6]
        if bar in (16,17): pattern += [7,14]
        if stop: pattern = [0,3,6]
        if end: pattern = [0,3]
        for i in pattern:
            put(kick,i,drum(rng,False),.41 if i==0 else .375)
            u = grid(.192)
            put(duck,i,fade(u,.004,.176),.46)
        # The bass walks into each change. Short muted strings punch the gaps.
        nxt = BARS[(bar+1)%len(BARS)][0]
        walk = [(0,root,5),(6,root+7,1.5),(8,root,4),(14,nxt-1,2)]
        if bar%2: walk = [(0,root,3),(3,root+12,2),(6,root,4),(10,root+7,2),(13,nxt+1,3)]
        if sparse: walk = [(0,root,9),(10,root+7,4)]
        if end or stop: walk = [(0,root,7)]
        for slot,pitch,n in walk:
            put(bass,slot,pluck(pitch,n/8+.032),.314,.007)
        if not bridge:
            chops = [0,3,6,10,14] if bar%2 else [0,2,5,8,11]
            if intro: chops = [0,10]
            if end or stop: chops = [0,3]
            for slot in chops:
                note = root+12 if slot not in (6,11) else root+19
                put(guitar,slot,axe(rng,note,.24 if slot%8==0 else .116),.163,.007)
        for note in chord:
            put(keys,0,bowed(rng,note,1.21 if end or stop else 2.27),.056 if sparse else .037)
        for item in notes:
            slot,note,n = item[:3]
            if bar in (0,2,10,22):
                put(lead,slot,horn(rng,note,n/8+.051),.147)
            elif bridge:
                put(lead,slot,tube(note,n/8+.38),.128)
                put(keys,slot,bowed(rng,note-12,n/8+.79),.076,.043)
            else:
                bend = item[3] if len(item)==4 else 0
                put(lead,slot,axe(rng,note,n/8+.038,bend),.177,.009)
                if bar in (4,6,20,21) and n>2:
                    put(lead,slot,horn(rng,note-12,n/8+.068),.083,.018)
        if end:
            # Seven time cards disappearing into the clock.
            for i in range(7):
                put(sticks,9+i,metal(491+23*i,.031),.137+.017*i)
                put(sticks,9+i,slam(rng,113,.034),.092+.011*i)
        if bar in (1,6,9,16,18,21):
            # The train answers the bends with two brief brass stabs.
            for slot in [6,11]:
                put(guitar,slot,horn(rng,root+12,.183),.135)
        if bar in (3,15,23):
            t = grid(.92)
            put(keys,8,noise(rng,t,425,2850)*fade(t,.85,.07),.062)
    band = bass+guitar+keys+lead
    echo = filtered(np.roll(lead,round(SR*.375)),200,1820,True)
    wet = room(rng,lead+keys+.72*guitar+.69*sticks)
    return kick+sticks+(band+.226*echo+1.62*wet)*(1-duck)


def settle(pcm):
    # Keep one quiet 20-frame slice at either edge. Godot uses the same
    # quantizer for a whole QOA slice, so a hard kick can reach back into it.
    for edge in (pcm,pcm[::-1]):
        edge[:20] = 0
        edge[20:60] = np.rint(edge[20:60]*osc(np.linspace(0,.25,40))**2)
    return pcm


def render(check):
    recipes = [(terminus,-17), (lfplate,-23), (lfram,-20.5), (lfsiphon,-22.5), (lfpress,-21.5)]
    for i,(fn,target) in enumerate(recipes):
        path = OUT/(fn.__name__+'.wav')
        raw = fn(np.random.default_rng(7790+i))
        pcm = settle(loop(raw,target)) if fn is terminus else master(raw,target,-6)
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
        assert abs(db-target)<.12 and peak<=-6
        assert y[0]==y[-1]==0 and abs(y.mean())<.001
        if fn is terminus:
            assert len(y)==len(BARS)*2*SR==48*SR
            assert not np.any(y[:20]) and not np.any(y[-20:])
            # Full beat at 8 s, a quieter response from the rails at 24 s.
            assert rms(y[8*SR:16*SR])>1.16*rms(y[24*SR:32*SR])
        else:
            assert len(y)<SR/2 and rms(y[:round(.008*SR)])>.06


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='verify the audio without writing')
    render(parser.parse_args().check)
