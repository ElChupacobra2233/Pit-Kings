"""Night Shift — an original, seamless 32-second Pit Kings workbench score.

12 bars in D at 90 bpm. Run with Python, NumPy and SciPy:
    python3 tests/workbench_music.py CutForParts/audio/workbench.wav
    python3 tests/workbench_music.py CutForParts/audio/workbench.wav --check
Refresh the two optional-tool web encodes after changing a master:
    for key in yard workbench; do
        ffmpeg -nostdin -y -i CutForParts/audio/$key.wav -c:a flac -compression_level 8 \
            -map_metadata -1 -fflags +bitexact -flags:a +bitexact web/music/$key.flac
    done
The score needs no source clips. Use the stem 'workbench' because 'garage'
already identifies the illustration in the shared browser asset dictionary.
"""
import argparse
from pathlib import Path
import wave

import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

RATE = 22050
BEAT = 14700
STEP = BEAT // 4
FRAMES = 12 * 16 * STEP


def time(seconds):
    return np.arange(round(RATE * seconds)) / RATE


def osc(turns):
    return np.sin(2 * np.pi * turns)


def hz(note):
    return 440. * 2. ** ((note - 69.) / 12.)


def rms(x):
    return np.mean(x*x)**.5


def envelope(t, attack, release):
    return (osc(.25*np.minimum(1, t/attack)) *
            osc(.25*np.minimum(1, t[::-1]/release)))**2


def filtered(x, low, high, circular=False):
    eq = butter(3, (low, high), btype='bandpass', fs=RATE, output='sos')
    if circular:
        return sosfilt(eq, np.r_[x[-RATE:], x])[RATE:]
    return sosfilt(eq, x)


def air(rng, t, low, high):
    x = filtered(rng.standard_normal(t.size), low, high)
    return x / rms(x)


def reed(midi, length, colour):
    """Electric reed piano. A felt damper leaves the fundamental ringing."""
    t = time(length)
    p = hz(midi) * (t + .00017*(1-np.exp(-t/.026)))
    field = .074*colour * osc(2.012*p) * np.exp(-t/.088)
    y = osc(p + field) + .17*osc(p*1.002 + .06)
    y += .23*osc(1.998*p + .035) * np.exp(-t/.41)
    y += .12*osc(3.02*p + .05) * np.exp(-t/.076)
    return y * np.exp(-t/.77) * envelope(t, .008, min(.23, length*.47))


def tube(note, length, bright=1.):
    """A struck steel tube with a cork plug, slightly unison-detuned."""
    t = time(length)
    p = hz(note) * t
    y = osc(p + .0018*osc(4.67*t)) + .32*osc(p*1.005)
    y += bright*(.22*osc(p*2.011)*np.exp(-t/.31)
                 + .136*osc(p*2.747)*np.exp(-t/.13)
                 + .087*osc(p*4.708)*np.exp(-t/.056))
    return y * np.exp(-t/.86) * envelope(t, .0055, min(.34, length*.44))


def bowed(rng, note, length):
    """Slow counterline from a bowed band of spring steel."""
    t = time(length)
    p = hz(note) * (t + .00011*osc(t*3.63) - .00091*(1-np.exp(-t/.083)))
    y = osc(p) + .42*osc(p*.997+.22) + .32*osc(p*1.003+.35)
    y += .16*osc(2.007*p) + .078*osc(p*3.011)
    y += .024*air(rng, t, 280, 1270)
    y *= .88 + .12*osc(t*.77+.18)
    return y*envelope(t, min(.43, length*.32), min(.52, length*.41))


def pluck(note, length, fall=0):
    """Flatwound bass. The octave carries the line on a small speaker."""
    t = time(length)
    # Smooth finger release, with a final slide on a few long notes.
    slide = np.exp((t-t[-1])/.04) * (2**(fall/12.)-1.)
    p = hz(note) * np.cumsum(1 + .039*np.exp(-t/.032) + slide) / RATE
    y = osc(p) + (.44+.12*np.exp(-t/.16))*osc(2.001*p)
    y += (.18*osc(3.004*p)+.11*osc(4.006*p))*np.exp(-t/.18)
    return np.tanh(1.32*y)*envelope(t, .009, .075)*(.28 + .72*np.exp(-t/.56))


