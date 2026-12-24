import sys,os,json,math
os.environ["FILM"]="/home/claude/promo2/plates"
sys.path[:0]=["/home/claude/promo2","/home/claude/shots"]
import numpy as np,soundfile as sf
from film import film
from scenes2 import SC
from story import S
import importlib.util
sp=importlib.util.spec_from_file_location("op","/home/claude/promo/plates.py");op=importlib.util.module_from_spec(sp);sp.loader.exec_module(op)
os.environ["FILM"]="/home/claude/promo2/plates"
STAGE=open("/home/claude/promo2/stage.js").read();VO="/home/claude/promo2/vo"
LEAD={"meet":1.0,"car":1.7,"release":1.6,"back":1.2,"chase":.25,"siren":.5,"arrest":.35,"cell":.5,"court":.6}
def lines(n):
  t=LEAD.get(n,.35);out=[]
  for i,(who,txt,f,gap) in enumerate(S[n]):
    a,r=sf.read(f"{VO}/{n}-{i:02d}.wav");d=len(a)/r;h=int(r/30);env=[float(np.sqrt(np.mean(a[k*h:(k+1)*h]**2))) for k in range(len(a)//h+1) if len(a[k*h:(k+1)*h])];m=max(env) or 1
    out.append(dict(who=who,text=txt,t=round(t,3),d=round(d,3),gap=gap,i=i,env=[round(min(1,e/m),2) for e in env]));t+=d+gap
  return out,round(math.ceil(t*30)/30,4)
def cams(q,L,total,V):
  A,B=q["A"],q["B"];cut=[]
  if A:
    ox,oz=("m.x","m.z") if q["base"]=="me" else ("0","0")
    ax,az,bx,bz=A[1],A[2],B[1],B[2];mx,mz=(ax+bx)/2,(az+bz)/2;D=math.hypot(bx-ax,bz-az);dx,dz=(bx-ax)/D,(bz-az)/D;nx,nz=-dz,dx
    if nz*q["side"]<0: nx,nz=-nx,-nz
    k=q["dist"]
    def two(): r=(5.5 if V else 4.1)*k;return f"C({ox}+{mx+nx*r:.2f}+({dx:.2f})*(.35-u*.5),1.4,{oz}+{mz+nz*r:.2f},{ox}+{mx:.2f},{.8 if V else .96},{oz}+{mz:.2f},{46 if V else 33})"
    def close(P):
      px,pz=(ax,az) if P==A[0] else (bx,bz);s=1 if P==A[0] else -1
      r=(2.35 if V else 2.15)*k;cx,cz=px+nx*r+dx*s*.95,pz+nz*r+dz*s*.95;return f"C({ox}+{cx:.2f}-({nx:.2f})*u*.16,1.2,{oz}+{cz:.2f}-({nz:.2f})*u*.16,{ox}+{px:.2f}+({dx*s*.12:.2f}),{1.0 if V else .97},{oz}+{pz:.2f},{42 if V else 32})"
  for j,l in enumerate(L):
    a=0 if j==0 else l["t"]-.1;b=L[j+1]["t"]-.1 if j+1<len(L) else total
    if j in q["shots"]: c=q["shots"][j]
    elif A: c=two() if j==0 and q["first"]=="two" else close(l["who"]) if l["who"] in(A[0],B[0]) else two()
    else: c=cut[-1][2]
    if A and j==len(L)-1 and l["gap"]>=.38 and j not in q["shots"] and l["who"] in(A[0],B[0]):
      e=l["t"]+l["d"]+.12;cut.append((a,e,c));cut.append((e,total,close(B[0] if l["who"]==A[0] else A[0])))
    else: cut.append((a,b,c))
  return "const V=%s;"%("true" if V else "false")+"".join(f"if(t>={a:.3f}&&t<{b+(.5 if b==total else 0):.3f}){{const u=(t-{a:.3f})/{b-a:.3f};{c}}}" for a,b,c in cut)
QUAL="localStorage.setItem('film-quality','1');localStorage.setItem('world-graphics','%s');localStorage.setItem('film-profile','%s');"%(os.environ.get('TIER','balanced'),os.environ.get('PROF','{"shadowTaps":16,"liveShadows":true}'))
def shoot(n,fmt,stills=None):
  q=SC[n];L,total=lines(q["lines"]);V=fmt=="V";w,h=(1080,1920) if V else (1920,1080)
  base="[__worldGraphics.me.root.position.x,__worldGraphics.me.root.position.z]" if q["base"]=="me" else "[0,0]"
  look="brightness(1.32) saturate(1.06) contrast(1.05)" if "night" in q["map"] else "saturate(1.07) contrast(1.04)"
  setup="()=>{const m=__worldGraphics.me.root.position;window.LINES=%s;(%s)(%s);S.clear=%s;S.at=%s;S.hideMe=true;%s;%s}"%(json.dumps(L),STAGE,base,q["clear"],"[m.x,m.z]" if q["base"]=="me" else json.dumps(q["at"]),q["js"],
    "document.querySelectorAll('.pf').forEach(e=>e.remove());const mk=()=>{const e=document.createElement('div');e.className='pf';e.setAttribute('style','position:fixed;inset:0;z-index:2147483000;pointer-events:none;visibility:visible!important');document.documentElement.append(e);return e};const v=mk(),d=mk();v.style.background='radial-gradient(circle at 50%% 46%%,transparent 58%%,rgb(8 10 30/.30))';document.querySelectorAll('canvas').forEach(e=>{e.style.filter='%s'});window.__frame=t=>{%s}"%(look,op.FX[q["fx"]]))
  cam="(c,t,s)=>{const T=%f,m=s,g=s.g;const C=(px,py,pz,lx,ly,lz,f)=>{c.position.set(px,py,pz);c.lookAt(lx,ly,lz);if(c.fov!==f){c.fov=f;c.updateProjectionMatrix()}};%s}"%(total,cams(q,L,total,V))
  film(f"{n}-{fmt}",f"/games/city-showcase?map={q['map']}",total,w,h,setup=setup,camera=cam,stills=stills,storage=op.store("jason",q["jail"])+QUAL,settle=24 if q["jail"] else 9 if "city" in q["map"] else 18)
  return total
if __name__=="__main__":
  n,f=sys.argv[1:3];st=[float(x) for x in sys.argv[3:]] or None;print(n,f,shoot(n,f,st),flush=True)
