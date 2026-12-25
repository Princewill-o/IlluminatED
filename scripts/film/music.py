import numpy as np,wave,sys
SR=44100;rng=np.random.default_rng(4)
def make(path,secs,drop,quiet):
  n=int(SR*secs);L=np.zeros(n+SR*3);Rr=np.zeros(n+SR*3)
  def put(x,t,g=1,pan=0):
    i=int(t*SR)
    if i>=n:return
    j=min(len(L),i+len(x));L[i:j]+=x[:j-i]*g*(1-max(0,pan));Rr[i:j]+=x[:j-i]*g*(1+min(0,pan))
  T=lambda d:np.arange(int(SR*d))/SR
  def kick():
    t=T(.34);return np.sin(2*np.pi*(46*t+105*.035*(1-np.exp(-t/.035))))*np.exp(-t*9)+rng.normal(0,.12,len(t))*np.exp(-t*220)
  def clap():
    t=T(.22);x=rng.normal(0,1,len(t));x=x-np.convolve(x,np.ones(9)/9,"same");e=sum(np.where(t>=d,np.exp(-(t-d)*(120 if d<.02 else 22)),0) for d in(0,.01,.021));return x*e*.5
  def hat(d=.05):
    t=T(d*2);x=np.diff(rng.normal(0,1,len(t)+1));return x*np.exp(-t/d*3)*.35
  def saw(f,d,cut):
    t=T(d);x=np.zeros(len(t))
    for det in(-.004,0,.005):
      for k in range(1,12):
        if f*k<9000:x+=np.sin(2*np.pi*f*(1+det)*k*t+k*det*90)/k*np.exp(-k/cut)
    return x/3
  def pluck(f):
    t=T(.42);return saw(f,.42,6)*np.exp(-t*9)*np.minimum(1,t/.003)
  def bass(f):
    t=T(.23);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.4*saw(f,.23,3)))*np.minimum(1,t/.004)*np.minimum(1,(.23-t)/.03)
  N=lambda m:440*2**((m-69)/12)
  CH=[[57,60,64,69],[53,57,60,65],[60,64,67,72],[55,59,62,67]];K,C=kick(),clap();duck=np.ones(n+SR*3)
  pad=np.zeros(n+SR*3)
  beats=int(secs/.5)
  end=secs-.0
  for b in range(beats):
    t=b*.5;ch=CH[(b//4)%4];soft=t<drop or quiet[0]<=t<quiet[1]
    if b%4==0:
      d=min(2.1,secs-t+.5);x=sum(saw(N(m),d,3.2) for m in ch);tt=T(d);x=x[:len(tt)]*np.minimum(1,tt/.05)*np.minimum(1,(d-tt)/.15);i=int(t*SR);pad[i:i+len(x)]+=x[:len(pad)-i]*.10
    if not soft:
      put(K,t,.95);i=int(t*SR);m=int(.28*SR);duck[i:i+m]=np.minimum(duck[i:i+m],.35+.65*np.linspace(0,1,m)**.7)
      if b%2:put(C,t,.5)
      put(hat(),t+.25,.5,.3);put(hat(.03),t+.125,.22,-.3);put(hat(.03),t+.375,.22,-.3)
      for q in(0,.25,.375):put(bass(N(ch[0]-24)),t+q,.34)
    elif b%2==0:put(K,t,.5)
    seq=[0,2,1,3,2,3,1,2]
    for q in range(4):
      put(pluck(N(ch[seq[(b*4+q)%8]]+12)),t+q*.125,(.20 if not soft else .15),(-.4 if q%2 else .4))
  def riser(t0,t1):
    t=T(t1-t0);x=rng.normal(0,1,len(t));x=np.diff(x,prepend=0);put(x*(t/t[-1])**2.2*.30,t0)
  riser(max(0,drop-1.5),drop);riser(quiet[1]-1.5,quiet[1])
  for t in(drop,quiet[1]):
    tt=T(1.4);put(rng.normal(0,1,len(tt))*np.exp(-tt*3.2)*.22,t);put(np.sin(2*np.pi*(38*tt+30*.1*(1-np.exp(-tt/.1))))*np.exp(-tt*3),t,.6)
  L=(L+pad)*(.4+.6*duck);Rr=(Rr+np.roll(pad,300))*(.4+.6*duck)
  x=np.stack([L,Rr],1)[:n];d=int(.19*SR);x[d:]+=x[:-d,::-1]*.10
  x=np.tanh(x*1.05);f=int(.9*SR);x[-f:]*=np.linspace(1,0,f)[:,None]**1.3;x*=.86/np.abs(x).max()
  w=wave.open(path,"wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype("<i2").tobytes());w.close()
make("film-out/main.wav",41,3,(34.5,37));make("film-out/vert.wav",24,2.5,(18,20.5))
