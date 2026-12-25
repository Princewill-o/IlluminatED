"""Films the game frame by frame on a stopped clock. film.py name url seconds width height 'setup js' 'camera js (c,t)=>' [--skip s] [--still t,t]"""
import sys,time,os,subprocess
from playwright.sync_api import sync_playwright
A=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-dev-shm-usage"]
def film(name,url,secs,w,h,setup="",camera="",actions=(),stills=None,fps=30,hud=False,settle=14,ready=True,css="",titles=(),mobile=False,storage=None,until=None,pre=0):
  ROOT=os.environ.get('FILM','/home/claude/film');out=f"{ROOT}/{name}";os.makedirs(out,exist_ok=True)
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=A);c=b.new_context(viewport={"width":w,"height":h},**(mobile or {}));p=c.new_page();p.set_default_timeout(200000)
    if storage: p.add_init_script(storage)
    p.on("pageerror",lambda e:print(name,"PE",str(e)[:200]))
    p.goto("http://localhost:3130"+url,wait_until="domcontentloaded")
    if ready:
      for i in range(60):
        time.sleep(1.5)
        if p.evaluate("!!window.__worldGraphics?.spawn&&!!window.__shift"):break
    time.sleep(settle)
    p.evaluate("()=>{[...document.querySelectorAll('button')].find(b=>/Hide capture/.test(b.textContent))?.click()}");time.sleep(.5)
    style="nextjs-portal,.sr-only{display:none!important}"+css
    if not hud: style+="body *{visibility:hidden} canvas[data-engine]{visibility:visible!important}"
    p.add_style_tag(content=style)
    if titles: p.evaluate(open("/home/claude/shots/titles.js").read(),[list(titles),w,h])
    if camera: p.evaluate("s=>{window.__shot=eval(s);window.__t=0;window.__film=(c)=>{const g=window.__worldGraphics,m=g.me.root.position;g.bend.value.set(0,0);if(!g.rings||window.__t<.5){g.rings=[];g.scene.traverse(o=>{if(o.isMesh&&/Ring|Torus/.test(o.geometry?.type??'')&&Math.hypot(o.getWorldPosition(m.clone()).x-m.x,o.getWorldPosition(m.clone()).z-m.z)<.6)g.rings.push(o)})}g.rings.forEach(o=>{o.visible=false});window.__stage?.(window.__t);window.__shot(c,window.__t,{x:m.x,y:m.y,z:m.z,g,at(px,py,pz,lx,ly,lz,fov=36){c.position.set(m.x+px,py,m.z+pz);c.lookAt(m.x+lx,ly,m.z+lz);if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}}})}}",camera)
    if setup:
      p.evaluate(setup);time.sleep(6)
      good=0
      for _ in range(9):
        if p.evaluate("()=>!window.S||S.actors.every(a=>a.b.root.parent&&a.b.char)&&S.cops.every(c=>c.r.root.parent)"):
          good+=1
          if good>2 or not p.evaluate("!!window.S"): break
          time.sleep(4)
        else: good=0;p.evaluate(setup);time.sleep(6)
    # Stop time: from here the page moves only when told to.
    p.evaluate("""()=>{let now=performance.now(),d=Date.now()-now,q=[],id=1e7,timers=[];const raf=window.requestAnimationFrame.bind(window);
      performance.now=()=>now;Date.now=()=>d+now;window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)};
      const st=window.setTimeout.bind(window),si=window.setInterval.bind(window),ct=window.clearTimeout.bind(window),ci=window.clearInterval.bind(window);
      window.setTimeout=(f,ms=0,...a)=>{if(typeof f!=="function"||ms<4)return st(f,ms,...a);timers.push([++id,now+ms,f,a,0]);return id};window.setInterval=(f,ms,...a)=>{timers.push([++id,now+ms,f,a,Math.max(ms,16)]);return id};
      window.clearTimeout=window.clearInterval=i=>{timers=timers.filter(x=>x[0]!==i);ct(i);ci(i)};
      window.__step=async ms=>{now+=ms;for(const t of timers.filter(x=>x[1]<=now)){if(t[4])t[1]+=t[4];else timers=timers.filter(x=>x!==t);try{t[2](...t[3])}catch(e){}}
        for(const a of document.getAnimations({subtree:true}))if(a.playState!=="finished"){if(!a.__h){a.__h=1;a.pause();a.currentTime=a.currentTime??0}const v=Number(a.currentTime);if(Number.isFinite(v))try{a.currentTime=v+ms}catch{}}
        const run=q;q=[];for(const [,f] of run)f(now);await new Promise(r=>st(r,0));};}""")
    for _ in range(4): p.evaluate("()=>__step(33)")
    if setup:
      for _ in range(4):
        for _ in range(12): p.evaluate("()=>__step(33)");time.sleep(.12)
        if p.evaluate("()=>!window.S||S.actors.every(a=>a.b.root.parent&&a.b.char)&&S.cops.every(c=>c.r.root.parent)"): break
        print(name,"restaged",flush=True);p.evaluate(setup)
    p.evaluate("()=>{const w=document.createTreeWalker(document.body,4);while(w.nextNode())w.currentNode.nodeValue=w.currentNode.nodeValue.replace(/Preview player/g,'alex')}")
    if isinstance(pre,str):
      for i in range(1500):
        if p.evaluate('t=>{window.__each?.(t);return __step(1000/30).then(()=>!!('+pre+'))}',i/fps-60): break
      print(name,'ready after',i)
      pre=0
    for i in range(int(pre*fps)): p.evaluate("t=>{window.__each?.(t);return __step(1000/30)}",i/fps-pre)
    if os.environ.get('DBG'): print(p.evaluate(os.environ['DBG']))
    n=int(secs*fps);acts=sorted(actions);k=0;t0=time.time();ff=None
    if stills is None:
      tmp=f"{ROOT}/{name}.part.mp4";ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-c:v","mjpeg","-framerate",str(fps),"-i","-","-vf","format=yuv420p","-c:v","libx264","-crf","16","-preset","veryfast",tmp],stdin=subprocess.PIPE)
    for f in (range(n) if stills is None or not os.environ.get('FAST') else sorted({min(n-1,max(0,int(x*fps)-k)) for x in stills for k in range(9)})):
      t=f/fps
      while k<len(acts) and acts[k][0]<=t:
        a=acts[k][1]
        if a.startswith("+"):p.keyboard.down(a[1:])
        elif a.startswith("-"):p.keyboard.up(a[1:])
        elif a.startswith("!"):p.keyboard.press(a[1:])
        else:p.evaluate(a)
        k+=1
      want=stills is None or any(abs(t-s)<.51/fps for s in stills)
      p.evaluate("t=>{window.__t=t;window.__titles?.(t);window.__each?.(t);window.__frame?.(t);window.__stage?.(t);return __step(1000/%d)}"%fps,t)
      if want:
        j=p.screenshot(type="jpeg",quality=92)
        if ff: ff.stdin.write(j)
        else: open(f"{out}/{t:.2f}.jpg","wb").write(j)
      if f==20: print(name,f"{(time.time()-t0)/21:.2f}s a frame",flush=True)
    if ff: ff.stdin.close();ff.wait()==0 and os.replace(tmp,f"{ROOT}/{name}.mp4")
    b.close();print(name,"done",round(time.time()-t0),flush=True)