def foot(rng, base):
    """Rubber tread on a hollow metal floor."""
    t = time(.32)
    p = base*t + .84*(1-np.exp(-t/.011)) + 1.36*(1-np.exp(-t/.065))
    y = np.tanh(1.5*osc(p))*np.exp(-t/.092) + .19*osc(2.04*p)*np.exp(-t/.06)
    y += .23*air(rng, t, 310, 1480)*np.exp(-t/.009)
    return y*envelope(t, .002, .036)


def knock(rng, note):
    t = time(.189)
    p = hz(note)*t
    y = (osc(p+.05*(1-np.exp(-t/.004))) + .43*osc(2.281*p))*np.exp(-t/.043)
    y += .43*air(rng,t,370,1680)*np.exp(-t/.053)
    y += .16*air(rng,t,1380,3110)*np.exp(-t/.018)
    return y*envelope(t, .0017, .034)


def brush(rng, length):
    t = time(length)
    y = air(rng,t,1450,4910) + .32*air(rng,t,690,1830)
    return y*envelope(t, .004, .027)*np.exp(-t*3.7/length)


def pawl(length, pitch):
    """A tuned pawl snaps against its stop, then settles faster on each tooth."""
    t = time(length)
    y = np.zeros_like(t)
    for i, delay in enumerate((0, .062, .108, .14, .163)):
        age = np.maximum(0, t-delay)
        p = hz(pitch+.19*i)*age
        tap = osc(p) + .38*osc(p*1.048) + .31*osc(p*2.571)
        decay = np.exp(-age/(.028-.002*i))
        y += tap*decay*(1-np.exp(-age/.001))*.83**i
    return y*envelope(t, .0006,.045)


def room(rng, x):
    """A short, dark, circular room impulse, including three wall reflections."""
    t = time(.85)
    z = air(rng,t,165,2600)*np.exp(-t/.19)*envelope(t,.063,.23)
    z[t<.027] = 0
    z /= np.sqrt(np.sum(z*z))
    impulse = np.zeros_like(x)
    impulse[:len(z)] = z*.081
    for ms,gain in [(19,.085),(37,-.068),(61,.041),(97,.024)]:
        impulse[round(ms*RATE*.001)] = gain
    return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(impulse), n=x.size)


# One row per bar. Chords have no fixed arpeggiation, leaving room to hear
# the fitting, welding and salvage cues through the middle of the arrangement.
# (bass note, upper voicing, sixteenth positions of the bass attacks)
CHANGES = [
    (38, [54,57,61,64], [0,6,11]),     # Dmaj9
    (35, [50,54,57,61], [0,7,10,14]),  # Bm9
    (31, [50,54,57,59], [0,6,12]),     # Gmaj9
    (33, [50,55,59,64], [0,9]),        # A9sus
    (40, [50,55,59,66], [0,3,8,14]),   # Em9
    (30, [50,54,57,64], [0,6,10]),     # D/F#
    (31, [47,54,59,62], [0,7,10,15]),  # Gmaj7
    (37, [52,55,57,59], [0,8,11]),     # A9/C#
    (35, [50,55,59,62], [0,10]),       # G/B
    (38, [49,54,57,64], [0,6,11]),     # Dmaj9
    (40, [50,55,59,66], [0,7,10,13]),  # Em9
    (33, [50,55,59,64], [0,8,13]),     # A9sus resolving to A13
]

# (sixteenth, MIDI note, sounding sixteenths). The first three notes answer
# Iron Valley's F#–A–B. The middle phrase widens out into the arena's C#.
LINE = [
    [(0,66,4),(5,69,2),(7,71,7)],
    [(2,66,5),(10,64,3),(13,62,5)],
    [(6,59,3),(9,62,3),(12,66,6)],
    [(6,64,4)],
    [(3,67,4),(6,71,3),(10,74,5)],
    [(1,73,3),(5,69,5),(12,66,3),(15,64,4)],
    [(4,62,4),(7,67,2),(9,69,2),(11,71,7)],
    [(3,69,3),(6,64,5),(12,61,4)],
    [],
    [(7,54,3),(10,57,3),(13,59,6)],
    [(4,62,5),(9,59,3),(12,55,4)],
    [(0,57,4),(6,61,4),(11,64,5)],
]


