import sys,json,os,math
os.environ.setdefault("FILM","/home/claude/promo/plates")
sys.path[:0]=["/home/claude/shots","/home/claude/promo"]
from film import film
import scenes
STAGE=open("/home/claude/promo/stage.js").read();ID="88888888-8888-4888-8888-000000000099"
AV={"jason":'{"body":"body-1","skin":"skin-5","head":"head-blocky-hero","eyes":"eyes-round","brows":"brows-bold","mouth":"mouth-grin","extras":"extras-none","hair":"hair-flattop","hairColor":"haircol-black","top":"top-hoodie","topColor":"topcol-red","bottom":"bottom-jeans","bottomColor":"botcol-auto","shoes":"shoes-hightops","shoesColor":"shoecol-auto","hat":"hat-none","face":"face-none","held":"held-none","pet":"pet-none","brand":"brand-none","cape":"cape-none"}'}
AV["maya"]=AV["jason"].replace("body-1","body-2").replace("skin-5","skin-4").replace("hair-flattop","hair-buns").replace("top-hoodie","top-knit").replace("topcol-red","topcol-auto").replace("mouth-grin","mouth-smile")
def store(hero,jail=False):
  return "localStorage.setItem('illuminated:preview-avatar:v1',%s);"%json.dumps(AV[hero])+("localStorage.setItem('illuminated:life:%s',JSON.stringify({stars:0,heatAt:0,lastOffence:null,sick:false,jailUntil:Date.now()+9e6,hearing:null,cardsUsed:0,prisonWork:0,bankCourtSeen:false}));localStorage.setItem('illuminated:life-owner','%s');"%(ID,ID) if jail else "")
