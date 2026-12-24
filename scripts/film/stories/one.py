import sys,os
os.environ["FILM"]="/home/claude/promo/plates"
sys.path[:0]=["/home/claude/promo"]
n,f,secs=sys.argv[1],sys.argv[2],float(sys.argv[3]);st=[float(x) for x in sys.argv[4:]] or None
from plates import shoot;import scenes
from scenes import click,ANS,page
W,H=(1920,1080) if f=="L" else (1080,1920)
MV=[(a,"()=>{[...document.querySelectorAll('li,div')].filter(e=>/^\\W*\\d?\\W*PAY-214/.test(e.innerText)&&e.querySelectorAll('button').length===2).pop()?.querySelector('button').click()}") for a in ((3.9,4.4,4.9) if f=="V" else (.9,1.3,1.7))]
RACE="()=>{[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Race'&&!b.disabled)?.click()}"
if n in("simv","simc"): page(f"{n}-{f}","/world/contracts/software-engineer",secs,W,H,click("start the live"),MV,[],css="header{display:none!important}main{padding-top:0!important}",win=f=="V",stills=st)
elif n in("race","racec"): page(f"{n}-{f}","/games/city-showcase?view=racing",secs,W,H,RACE,[(.4,"!ArrowRight"),(1.0,ANS),(1.8,"!ArrowLeft")],[],pre=5,win=f=="V",stills=st)
elif n=="path": page(f"path-{f}","/pathways/software-engineer",secs,W,H,"()=>{}",[],[],css="header{display:none!important}",stills=st)
elif n=="cert":
  import hpages; hpages.cert(f,secs,st)
elif n.startswith("q:"):
  import hpages; hpages.quiz(n[2:],secs,st)
else: shoot(n,secs,f,st)
