"""Clocking In. Original 120 bpm sorter theme, conveyor stem and seven cues.

Run python3 tests/line_audio.py [--check] with NumPy and SciPy. Neither is
required at runtime. Re-encode the two lossless web copies after a change:
    for key in linefloor linebeat; do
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
from workbench_music import brush, filtered, foot, knock, pawl, reed, room, tube


def bellows(rng, note, length, lift=0):
    """A slightly leaky reed driven by a pneumatic valve, with a scooped attack."""
    t = grid(length)
    air = fade(t, min(.031, length/5), min(.109, length*.42))
    bend = .0036*osc(5.78*t) - lift*np.exp(-t/.031)
    p = phase(freq(note)*(1 + bend))
    y = osc(p) + .31*osc(1.997*p+.22) + .23*osc(3.01*p) + .092*osc(5.002*p)
    y += .25*osc(p*1.005+.08) + .082*noise(rng,t,1100,2090)*np.exp(-t/.07)
    y += .099*osc(4*p)*np.exp(-t/.088)
    return y*air*(.84+.16*air)*(.83+.17*np.exp(-t/.26))


def upright(note, length):
    """Short plucked upright. A light fret slap and a stiff upper string."""
    t = grid(length)
    p = phase(freq(note)*(1+.064*np.exp(-t/.019)))
    y = osc(p)+.47*osc(p*2.003)+.18*osc(p*3.009)+.081*osc(p*4.022)
    y += .4*osc(p*6.07)*np.exp(-t/.026)
    return y*fade(t,.004,min(.086,length*.49))*np.exp(-t/.486)


def pad(pitch, length):
    t = grid(length)
    p = freq(pitch)*t
    y = osc(.997*p) + .57*osc(p*1.004+.22) + .19*osc(2.003*p)
    return y*fade(t, .071, .147)*(.9+.1*osc(5.8*t))


# Each bar is two seconds. Brass and steel trade the lead. The first three
# notes quote the freight call, and bar four answers with Iron Valley's F# A B.
# Bass, chord, (sixteenth slot, pitch, duration in sixteenths).
BARS = [
    (35,[50,54,57,61],[(0,66,2),(3,74,2),(6,71,4),(11,69,2),(14,66,3)]),
    (40,[50,55,59,62],[(3,64,2),(6,67,3),(10,66,2),(12,64,3)]),
    (33,[49,55,59,64],[(2,61,2),(5,64,3),(9,69,6)]),
    (38,[49,54,57,62],[(3,66,2),(6,69,2),(8,71,4)]),
    (31,[47,54,59,62],[(0,74,3),(5,71,2),(7,69,2),(10,67,6)]),
    (30,[49,52,57,61],[(4,66,2),(6,69,2),(12,73,3),(15,76,2)]),
    (40,[50,55,59,62],[(2,74,3),(6,71,2),(9,69,2),(11,67,5)]),
    (33,[50,55,59,64],[(1,64,3),(6,61,3),(10,57,5)]),
    (38,[54,57,59,64],[]),
    (42,[49,52,57,61],[(3,54,2),(6,57,3),(11,61,4)]),
    (31,[47,54,59,62],[(0,59,3),(4,62,2),(7,66,3),(10,69,4)]),
    (37,[52,55,57,59],[(1,67,4),(6,64,2),(8,61,3),(14,64,2)]),
]


def hit(bus, slot, wave, gain, late=0):
    # Swung sixteenths. Wrap the tails on both layers against the same clock.
    swing = .022 if slot%2 else .009 if slot%4 else 0
    place(bus, slot/8+swing+late, wave, gain, True)


def linefloor(rng):
    floor,keys,lead,counter = [np.zeros(SR*24) for _ in range(4)]
    for bar, (root, chord, notes) in enumerate(BARS):
        start = bar*16
        sparse = bar in (3,8,9)
        # The walking bass leads each change by a semitone or a step.
        nxt = BARS[(bar+1)%12][0]
        walk = [(0,root,.437), (6,root+7,.185), (8,root,.327), (14,nxt+1,.204)]
        if bar%2: walk = [(0,root,.544), (7,root+5,.22), (10,root,.34), (15,nxt-1,.14)]
        if sparse: walk = [(0,root,.717),(10,root+7,.42)]
        for slot,pitch,length in walk:
            hit(floor,start+slot,upright(pitch,length),.318 if slot==0 else .227,.01)
        for slot in ([0] if sparse else [0,10] if bar%2 else [0,7,14]):
            hit(floor,start+slot,foot(rng,59 if not slot else 69),.22 if not slot else .115)
        for slot in ([12] if sparse else [4,12]):
            hit(floor,start+slot,knock(rng,57 if slot==4 else 54),.087,.014)
            hit(floor,start+slot,brush(rng,.126),.026,.015)
        # The minute hand travels through a bar, catching once at the join.
        for slot in ([2,10] if sparse else [2,6,10,14]):
            hit(floor,start+slot,metal(961 if slot%8==2 else 1394,.022),.024)
        # The offbeat comp grows from single damped notes into a warm bed.
        for slot in ([2,11] if sparse else [2,6,12] if bar%2 else [0,6,11]):
            for j,note in enumerate(chord if slot<=2 else chord[1::2]):
                tone = reed(note,.47 if slot<=2 else .308,.54)
                hit(keys,start+slot,tone,.083*rng.uniform(.85,1.08),j*.007)
        if 4<=bar<=8:
            for note in chord[1:]: hit(keys,start,pad(note,2.15),.045)
        for i,(slot,note,n) in enumerate(notes):
            if bar in (1,2,5,7,9,10): voice=tube(note,n/8+.22,1.24)
            else: voice=bellows(rng,note,n/8+.039,.043 if i==0 else .012)
            hit(lead,start+slot,voice,.153 if i==0 else .134,.011)
        if bar in (2,4,6,8,11):
            # One bar is just bass, piano and the clock in Tin's chest.
            for slot,note in zip([3,7,10],chord[1:]):
                hit(counter,start+slot,tube(note+12,.33),.079 if bar==8 else .043)
        if bar in (3,7,8,11):
            hit(counter,start+12,pawl(.327,71 if bar%2 else 78),.04,.025)
    delay = filtered(np.roll(lead+.21*keys,round(.375*SR)),158,1530,True)
    wet = room(rng,lead+keys+counter)
    return floor+keys+lead+counter+.14*delay+.8*wet


def linebeat(rng):
    """Four additive bars. The belt and the gear train stay phase-locked."""
    y = np.zeros(8*SR)
    for bar in range(4):
        base = 16*bar
        for slot in [1,3,6,9,11,14]:
            gain = .034 if slot in (6,14) else .018
            hit(y,base+slot,brush(rng,.071 if slot%2 else .145),gain,.002)
        # A drive chain slides over the rollers before the press hits.
        for slot in ([6] if bar%2 else [2,10]):
            u=grid(.308)
            clank=noise(rng,u,780,2410)*(.72+.28*osc(43*u))
            clank+=.51*osc(phase(176+220*u)+.093*osc(382*u))
            hit(y,base+slot,clank*fade(u,.245,.06),.03 if slot==2 else .025,.003)
        # A split axle, the brake on two and four, and a staggered ratchet.
        for slot in ([0,3,8,10] if bar%2 else [0,6,8,14]):
            hit(y,base+slot,foot(rng,93 if slot%4 else 77),.158,.019)
            hit(y,base+slot,metal(387+slot,.043),.072,.018)
        for slot in [4,12]:
            hit(y,base+slot,knock(rng,62),.117,.013)
            hit(y,base+slot,metal(696 if slot==12 else 522,.048),.114,.01)
            hit(y,base+slot,brush(rng,.167),.048,.017)
        for slot,note in zip([2,7,11,15],[66,62,59,57]):
            if bar==2 and slot>7: continue
            hit(y,base+slot,metal(freq(note),.058),.067 if slot%2 else .113)
        if bar in (1,3): hit(y,base+13,pawl(.276,74),.076)
    return y+.5*room(rng,y)


def paddle(rng, coil):
    t=grid(.155)
    p=phase((284+587*t) if coil else (253-495*t))
    y=.17*osc(p+.16*osc(p*2.09))*fade(t,.009,.087)
    y+=.22*noise(rng,t,830,4660)*np.exp(-((t-.039)/.019)**2)
    place(y,0,slam(rng,157,.027),.71)
    place(y,.001,metal(1450,.014),.71)
    place(y,.049,metal(783 if coil else 364,.032),.93)
    place(y,.064,metal(1271 if coil else 587,.018),.68)
    return y


def dropplate(rng):
    t=grid(.236)
    y=.27*noise(rng,t,935,5320)*fade(t,.0008,.226)*np.exp(-t/.078)
    place(y,0,slam(rng,69,.064),1.12)
    for i,when in enumerate([.003,.028,.046,.12]):
        place(y,when,metal(258-7*i,.066),.78*.71**i)
        place(y,when+.004,metal(1260+32*i,.039),.63*.75**i)
    return y


def dropcoil(rng):
    t=grid(.276)
    p=phase(494+52*np.exp(-t/.079)+9*osc(17*t))
    y=.18*osc(p+.056*osc(1.45*p))*fade(t,.003,.201)
    y+=.12*noise(rng,t,580,2710)*fade(t,.014,.244)*(.74+.26*osc(24*t))
    place(y,0,slam(rng,138,.046),1)
    place(y,.004,metal(1441,.048),.49)
    place(y,.071,slam(rng,185,.021),.54)
    for i,when in enumerate([.002,.063,.109,.142,.169]):
        place(y,when,metal(733+14*i,.041),.72*.8**i)
    return y


def binfull(rng):
    t=grid(.216)
    y=.41*osc(phase(221-468*t))*fade(t,.004,.113)
    for when in [0,.083]: place(y,when,slam(rng,137,.027),.87)
    return y


def stamp(rng):
    t=grid(.611)
    y=.16*noise(rng,t,342,3520)*np.exp(-((t-.143)/.071)**2)
    place(y,0,slam(rng,121,.049),.93)
    place(y,.116,slam(rng,72,.095),1.34)
    place(y,.134,metal(1570,.054),.61)
    for i,note in enumerate([59,66,71,74]):
        place(y,.117+.057*i,metal(freq(note),.116),.86-.113*i)
    return y


def tinready(rng):
    t=grid(2.45)
    # Clock drive, restored headlamp and a conductor's quick two-whistle salute.
    y=.14*noise(rng,t,400,2640)*np.exp(-((t-.315)/.126)**2)
    place(y,0,slam(rng,87,.086),1.21)
    place(y,.016,pawl(.33,79),.74)
    for i,note in enumerate([42,47,50,54,57,62,66,71]):
        place(y,.095+.056*i,reed(note,.61,.73),.37)
    for when,note,length in [(.542,66,.195),(.797,74,.189),(1.046,71,.388),
                             (1.485,69,.155),(1.711,74,.526)]:
        place(y,when,bellows(rng,note,length,.082),.49)
        place(y,when+.012,tube(note+12,.388),.123)
        place(y,when,knock(rng,54),.17)
        u=grid(length)
        vent=noise(rng,u,650,2100)*fade(u,.012,min(.12,.63*length))
        place(y,when-.028,vent,.042)
        if when>1.4:
            p=phase(freq(note-12)*(1-.07*np.exp(-u/.027)+.004*osc(5*u)))
            horn=osc(p)+.54*osc(2.002*p)+.34*osc(2.998*p)+.13*osc(5*p)
            place(y,when+.009,horn*fade(u,.032,.11),.255)
    for note in [38,50,54,57,59,64]:
        place(y,1.708,reed(note,.739,.72),.264)
    place(y,1.709,metal(591,.174),.27)
    place(y,1.747,metal(1189,.207),.13)
    place(y,1.783,metal(1778,.143),.096)
    return y


def loop(x,target):
    x=filtered(x,37,6470,True)
    x-=x.mean()
    x=np.tanh(.278*x/rms(x))
    x-=x.mean()
    # Align both layers at frame zero. Smooth only the few samples straddling
    # the seam. The circular delay and percussion tails remain in time.
    for edge in (x,x[::-1]):
        edge[:96]-=edge[0]*osc(np.linspace(.25,0,96))**2
        edge[:12]*=np.linspace(0,1,12)**2
    gain=min(10**(target/20)/rms(x), .525/np.max(abs(resample_poly(x,4,1))))
    return np.rint(x*gain*32767).astype('<i2')


def render(check):
    tracks={}
    recipes=[('linefloor',linefloor,-17), ('linebeat',linebeat,-18.5),
             ('gateplate',lambda r:paddle(r,False),-24.5), ('gatecoil',lambda r:paddle(r,True),-24.5),
             ('dropplate',dropplate,-24), ('dropcoil',dropcoil,-24), ('binfull',binfull,-26.5),
             ('stamp',stamp,-20.5), ('tinready',tinready,-19.5)]
    for i,(key,fn,target) in enumerate(recipes):
        path=OUT/(key+'.wav')
        raw=fn(np.random.default_rng(7350+i))
        pcm=loop(raw,target) if i<2 else master(raw,target,-6)
        if not check:
            with wave.open(str(path),'wb') as f:
                f.setparams((1,2,SR,len(pcm),'NONE','not compressed'))
                f.writeframes(pcm.tobytes())
        with wave.open(str(path),'rb') as f:
            assert f.getparams()[:4]==(1,2,SR,len(pcm))
            data=np.frombuffer(f.readframes(len(pcm)),'<i2')
        assert np.max(abs(data.astype(int)-pcm))<=1, f'{key} differs from recipe'
        y=tracks[key]=data/32768
        db=decibels(rms(y))
        pk=decibels(np.max(abs(resample_poly(y,4,1))))
        print(f'{key:10} {len(y)/SR:6.3f}s  {db:.1f} dBFS   {pk:.1f} dBTP   DC {y.mean():.6f}')
        assert target-1.4<db<target+.02 and pk<=-5.51
        assert y[0]==y[-1]==0 and abs(y.mean())<.0015
        if i<2: assert max(abs(y[1]),abs(y[-2]))<.001
        else: assert rms(y[:round(SR*.009)])>.018
    floor,beat=tracks['linefloor'],tracks['linebeat']
    assert floor.size==3*beat.size==24*SR
    busy=floor+10**(-3/20)*np.tile(beat,3)
    print('Busy RMS',round(decibels(rms(busy)),1),'dBFS, 4× peak',round(decibels(np.max(abs(resample_poly(busy,4,1)))),1),'dBTP')
    assert np.max(abs(resample_poly(busy,4,1)))<.89


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='verify existing audio without writing')
    render(parser.parse_args().check)
