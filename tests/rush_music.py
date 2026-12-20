"""Procedural score + four cue sounds for Cut for Parts, Overdrive.
Regenerate with Python, numpy and scipy. No external samples required.
"""
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

SR = 22050
BEAT = 10500 / SR  # 126 BPM
OUT = Path(__file__).resolve().parents[1] / "CutForParts" / "audio"
RNG = np.random.default_rng(7011)


def grid(seconds, multiple=1):
    return np.arange(round(seconds * SR)*multiple) / (SR*multiple)


def sin(p):
    return np.sin(2*np.pi*p)


def midi(i):
    return 440*2**((i-69)/12)


def gate(t, a=.001, b=.03):
    return sin(.25*np.minimum(1, t/a))**2 * sin(.25*np.minimum(1, t[::-1]/b))**2


def phase(f):
    return np.cumsum(f) / SR


def grit(t, lo, hi):
    band = butter(3,[lo,hi],btype="bandpass",fs=SR,output="sos")
    n = sosfilt(band,RNG.standard_normal(len(t)))
    return n / n.std()


def add(y, offset, v, level=1, circular=False):
    i = round(offset*SR)
    if circular:
        i %= len(y)
    use = min(len(v), len(y)-i)
    if use <= 0:
        return
    y[i:i+use] += level*v[:use]
    if circular and use<len(v):
        y[:len(v)-use] += level*v[use:]


def boom(base, length, bite=1):
    t=grid(length)
    f=base + 142*np.exp(-t/.022) + 83*np.exp(-t/.006)
    z=np.tanh(1.7*sin(phase(f))) * np.exp(-t/(.36*length))
    return (z + .21*bite*grit(t,480,5100)*np.exp(-t/.005)) * gate(t,.0006,.025)


def clap():
    t=grid(.23)
    z=sin(phase(178+148*np.exp(-t/.019))) * np.exp(-t/.045)
    z+=.87*grit(t,810,4750)*np.exp(-t/.061)
    z+=.57*grit(t,440,2580)*np.exp(-((t-.021)/.012)**2)
    return z*gate(t,.0006,.027)


def hat(opened):
    t=grid(.215 if opened else .091)
    z=grit(t,4200,8300)+.36*sin(4237*t)+.27*sin(7430*t)
    return gate(t,.0004,.021)*z*np.exp(-t/(.062 if opened else .014))


def steel(f, duration):
    t=grid(duration)
    z=grit(t,1168,6100)*np.exp(-t/.009)
    for mult,amp,ring in [(1,.92,.39),(1.021,.48,.27),(2.732,.49,.24),(4.03,.25,.18),(5.7,.12,.11)]:
        if f*mult <8550:
            z+=amp*sin(f*mult*t)*np.exp(-t/(duration*ring))
    return z*gate(t,.00042,.016)


def chug(m, length):
    t=grid(length,3)
    p=t*midi(m)
    # Detuned power fifth with pick transient, two soft-clipped amp stages.
    z=sin(p+.036*(1-np.exp(-t/.004)))+.47*sin(1.501*p)+.36*sin(2.004*p)
    z+=.34*sin(1.007*p)+.33*sin(3.01*p)*np.exp(-t/.092)
    z=np.tanh(2.8*(z+.13))*.8 + .14*sin(4.01*p)
    z=np.tanh(1.7*np.diff(z,prepend=0)*22+1.2*z)
    z=resample_poly(z*gate(t,.0018,.024),1,3)
    z=sosfilt(butter(3,[109,2800],btype='bandpass',fs=SR,output='sos'),z)
    t=grid(length)
    return gate(t,.001,.022)*z*(.28+.72*np.exp(-t/.109))


def drive(m,length):
    t=grid(length)
    p=phase(midi(m)*(1+.02*np.exp(-t/.019)))
    y=.81*sin(p)+.49*sin(p*2)+(.14+.21*np.exp(-t/.079))*sin(3*p)
    return gate(t,.004,.025)*np.tanh(y*1.45)*(.61+.39*np.exp(-t/.135))


def top(m,length,slide=0,edge=1):
    t=grid(length)
    p=phase(midi(m)*(1+.005*sin(5.65*t)*np.minimum(1,t/.16)
                     +slide*np.exp(-t/.023)))
    y=sin(p+.098*edge*sin(p*2)*np.exp(-t/.125))+.36*sin(p*1.004)
    y+=edge*(.25*sin(2.005*p)+.15*sin(3*p)+.074*sin(5.001*p))
    return y*gate(t,.005,.053)*(.60+.4*np.exp(-t/.14))


def arp(m,length):
    t=grid(length)
    p=t*midi(m)
    return (sin(p)+.31*sin(p*2.003)+.21*sin(p*3.002))*np.exp(-t/(.41*length))*gate(t,.002,.02)