def write_score():
    rng = np.random.default_rng(1957)
    drums, low, piano, lead, spring, duck = [np.zeros(FRAMES) for _ in range(6)]
    for bar, (root, voicing, bassline) in enumerate(CHANGES):
        def put(bus, slot, sound, gain, lag=0):
            # A loose late-sixteenth pocket at 90 bpm, with circular note tails.
            swing = .021 if slot%2 else .002 if slot%4 else 0
            i = ((16*bar + slot)*STEP + round(RATE*(lag+swing))) % FRAMES
            count = min(sound.size, FRAMES-i)
            bus[i:i+count] += sound[:count]*gain
            if count < sound.size:
                bus[:sound.size-count] += sound[count:]*gain

        bloom = 4 <= bar < 8
        thin = bar in (3,8,9)
        # The low line answers the drums and walks into the next chord.
        for i, slot in enumerate(bassline):
            gap = (bassline+[16])[i+1]-slot
            pitch = root
            if i and slot>=13:
                next_root = CHANGES[(bar+1)%12][0]
                pitch = next_root + (2 if root>next_root else -2)
            elif i and slot<10:
                pitch = root + (12 if root<37 and bar%2 else 7)
            elif i and slot==11:
                pitch = root-5 if root>35 else root+7
            length = min(gap-.21, (7 if thin else 5.1) if i==0 else 3.4)/6
            sound = pluck(pitch, length, -2 if i==0 and bar in (2,6,10) else 0)
            put(low, slot, sound, [.298,.196,.22,.145][i], .023 if not i else .016)

        # Thumb and two-finger voicings. Stagger the chord, then damp it.
        starts = [0,10] if bar%2 else [0,7,12]
        if thin: starts = [1,10] if bar==3 else [0,9]
        if bloom: starts = [0,6,11] if bar%2 else [0,5,10]
        for k, slot in enumerate(starts):
            chord = voicing[:]
            if k: chord = chord[1::2] if k==1 else chord[::2]
            if bar==11 and k: chord=[49,55,59,66]
            if (bar+k)%2: chord.reverse()
            for j, pitch in enumerate(chord):
                duration = (1.23 if k==0 else .56) * rng.uniform(.91,1.1)
                put(piano, slot, reed(pitch, duration, .76+.24*bloom),
                    (.079 if k else .102)*rng.uniform(.83,1.03), .008+j*.011)
        for i, (slot, note, length) in enumerate(LINE[bar]):
            level = (.164 if not i else .145) * (.91 if thin else 1)
            voice = tube(note, length/6+.31, 1.05+.21*bloom)
            put(lead, slot, voice, level * rng.uniform(.9,1.08), .006)
            # The first notes on the workbench and its return are double-struck.
            if (bar, i) in [(0,0), (0,2), (4,2), (7,1), (10,2)]:
                put(lead, slot, tube(note+12, .76, 1.31), .042, .018)
            if bloom and i==0:
                put(lead,slot,reed(note-12,.86,1),.058,.028)

        if bar in (1,3,7,9,11):
            put(drums, 14 if bar%4==3 else 6,
                pawl(.279, {1:76,3:73,7:69,9:71,11:73}[bar]), .049, .013)
        # A change of colour in the gaps, including a full bar without the tube.
        answer = {1:[(6,57,6)],2:[(10,59,10)],3:[(0,62,8),(8,61,9)],
                  5:[(0,57,8)],6:[(4,59,10)],7:[(4,64,12)],
                  8:[(0,71,7),(5,69,6),(9,67,8)],
                  9:[(0,66,11)],10:[(7,64,8)],11:[(0,62,8),(7,61,9)]}
        for start, pitch, length in answer.get(bar, []):
            put(spring, start, bowed(rng, pitch, length/6), .098 if thin else .066)

        # A brushed line and a muted floor knock, with no arena-like cymbals.
        tread = [[0,7,10],[0,6,11,14],[0,9,12],[0,9],
                 [0,3,8,11],[0,6,10],[0,7,10,15],[0,6,11],
                 [0],[0,10],[0,7,10],[0,8,13]][bar]
        for i, slot in enumerate(tread):
            put(drums,slot,foot(rng,57 if not i else 63),
                (.273 if i==0 else .185)*(.68 if thin else 1))
            t = time(.29)
            put(duck,slot,np.exp(-t/.086)*envelope(t,.006,.04),.18 if not i else .115)
        knocks = [8] if thin else [4,12]
        if bar==8: knocks=[]
        if bar==11: knocks=[4,12,14]
        for slot in knocks:
            level = .063 if slot==14 else .089 if thin else .112
            put(drums,slot,knock(rng,54 if slot==4 else 57),level,.022)
            put(drums,slot,brush(rng,.18),level*.27,.025)
        for slot in ([6,14] if thin else [2,6,10,14]):
            if bar==8 or (slot==14 and bar==11): continue
            put(drums,slot,brush(rng,.136 if slot!=14 else .19),
                rng.uniform(.018,.029), .009)
        if bloom or bar in (1,10):
            for slot in [3,9,15]:
                put(drums,slot,brush(rng,.07), .012, .007)
        if bar in (2,5,7,10):
            for slot, pitch in [(11,61),(13,57),(15,54)]:
                put(drums,slot,knock(rng,pitch),.045,.013)
        if bar in (3,7,11):
            t = time(.46)
            put(drums,13,air(rng,t,880,3010)*envelope(t,.34,.13),.011)

    # Slow tape return and the shorter reflections of a sheet-metal workshop.
    seconds = np.arange(FRAMES) / RATE
    echo = np.zeros_like(lead)
    for i, gain in [(3,.174),(6,.078),(9,.034)]:
        delay = i*STEP + RATE*.0012*osc(seconds*13/32)
        echo += gain*np.interp(np.arange(FRAMES)-delay, np.arange(FRAMES),
                              lead+.28*piano, period=FRAMES)
    echo = filtered(echo,185,1780,True)
    walls = room(rng, lead + piano + spring + .51*drums)
    melody = piano + lead + spring + echo + walls
    # A small swell through the bridge, air before the final answer.
    levels = [1.02,1,.99,.92,1.07,1.12,1.115,1.02,.82,.92,1.04,1.]
    gain = np.interp(np.arange(FRAMES), (np.arange(12)+.5)*16*STEP, levels, period=FRAMES)
    return gain*(drums + (1-duck)*(low+melody))