CITY="city&time=day&weather=clear";NIGHT="city&time=night&weather=clear"
# name: map, base('abs' or 'me'), direction JS, camera JS for wide and tall. H = hero, T = plate length
P={}
def plate(n,map,js,cam,camv=None,base="abs",clear=0,at=(0,0),jail=False,fx="",pre=0,hide=True,look=""): P[n]=dict(map=map,js=js,cam=cam,camv=camv or cam,base=base,clear=clear,at=at,jail=jail,fx=fx,pre=pre,hide=hide)
ez="const e=1-Math.pow(1-Math.min(1,t/T),2);"
plate("cell","police-station","act(H,'casual',[[0,15.5,3.5,'em:think',0]])",ez+"C(15.1+e*.7,1.75,7.6-e*1.1,15.5,.95,3.5,34)",ez+"C(15.3+e*.3,1.8,8.2-e*1.1,15.5,1.05,3.5,40)",clear=5,at=(15.5,4),fx="cold")
plate("home","home","act(H,'casual',[[0,11.4,8.3,'em:stretch',-.1],[2.1,11.4,8.3,'em:thumbs-up',-.1]])",ez+"C(9.4+e*1,1.6,13.4-e*.7,10.9,.95,8,36)",ez+"C(10.4+e*.6,1.6,14.2-e*.8,11.3,1.05,8,40)",fx="warm")
plate("pizza","role-pizza-chef","act(H,'chef',[[0,10.2,4.5,'cook',0]]);act('x','chef',[[0,4.6,4,'cook',.2]]);act('y','chef',[[0,13,4.1,'carry',-.4]])",ez+"C(12.4-e*1.2,2.0,9.4-e*.8,10.1,.95,4.5,34)",ez+"C(11.2-e*.7,2.1,10.2-e,10.2,1,4.5,36)",clear=7,at=(9,7))
plate("pizza2","role-pizza-chef","act(H,'chef',[[0,9,10.9,'em:cheer',0]]);act('x','chef',[[0,7.3,10.5,'em:clap',.4]]);act('y','chef',[[0,10.7,10.5,'em:clap',-.4]]);act('z','casual',[[0,5.9,10.2,'em:clap',.6]]);act('w','casual',[[0,12.1,10.2,'em:cheer',-.6]])",ez+"C(7.6+e*1.6,1.7,17-e*1.1,9,.95,10.7,34)",ez+"C(9,1.8,18.2-e*1.3,9,1.1,10.7,40)",clear=9,at=(9,14))
plate("nurse","role-nurse","act(H,'nurse',[[0,8.7,4,'clipboard',0]]);act('x','doctor',[[0,5.4,4.3,'treat',.4]]);act('y','nurse',[[0,12.4,4.2,'carry',-.3]])",ez+"C(10.8-e*1.4,2.3,9.6-e*.9,8.7,.9,4,32)",ez+"C(9.4-e*.7,2.4,10-e,8.7,.95,4,34)",clear=7,at=(9,7))
plate("builder","role-builder","act(H,'builder',[[0,8.9,4.2,'hammer',0]]);act('x','builder',[[0,5.4,4.2,'carry',.4]]);act('y','builder',[[0,12.6,4.1,'direct',-.3]])",ez+"C(7+e*1.6,2.3,9.4-e*.9,8.9,.9,4.1,32)",ez+"C(8.2+e*.7,2.4,10-e,8.9,.95,4.1,34)",clear=7,at=(9,7))
plate("office","workplace-macrosoft","","C(m.x,9,m.z+9,m.x,0,m.z-2,55)")
crowd="const cl=['em:clap','em:cheer','em:wave','em:clap','em:cheer','em:clap'];[[-1.5,-.5],[1.5,-.5],[-2.8,-1],[2.8,-1],[-.8,-1.7],[.8,-1.7],[-2.1,-2.1],[2.1,-2.1]].forEach((p,i)=>act('c'+i,['casual','office','nurse','builder','doctor','casual','chef','police'][i],[[0,p[0],p[1],cl[i%6],-p[0]*.12]]));"
plate("square",CITY,"act(H,'casual',[[0,0,.6,'em:cheer',0],[2,0,.6,'em:groove',0]]);"+crowd,"const a=-.45+t*.17;C(m.x+Math.sin(a)*7,1.75,m.z+Math.cos(a)*7,m.x,1.05,m.z-.3,38)","const a=-.3+t*.12;C(m.x+Math.sin(a)*8.6,1.9,m.z+Math.cos(a)*8.6,m.x,1.2,m.z-.3,42)",base="me",clear=9)
plate("car",CITY,"motor('hatchback-sports',[[0,-18,8.4],[1.5,-8.4,8.4,0]]);act(H,'casual',[[0,-6.2,9.9,'em:clap',.2],[1.7,-6.2,9.9,'em:hero-pose',.1]])",ez+"C(m.x-10.4+e*1.6,1.4,m.z+14.4-e*.5,m.x-7.7,.85,m.z+8.8,40)",ez+"C(m.x-4.4-e*.5,1.6,m.z+15.4-e*.7,m.x-7.4,1,m.z+9,50)",base="me",clear=9)
DRV="__drive('hatchback-sports');window.__each=t=>{if(!window.__k){window.__k=1;dispatchEvent(new KeyboardEvent('keydown',{key:'w',bubbles:true}))}}"
plate("drive",CITY,DRV,"C(m.x-4.4+t*.5,1.5,m.z+3.7,m.x-.6,.75,m.z,48)","C(m.x-5.6+t*.4,1.9,m.z+4.2,m.x-.4,.95,m.z,48)",base="me",pre=3,hide=False)
plate("red",CITY,DRV,"C(m.x-6.5+t*.6,1.0,m.z-2.2+t*.3,m.x+1,1.0,m.z+.2,50)","C(m.x-7.2+t*.6,1.3,m.z-2.0+t*.3,m.x+1,1.3,m.z+.2,50)",base="me",pre=.6,hide=False)
plate("siren",NIGHT,"motor('hatchback-sports',[[0,-8,8.4],[9,-62,8.4]]);copcar([[0,-2.6,8.4],[9,-57.4,8.4]]);copcar([[0,2,8.4],[9,-53,8.4]])","const x=m.x-8-6*t;C(x-4.6+t*.7,1.5,m.z+3.4,x+2.2,.6,m.z+8.4,52)","const x=m.x-8-6*t;C(x-7.4,3.1,m.z+5.4,x+2.6,.6,m.z+8.4,52)",base="me",clear=0,fx="police")
plate("chase",NIGHT,"act(H,'casual',[[0,7,3.4],[7,-27,3.4]]);act('p1','police',[[0,8.5,2.8],[7,-25.7,2.9]]);act('p2','police',[[0,8.9,4.1],[7,-25.3,4.0]])","const x=m.x+7-34/7*t;C(x-5.2,1.15,m.z+4.6,x+.9,.95,m.z+3.4,42)","const x=m.x+7-34/7*t;C(x-6.6,1.5,m.z+4.4,x+.7,1.05,m.z+3.4,42)",base="me",clear=30,fx="police")
plate("arrest",NIGHT,"copcar([[0,-9.6,8.2,2.8]]);copcar([[0,-4.4,8.4,.35]]);act(H,'casual',[[0,-2,4.2],[1,-7,4.4,'cuffed',Math.PI+.05]]);act('p1','police',[[0,0,3.8],[1.35,-5.95,4.5,'calm',Math.PI+.9]]);act('p2','police',[[0,-13,4.4],[1.3,-8.05,4.5,'em:point',Math.PI-.8]]);act('n1','casual',[[0,-10.4,5.6,'em:shrug',Math.PI-.7]]);act('n2','casual',[[0,-3.4,5.4,'phone',Math.PI+.8]])","const e=Math.min(1,t/3.4);C(m.x-8.1+e*.8,1.4-.1*e,m.z+.5+e*.35,m.x-7,.95,m.z+4.6,50)","const e=Math.min(1,t/3.4);C(m.x-7.8+e*.6,1.5-.1*e,m.z+.3+e*.3,m.x-7,1.15,m.z+4.6,58)",base="me",clear=30,fx="police")
plate("booking","police-station","act(H,'casual',[[0,17,10.4,'cuffed',0]]);act('p1','police',[[0,15.3,10.1,'clipboard',.7]]);act('p2','police',[[0,18.7,10.1,'calm',-.7]])",ez+"C(16.6+e*.6,1.5,16-e*1.2,17,.95,10.3,34)",ez+"C(16.8+e*.3,1.5,16.8-e*1.2,17,1.05,10.3,38)",clear=5.5,at=(17,12.5),fx="flash")
plate("court","court","act(H,'casual',[[0,11.5,9,'cuffed',Math.PI]]);act('p1','police',[[0,9.9,9.3,'idle',Math.PI]]);act('p2','police',[[0,13.1,9.3,'idle',Math.PI]])","if(t<T*.5){const e=t/(T*.5);C(9.6+e*1.2,2.3,14.6-e*.8,11.5,1.5,3.2,38)}else{const e=(t-T*.5)/(T*.5);C(12.0-e*.3,1.3,7.3,11.5,.95,9,60)}","if(t<T*.5){const e=t/(T*.5);C(10.8+e*.6,2.6,15.4-e*.9,11.5,1.9,3.2,42)}else{const e=(t-T*.5)/(T*.5);C(11.9-e*.3,1.35,7.3,11.5,.98,9,72)}",clear=2.4,at=(11.5,9.5))
plate("yard","city","act(H,'prison',[[0,12,28,'em:shrug',0],[1.7,12,28,'em:star-jumps',0]]);act('i1','prison',[[0,9.9,27.2,'em:press-ups',.8]]);act('i2','prison',[[0,14.2,27.3,'argue',-.4]]);act('i3','prison',[[0,15.5,27.6,'em:laugh',-1.2]]);act('g','police',[[0,7.6,26.2],[6,10.5,26]])",ez+"C(10.6+e*1.2,1.5,34-e*1.1,12.1,.95,28,36)",ez+"C(12.3-e*.4,1.45,31.7-e*.35,12,1.05,28,66)",clear=6,at=(12,29),jail=True)
plate("library","city","act(H,'prison',[[0,19,14.2,'sit-read',.2]]);act('i1','prison',[[0,16.6,13.6,'sit-read',.7]]);act('i2','prison',[[0,22,13.4,'clipboard',-.6]])",ez+"C(17.4+e*1,1.6,19.6-e*1.2,19,.8,14,34)",ez+"C(19,1.7,20.4-e*1.2,19,.95,14,38)",clear=6,at=(19,15),jail=True,fx="warm")
plate("release",CITY,"act(H,'casual',[[0,0,-3.6],[2.4,0,.4,'em:stretch',0]]);act('f1','casual',[[0,-3.4,.4,'em:wave',1.3],[1.9,-1.3,.7,'em:cheer',.8]]);act('f2','hoodie',[[0,3.4,.4,'em:wave',-1.3],[1.9,1.3,.7,'em:clap',-.8]])",ez+"C(m.x-1.8+e*1.2,1.4,m.z+7.6-e*.8,m.x,1.05,m.z-.4,38)",ez+"C(m.x-.8+e*.7,1.5,m.z+8.8-e*.8,m.x,1.2,m.z-.4,42)",base="me",clear=12,fx="warm")
plate("walk",CITY,"act(H,'casual',[[0,-4,3.6],[8,9.6,3.6]]);act('f1','casual',[[0,6,2.4],[8,-6,2.4]]);act('f2','office',[[0,-6.2,2.7],[8,8.4,2.7]])","const x=m.x-4+1.7*t;C(x+4.6,1.4,m.z+5.4,x+.3,1,m.z+3.4,40)","const x=m.x-4+1.7*t;C(x+5.4,1.6,m.z+5.6,x+.3,1.1,m.z+3.4,42)",base="me",clear=9,fx="warm")
plate("night",NIGHT,"act(H,'casual',[[0,0,2.2,'em:stretch',0],[2,0,2.2,'em:wave',0]])",ez+"C(m.x+3-e*2,1.5+e*1.2,m.z+8+e*2,m.x,1.6,m.z,42)",ez+"C(m.x+1.6-e*1.2,1.5+e*.8,m.z+8.4+e*2.4,m.x,1.9,m.z,46)",base="me",clear=9)
plate("hook",CITY,crowd+"act(H,'casual',[[0,0,.4,'em:think',0]])",ez+"C(m.x+(1-e)*3,3.4-e*1.7,m.z+9-e*2,m.x,1.15,m.z-.4,42)",base="me",clear=9)
plate("end",CITY,"","const a=.35+t*.05;C(m.x+Math.sin(a)*20,11+t*.4,m.z+Math.cos(a)*20,m.x,3,m.z-6,42)",base="me")
FX={"police":"d.style.background=`radial-gradient(circle at ${(Math.floor(t*2.4)%2)?'0%':'100%'} 60%,${(Math.floor(t*2.4)%2)?'rgb(40 90 255/.34)':'rgb(255 40 60/.30)'},transparent 62%)`","cold":"d.style.background='linear-gradient(rgb(20 50 110/.22),rgb(8 16 44/.24))'","warm":"d.style.background='radial-gradient(circle at 78% 0%,rgb(255 196 110/.30),transparent 60%)'","flash":"const q=t-.75;d.style.background=q>0&&q<.4?`rgb(255 255 255/${.85*(1-q/.4)})`:'transparent'","":""}
def shoot(n,secs,fmt,stills=None):
  hero="jason";key=n
  if "@" in n: key,hero=n.split("@")
  w,h=(1920,1080) if fmt=="L" else (1080,1920);q=P[key]
  base="[__worldGraphics.me.root.position.x,__worldGraphics.me.root.position.z]" if q["base"]=="me" else "[0,0]"
  setup="()=>{const H='%s',m=__worldGraphics.me.root.position;(%s)(%s);S.clear=%s;S.at=%s;S.hideMe=%s;%s;%s}"%(hero,STAGE,base,q["clear"],("[m.x,m.z]" if q["base"]=="me" else json.dumps(q["at"])),"true" if q["hide"] else "false",q["js"],
    "const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2147483001;pointer-events:none;visibility:visible!important';d.setAttribute('style',d.style.cssText);const v=document.createElement('div');v.setAttribute('style','position:fixed;inset:0;z-index:2147483000;pointer-events:none;visibility:visible!important;background:radial-gradient(circle at 50%% 46%%,transparent 52%%,rgb(8 10 30/.40))');document.documentElement.append(v,d);document.querySelectorAll('canvas').forEach(e=>{e.style.filter='%s'});window.__frame=t=>{%s}"%("brightness(1.18) saturate(1.12) contrast(1.04)" if "night" in q["map"] else "saturate(1.08) contrast(1.04)",FX[q["fx"]]))
  cam="(c,t,s)=>{const T=%f,m=s,g=s.g;const C=(px,py,pz,lx,ly,lz,f)=>{c.position.set(px,py,pz);c.lookAt(lx,ly,lz);if(c.fov!==f){c.fov=f;c.updateProjectionMatrix()}};%s}"%(secs,q["cam"] if fmt=="L" else q["camv"])
  film(f"{n}-{fmt}",f"/games/city-showcase?map={q['map']}",secs,w,h,setup=setup,camera=cam,stills=stills,pre=q["pre"],storage=store(hero,q["jail"]),settle=24 if q["jail"] else 9 if "city" in q["map"] else 18)
if __name__=="__main__":
  fmt=sys.argv[1]
  for a in sys.argv[2:]:
    n,t=a.split(":");t=float(t)
    try: shoot(n,max(t+.1,3),fmt,stills=[t])
    except Exception as e: print(n,"ERR",str(e)[:300],flush=True)