def rush():
    # 48 beats. Half-bar punch-ins give way to a double-time final four.
    roots=[35,31,38,33,35,31,40,33,31,33,35,33]
    chords=[[59,62,66,69],[55,59,62,66],[57,62,66,69],[57,61,64,69],
            [59,62,66,69],[55,59,62,66],[55,59,64,67],[57,61,64,69],
            [55,59,62,66],[57,61,64,69],[59,62,66,71],[57,61,64,69]]
    # Positions and gate lengths in sixteenth notes.
    riff=[
     [(0,66,3),(4,66,2),(6,69,2),(8,71,4),(13,69,2)],
     [(0,66,4),(6,62,2),(8,64,2),(10,66,5)],
     [(0,69,3),(4,69,2),(6,71,2),(8,74,4),(12,73,2),(14,71,2)],
     [(0,69,5),(6,64,2),(10,61,3)],
     [(0,66,3),(4,66,2),(6,69,2),(8,71,4),(13,74,3)],
     [(0,71,4),(5,69,2),(8,66,3),(12,62,3)],
     [(0,64,3),(3,67,3),(6,71,2),(8,76,5),(14,74,2)],
     [(0,73,5),(6,69,2),(9,64,3),(13,66,2)],
     [(0,67,6),(7,66,2),(10,62,2),(12,66,4)],
     [(0,69,5),(6,71,2),(8,73,5),(14,69,2)],
     [(0,71,3),(4,74,2),(6,76,2),(8,78,6)],
     [(0,76,3),(4,73,2),(6,69,2),(8,64,3),(12,61,2),(14,64,2)]]
    rail, percussion, leads, glass, low = [np.zeros(504000) for _ in range(5)]
    for i,root in enumerate(roots):
        def hit(bus,slot,x,level,late=0):
            add(bus,(4*i+slot*.25)*BEAT+late,x,level,True)
        for j in (range(0,16,2) if i<8 else range(16)):
            opened = j in [6,14] and i not in [3,7,11]
            hit(percussion,j,hat(opened),.060 if j%4==2 else (.039 if j%2==0 else .019),.002)
        main=[0,3,8,10] if i%2==0 else [0,6,8,11,14]
        if i in [4,8,9,10]:
            main=[0,4,8,12]
        if i==11: main=[0,6,8,14]
        for j in main:
            hit(percussion,j,boom(54,.257),.51 if j%4==0 else .37)
        for j in [4,12]:
            hit(percussion,j,clap(),.20,.007)
            hit(percussion,j,steel(527,.126),.093,.011)
        if i%2==0:
            for j,k in [(2,733),(7,576),(10,968),(15,733)]:
                hit(percussion,j,steel(k,.119),.082,.008)
        if i in [3,7,11]:
            for j,k in [(12,185),(13,146),(14,124),(15,108)]:
                hit(percussion,j,boom(k,.132,.6),.22)
                hit(percussion,j,steel(k*3,.112),.092)
            t=grid(BEAT*1.26)
            hit(percussion,11,grit(t,2100,6600)*gate(t,.544,.064),.053)
        for j in range(0,16,2):
            m=root
            if j in (6,14): m+=12
            if j==10 and i%2==1: m+=7
            if root==40 and m>48: m-=12
            hit(low,j,drive(m,BEAT*(.38 if j%4 else .456)),.29 if j%4 else .33,.015)
        for j,ln in ([(0,3),(3,2),(6,2),(8,2),(10,4),(14,2)] if i%2==0
                     else [(0,4),(5,1),(6,2),(8,3),(11,2),(14,2)]):
            m=root+12 if j in [0,8,14] else root+7
            hit(rail,j,chug(m,(ln-.18)*.25*BEAT),.163 if j%4==0 else .128)
        if i>=4:
            for j,idx in enumerate([0,2,1,3,2,3,1,2]):
                hit(glass,2*j+1,arp(chords[i][idx]+(12 if i>7 else 0),.182),.066)
        for j,m,ln in riff[i]:
            hit(leads,j,top(m,(ln-.18)*.25*BEAT, -.037 if ln>3 else .017),
                .174 if m<=71 else .148,.004)
            if ln>=4 and i>=8:
                hit(leads,j,top(m-12,ln*.25*BEAT,0,.64),.098,.009)
    echo=np.zeros(len(rail))
    for d,g in [(.75,.222),(1.5,.089),(2.25,.032)]:
        echo+=g*np.roll(leads+glass,round(d*SR*BEAT))
    for d,g in [(.027,.087),(.055,.069),(.093,.044),(.147,.067)]:
        echo+=g*np.roll(rail+.6*percussion,round(SR*d))
    t=grid(48*BEAT)%BEAT
    duck=1-.245*np.exp(-t/.073)*np.minimum(1,t/.003)
    return percussion+(low+rail+leads+echo+glass)*duck


