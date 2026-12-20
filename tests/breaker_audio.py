"""Original Pit Kings sever, repair and knockout cues. No samples or soundfonts.

Run python3 tests/breaker_audio.py to regenerate, or append --check to verify
the existing mono PCM files without writing them. Requires NumPy and SciPy.
"""

import argparse
import wave

import numpy as np
from scipy.signal import resample_poly

from arena_music import OUT, SR, bp, fade, freq, grid, osc, phase, place


def noise(rng, t, low, high):
    raw = bp(rng.standard_normal(t.size), low, high)
    return raw / raw.std()


def metal(hz, decay):
    """Loose metal ringing in several inharmonic modes, with a split first mode."""
    t = grid(5 * decay)
    out = np.zeros_like(t)
    for ratio, level, lifetime in [(1, 1, 1), (1.018, .46, .83), (2.37, .53, .53),
                                   (4.83, .42, .36), (7.08, .19, .27)]:
        if ratio * hz < 8520:
            p = hz * ratio * (t + .0002 * (1 - np.exp(-t/.006)))
            out += level * osc(p) * np.exp(-t / (decay * lifetime))
    return out * fade(t, .00046, .014)


def slam(rng, hz, decay):
    """Short hard contact followed by a pitch drop as the frame takes the load."""
    t = grid(5 * decay)
    p = phase(hz + 330*np.exp(-t/.005) + 61*np.exp(-t/.038))
    hit = .64 * noise(rng, t, 730, 5030) * np.exp(-t/.01)
    hit += .32 * noise(rng, t, 135, 720) * np.exp(-t/(.7*decay))
    hit += (osc(p) + .38*osc(1.99*p) + .17*osc(3.01*p)) * np.exp(-t/decay)
    return hit * fade(t, .00032, .025)


def sever(rng):
    t = grid(.75)
    # The shoulder takes the hit. Bolts snap in quick succession under tension.
    y = np.zeros_like(t)
    place(y, 0, slam(rng, 73, .113), 1.54)
    place(y, .003, metal(352, .092), .85)
    for i, when in enumerate([.007, .026, .042, .053, .057]):
        place(y, when, metal(615 + 163*i, .029), .5 + i*.065)
    # Buckling metal, residual current in the cable and the air hose venting.
    pitch = phase(510 + 1730*np.exp(-t/.068) + 94*osc(50*t))
    y += .53 * osc(pitch + .18*osc(1.68*pitch)) * np.exp(-((t-.102)/.061)**2)
    y += .32 * noise(rng, t, 1610, 7160) * np.exp(-((t-.103)/.092)**2)
    for when in [.08, .097, .121, .158, .198, .219, .289]:
        place(y, when, metal(rng.uniform(1300, 3000), .009), .42)
    # Floor contact is timed from the animation impact, then two smaller skips.
    for when, gain in [(.49, .83), (.603, .36), (.662, .16)]:
        place(y, when, slam(rng, 124, .044), gain)
        place(y, when, metal(352, .083), gain)
        place(y, when+.004, metal(987, .069), .72*gain)
    return y


def weld(rng):
    t = grid(.55)
    # Strike the electrode, hesitate, then pull a steady bead with scattered pops.
    y = np.zeros_like(t)
    place(y, 0, slam(rng, 168, .036), .83)
    place(y, .006, metal(665, .044), .69)
    gate = np.exp(-((t-.029)/.018)**2) + np.exp(-((t-.187)/.115)**8)
    p = phase(119 + 51*t + 1.8*osc(9*t))
    y += .32 * gate * (osc(p) + .66*osc(2*p) + .36*osc(5*p))
    y += .18 * gate * noise(rng, t, 655, 5820) * (.82 + .38*osc(p*2))
    for when in rng.uniform(.074, .307, 47):
        z = grid(.013)
        spark = noise(rng, z, 1850, 7870) * np.exp(-z/.0018)
        place(y, when, spark*fade(z, .00012, .004), rng.uniform(.28, .69))
    # Clamp snaps shut. An ascending D major figure ties into the garage cues.
    place(y, .309, slam(rng, 98, .053), 1.07)
    for when, midi, gain in [(.308, 62, .79), (.348, 69, .54), (.391, 78, .42)]:
        place(y, when, metal(freq(midi), .069), gain)
    return y


