"""Original one-shot effects for the hidden freight lift. No external samples.

Run python3 tests/freight_audio.py [--check] with NumPy and SciPy. Reuses the
game's steel, impact and mastering functions. The build needs only the WAVs.
"""
import argparse
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

from arena_music import OUT, SR, bp, fade, freq, grid, osc, phase, place
from breaker_audio import decibels, master, metal, noise, rms, slam

CALL = (66, 74, 71)  # F#4, D5, B4. The horn replies an octave below.


def glow(t, center, width):
    return np.exp(-((t-center)/width)**2)


def echo(rng, y, tail, level):
    # Early returns off ironwork, followed by increasingly diffuse tunnel reflections.
    t = grid(tail)
    ir = noise(rng, t, 110, 2240)*np.exp(-6*t/tail)*fade(t, .068, .06)
    ir *= .53/np.linalg.norm(ir)
    for when, gain in [(.041, .41), (.079, -.29), (.128, .25), (.202, .18)]:
        ir[round(when*SR)] += gain
    return y + level*fftconvolve(bp(y, 80, 3110), ir)[:len(y)]


def hatch(rng):
    t = grid(1.35)
    y = np.zeros_like(t)
    # Release the pawl, stretch the braided cable, then catch the whole door.
    for when, hz, gain in [(0, 83, 1.2), (.38, 56, 1.83)]:
        place(y, when, slam(rng, hz, .125), gain)
        place(y, when+.008, metal(2.56*hz, .147), gain*.61)
        place(y, when+.025, metal(6.18*hz, .086), gain*.4)
    p = phase(183 + 232*t + 8*osc(21*t))
    y += glow(t, .276, .09)*(.23*osc(p+.23*osc(4.21*p)) + .12*osc(4.07*p))
    y += .16*noise(rng, t, 1610, 3970)*glow(t, .24, .12)*(.58+.42*osc(34*t))
    for i, when in enumerate([.115, .19, .251, .302, .344, .79, .871]):
        place(y, when, metal(615+29*i, .056), .42)
    y += .19*noise(rng, t, 871, 5940)*glow(t, .638, .219)*(.79+.21*osc(15*t))
    y += .12*noise(rng, t, 142, 860)*glow(t, .771, .26)
    place(y, .786, slam(rng, 118, .057), .54)
    return echo(rng, y, .58, .48)


def radio(rng):
    t = grid(1.05)
    # Heterodyne chirp, squelch, then a cracked ceramic transducer finds pitch.
    y = .23*noise(rng, t, 580, 4410)*(.21+glow(t, .058, .048)+glow(t, .902, .054))
    y += .21*osc(phase(431 + 1720*np.exp(-t/.051)))*glow(t, .06, .04)
    for when, length, midi in zip([.103, .282, .548], [.126, .194, .344], CALL):
        u = grid(length)
        p = phase(freq(midi)*(1-.093*np.exp(-u/.009)+.005*osc(13*u)))
        tone = osc(p+.134*osc(2*p))+.49*osc(2*p)+.21*osc(3.007*p)
        place(y, when, tone*fade(u, .009, .042)*np.exp(-u/.39), .92)
    y *= 1-.93*glow(t, .379, .014)-.88*glow(t, .787, .008)
    for when in [.051, .375, .391, .488, .793, .916]:
        u = grid(.028)
        place(y, when, noise(rng, u, 913, 4780)*fade(u, .0005, .022), .5)
    for when in [0, .095, .382, .793, .941]:
        place(y, when, metal(1420, .007), .58)
    return bp(y, 210, 3540)*fade(t, .001, .1)


def horn(rng, midi, length):
    # Detuned brass bells share a pressure line. Air loss
    # flattens the release and changes the ratio between fundamental and rasp.
    t = grid(length)
    air = fade(t, .065, min(.32, length*.33))**.45
    p = phase(freq(midi)*(1-.044*(1-air)+.003*osc(4.6*t)+.006*noise(rng, t, 7, 23)))
    y = .24*noise(rng, t, 240, 1710)
    breath = .069*noise(rng, t, 32, 290)
    for ratio, vol in [(1, 1), (.995, .4), (1.491, .56), (1.204, .33)]:
        q = ratio*p + breath*.18
        y += vol*(osc(q)+.54*osc(2*q)+air*(.37*osc(3*q)+.22*osc(5*q)+.19*osc(7*q)))
    return y*air*(1+breath)


