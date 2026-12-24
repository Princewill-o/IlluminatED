import json,sys
sys.path.insert(0,"/home/claude/promo")
from scripts import V
T=json.load(open("/home/claude/promo/vo/times.json"));FPS=30
START={("03-jason-part-2-the-arrest",0):1.4,("03-jason-part-2-the-arrest",5):.3,("07-can-you-go-to-prison-in-this-game",3):1.05,("02-jason-part-1-the-rise",6):.95,("01-jason-the-film",8):.3}
HERO={"05-a-day-in-the-life":"maya"};MAYA={"home","walk","nurse","square","builder","court","drive","night"}
def build():
  out={};need={}
  for v,d in V.items():
    t=0;last={};L=[]
    for i,l in enumerate(d["lines"]):
      n=l[0];lead=.12 if i else .25
      dur=round((lead+T[v][i]+l[3])*FPS)/FPS
      if v in HERO and n in MAYA: n+="@"+HERO[v]
      off=START.get((v,i),last.get(n,0))
      if n.startswith("r:"): off=0
      L.append(dict(plate=n,t=t,dur=dur,off=off,vo=t+lead,volen=T[v][i],text=(l[1] if l[2] is None else l[2]),clock=l[4] if len(l)>4 else None))
      last[n]=off+dur;k=(n,d["fmt"]);need[k]=max(need.get(k,0),off+dur);t=round(t+dur,4)
    out[v]=dict(fmt=d["fmt"],mood=d["mood"],tag=d.get("tag"),total=t,lines=L)
  return out,need
if __name__=="__main__":
  o,n=build()
  for v in o: print(v,round(o[v]["total"],1))
  for k in sorted(n): print(k,round(n[k],2))
