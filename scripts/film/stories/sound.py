import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
SR=48000
def filt(x,f,k="low",o=2): return sosfilt(butter(o,f,k,fs=SR,output="sos"),x)
rng=np.random.default_rng(7);T=lambda d:np.arange(int(SR*d))/SR
def fx(kind):
  if kind=="whoosh": t=T(.42);x=rng.normal(0,1,len(t));return filt(x,[300,3800],"band")*np.sin(np.pi*np.clip(t/.42,0,1))**2.4*.55
  if kind=="hit": t=T(1.1);return (np.sin(2*np.pi*(40*t+70*.05*(1-np.exp(-t/.05))))*np.exp(-t*4.5)+filt(rng.normal(0,1,len(t)),1400)*np.exp(-t*22)*.5)*.8
  if kind=="ding": t=T(1.0);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*(5+i*2))*a for i,(f,a) in enumerate([(1046.5,.4),(1568,.3),(2093,.18)]))*.55
  if kind=="tick": t=T(.05);return np.sin(2*np.pi*1500*t)*np.exp(-t*90)*.45
  if kind=="pop": t=T(.12);return np.sin(2*np.pi*(420*t+900*t*t))*np.exp(-t*30)*.5
  if kind=="clang": t=T(1.5);return (sum(np.sin(2*np.pi*f*t+i)*np.exp(-t*(3+i*1.1))/(1+i*.4) for i,f in enumerate([212,347,533,811,1244,1702]))*.28+filt(rng.normal(0,1,len(t)),2600)*np.exp(-t*30)*.8)*.75
  if kind=="gavel":
    t=T(.8);h=lambda d:np.where(t>=d,np.sin(2*np.pi*190*(t-d))*np.exp(-(t-d)*28)+np.sin(2*np.pi*410*(t-d))*np.exp(-(t-d)*45)*.6,0);return (h(0)+h(.24)+h(.48))*.9
  if kind=="shutter": t=T(.25);x=filt(rng.normal(0,1,len(t)),[1500,9000],"band");return x*(np.exp(-t*70)+np.where(t>.09,np.exp(-(t-.09)*80),0))*.7
  if kind=="siren":
    t=T(6);f=850+330*np.sign(np.sin(2*np.pi*1.05*t));f=np.convolve(f,np.ones(900)/900,"same");x=np.sin(2*np.pi*np.cumsum(f)/SR);return filt(np.tanh(x*1.6),2600)*.15
  if kind=="engine":
    t=T(3);f=70+55*np.clip(t/1.3,0,1)+20*np.sin(t*4);p=np.cumsum(f)/SR;return filt(np.tanh(2*(p%1-.5))+.3*np.sin(2*np.pi*p*2),700)*.28
  if kind=="steps":
    x=np.zeros(int(SR*2.4))
    for i in range(14): s=int(i*.165*SR);t=T(.07);x[s:s+len(t)]+=filt(rng.normal(0,1,len(t)),900)*np.exp(-t*60)*1.1
    return x
  if kind=="good": return np.concatenate([fx("pop")[:3600]*0+fx("ding")[:3600]*.8,fx("ding")])
STY=dict(story=(92,[[57,60,64,69],[53,57,60,65],[48,55,60,64],[55,59,62,67]],"half"),up=(118,[[60,64,67,71],[57,60,64,69],[53,57,60,65],[55,59,62,67]],"four"),chase=(140,[[50,57,62,65],[50,57,60,65],[46,53,58,62],[48,55,60,64]],"drive"),launch=(100,[[53,60,65,69],[57,60,64,69],[48,55,64,67],[55,62,67,71]],"air"),quiz=(112,[[57,60,64,69],[57,60,65,69],[52,59,64,68],[57,60,64,69]],"tick"))
N=lambda m:440*2**((m-69)/12)
def music(mood,secs):
  bpm,CH,kind=STY[mood];b=60/bpm;n=int(SR*(secs+2));L=np.zeros(n);R=np.zeros(n);D=np.ones(n)
  def put(x,t,g=1,pan=0):
    i=int(t*SR)
    if i<n: x=x[:n-i];L[i:i+len(x)]+=x*g*(1-max(0,pan));R[i:i+len(x)]+=x*g*(1+min(0,pan))
  def saw(f,d,cut,det=(-.005,.0,.006)): t=T(d);return filt(sum(((f*(1+q)*t+q*37)%1)*2-1 for q in det)/len(det),cut)
  tk=T(.32);K=np.sin(2*np.pi*(47*tk+100*.033*(1-np.exp(-tk/.033))))*np.exp(-tk*10)
  tc=T(.2);C=filt(rng.normal(0,1,len(tc)),[900,6500],"band")*np.exp(-tc*24)*.9;th=T(.06);Hh=filt(rng.normal(0,1,len(th)),7000,"high")*np.exp(-th*70)*.5
  def pluck(f,d=.5,c=3200): t=T(d);return saw(f,d,c)*np.exp(-t*8)*np.minimum(1,t/.004)
  def bass(f,d): t=T(d);return np.tanh(1.5*np.sin(2*np.pi*f*t)+.5*saw(f,d,500))*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.03)
  beats=int(secs/b)+1;intro=2 if kind!="air" else 4
  for i in range(beats):
    t=i*b;ch=CH[(i//4)%4];full=i>=intro
    if i%4==0:
      d=b*4+.3;t2=T(d);env=np.minimum(1,t2/.25)*np.minimum(1,(d-t2)/.3)
      for j,m in enumerate(ch): put(saw(N(m),d,1500 if kind!="air" else 2300)*env,t,.06,(-.5,.5,-.25,.25)[j])
    if kind=="four" and full: put(K,t,.8);D[int(t*SR):int((t+.22)*SR)]*=.55
    if kind=="drive": put(K,t,.8);D[int(t*SR):int((t+.16)*SR)]*=.6
    if kind=="half" and full and i%4==0: put(K,t,.8)
    if kind=="air" and full and i%2==0: put(K,t,.55)
    if kind=="tick": put(fx("tick"),t,.25,.2);(i%4==0) and put(K,t,.6)
    if full and kind in("four","drive") and i%2: put(C,t,.42)
    if full and kind=="half" and i%4==2: put(C,t,.36)
    if full and kind!="air":
      for q in range(4 if kind=="drive" else 2): put(Hh,t+q*b/(4 if kind=="drive" else 2)+(0 if kind=="drive" else b/4),.3 if q%2 else .18,.3)
    st={"drive":[0,.25,.5,.75],"four":[0,.5,.75],"half":[0,.5] if i%4 in(0,3) else [],"air":[],"tick":[0] if i%2==0 else [.5]}[kind]
    if full or kind=="drive":
      for q in st: put(bass(N(ch[0]-24+(12 if ch[0]<50 else 0)),b*.24 if kind=="drive" else b*.4),t+q*b,.26)
    seq=[0,2,1,3,2,1,3,2]
    for q in range({"half":2,"air":2,"four":4,"drive":2,"tick":2}[kind]):
      dv={"half":2,"air":2,"four":4,"drive":2,"tick":2}[kind];put(pluck(N(ch[seq[(i*dv+q)%8]]+12),c=2600 if kind in("half","air") else 3800),t+q*b/dv,.13,(-.45,.45)[q%2])
  x=np.stack([L*D,R*D],1);e=int(.33*SR);x[e:]+=x[:-e,::-1]*.16;x=x[:int(secs*SR)];x/=np.abs(x).max()+1e-9;return x