def crash(rng):
    t = grid(.70)
    y = np.zeros_like(t)
    # Torso, wheel housing and head land at different times. A low floor mode
    # and a midrange buckling panel carry the weight on headphones and phones.
    place(y, 0, slam(rng, 47, .175), 1.89)
    place(y, .015, metal(134, .17), .95)
    place(y, .039, slam(rng, 79, .093), 1.16)
    place(y, .125, slam(rng, 64, .079), 1.08)
    place(y, .139, metal(312, .116), .68)
    y += .62 * noise(rng, t, 142, 1020) * np.exp(-t/.127)
    y += .27 * noise(rng, t, 1650, 7100) * np.exp(-t/.091)
    p = phase(142 + 221*np.exp(-t/.168) + 17*osc(19*t))
    y += .41 * osc(p + .23*osc(p*1.49)) * np.exp(-((t-.185)/.125)**2)
    # A last handful of rivets and washers skip over the plate.
    for i, when in enumerate([.042, .073, .113, .188, .251, .321, .378, .424, .461, .491]):
        place(y, when, metal(rng.uniform(481, 1820), .058), .55 * .852**i)
    return y


def rms(y):
    return np.sqrt(np.mean(y*y))


def decibels(level):
    return 20 * np.log10(max(level, 1e-12))


def master(y, target, ceiling):
    # Three early reflections from the iron walls, without wrapping the tail.
    dry = bp(y, 220, 3970)
    for dt, gain in [(.023, .135), (.048, .084), (.082, .066)]:
        place(y, dt, dry, gain)
    # Oversampled soft saturation keeps the attack present without hard clipping.
    y = resample_poly(bp(y, 38, 8930), 4, 1)
    y = resample_poly(np.tanh(y*.268/rms(y)), 1, 4)
    y *= fade(grid(len(y)/SR), .0005, .022)
    y *= min(10**(target/20)/rms(y), 10**(ceiling/20)/max(abs(resample_poly(y, 4, 1))))
    return np.rint(y * 32767).astype('<i2')


def render(fn, seed, target, ceiling, check):
    path = OUT / (fn.__name__ + '.wav')
    pcm = master(fn(np.random.default_rng(seed)), target, ceiling)
    if not check:
        with wave.open(str(path), 'wb') as f:
            f.setparams((1, 2, SR, len(pcm), 'NONE', 'not compressed'))
            f.writeframes(pcm.tobytes())
    with wave.open(str(path), 'rb') as f:
        assert f.getparams()[:4] == (1, 2, SR, len(pcm))
        actual = np.frombuffer(f.readframes(len(pcm)), '<i2')
    # Permit a one-bit rounding difference between floating-point libraries.
    assert max(abs(pcm.astype(int) - actual)) <= 1, f'{path.name} differs from recipe'
    y = actual / 32768
    peak = decibels(max(abs(resample_poly(y, 4, 1))))
    level = decibels(rms(y))
    print(f'{path.name:10} {len(y)/SR:.3f} s   RMS {level:.1f} dBFS   peak {peak:.1f} dBTP')
    assert target-1.2 < level < target+.02 and peak <= ceiling+.03
    assert y[0] == y[-1] == 0 and abs(y.mean()) < .0015
    assert rms(y[:round(SR*.008)]) > .06, 'late contact'
    if fn is sever:
        before = rms(y[round(.412*SR):round(.485*SR)])
        bounce = rms(y[round(.49*SR):round(.533*SR)])
        assert bounce > max(.06, 4*before), 'missing or mistimed bounce'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='verify without writing')
    args = parser.parse_args()
    for recipe in [(sever, 59111, -18.5, -5.5), (weld, 59112, -21, -7),
                   (crash, 59113, -18, -5)]:
        render(*recipe, args.check)
