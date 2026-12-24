"""Films a real shift: the game's own order, stations, timer and pay, played with key presses."""
import sys,os,json,subprocess,time
sys.path[:0]=["/home/claude/promo2"]
from acted import op,QUAL
from playwright.sync_api import sync_playwright
A=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-dev-shm-usage"]
UA="Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 IlluminatED-iOS/1"
def css(V): return "nextjs-portal,.sr-only,.shift-card__extra{display:none!important}body *{visibility:hidden}canvas[data-engine]{visibility:visible!important;filter:saturate(1.07) contrast(1.04)}.shift-card,.shift-card *{visibility:visible!important}.shift-card button,.shift-card a{display:none!important}.shift-card{position:fixed!important;transform:none!important;animation:none!important;translate:none!important;left:%s!important;top:%s!important;right:auto!important;bottom:auto!important;width:360px!important;max-width:none!important;zoom:%s;z-index:99}"%(("90px","190px","2") if V else ("40px","34px","1.55"))
# follows the worker from behind and to one side, close enough to read what the hands are doing
CAM="""(V)=>{let cx,cz;window.__film=c=>{const g=__worldGraphics,p=g.me.root.position;g.bend.value.set(0,0);cx??=p.x;cz??=p.z;cx+=(p.x-cx)*.12;cz+=(p.z-cz)*.12;const f=V?46:38,h=V?3.5:3.1,d=V?7.6:6.6;c.position.set(cx+(V?.4:1.1),h,cz+d);c.lookAt(cx+(V?0:-.7),V?1.05:.95,cz-.6);if(c.fov!==f){c.fov=f;c.updateProjectionMatrix()}}}"""
STOP=open("/home/claude/shots/film.py").read().split('p.evaluate("""',1)[1].split('""")',1)[0]
CTRL="""(role)=>{const K={};const key=(k,on)=>{if(!on&&!K[k])return;K[k]=on;dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,bubbles:true}))};const stop=()=>['w','a','s','d'].forEach(k=>key(k,false));let leg=[],goal='';window.EV=[];const LX=role==='builder'?118:150;let last='';
window.__drivejob=f=>{const j=window.__job;if(!j)return;if(f%40===0)console.log('J',f,j.phase,j.player.x|0,j.player.y|0,goal,JSON.stringify(leg[0]||0),!!j.work?.activity);const sig=j.phase+'|'+j.stations.filter(s=>s.done).length;if(sig!==last){EV.push([f,sig]);last=sig}
if(j.phase==='client'||j.phase==='travel'||j.phase==='done'||j.phase==='paying'||j.work?.activity){stop();return}const p=j.player,n=(role==='builder'?[...j.stations].sort((a,b)=>a.x-b.x):j.stations).find(s=>s.needed);const g=n?n.id:'counter';if(g!==goal){goal=g;const front=p.y>235;leg=[];if(n){if(front)leg.push([LX,344],[LX,155]);else leg.push([p.x,155]);if(Math.abs(n.y-112)<20)leg.push([n.x,155],[n.x,126]);else leg.push([n.x<200?112:464,155],[n.x<200?104:472,n.y])}else leg=front?[[288,352]]:[[p.x,155],[LX,155],[LX,344],[288,346]]}
const w=leg[0];if(!w){stop();return}const dx=w[0]-p.x,dy=w[1]-p.y;if(Math.hypot(dx,dy)<11&&leg.length>1||Math.hypot(dx,dy)<6){leg.shift();stop();return}key('shift',true);key('a',dx<-5);key('d',dx>5);key('w',dy<-5);key('s',dy>5)}}"""
def play(role,seed,fmt,rate=2,maxs=24,stills=None):
  V=fmt=="V";out=f"/home/claude/promo2/plates/gp-{role}-{fmt}";os.makedirs(out,exist_ok=True)
  kw=dict(viewport=dict(width=1080,height=1920) if V else dict(width=1920,height=1080))
  if os.environ.get("TINY"): kw=dict(viewport=dict(width=960,height=540))
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=A);p=b.new_context(**kw).new_page();p.set_default_timeout(200000);p.add_init_script(op.store("jason")+QUAL+f"window.__shiftSeed={seed};")
    p.on("console",lambda m:os.environ.get("TINY") and m.text.startswith("J") and print(m.text));p.on("pageerror",lambda e:print("PE",str(e)[:200]))
    p.goto(f"http://localhost:3130/games/city-showcase?map=role-{role}",wait_until="domcontentloaded")
    for i in range(80):
      time.sleep(1.5)
      if p.evaluate("!!window.__worldGraphics?.spawn&&!!window.__shift"):break
    time.sleep(20);p.evaluate("()=>{[...document.querySelectorAll('button')].find(b=>/Hide capture/.test(b.textContent))?.click()}");p.add_style_tag(content=css(V))
    p.evaluate("r=>__shift(r)",role);time.sleep(1.2);p.evaluate(CTRL,role);p.evaluate(CAM,V)
    [time.sleep(.5) for _ in range(30) if p.evaluate('()=>!(__job?.player.x>0)')];print('before stop',p.evaluate('()=>[__job?.player.x,__job?.player.y,__worldGraphics.me.root.position.x,document.querySelectorAll("canvas").length]'));os.environ.get('TINY') and p.screenshot(path='/tmp/r.png');p.evaluate(STOP);p.evaluate("()=>{const f=()=>{const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode;if(/Preview player/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/Preview player/g,'jason')}[...document.querySelectorAll('.shift-card p')].forEach(e=>{if(/Practice job/.test(e.textContent))e.style.display='none'})};window.__clean=f;f()}")
    ff=None
    if not stills: ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-c:v","mjpeg","-framerate","30","-i","-","-vf","format=yuv420p","-c:v","libx264","-crf","15","-preset","veryfast",out+".part.mp4"],stdin=subprocess.PIPE)
    done=None
    for f in range(int(float(os.environ.get("MAXS",maxs))*30)):
      p.evaluate("([f,r])=>{__drivejob(f);window.__clean();return (async()=>{for(let i=0;i<r;i++)await __step(1000/30)})()}",[f,rate])
      ph=p.evaluate("()=>__job?.phase")
      if ph=="done" and done is None:
        done=f;p.evaluate("([c,l,r])=>dispatchEvent(new CustomEvent('illumed:reward',{detail:{clout:c,label:l,xp:20,role:r}}))",{"pizza-chef":[32,"Pizza order completed","Pizza chef"],"nurse":[35,"Patient care task completed","Nurse"],"builder":[90,"Construction contract finished","Builder"]}[role])
      if ff: ff.stdin.write(p.screenshot(type="jpeg",quality=93))
      elif f in stills: open(f"{out}/{f:04d}.jpg","wb").write(p.screenshot(type="jpeg",quality=92))
      if done and f>done+45: break
    print(p.evaluate('()=>JSON.stringify([__job.player,__job.stations,__job.work,__job.phase])'))
    ev=p.evaluate("EV");json.dump(dict(ev=ev,done=done,n=f+1),open(out+".json","w"));print(role,fmt,"done at",done,ev,flush=True)
    if ff: ff.stdin.close();ff.wait()==0 and os.replace(out+".part.mp4",out+".mp4")
    b.close()
if __name__=="__main__": play(sys.argv[1],int(sys.argv[2]),sys.argv[3],stills=[int(x) for x in sys.argv[4:]] or None)
