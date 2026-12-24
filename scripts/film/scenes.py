import sys
from film import film
crew=open("/home/claude/shots/crew.js").read()
V=False
def T(a,b,lines,chip=None,pos="b",small=False): return dict(a=a,b=b,lines=lines,chip=chip,pos=pos,small=small)
# role: (map, x, y, activity, title, chip, extra crew)
ROLES={
 "pizza-chef":("Pizza chef","Food",176,150,"cook","[['pizza',3,0.2,3.14,'idle'],['pizza',-2.6,.4,1.2,'idle']]"),
 "nurse":("Nurse","Health",368,150,"clipboard","[['doctor',-2.6,.3,1.5,'idle'],['nurse',2.6,.6,-1.4,'idle']]"),
 "firefighter":("Firefighter","Emergency",272,170,"carry","[['fire',-2.2,.7,.4,'idle'],['fire',2.3,.6,-.3,'idle']]"),
 "mechanic":("Mechanic","Trades",272,160,"serve","[['mechanic',2.6,.3,-1.5,'idle']]"),
 "police":("Police officer","Emergency",272,170,"clipboard","[['police',-2.4,.6,.6,'idle'],['police',2.4,.5,-.5,'idle']]"),
 "teacher":("Teacher","Education",272,160,"serve","[['player',-2.2,2.2,3.14,'idle'],['player',0,2.5,3.14,'idle'],['player',2.2,2.2,3.14,'idle']]"),
 "builder":("Builder","Construction",300,170,"serve","[['builder',-2.4,.5,.6,'idle'],['builder',2.5,.4,-.7,'idle']]"),
 "barber":("Barber","Services",176,150,"serve","[['barber',2.8,.3,-1.2,'idle']]"),
}
def role(id,secs,w,h,stills=None):
  t,chip,x,y,act,cr=ROLES[id]
  setup="()=>{("+crew+")();__shift('%s');setTimeout(()=>{crew(%s);__job.work.activity='%s'},2500)}"%(id,"[]" if h>w and id=='teacher' else cr,act)
  z=(5.9,40,.45) if h>w else (5.2,38,.95)
  cam="(c,t,s)=>{const e=1-Math.pow(1-Math.min(1,t/%f),3);s.at(-1.7+e*1.9,2.35-e*.35,%f-e*.7,0,%f,-.5,%d);for(const o of s.g.scene.children){const d=o.position.z-s.z,q=Math.abs(o.position.x-s.x);if(o!==s.g.me.root&&d>.35&&d<7&&q<3.2&&!(window.__crew||[]).some(c=>(c.root||c)===o))o.visible=false}}"%(secs,z[0],z[2],z[1])
  film(id+("-v" if h>w else ""),f"/games/city-showcase?map=role-{id}&x={x}&y={y}",secs,w,h,setup=setup,camera=cam,stills=stills,titles=[T(.0,9,[t],chip)])
CITY="/games/city-showcase?map=city&time=day&weather=clear"
def sq(p): return "()=>{("+crew+")();"+p+"}"
def hook(secs,w,h,stills=None):
  v=h>w
  c="crew([['nurse',-1.5,.35,.15,'idle'],['fire',1.5,.35,-.15,'idle'],['pizza',-2.9,-.1,.25,'idle'],['builder',2.9,-.1,-.25,'idle'],['grad',-4.2,-.7,.35,'idle'],['police',4.2,-.7,-.35,'idle'],['doctor',-.8,-1.2,.1,'idle'],['mechanic',.8,-1.2,-.1,'idle'],['teacher',-2.3,-1.5,.2,'idle'],['astro',2.3,-1.5,-.2,'idle'],['barber',-3.8,-2.1,.3,'idle'],['gardener',3.8,-2.1,-.3,'idle']])"
  z=(15,9.2,44) if v else (13,6.4,38)
  cam="(c,t,s)=>{const e=1-Math.pow(1-Math.min(1,t/2.2),4);s.at((1-e)*5,5.2-e*3.6,%f-e*%f+Math.max(0,t-2.2)*-.25,0,1.15,-.6,%d)}"%(z[0],z[0]-z[1],z[2])
  film("hook"+("-v" if v else ""),CITY,secs,w,h,setup=sq(c),camera=cam,stills=stills,
    actions=[(1.4,"()=>{['wave','salute','clap','cheer','cheer','salute','wave','thumbs-up','wave','cheer','clap','wave'].forEach((e,i)=>go(i,e));meDo('cheer')}")],
    titles=[T(.35,9,["What do you","want to be?"],None,"t")])