def master():
    x = filtered(write_score(), 34, 6300, True)
    x -= x.mean()
    # Find a gentle crossing just before the first tread. Preserve all tails.
    tail = x[-512:-36]
    seam = np.argmin(abs(tail[1:])+abs(tail[:-1])+8*abs(np.diff(tail)))
    x = np.roll(x, 511-seam)
    for edge in (x,x[::-1]):
        edge[:192] -= edge[0]*osc(np.linspace(.25,0,192))**2
        edge[:8] *= np.linspace(0,1,8)**2
    x = np.tanh(.247*x/rms(x))
    x *= min(10**(-17/20)/rms(x), 10**(-4.5/20)/np.max(abs(resample_poly(x,4,1))))
    return np.rint(32767*x).astype('<i2')


def render(path, check=False):
    pcm = master()
    if not check:
        with wave.open(str(path),'wb') as f:
            f.setparams((1,2,RATE,FRAMES,'NONE','not compressed'))
            f.writeframes(pcm.tobytes())
    with wave.open(str(path),'rb') as f:
        assert f.getparams()[:4]==(1,2,RATE,FRAMES)
        actual = np.frombuffer(f.readframes(FRAMES),'<i2')
    assert max(abs(actual.astype(int)-pcm))<=1, 'Score differs from generator'
    x = actual/32768.
    level = 20*np.log10(rms(x))
    peak = 20*np.log10(max(abs(resample_poly(x,4,1))))
    bars = 10*np.log10(np.mean(x.reshape(12,-1)**2,axis=1))
    similarity = np.max(abs(np.corrcoef(x.reshape(12,-1)) - np.eye(12)))
    print(f'{path} {len(x)/RATE:.2f}s, {path.stat().st_size} bytes, '
          f'{level:.1f} dBFS RMS, {peak:.1f} dBTP')
    print('Bar energy', bars.round(1))
    print('Greatest bar correlation', round(similarity,3))
    print('Seam PCM:',actual[-5:],actual[:5])
    assert len(x)==32*RATE and -18<level<-16.9 and peak<=-4.48
    assert x[0]==x[-1]==0 and max(abs(x[1]),abs(x[-2]))<.001
    assert abs(x.mean())<.001
    assert np.ptp(bars)<6 and similarity<.75


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('path',type=Path)
    p.add_argument('--check', action='store_true')
    args = p.parse_args()
    render(args.path, args.check)