def freight(rng):
    t = grid(6.9)
    # A generator coming up on B. Wheels swell in pairs as the train emerges.
    p = phase(freq(35)*(1-.24*np.exp(-t/.52)+.003*osc(3*t)))
    y = (.42*osc(p)+.2*osc(2*p)+.13*osc(3*p))*fade(t, .53, 2.89)
    y += .24*noise(rng, t, 51, 276)*glow(t, 2.97, 1.6)
    y += .086*noise(rng, t, 790, 4630)*glow(t, 2.14, .51)
    for when in [.09, .52, .93, 1.31, 1.68, 2.03, 2.38, 2.74, 3.14, 3.61, 4.21]:
        gain = .24+.69*glow(when, 2.78, 1.26)
        u = grid(.27)
        place(y, when+.04, noise(rng, u, 160, 1370)*fade(u, .021, .216), gain*.33)
        for delay, hz in [(0, 99), (.091, 143)]:
            place(y, when+delay, slam(rng, hz, .048), gain)
            place(y, when+delay, metal(3.86*hz, .061), gain*.57)
    for when, length, note in zip([.98, 1.43, 2.15], [.35, .53, 1.78], CALL):
        place(y, when, horn(rng, note-12, length), .71)
    # Headlamps hit the camera. A low drop, flange squeal, final coupler.
    place(y, 2.15, slam(rng, 48, .28), 1.47)
    q = phase(1156 - 131*t + 16*osc(8.5*t))
    y += .195*osc(q+.16*osc(1.38*q))*glow(t, 3.85, .39)
    y += .09*noise(rng, t, 1130, 3730)*glow(t, 3.96, .3)
    place(y, 4.31, slam(rng, 57, .15), 1.36)
    place(y, 4.334, metal(131, .26), .87)
    y += .175*noise(rng, t, 371, 3760)*glow(t, 4.59, .37)
    y += .045*noise(rng, t, 260, 1620)*glow(t, 5.58, .49)
    # Far along the line, three quiet taps return the call through the rails.
    for when, midi in zip([4.94, 5.23, 5.71], CALL):
        place(y, when, metal(freq(midi), .26), .33)
    return echo(rng, y, 1.83, .72)*fade(t, .026, .62)


def render(fn, seed, target, ceiling, check):
    path = OUT / (fn.__name__+'.wav')
    pcm = master(fn(np.random.default_rng(seed)), target, ceiling)
    # Remove any offset introduced by asymmetric soft saturation.
    dc_free = sosfilt(butter(2, 19, 'highpass', fs=SR, output='sos'), pcm)
    pcm = np.rint(dc_free*fade(grid(len(pcm)/SR), .0003, .012)).astype('<i2')
    if not check:
        with wave.open(str(path), 'wb') as f:
            f.setparams((1, 2, SR, len(pcm), 'NONE', 'not compressed'))
            f.writeframes(pcm.tobytes())
    with wave.open(str(path), 'rb') as f:
        assert f.getparams()[:4] == (1, 2, SR, len(pcm))
        actual = np.frombuffer(f.readframes(len(pcm)), '<i2')
    assert np.max(np.abs(actual.astype(int)-pcm)) <= 1, f'Stale {path.name}'
    y = actual/32768
    db = decibels(rms(y))
    peak = decibels(np.max(np.abs(resample_poly(y, 4, 1))))
    print(f'{path.name:12} {len(y)/SR:.2f}s   RMS {db:.1f} dBFS   peak {peak:.1f} dBTP')
    assert target-1.2 < db < target+.02 and peak <= ceiling+.03
    assert y[0] == y[-1] == 0 and abs(y.mean()) < .0001
    if fn is hatch:
        # Both stops remain distinct even under the cable and steam layers.
        level = lambda t: rms(y[round(t*SR):round((t+.06)*SR)])
        assert level(.38) > level(0) > 1.6*level(.21)
    else:
        # Check the actual notes in the PCM after saturation and reflections.
        times = [.12, .299, .565] if fn is radio else [1.06, 1.52, 2.32]
        for t, note in zip(times, CALL):
            part = y[round(t*SR):round((t+.1)*SR)]
            peak_hz = np.argmax(abs(np.fft.rfft(part*np.hanning(len(part)), SR)))
            assert abs(peak_hz-freq(note if fn is radio else note-12)) < 4


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='only verify existing audio')
    args = parser.parse_args()
    for recipe in [(hatch, 2541, -19.5, -5.5), (radio, 2542, -21.5, -7.5),
                   (freight, 2543, -21, -5.5)]:
        render(*recipe, args.check)