HUDCSS="[class*=game-feedback]:not([class*=root]){display:none!important}.shift-card{left:auto!important;right:14px!important}[data-hud-rail='br-nav'],[data-hud-rail='tr-tools'],[data-hud-rail='bl'],.shift-card__extra,[title='Change server'],[data-hud-rail='tc'],[data-hud-rail='br-act'],[data-hud-rail='bc'],[aria-label='Hide capture']{display:none!important}"
WALK="""()=>{__shift('%s');window.__path=%s;window.__i=0;const K={};const key=(k,on)=>{if(!!K[k]===on)return;K[k]=on;window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,bubbles:true}))};
window.__each=t=>{const j=window.__job;if(!j||j.phase==='client'||j.phase==='travel')return;const w=window.__path[window.__i];const stop=()=>['w','a','s','d'].forEach(k=>key(k,false));if(!w){stop();return}const dx=w[0]-j.player.x,dy=w[1]-j.player.y;
if(Math.hypot(dx,dy)<14){stop();if(w[2]){window.__hold??=t;if(t-window.__hold<w[2])return;window.__hold=undefined}window.__i++;return}key('a',dx<-6);key('d',dx>6);key('w',dy<-6);key('s',dy>6)}}"""
def shift(secs,w,h,stills=None,part=1):
  v=h>w;scale=1.5
  film("shift"+("2" if part==2 else "")+("-v" if v else ""),"/games/city-showcase?map=role-pizza-chef",secs,int(w/scale),int(h/scale),hud=True,css=HUDCSS,stills=stills,settle=8,pre=5 if part==1 else "window.__job?.phase==='done'",
   setup=WALK.replace("%s;window.__i","%s;window.__i")%("pizza-chef",PATH),mobile=dict(device_scale_factor=scale),
   actions=[] if part==1 else [(.05,"()=>dispatchEvent(new CustomEvent('illumed:reward',{detail:{clout:32,label:'Pizza order completed',xp:20,role:'Pizza chef'}}))")],
   titles=[T(.1,9,["Work a real shift"],"Take the order, make it, serve it","b",True)] if part==1 else [T(0,9,["Get paid. Level up."],None,"m",True)])
def shift2(secs,w,h,stills=None): shift(secs,w,h,stills,2)
PATH="[[100,344],[100,245],[176,245],[176,126,1.5],[80,126,1.5],[368,126,1.5],[272,126,1.5],[80,150],[80,176,1.5],[100,245],[100,344],[288,344]]"
UA="Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 IlluminatED-iOS/1"
def phone(secs,w,h,stills=None):
  film("phone",CITY,secs,960,540,hud=True,css=".hud-rail[data-hud-rail=tc],.hud-rail[data-hud-rail=bc],[class*=game-feedback]:not([class*=root]){display:none!important}[data-hud-rail=br-act]{display:none!important}.hud-rail[data-touch][data-hud-rail=tl]{display:none!important}",stills=stills,mobile=dict(has_touch=True,is_mobile=True,device_scale_factor=2,user_agent=UA),settle=8,
   setup="()=>{[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='City')?.click();}",camera="",
   actions=[(.1,"+w"),(1.5,"()=>dispatchEvent(new Event('illuminated:jump'))"),(1.85,"()=>dispatchEvent(new Event('illuminated:jump'))"),(0.0,"()=>dispatchEvent(new CustomEvent('illumed:run',{detail:true}))")],
   titles=[T(.1,9,["Plays on your phone"],None,"m",True)])
def friends(secs,w,h,stills=None):
  v=h>w
  c="crew([['player',-1.5,.2,.2,'idle',{top:'top-tracksuit'}],['grad',1.5,.2,-.2,'idle'],['gardener',-2.9,-.6,.3,'idle'],['pizza',2.9,-.6,-.3,'idle']])"
  z=(10.6,44) if v else (6.6,38)
  film("friends"+("-v" if v else ""),CITY,secs,w,h,setup=sq(c),camera="(c,t,s)=>{const a=-.5+t*.32;s.at(Math.sin(a)*%f,1.7,Math.cos(a)*%f,0,1.05,-.2,%d)}"%(z[0],z[0],z[1]),stills=stills,
   actions=[(.0,"()=>{['groove','disco','air-guitar','groove'].forEach((e,i)=>go(i,e));meDo('disco')}")],
   titles=[T(.1,9,["Go online","with friends"] if v else ["Go online with friends"],None,"b",True)])
def drive(secs,w,h,stills=None):
  film("drive",CITY+"&x=4805&y=3120",secs,w,h,setup=sq("__drive('hatchback-sports');window.__each=t=>{if(!window.__k&&t>-3){window.__k=1;dispatchEvent(new KeyboardEvent('keydown',{key:'w',bubbles:true}))}}"),camera="(c,t,s)=>s.at(-5.2+t*1.4,1.9,4.2,1.2,.6,0,50)",stills=stills,pre=3.2,titles=[T(.1,9,["Drive the city"],None,"b",True)])
