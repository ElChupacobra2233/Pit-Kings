"""Score native captures with the original music and exact queued game cues."""
import argparse
import json
from math import gcd
from pathlib import Path
import wave

import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import resample_poly

RATE = 48000


def read(path):
    with wave.open(str(path), "rb") as file:
        assert (file.getsampwidth(), file.getnchannels()) == (2, 1), path
        pcm = np.frombuffer(file.readframes(file.getnframes()), "<i2") / 32768
        rate = file.getframerate()
    common = gcd(RATE, rate)
    return resample_poly(pcm, RATE // common, rate // common)


def score(audio):
    # Repeat the four-bar answer, then two F-sharp minor bars of the pit
    # break. Rejoin the final lift just as we enter the fighter roster.
    theme = read(audio / "arena.wav")
    bar = int(1.6 * RATE)
    assert len(theme) == 20 * bar
    blend = RATE // 50
    ramp = np.linspace(0, 1, blend)
    music = theme[:12 * bar].copy()
    for first, last in [(8, 14), (12, 20)]:
        start = first * bar
        music[-blend:] *= 1 - ramp
        music[-blend:] += theme[start-blend:start] * ramp
        music = np.concatenate((music, theme[start:last * bar]))
    return music


def mix(audio, edit):
    freight = edit.get("freight", False)
    roll_call = edit.get("roll_call", False)
    last_freight = edit.get("last_freight", False)
    if last_freight:
        # A complete pass of Black Ledger and four bars in 6/8 at dawn.
        main = read(audio / "terminus.wav").copy()
        main[-RATE//3:] *= np.linspace(1, 0, RATE//3)
        sunrise = read(audio / "daybreak.wav")[:36*RATE//5]
        music = np.concatenate((main, sunrise))
    elif roll_call:
        # Window Lights is exactly twelve bars. Keep its complete train pass.
        music = read(audio / "platform.wav")
    elif freight:
        # Let the radio, coupler and answering horn carry the reveal.
        # Bring back the arena at bar seven, in time for the pit broadcast.
        bar = int(1.6 * RATE)
        intro = read(audio / "workbench.wav").copy()
        intro[:12*RATE] *= .83
        intro[22*RATE:24*RATE] *= np.linspace(1, .12, 2*RATE)
        intro[24*RATE:31*RATE] *= .12
        intro[31*RATE:] *= np.linspace(.12, 0, RATE)
        fight = read(audio / "arena.wav")[6*bar:].copy()
        fight[:RATE//5] *= np.linspace(0, 1, RATE//5)
        music = np.concatenate((intro, fight))
    else:
        music = score(audio)
    events = edit["events"]
    assert len(music) * edit["fps"] == edit["frames"] * RATE
    names = [row[1] for row in events]
    required = ("radio", "hatch", "freight", "champ", "sever", "crash") if freight else (
        "jackpot", "sever", "champ", "weld", "sell", "crash")
    if roll_call:
        required = ("train", "roll0", "win", "roll5", "homesix", "radio")
        assert [names.count(cue) for cue in ("cut", "pulse", "bank", "homesix")] == [9, 3, 9, 1]
        assert [(f, key) for f, key, _, _ in events if key in required] == [
            (0, "train"), (150, "roll0"), (425, "win"), (525, "roll5"),
            (675, "homesix"), (675, "roll5"), (762, "radio")]
    if last_freight:
        required = ("lfplate", "lfram", "lfsiphon", "lfpress", "champ",
                    "sever", "crash", "lfunseal", "lfclasp")
        assert names.count("crash") == 3 and names.count("champ") == 1
        assert [f for f, k, _, _ in events if k=="lfunseal"] == [1440]
        assert [f for f, k, _, _ in events if k=="lfclasp"] in ([1493], [1494])
    for cue in required:
        assert cue in names, f"No {cue} event in native capture"

    # Center the music and place a few impacts near their on-screen sources.
    pans = {"guard": -.18, "sever": .28, "crash": .22, "weld": -.22,
            "smash": .10, "step": -.28, "sell": .18}
    # Several bank tones can coincide with the chain bonus on the same tick.
    # Leave the strongest transients for the heavy hit and the flying joint.
    trim = {"bell": -3.5, "bank": -3, "jackpot": -1.5, "sever": 1}
    if roll_call:
        pans.update(train=-.14, roll0=.18, roll5=.17, radio=.22)
        trim.update(train=-5, sell=-8, toggle=-3, roll0=5, roll5=3, radio=4,
                    win=-2, homesix=1.5, cut=-3.5, pulse=-3, hit=0, bank=-4.5)
    if last_freight:
        trim.update(toggle=-8, radio=-3, punch=-1, smash=-2, lfclasp=3, lfunseal=4)
        pans.update(lfclasp=-.04, lfunseal=-.21, lfplate=.22, lfram=.21, lfsiphon=.12, lfpress=.18)
    cues = {name: read(audio / f"{name}.wav") for name in set(names)}
    effects = np.zeros((len(music), 2))
    duck = np.ones(len(music))
    for frame, name, pitch, db in events:
        start = round(frame * RATE / edit["fps"])
        clip = cues[name]
        if pitch != 1:
            clip = np.interp(np.arange(0, len(clip)-1, pitch), np.arange(len(clip)), clip)
        if not last_freight and name == "sever" and frame < 50 * 12:
            # The first break shows 0.4 s in half speed. Delay the recorded
            # floor bounce to match, retaining the original sharp impact.
            split = round(.44 * RATE)
            clip = np.concatenate((clip[:split], np.zeros(round(.4 * RATE)), clip[split:]))
        end = min(len(music), start + len(clip))
        cue = clip[:end-start] * 10 ** ((db + 4 + trim.get(name, 0)) / 20)
        pan = pans.get(name, 0)
        if roll_call:
            if name in ("pulse", "bank"):
                pan = -.17 if frame < 350 or 600 <= frame < 665 else .23
            if name == "roll5" and frame == 675:
                cue *= .49  # Leave room for the six-note homecoming.
            if name in ("roll0", "roll5", "win", "homesix", "radio"):
                # Make space before the first transient, release after the phrase.
                a, b = start - RATE // 16, end + RATE // 3
                curve = np.interp(np.arange(a, b), [a, start, end - RATE // 12, b],
                                  [1, .55, .55, 1])
                duck[a:b] = np.minimum(duck[a:b], curve)
        effects[start:end] += cue[:, None] * np.sqrt([1-pan, 1+pan])
        if name in ("jackpot", "champ", "sever", "crash", "smash", "weld", "lfram", "lfpress", "lfsiphon", "lfunseal", "lfclasp"):
            length = min(end-start, RATE)
            envelope = 1 - .34 * np.exp(-np.arange(length) / (.29 * RATE))
            duck[start:start+length] = np.minimum(duck[start:start+length], envelope)

    mix = effects + (music * .76 * duck)[:, None]
    mix[:480] *= np.linspace(0, 1, 480)[:, None]
    mix[-19200:] *= np.linspace(1, 0, 19200)[:, None]
    # A shared, short lookahead preserves stereo placement. Leave AAC headroom.
    peak = maximum_filter1d(np.max(np.abs(mix), axis=1), RATE // 16)
    gain = uniform_filter1d(np.minimum(1.1, .78 / np.maximum(peak, .01)), RATE // 32)
    mix *= gain[:, None]
    true_peak = np.max(np.abs(resample_poly(mix, 4, 1, axis=0)))
    mix *= min(1, .84 / true_peak)
    assert np.isfinite(mix).all() and np.max(np.abs(mix)) < 1
    return np.rint(mix * 32767).astype("<i2")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio", type=Path)
    parser.add_argument("edit", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    edit = json.loads(args.edit.read_text())
    pcm = mix(args.audio, edit)
    with wave.open(str(args.output), "wb") as file:
        file.setparams((2, 2, RATE, len(pcm), "NONE", "not compressed"))
        file.writeframes(pcm.tobytes())
    print(f"Mixed {len(edit['events'])} native cues across {len(pcm)/RATE:.1f} seconds")


if __name__ == "__main__":
    main()