def chain():
    # A rupturing motor housing, sharp metal fragments and a falling low burst.
    t=grid(.234)
    y=1.18*boom(63,.234,1.36)
    y+=grit(t,145,1885)*np.exp(-t/.055)*.95
    for i,time in enumerate([.002,.022,.057,.091,.146]):
        add(y,time,steel([923,417,733,247,1540][i],.093),.66*(.75**i))
        add(y,time,boom([98,116,84,67,48][i],.101),.76*(.82**i))
        add(y,time,grit(t,1400,5600)*np.exp(-t/.024),.4*(.77**i))
    return y


def jackpot():
    y=np.zeros_like(grid(1.51))
    # D major brass fanfare with coin strums and a bright major-sixth chord.
    for j,(m,t,d) in enumerate([(62,.00,.124),(66,.110,.117),(69,.213,.136),
                                (74,.335,.237),(71,.584,.112),(74,.693,.116),
                                (76,.804,.114),(78,.926,.564)]):
        add(y,t,top(m,d, -.025,.78),.61)
        add(y,t+.009,arp(m+12,d),.4)
        add(y,t+.042,steel(2390,.081),.127)
        add(y,t+.063,arp(m,.18),.114)
        if j in (0,3,4,7):
            add(y,t,boom(78,.236),.82)
    for j,m in enumerate([38,50,57,62,69,74,78,83,86]):
        add(y,.919+j*.013,arp(m,.485),.39)
    for i,m in enumerate([74,78,81,86,88,90]):
        add(y,1.023+.055*i,arp(m,.188),.215)
    return y


def expand():
    t=grid(.85)
    y=.4*grit(t,470,3400)*np.exp(-((t-.143)/.071)**2)
    y+=.32*sin(phase(105+850*np.minimum(1,t/.234)**1.93))*np.exp(-t/.14)
    for i,ts in enumerate([0,.087,.160,.211]):
        add(y,ts,steel(250+i*115,.133),.58)
        add(y,ts,boom(79,.141),.77)
    for i,m in enumerate([50,57,62,66,71,74]):
        add(y,.237+i*.057,arp(m,.30),.74)
    add(y,.232,boom(60,.258),1.025)
    return y


def step():
    t=grid(.145)
    y=grit(t,160,990)*.52*np.exp(-t/.032)
    y+=.29*grit(t,780,3450)*np.exp(-((t-.035)/.021)**2)
    y+=.54*boom(96,.145,.19)
    add(y,.057,boom(81,.081,.15),.34)
    return y


def export(fn,rms_db,pk_db):
    y=fn()
    hp=butter(2,36,btype='highpass',output='sos',fs=SR)
    if fn is rush:
        assert len(y)==504000
        y=sosfilt(hp,np.r_[y[-SR:],y])[SR:]
        y-=np.mean(y)
        end=y[-1540:-128]
        seam=np.argmin(np.abs(end[:-1])+np.abs(end[1:])+7*np.abs(np.diff(end)))-1539
        y=np.roll(y,-seam)
        for a in [y,y[::-1]]:
            a[:198]-=a[0]*(1-sin(.25*np.arange(198)/197)**2)
            a[:4]*=[0,.25,.70,.96]
    else:
        y=sosfilt(hp,y)*gate(np.arange(len(y))/SR,.00095,.017)
    y=np.tanh(.248*y/np.sqrt(np.mean(y*y)))
    y*=min(10**(rms_db/20)/np.sqrt(np.mean(y*y)),10**(pk_db/20)/abs(resample_poly(y,4,1)).max())
    pcm=np.rint(y*32767).astype('<i2')
    output=OUT/(fn.__name__+'.wav')
    with wave.open(str(output),'wb') as w:
        w.setparams((1,2,SR,len(y),'NONE','not compressed'))
        w.writeframes(pcm.tobytes())
    with wave.open(str(output),'rb') as w:
        assert w.getparams()[:4]==(1,2,SR,len(y))
        samples=np.frombuffer(w.readframes(len(y)),'<i2')/32768
    peak=abs(resample_poly(samples,4,1)).max()
    assert abs(samples.mean())<.002 and peak<.725
    assert samples[-1]==samples[0]==0
    if fn is rush:
        levels=10*np.log10(np.mean(samples.reshape((48,10500))**2,axis=1))
        print('Quarter-note dBFS:',levels.min().round(2),'to',levels.max().round(2))
        print('Seam, PCM16:', pcm[-3:],pcm[:3])
        assert np.ptp(levels)<8.5 and abs(samples[1])<.005 and abs(samples[-2])<.005
    print(f'{output.name:13} {output.stat().st_size:7d} bytes   {len(y)/SR:6.3f}s   RMS {10*np.log10(np.mean(samples*samples)):5.1f} dBFS   4x peak {20*np.log10(peak):5.1f} dBTP')
    return output.stat().st_size


if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    print('Total bytes:',sum(export(*cfg) for cfg in [(rush,-17,-4),(chain,-20,-5),
                           (jackpot,-17,-4),(expand,-18,-4),(step,-27,-9)]))