WIN="""()=>{const v=innerHeight>innerWidth,b=document.body;document.documentElement.style.background='linear-gradient(135deg,#6d5ce0,#2f2a86)';document.querySelectorAll('.skip-link').forEach(e=>e.remove());b.style.cssText+=';height:100vh;overflow:hidden;border-radius:26px;box-shadow:0 50px 120px rgb(10 8 50/.55);transform-origin:50% 50%';
window.__frame=t=>{const e=1-Math.pow(1-Math.min(1,t/.7),4);b.style.transform=v?`translateY(${25+(1-e)*60}%) perspective(1800px) rotateX(${(1-e)*30+4-t*.8}deg) scale(.92)`:`translateX(${14.5+(1-e)*50}%) perspective(1800px) rotateY(${-16-(1-e)*30+t*1.6}deg) scale(.68)`}}"""
WINR=WIN.replace('25+(1-e)*60','15+(1-e)*60').replace('scale(.92)','scale(.70)')
def page(name,url,secs,w,h,setup,actions,titles,css="",stills=None,scale=1.5,win=True,pre=0):
  film(name,url,secs,int(w/scale),int(h/scale),hud=True,ready=False,settle=7,setup="()=>{("+setup+")();"+("("+(WINR if name in("race-v","race-V") else WIN)+")()" if win else "")+"}",actions=actions,titles=titles,css=css,stills=stills,mobile=dict(device_scale_factor=scale),pre=pre)
click=lambda r:"()=>{const r=new RegExp(%r,'i');[...document.querySelectorAll('button,a')].find(b=>r.test(b.textContent.trim())&&b.offsetParent)?.click()}"%r
CLEAN="header,aside,nav[aria-label],[data-sidebar],.skip-link{display:none!important}"
ANS="""()=>{const L=document.body.innerText.split('\\n').map(x=>x.trim()),b=[...document.querySelectorAll('button')].filter(b=>/^[1-4]\\s*[-−]?[\\d.,]+$/.test(b.innerText.trim().replace(/\\n/g,' ')));let v=null;const m=document.body.innerText.match(/What is ([\\d.]+)% of ([\\d.]+)/);if(m)v=m[1]*m[2]/100;else{const q=L.find(x=>/^[-−(]*\\d[\\d\\s.()]*[-−+×÷]/.test(x)&&/^[-−+×÷()\\d\\s.]+$/.test(x));if(q)v=Function('return '+q.replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/'))()}
const val=e=>Number(e.innerText.trim().replace(/\\n/g,' ').replace(/^[1-4]\\s*/,'').replace('−','-'));const pick=b.find(e=>v!==null&&Math.abs(val(e)-v)<.01);pick?.click()}"""
def panic(secs,w,h,stills=None):
  page("panic"+("-v" if h>w else ""),"/games/promotion-panic/barklays",secs,w,h,click("^clock in"),[(1.0,ANS),(2.2,"!Enter")],[T(.05,9,["Beat","the boss"],"Mini games","l",True)],stills=stills,scale=2)
def sim(secs,w,h,stills=None):
  v=h>w
  page("sim"+("-v" if v else ""),"/world/contracts/software-engineer",secs,w,h,click("start the live"),[(a,"()=>{[...document.querySelectorAll('li,div')].filter(e=>/^\\W*\\d?\\W*PAY-214/.test(e.innerText)&&e.querySelectorAll('button').length===2).pop()?.querySelector('button').click()}") for a in (1.0,1.5,2.0)],[T(.1,9,["A day in","the real job"],"Live simulations","l",True)],css="header{display:none!important}main{padding-top:0!important}",stills=stills)
def cert(secs,w,h,stills=None):
  v=h>w;k=min(w,h)/1080
  page("cert"+("-v" if v else ""),"/",secs,w,h,"()=>{const c=document.querySelector('[aria-label^=\"Sample certificate\"]').cloneNode(true);const d=document.createElement('div');d.id='certwrap';d.style.cssText='position:fixed;inset:0;z-index:99999;background:radial-gradient(circle at 50%% 40%%,#6d5ce0,#2c2570);display:grid;place-items:center';c.className+=' cert-play';c.style.cssText='width:440px;box-shadow:0 30px 80px rgb(8 6 40/.5)';d.append(c);document.body.append(d);window.__each=t=>{const e=1-Math.pow(1-Math.min(1,t/.6),4);c.style.transform=`translateY(${-62}px) scale(${(.7+.3*e+t*.02)*%f}) rotate(${(1-e)*-8+(-2)}deg)`;d.style.opacity=1}}"%(1.4 if v else 1.3),[],[T(.5,9,["Earn the","certificate"] if v else ["Earn the certificate"],None,"b",True)],stills=stills,win=False)
def end(secs,w,h,stills=None):
  v=h>w
  film("end"+("-v" if v else ""),CITY,secs,w,h,camera="(c,t,s)=>{s.g.me.root.visible=false;const a=.35+t*.06;s.at(Math.sin(a)*%d,11+t*.4,Math.cos(a)*%d,0,3,-6,42)}"%((20,20)),stills=stills,
   titles=[T(.1,9,["IllumWorld"],None,"c"),]+[dict(a=.6,b=9,lines=[""],chip="illumed.co.uk",pos="e",small=True),dict(a=.4,b=9,lines=["Experience your future","before you choose it"],chip=None,pos="f",small=True)])

def race(secs,w,h,stills=None):
  page("race"+("-v" if h>w else ""),"/games/city-showcase?view=racing",secs,w,h,"()=>{[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Race'&&!b.disabled)?.click()}",[(.4,"!ArrowRight"),(1.0,ANS),(1.8,"!ArrowLeft")],[T(.05,9,(["Race on","quick maths"] if h>w else ["Race on","quick","maths"]),"Mini games","l",True)],stills=stills,pre=5)
