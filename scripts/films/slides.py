import base64,os,sys
from playwright.sync_api import sync_playwright
b=lambda p,m="image/jpeg":f"data:{m};base64,"+base64.b64encode(open(p,"rb").read()).decode()
PH="/home/claude/promo/photos/";ST="/home/claude/promo2/stills/"
F="@font-face{font-family:D;src:url(%s)}@font-face{font-family:S;font-weight:500;src:url(%s)}@font-face{font-family:S;font-weight:700;src:url(%s)}"%(b("/home/claude/promo/fonts/IllumDisplay.ttf","font/ttf"),b("/home/claude/illuminated/fonts/dm-sans/DMSans-Medium.ttf","font/ttf"),b("/home/claude/illuminated/fonts/dm-sans/DMSans-Bold.ttf","font/ttf"))
CSS=F+"""*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;position:relative;overflow:hidden;background:#12132b;color:#fff;font:500 40px/1.35 S}img.f{position:absolute;width:100%;height:100%;object-fit:cover;left:0;top:0}
h1{font:112px/.98 D;letter-spacing:-.04em;text-wrap:balance}h2{font:76px/1 D;letter-spacing:-.035em}.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgb(8 9 30/.05) 30%,rgb(8 9 30/.88))}
.chip{display:inline-block;background:#ffcb3d;color:#14233b;font:34px D;border-radius:99px;padding:12px 28px;letter-spacing:-.01em}.wm{position:absolute;right:56px;top:52px;font:34px D;letter-spacing:-.02em;text-shadow:0 2px 14px rgb(0 0 0/.6)}.n{position:absolute;left:56px;top:46px}
.half{position:absolute;left:0;width:100%;overflow:hidden}.tag{position:absolute;left:44px;font:34px D;padding:12px 26px;border-radius:99px}.bar{position:absolute;left:0;right:0;top:600px;height:178px;background:#5141b5;display:flex;align-items:center;justify-content:space-between;padding:0 48px;z-index:2}
.opt{display:flex;align-items:center;gap:26px;background:#fff;color:#14233b;border-radius:30px;padding:22px 28px;font:46px D;margin-top:20px}.opt u{text-decoration:none;background:#5141b5;color:#fff;width:66px;height:66px;border-radius:20px;display:grid;place-items:center;font-size:36px;flex:none}
.bub{position:absolute;background:#fff;color:#14233b;font:52px/1.08 D;letter-spacing:-.02em;padding:30px 38px;border-radius:44px;max-width:680px;box-shadow:0 14px 40px rgb(6 8 30/.35)}.bub::after{content:'';position:absolute;bottom:-34px;border:18px solid transparent;border-top:24px solid #fff}.bl::after{left:70px}.br::after{right:70px}.y{background:#ffcb3d}.y::after{border-top-color:#ffcb3d}
.cta{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:80px;background:rgb(24 20 80/.72)}"""
WM="<div class=wm>IllumWorld</div>"
def full(img,body,wm=True,pos="50% 50%"): return f"<img class=f style='object-position:{pos}' src='{b(img)}'><div class=sh></div>{WM if wm else ''}{body}"
def low(html): return f"<div style='position:absolute;left:56px;right:56px;bottom:64px'>{html}</div>"
SW="<p style='margin-top:26px;font:700 38px S;color:#ffcb3d'>Swipe &rarr;</p>"
def cta(img,h,p): return f"<img class=f src='{b(img)}'><div class=cta><h1>{h}</h1><p style='margin:34px 0 44px;font-size:46px;max-width:820px'>{p}</p><span class=chip style='font-size:50px;padding:20px 48px'>illumed.co.uk</span></div>"
def pair(ph,st,job,real,game,pos="50% 40%",sp="50% 50%"): return f"<div class=half style='top:0;height:640px'><img class=f style='object-position:{pos}' src='{b(PH+ph)}'></div><div class=bar><h2>{job}</h2><span class=chip>Same job</span></div><div class=half style='top:760px;height:590px'><img class=f style='object-position:{sp}' src='{b(ST+st)}'><div style='position:absolute;inset:0;background:linear-gradient(transparent 45%,rgb(8 9 30/.8))'></div></div><span class=tag style='top:44px;background:#fff;color:#14233b'>Real life</span><p style='position:absolute;left:48px;right:48px;top:520px;font:700 40px S;text-shadow:0 2px 16px #000,0 0 40px #000'>{real}</p><span class=tag style='bottom:116px;background:#ffcb3d;color:#14233b;z-index:3'>Your first shift</span><p style='position:absolute;left:48px;right:48px;bottom:40px;font:700 40px S;text-shadow:0 2px 16px #000'>{game}</p>"
def ask(ph,n,job,q,o,pos="50% 40%"): return full(PH+ph,f"<div class=n><span class=chip>{n} of 5 · {job}</span></div>"+low(f"<h2 style='margin-bottom:12px'>{q}</h2>"+"".join(f"<div class=opt><u>{l}</u>{x}</div>" for l,x in zip("ABC",o))),wm=True,pos=pos)
def sets():
  R={}
  R["A-real-job-vs-first-shift"]=[
   full(PH+"student.jpg",low("<h1>Nobody tells you what a job is <span style='color:#ffcb3d'>actually</span> like.</h1>"+SW),pos="42% 40%"),
   pair("chef.jpg","chef.jpg","Chef","Heat, timing and ten things at once.","Take the order. Make it in the right order. Don&rsquo;t burn it.","60% 40%"),
   pair("nurse.jpg","nurse.jpg","Nurse","Part skill. Part kindness.","Read the chart, then change the dressing.","70% 30%"),
   pair("builder.jpg","builder.jpg","Builder","Plans first. Then boots.","Bricks, cement, tools, spirit level.","85% 40%"),
   pair("fire.jpg","fire.jpg","Firefighter","Calm when nobody else is.","Fit the alarm before there&rsquo;s a fire.","50% 60%"),
   pair("coder.jpg","coder.jpg","Engineer","Find the bug. Fix it safely.","Four tickets. Which one first?","60% 30%","50% 0%"),
   cta(ST+"square.jpg","Try the job before you choose it.","IllumWorld is a 3D city full of jobs. Step in and start a shift.")]
  R["B-would-you-survive-your-first-shift"]=[
   full(PH+"fire.jpg",low("<h1>Would you survive your <span style='color:#ffcb3d'>first shift?</span></h1><p style='margin-top:22px'>5 jobs. 5 questions. Keep score.</p>"+SW)),
   ask("chef.jpg",1,"Chef","One margherita. What comes right after the dough?",["Cheese","Tomato sauce","The oven"],"62% 40%"),
   ask("nurse.jpg",2,"Nurse","A dressing needs changing. What do you fetch?",["Clean dressings","The water jug","The X-ray"],"75% 30%"),
   ask("mechanic.jpg",3,"Mechanic","The tyre&rsquo;s gone flat. Where does the car go first?",["Oil store","Key desk","Up on the ramp"],"70% 30%"),
   ask("barber.jpg",4,"Barber","Skin fade, please. Which tool?",["Hairdryer","Clippers","Wash basin"],"60% 30%"),
   ask("builder.jpg",5,"Builder","Garden wall&rsquo;s up. How do you prove it&rsquo;s straight?",["Spirit level","Close one eye","Ask a mate"],"88% 30%"),
   full(ST+"cert.jpg","<div style='position:absolute;inset:0;background:rgb(20 16 70/.80)'></div><div style='position:absolute;left:70px;right:70px;top:150px'><h1 style='font-size:96px'>How many?</h1><div style='margin-top:46px;font:54px/1.62 D'>1. B &nbsp;Tomato sauce<br>2. A &nbsp;Clean dressings<br>3. C &nbsp;Up on the ramp<br>4. B &nbsp;Clippers<br>5. A &nbsp;Spirit level</div><p style='margin-top:50px;font:700 44px/1.35 S;color:#ffcb3d'>5: when can you start?<br>3 or 4: probation.<br>0 to 2: please don&rsquo;t touch the oven.</p></div>",wm=True),
   cta(ST+"square.jpg","Now do it for real. Sort of.","Every one of these is a shift you can work in IllumWorld.")]
  J=lambda im,bs,cap="",pos="50% 50%",y="":f"<img class=f style='object-position:{pos}' src='{b(ST+im)}'><div style='position:absolute;inset:0;background:linear-gradient(rgb(8 9 30/.35),transparent 30%,transparent 70%,rgb(8 9 30/.6))'></div>{WM}"+"".join(f"<div class='bub {c}' style='{s}'>{t}</div>" for t,c,s in bs)+(f"<div style='position:absolute;left:56px;bottom:56px'><span class=chip style='font-size:42px'>{cap}</span></div>" if cap else "")
  R["C-jason-the-comic"]=[
   J("j-cell.jpg",[("The first one was orange.","br y","right:60px;top:150px")],"How Jason ended up here &rarr;",pos="50% 40%"),
   J("j-meet.jpg",[("What&rsquo;s the plan?","br","right:60px;top:150px"),("Get rich. Get famous.","bl y","left:60px;top:330px")],"Three weeks earlier"),
   J("j-pizza.jpg",[("The oven, Jason. The oven!","br","right:60px;top:150px")],"First shift"),
   J("j-build.jpg",[("It&rsquo;s a bit wonky.","br","right:60px;top:150px"),("It&rsquo;s modern.","bl y","left:60px;top:330px")],"Third shift"),
   J("j-car.jpg",[("Can you even drive?","br","right:60px;top:150px"),("I&rsquo;ve seen people do it.","bl y","left:60px;top:330px")],"Payday"),
   J("j-arrest.jpg",[("In jeans?","br","right:60px;top:150px"),("It&rsquo;s&hellip; casual jogging.","bl y","left:60px;top:330px")],"Eleven red lights later"),
   J("j-court.jpg",[("Ten, your honour.","bl y","left:60px;top:170px")],"Guilty",pos="50% 85%"),
   J("j-yard.jpg",[("You stole traffic lights?","br","right:60px;top:150px"),("I wish.","bl y","left:60px;top:330px")],"HMP Thames"),
   J("j-library.jpg",[("The red light bit is a real twist.","bl y","left:60px;top:170px")],"Reading the Highway Code"),
   cta(ST+"square.jpg","What would your story be?","Get a job. Get a car. Try not to end up in court.")]
  return R
if __name__=="__main__":
  want=sys.argv[1:]
  with sync_playwright() as pw:
    br=pw.chromium.launch();p=br.new_context(viewport=dict(width=1080,height=1350)).new_page()
    for k,L in sets().items():
      if want and k[0] not in want: continue
      d=f"/home/claude/promo2/slides/{k}";os.makedirs(d,exist_ok=True)
      for i,h in enumerate(L,1): p.set_content(f"<meta charset=utf8><style>{CSS}</style>{h}");p.evaluate("document.fonts.ready");p.wait_for_timeout(250);p.screenshot(path=f"{d}/{i:02d}.png")
      print(k,len(L))
    br.close()
