"""Regenerate the eight original Cut for Parts effects with Python, numpy, scipy.

No external samples or soundfonts are used. All waveforms are mono signed 16-bit
little-endian PCM at 24 kHz. Run from any working directory.
"""

import math
from pathlib import Path
import wave

import numpy as np
from scipy.signal import butter, sosfilt, resample_poly


OUT = Path(__file__).resolve().parents[1] / "CutForParts" / "audio"
SR = 24_000
TAU = 2 * math.pi
rng = np.random.default_rng(1307)


def timeline(seconds):
    return np.arange(round(seconds * SR)) / SR


def e(t, attack, decay):
    """Quick attack with a ringing tail. Both parameters in seconds."""
    return (1 - np.exp(-t / attack)) * np.exp(-t / decay)


def note(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def dust(t, lo, hi):
    shape = butter(2, [lo, hi], btype="bandpass", fs=SR, output="sos")
    n = sosfilt(shape, rng.standard_normal(len(t)))
    return n / (n.std() + 1e-12)


def ph(f):
    return TAU / SR * np.cumsum(f)


def place(mix, start, signal, gain=1):
    i = round(start * SR)
    n = min(len(mix) - i, len(signal))
    mix[i:i+n] += signal[:n] * gain


def shell(f, ring=.046, brightness=1):
    """Inharmonic modes of a small hollow metal part, with a mallet tap."""
    t = timeline(6 * ring)
    y = np.zeros_like(t)
    for ratio, a, sustain in ((1, 1, 1), (1.011, .32, .58), (2.68, .4, .65),
                              (4.26, .29, .38), (6.14, .14, .23)):
        if f * ratio < 8100:
            y += (a * (brightness if ratio > 1.1 else 1) *
                  np.sin(TAU * f * ratio * t) * e(t, .00052, ring * sustain))
    return y + .24 * dust(t, 1200, 5600) * e(t, .0003, .004)


def mallet(f, length=.118):
    t = timeline(length)
    return (np.sin(ph(f * (1 + 2.05 * np.exp(-t / .009)))) * e(t, .0015, .027)
            + .48 * dust(t, 210, 1750) * e(t, .0008, .009))


def bell(f, length, shape=.8):
    """A short FM pluck with a clean, organ-like body and fading upper partials."""
    t = timeline(length)
    p = TAU * t * f
    amt = shape * np.exp(-t / .045)
    y = np.sin(p + amt * np.sin(2 * p)) + .23 * np.sin(2.003 * p)
    y += .17 * np.sin(3.002 * p) * np.exp(-t / .076)
    return y * e(t, .0021, length * .50) * np.minimum(1, (length - t) / .032)


def cut():
    t = timeline(.338)
    # A shear blade travels up to the jaw, releases and throws bright sparks.
    y = dust(t, 700, 6900) * .48 * np.exp(-((t - .046) / .025) ** 2)
    y += .34 * np.sin(ph(640 + 1460 * np.exp(-((t - .040) / .028)**2))) * e(t, .008, .051)
    place(y, .043, mallet(110), 1.48)
    place(y, .048, shell(335, .060), .81)
    place(y, .058, shell(507, .053), .53)
    place(y, .057, dust(t, 1600, 6900) * e(t, .0008, .047), .32)
    for i, start in enumerate((.086, .093, .124, .147, .154, .182, .217, .246)):
        place(y, start, shell(rng.uniform(1580, 3500), rng.uniform(.004, .011)),
              .41 - i * .039)
    return y


def pulse():
    t = timeline(.612)
    # Magnetic field builds, then snaps a heavy part sideways.
    f = 145 + 1110 * (1 - np.exp(-t / .112)) ** 2
    p = ph(f)
    vibrato = np.sin(TAU * 17 * t)
    field = (np.sin(p + .87 * np.sin(p * 1.49)) + .48 * np.sin(p * .501))
    y = field * (.91 + .09 * vibrato) * e(t, .07, .135)
    y += .28 * dust(t, 420, 4400) * e(t, .067, .108)
    place(y, .008, mallet(132), .74)
    place(y, .140, mallet(72), 1.05)
    p = ph(196 + 1100 * np.exp(-t / .057))
    zap = .85 * np.sin(p + .30 * np.sin(p * 2.01)) + .37 * np.sin(2.012 * p)
    place(y, .141, zap * e(t, .002, .089), .88)
    for i in range(4):
        place(y, .166 + .067 * i, bell(note(79), .188, .45), .34 * .55 ** i)
    return y


def hit():
    t = timeline(.135)
    y = np.zeros_like(t)
    place(y, 0, mallet(188), .87)
    place(y, .001, shell(note(74), .024), .92)
    place(y, .004, shell(1485, .019), .27)
    return y


def bank():
    y = np.zeros_like(timeline(.485))
    # D-major arpeggio with a lighter coin skipping on the rim.
    for i, pitch in enumerate((74, 78, 81, 86)):
        place(y, .064 * i, bell(note(pitch), .18 if i < 3 else .293), .79)
    place(y, .001, mallet(153), .49)
    for i, start in enumerate((.004, .095, .152, .193)):
        place(y, start, shell(2130 - i * 56, .019), .51 * .79 ** i)
    place(y, .194, bell(note(74), .276), .31)
    return y


def crunch():
    t = timeline(.389)
    # Two toothed rollers slow under load. Break into decreasing fragments.
    conveyor = ph(22 - 14 * t)
    env = e(t, .006, .147) * (.45 + .55 * np.maximum(0, np.sin(conveyor)))
    y = dust(t, 130, 1890) * env + .83 * np.sin(ph(165 - 265 * t)) * env
    for i, start in enumerate((0, .033, .067, .108, .149, .196, .248, .315)):
        place(y, start, mallet(125 - i * 7), 1.22 - .107 * i)
        place(y, start + .002, shell(384 - 25 * i, .019), .52 - .052 * i)
        place(y, start, dust(t, 1670, 4810) * e(t, .0005, .012), .53 - .057 * i)
    return y


def toggle():
    y = np.zeros_like(timeline(.076))
    place(y, .001, shell(1077, .006, .42), .42)
    place(y, .002, mallet(240), .45)
    place(y, .021, shell(572, .009, .33), .68)
    return y


def win():
    t = timeline(1.25)
    y = np.zeros_like(t)
    # Pickup figure, syncopated chord and answer. Same key as the coin chime.
    for i, (m, start, dur) in enumerate(((69, 0, .135), (74, .102, .178),
                                          (78, .201, .204), (81, .316, .242),
                                          (78, .515, .149), (83, .615, .165),
                                          (86, .731, .51))):
        place(y, start, bell(note(m), dur, .59), .86)
        place(y, start + .058, bell(note(m), dur, .42), .115)
        if i in (1, 3, 6):
            place(y, start, shell(2450, .021, .52), .196)
    for m, start, dur in ((50, .0, .277), (54, .30, .20), (55, .51, .19), (50, .729, .49)):
        place(y, start, bell(note(m), dur, .82), .71)
        place(y, start, mallet(93), .43)
    for m in (62, 66, 69):
        place(y, .733, bell(note(m), .465, .32), .29)
    return y


def miss():
    t = timeline(.712)
    y = np.zeros_like(t)
    for i, m in enumerate((69, 65, 62, 57)):
        start = (0, .120, .239, .357)[i]
        dur = .15 if i < 3 else .345
        place(y, start, bell(note(m), dur, .15), .74)
        place(y, start, bell(note(m - 12), dur, .53), .52)
        place(y, start, mallet(88), .19)
    place(y, .403, shell(253, .058, .21), .16)
    return y


def render(make, target_rms_db, peak_db):
    s = make()
    s = sosfilt(butter(2, 50, btype="highpass", fs=SR, output="sos"), s)
    t = np.arange(len(s)) / SR
    s *= np.minimum(1, t / .0008) * np.minimum(1, t[::-1] / .013)
    # Round the transient tips and leave headroom for sound effects layering.
    s = np.tanh(.18 * s / np.sqrt(np.mean(s ** 2)))
    rms = np.sqrt(np.mean(s ** 2))
    s *= min(10 ** (target_rms_db / 20) / rms,
             10 ** (peak_db / 20) / max(abs(resample_poly(s, 4, 1))))
    data = np.round(s * 32767).astype('<i2')
    path = OUT / (make.__name__ + ".wav")
    with wave.open(str(path), "wb") as stream:
        stream.setparams((1, 2, SR, len(data), 'NONE', 'not compressed'))
        stream.writeframes(data.tobytes())
    with wave.open(str(path), "rb") as stream:
        assert stream.getparams()[:4] == (1, 2, SR, len(data))
        v = np.frombuffer(stream.readframes(len(data)), dtype='<i2') / 32768
    true_peak = np.max(abs(resample_poly(v, 4, 1)))
    assert v[0] == v[-1] == 0 and true_peak < .76 and abs(v.mean()) < .002
    print(f'{path.name:11} {path.stat().st_size:6d} bytes  {len(v)/SR:.3f}s  '
          f'RMS {10*math.log10(np.mean(v*v)):5.1f} dBFS   '
          f'4x peak {20*math.log10(true_peak):5.1f} dBTP')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for recipe in ((cut, -18, -3), (pulse, -19, -4), (hit, -23, -7),
                   (bank, -19, -5), (crunch, -18, -4), (toggle, -25, -9),
                   (win, -18, -5), (miss, -21, -6)):
        render(*recipe)
