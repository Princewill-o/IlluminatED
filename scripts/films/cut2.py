"""Cuts the acted films: shots, word captions in each speaker's colour, a hook on screen from frame one, recorded sounds and music."""
import sys,os,subprocess,json,re
import numpy as np,soundfile as sf
from story import S
from PIL import ImageFont
R="/home/claude/promo2";SR=48000;PL=[R+"/plates",R+"/q",'/home/claude/promo/plates']
LEAD={"meet":1.0,"car":1.7,"release":1.6,"back":1.2,"chase":.25,"siren":.5,"arrest":.35,"cell":.5,"court":.6}
NAME=dict(JASON=("Jason","&H3DCBFF&"),MIA=("Mia","&HFFB46B&"),MARCUS=("Chef Marcus","&H7DE38A&"),GRACE=("Grace","&HE6A8FF&"),BEV=("Bev","&H7DE38A&"),OFFICER=("Police","&HFFA05A&"),JUDGE=("Judge","&HB7B7FF&"),SAM=("Sam","&H7DE38A&"),CUST=("Customer","&HE6A8FF&"),OWNER=("Customer","&HE6A8FF&"),MAYA=("Maya","&H3DCBFF&"),HOST=("","&H3DCBFF&"),CALM=("","&H3DCBFF&"))
F={}
def ld(p,ch=1):
  b=subprocess.run(["ffmpeg","-loglevel","error","-i",p,"-ac",str(ch),"-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout;a=np.frombuffer(b,"float32").astype(float);return a.reshape(-1,ch) if ch>1 else a
C={}
def fx(n):
  if n not in C:
    import glob;p=glob.glob(f"{R}/sfx/{n}.*")[0];a=ld(p);e=np.abs(a)>.02*np.abs(a).max();a=a[max(0,np.argmax(e)-200):];r=np.sqrt(np.mean(a[:SR*2]**2));C[n]=a/max(1e-6,np.abs(a).max())
  return C[n]
def vo(n,i): return ld(f"{R}/vo/{n}-{i:02d}.wav")
def seq(n,t=None,which=None):
  t=LEAD.get(n,.35) if t is None else t;L=[]
  for i,(w,x,f,g) in enumerate(S[n]):
    if which and i not in which: continue
    a,r=sf.read(f"{R}/vo/{n}-{i:02d}.wav");d=len(a)/r;L.append(dict(who=w,text=x,t=t,d=d,n=n,i=i,gap=g));t+=d+g
  return L,t
def A(n,sfx=(),bed=None,mus="=",label=None,cut=None,vol=1):
  """an acted scene, exactly as filmed; cut=(from line, to line) keeps part of it"""
  L,T=seq(n);a,b=0,T
  if cut: a=0 if cut[0]==0 else L[cut[0]]["t"]-.1;b=L[cut[1]]["t"]-.1 if cut[1]<len(L) else T;L=[dict(l,t=l["t"]-a) for l in L if a<=l["t"]<b]
  return dict(plate=n,off=a,dur=b-a,lines=L,sfx=list(sfx),bed=bed,mus=mus,label=label)
def G(role,n,fmt,sfx=(),bed=None,mus="=",label=None):
  """a real shift: lines land on what happens in the game"""
  j=json.load(open(f"{R}/plates/gp-{role}-{fmt}.json"));ev=dict((s,f/30) for f,s in j["ev"][::-1]);done=j["done"]/30;cnt={}
  for f,s in j["ev"]:
    k=int(s.split("|")[1]);cnt.setdefault(k,f/30)
  L,_=seq(n,.3);last=0
  if n=="pizza":
    o=cnt.get(3,6);sh=max(0,o+.1-L[4]["t"]);L[4]["t"]+=sh;L[5]["t"]+=sh;L[6]["t"]=max(done+.1,L[5]["t"]+L[5]["d"]+.2)
  e=L[-1]["t"]+L[-1]["d"]+.35;T=max(done+1.1,e)
  s=[("tick",f/30,.5) for k,f in [(k,v*30) for k,v in cnt.items()] if k]+[("ding",done,.8),("clap",done+.15,.35)]
  cover=(done-.02,{"pizza-chef":31,"nurse":34,"builder":118}[role],596 if role=="builder" else 540) if fmt=="V" else (done-.02,{"pizza-chef":35,"nurse":34,"builder":118}[role],220 if role=="builder" else 177)
  return dict(cover=cover,plate="gp-"+role,off=0,dur=round(T*30)/30,lines=L,sfx=s+list(sfx),bed=bed,mus=mus,label=label)
def P(plate,dur,off=0,line=None,sfx=(),bed=None,mus="=",label=None,big=None,lead=.12,clock=None):
  """a plain shot; line=(scene, numbers) speaks over it"""
  L=[]
  if line: L,e=seq(line[0],lead,line[1]);dur=max(dur,e)
  return dict(plate=plate,off=off,dur=round(dur*30)/30,lines=L,sfx=list(sfx),bed=bed,mus=mus,label=label,big=big,clock=clock)
def width(t,fs): return ImageFont.truetype("/home/claude/promo/fonts/IllumDisplay.ttf",1000).getlength(t)*fs/1000*.92
def ts(t): t=max(0,t);return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
def ass(v,f):
  V=f["fmt"]=="V";W,H=(1080,1920) if V else (1920,1080);cx=W//2;fs=88 if V else 66
  o=[f"[Script Info]\nScriptType: v4.00+\nPlayResX: {W}\nPlayResY: {H}\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
   f"Style: C,IllumDisplay,{fs},&H00FFFFFF,&H00FFFFFF,&H00261009,&H78261009,0,0,0,0,100,100,-2,0,1,{7 if V else 5},3,5,60,60,0,1",
   f"Style: Chip,IllumDisplay,54,&H003B2314,&H003B2314,&H003DCBFF,&H003DCBFF,0,0,0,0,100,100,-1,0,1,0,0,5,20,20,0,1","\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
  E=lambda a,b,s,t,l=1:o.append(f"Dialogue: {l},{ts(a)},{ts(b)},{s},,0,0,0,,{t}")
  def box(a,b,x,y,text,fs,fill="&H3DCBFF&",ink="&H3B2314&",pop=True,rad=None):
    w,h=width(text,fs)+fs*1.0,fs*1.42;r=rad or h*.28;k=r*.5523;Q=lambda *q:" ".join(f"{v:.0f}" for v in q)
    d=f"m {Q(r,0)} l {Q(w-r,0)} b {Q(w-r+k,0,w,r-k,w,r)} l {Q(w,h-r)} b {Q(w,h-r+k,w-r+k,h,w-r,h)} l {Q(r,h)} b {Q(r-k,h,0,h-r+k,0,h-r)} l {Q(0,r)} b {Q(0,r-k,r-k,0,r,0)}"
    an="\\fscx80\\fscy80\\t(0,150,\\fscx100\\fscy100)" if pop else ""
    E(a,b,"Chip",f"{{\\pos({x},{y})\\an5{an}\\c{fill}\\p1}}{d}{{\\p0}}",6);E(a,b,"Chip",f"{{\\pos({x},{y})\\fs{fs}{an}\\c{ink}}}{text}",7)
  def wrap(t,fs,mx):
    L=[""]
    for w in t.split():
      if width((L[-1]+" "+w).strip(),fs)>mx: L.append(w)
      else: L[-1]=(L[-1]+" "+w).strip()
    return L
  # the hook is already on screen in the first frame, so there is no pop on it
  hk,hd=f["hook"];hf=88 if V else 76;hy=160 if V and f["segs"][0]["plate"]=="simv" else 300 if V else 130;R_=wrap(hk,hf,W*(.80 if V else .62))
  for i,x in enumerate(R_): box(0,hd,cx,hy+i*hf*1.5,x,hf,fill="&HFFFFFF&" if i%2==0 else "&H3DCBFF&",pop=False)
  T=0;seen=set()
  for sg in f["segs"]:
    end=T+sg["dur"];gp=sg["plate"].startswith("gp-")
    if sg.get("label"): 
      box(max(T+.15,hd+.1 if T==0 else 0),T+2.3,cx,300 if V else 120,sg["label"],62 if V else 54,pop=True)
    if sg.get("cover"):
      c0,pay,cy=sg["cover"];k=1 if V else .775;x0=196 if V else 75
      E(T+c0,end,"C",f"{{\\pos({x0},{cy})\\an7\\bord0\\shad0\\c&H41261B&\\p1}}m 0 0 l {676*k:.0f} 0 {676*k:.0f} {92*k:.0f} 0 {92*k:.0f}{{\\p0}}",1);E(T+c0,end,"C",f"{{\\pos({x0+16*k:.0f},{cy+42*k:.0f})\\an4\\bord0\\shad0\\fs{56*k:.0f}\\c&H3DCBFF&}}+{pay} Clout",2)
    if sg.get("clock"): box(T,end,cx,300 if T>hd or V is False else 300+len(R_)*hf*1.5+30,sg["clock"],70)
    if sg.get("big"):
      for i,x in enumerate(wrap(sg["big"],150 if V else 170,W*.9)): E(T+.05,end,"C",f"{{\\pos({cx},{H*.44+i*160})\\fs{150 if V else 170}\\blur12\\fscx84\\fscy84\\t(0,240,\\blur0\\fscx100\\fscy100)}}{x}",4)
    if sg["plate"]=="end":
      E(T,end,"C",f"{{\\pos(0,0)\\an7\\bord0\\shad0\\c&H3A1410&\\alpha&H70&\\fad(200,0)\\p1}}m 0 0 l {W} 0 {W} {H} 0 {H}{{\\p0}}",0)
      E(T+.05,end,"C",f"{{\\pos({cx},{H*.42:.0f})\\fs{180 if V else 220}\\blur12\\fscx84\\fscy84\\t(0,240,\\blur0\\fscx100\\fscy100)}}IllumWorld",4);box(T+.4,end,cx,H*.42+(190 if V else 210),"illumed.co.uk",60)
      if f.get("cta"):
        for i,x in enumerate(wrap(f["cta"],72 if V else 60,W*.82)): E(T+.7,end,"C",f"{{\\pos({cx},{H*.42+(380 if V else 370)+i*88:.0f})\\fs{72 if V else 60}\\fad(160,0)}}{x}",4)
    y=(1510 if not gp else 1480) if V else (930 if not gp else 800)
    if V and sg['plate'].startswith('q:'): y=1720
    if V and sg['plate'] in('simv','path'): y=490
    for li,l in enumerate(sg["lines"]):
      if l.get("quiet"): continue
      words=l["text"].replace("Illume World","IllumWorld").split();mx=W*(.86 if V else .7);ch=[[]]
      for w in words:
        if width(" ".join(ch[-1]+[w]),fs)>mx or (ch[-1] and re.search(r"[.?!]$",ch[-1][-1]) and len(ch[-1])>1): ch.append([])
        ch[-1].append(w)
      wt=lambda w:len(w)+(5 if re.search(r"[.?!]$",w) else 3 if w.endswith(",") else 1)
      tot=sum(map(wt,words));t=T+l["t"];k=l["d"]/tot;nm,col=NAME[l["who"]];nm=f.get("names",{}).get(l["who"],nm);nx=T+sg["lines"][li+1]["t"]-.05 if li+1<len(sg["lines"]) else end
      stop=min(nx,T+l["t"]+l["d"]+.4,end)
      for ci,c in enumerate(ch):
        for wi,w in enumerate(c):
          a=t;t+=k*wt(w);e=t if not(ci==len(ch)-1 and wi==len(c)-1) else stop
          pop="\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)" if wi==0 else ""
          E(a,e,"C",f"{{\\pos({cx},{y}){pop}}}"+" ".join((f"{{\\c{col}}}{x}{{\\c&HFFFFFF&}}" if q==wi else x) for q,x in enumerate(c)),3)
      if nm: E(T+l["t"],stop,"C",f"{{\\pos({cx},{y-(fs*.98):.0f})\\fs{fs*.5:.0f}\\c{col}\\bord4}}{nm}",3)
    T=end
  p=f"{R}/out/{v}.ass";open(p,"w").write("\n".join(o)+"\n");return p
def audio(v,f):
  tot=sum(s["dur"] for s in f["segs"]);n=int(tot*SR);vx=np.zeros(n+SR*9);se=np.zeros(n+SR*9);be=np.zeros(n+SR*9);T=0;mus=[]
  def put(b,x,t,g): s=max(0,int(t*SR));x=x[:len(b)-s];b[s:s+len(x)]+=x*g
  for sg in f["segs"]:
    for l in sg["lines"]:
      a=vo(l["n"],l["i"]);a=a/np.sqrt(np.mean(a[np.abs(a)>.02*np.abs(a).max()]**2))*.12;put(vx,a,T+l["t"],1)
    for q in sg["sfx"]:
      name,at,g=q[:3];x=fx(name).copy()
      if len(q)>3: x=x[:int(q[3]*SR)];k=min(len(x),SR//4);x[-k:]*=np.linspace(1,0,k)
      put(se,x,T+at,g*.4)
    if sg["bed"]:
      nm,g=sg["bed"];x=fx(nm);m=int(sg["dur"]*SR);x=np.tile(x,m//len(x)+1)[:m].copy();x/=np.sqrt(np.mean(x**2));k=SR//5;x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);put(be,x,T,.018*g)
    if sg["mus"]!="=": mus.append([T,sg["mus"]])
    T+=sg["dur"]
  vx,se,be=vx[:n],se[:n],be[:n];mu=np.zeros((n,2))
  for i,(t,m) in enumerate(mus):
    if not m: continue
    tr,st=m if isinstance(m,tuple) else (m,0);e=mus[i+1][0] if i+1<len(mus) else tot;a=ld(f"/home/claude/promo/music/{tr}.mp3",2)[int(st*SR):];L=min(len(a),int((e-t)*SR),n-int(t*SR));a=a[:L].copy();a/=np.sqrt(np.mean(a**2));k=int(.04*SR);a[:k]*=np.linspace(0,1,k)[:,None];k=min(L,int((.35 if i+1<len(mus) else 1.2)*SR));a[-k:]*=np.linspace(1,0,k)[:,None];s=int(t*SR);mu[s:s+L]+=a*.075
  env=np.convolve(np.abs(vx),np.ones(7200)/7200,"same");duck=1-.62*np.clip(env/.04,0,1)
  mix=mu*duck[:,None]+vx[:,None]+se[:,None]+be[:,None];p=f"{R}/out/{v}.wav";sf.write(p,mix.astype("float32"),SR,subtype="FLOAT");return p,tot
def find(pl,fmt):
  old=pl.endswith("@o");pl=pl.replace("@o","")
  for d in (PL[1:] if old else PL):
    p=f"{d}/{pl}-{fmt}.mp4"
    if os.path.exists(p): return p
  raise AssertionError(f"{pl}-{fmt}")
def run(v,f):
  fmt=f["fmt"];src=[find(s["plate"],fmt) for s in f["segs"]]
  t=0;inp=[];fl=[]
  for i,s in enumerate(f["segs"]):
    nf=round((t+s["dur"])*30)-round(t*30);t+=s["dur"];a=round(s["off"]*30);inp+=["-i",src[i]];fl.append(f"[{i}:v]scale={'1080:1920' if fmt=='V' else '1920:1080'}:flags=lanczos,trim=start_frame={a}:end_frame={a+nf},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=6,trim=end_frame={nf},setsar=1[v{i}]")
  wav,tot=audio(v,f);k=len(src)
  # measured first, then set to -16 LUFS with a -4 dB ceiling
  m=subprocess.run(["ffmpeg","-i",wav,"-af","loudnorm=I=-16:TP=-4:LRA=11:print_format=json","-f","null","-"],capture_output=True,text=True).stderr;j=json.loads(m[m.rindex("{"):])
  ln=f"loudnorm=I=-16:TP=-4:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']},alimiter=limit=.6:level=0,aresample=48000"
  ch=";".join(fl)+";"+"".join(f"[v{i}]" for i in range(k))+f"concat=n={k}:v=1[j];[j]subtitles={ass(v,f)}:fontsdir=/home/claude/promo/fonts[o];[{k}:a]{ln}[a]"
  out=f"{R}/out/IllumWorld-{v}.mp4";subprocess.run(["ffmpeg","-y","-loglevel","error",*inp,"-i",wav,"-filter_complex",ch,"-map","[o]","-map","[a]","-c:v","libx264","-crf","19","-preset","medium","-pix_fmt","yuv420p","-r","30","-c:a","aac","-b:a","192k","-t",f"{tot:.3f}","-movflags","+faststart",out],check=True);print(v,round(tot,1),"s",flush=True)
