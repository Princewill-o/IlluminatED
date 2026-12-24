"""Cuts each film: trims plates, burns captions, mixes voice, music and effects. One encode per film."""
import sys,os,subprocess,json,re
sys.path[:0]=["/home/claude/promo"]
import numpy as np,soundfile as sf
from timeline import build
from sound import fx,music,SR
P="/home/claude/promo/plates";TL,_=build()
SFX={"cell":[("clang",0)],"booking":[("shutter",.95)],"court":[("gavel",.1)],"cert":[("ding",.55),("ding",.9),("ding",1.2)],"chase":[("steps",0)],"siren":[("siren",0)],"arrest":[("siren",0),("hit",1.15)],"car":[("engine",0),("hit",1.4)],"drive":[("engine",0)],"red":[("engine",0)],"race":[("engine",0)],"q:q1":[("tick",x) for x in (2.8,3.8,4.6,5.1,5.4)],"q:q2":[("tick",x) for x in (1.9,2.7,3.2,3.5)],"q:a1":[("good",0),("pop",.5),("pop",1.1),("pop",1.7)],"q:a2":[("good",0),("pop",.5),("pop",1.1)],"square":[("pop",.1)],"end":[("hit",0)],"q:ask":[("hit",.05)]}
def ts(t): t=max(0,t);return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
from PIL import ImageFont
def width(t,fs): return ImageFont.truetype("/home/claude/promo/fonts/IllumDisplay.ttf",1000).getlength(t)*fs/1000*.92
def ass(v,f):
  V=f["fmt"]=="V";W,H=(1080,1920) if V else (1920,1080);fs=92 if V else 78
  out=[f"[Script Info]\nScriptType: v4.00+\nPlayResX: {W}\nPlayResY: {H}\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
   f"Style: C,IllumDisplay,{fs},&H00FFFFFF,&H00FFFFFF,&H00261009,&H78261009,0,0,0,0,100,100,-2,0,1,{7 if V else 5},3,5,70,70,0,1",
   f"Style: Big,IllumDisplay,{190 if V else 236},&H00FFFFFF,&H00FFFFFF,&H00261009,&H78261009,0,0,0,0,100,100,-7,0,1,6,4,5,20,20,0,1",
   "Style: Chip,IllumDisplay,54,&H003B2314,&H003B2314,&H003DCBFF,&H003DCBFF,0,0,0,0,100,100,-1,0,1,0,0,5,20,20,0,1",
   "Style: Star,DejaVu Sans,120,&H003DCBFF,&H003DCBFF,&H00261009,&H78261009,0,0,0,0,100,100,0,0,1,7,3,5,20,20,0,1",
   "\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
  E=lambda a,b,s,t,l=1:out.append(f"Dialogue: {l},{ts(a)},{ts(b)},{s},,0,0,0,,{t}")
  def chip(a,b,x,y,text,fs):
    w,h=width(text,fs)*.9+fs*1.15,fs*1.5;r=h/2;k=r*.5523;P=lambda *q:" ".join(f"{v:.0f}" for v in q)
    d=f"m {P(r,0)} l {P(w-r,0)} b {P(w-r+k,0,w,r-k,w,r)} b {P(w,r+k,w-r+k,h,w-r,h)} l {P(r,h)} b {P(r-k,h,0,r+k,0,r)} b {P(0,r-k,r-k,0,r,0)}"
    an="\\fscx70\\fscy70\\t(0,170,\\fscx100\\fscy100)"
    E(a,b,"Chip",f"{{\\pos({x},{y})\\an5{an}\\c&H3DCBFF&\\p1}}{d}{{\\p0}}",4);E(a,b,"Chip",f"{{\\pos({x},{y})\\fs{fs}{an}}}{text}",5)
  for i,l in enumerate(f["lines"]):
    n=l["plate"].split("@")[0];cx=W//2
    top=V and n in("simv","race","path");y=((430 if l['clock'] else 330) if top else 1360 if n in("cert","q:ask") else 1330) if V else 930
    if n=="end": y=1200 if V else 690
    words=l["text"].split();size=4 if V else 7;ch=[]
    cur=[]
    if n=="end": cur=words;words_=[]
    for w in ([] if n=="end" else words):
      cur.append(w)
      if len(cur)>=size or re.search(r"[.?!,]$",w): ch.append(cur);cur=[]
    if cur: ch.append(cur)
    # one lonely short word reads better with its neighbour
    j=0
    while j<len(ch)-1:
      if len(ch[j])==1 and len(ch[j+1])<size and not re.search(r"[.?!]$",ch[j][-1]): ch[j:j+2]=[ch[j]+ch[j+1]]
      else: j+=1
    tot=sum(len(w)+(5 if re.search(r"[.?!]$",w) else 3 if w.endswith(",") else 1) for w in words) or 1;t=l["vo"];k=l["volen"]/tot
    for ci,c in enumerate(ch):
      a0=t
      for wi,w in enumerate(c):
        a=t;t+=k*(len(w)+(5 if re.search(r"[.?!]$",w) else 3 if w.endswith(",") else 1));e=t
        if wi==len(c)-1: e=t if ci<len(ch)-1 else l["t"]+l["dur"] if n=="end" else min(l["t"]+l["dur"],t+.45)
        pop="\\fscx84\\fscy84\\t(0,110,\\fscx104\\fscy104)\\t(110,170,\\fscx100\\fscy100)" if wi==0 else ""
        E(a if wi else max(l["t"],a-.04),e,"C",f"{{\\pos({cx},{y}){pop}}}"+" ".join((f"{{\\c&H3DCBFF&}}{x}{{\\c&HFFFFFF&}}" if q==wi else x) for q,x in enumerate(c)),3)
    a,b=l["t"],l["t"]+l["dur"]
    if l["clock"]: chip(a,b,cx,250,l["clock"],76)
    if n=="siren":
      for s in range(5): E(a+.08+s*min(.3,l["dur"]/8),b,"Star",f"{{\\pos({cx-260+s*130},{330 if V else 150})\\fscx220\\fscy220\\t(0,130,\\fscx100\\fscy100)}}★")
    if n=="end":
      yy=900 if V else 400;E(a+.05,b,"Big",f"{{\\pos({cx},{yy})\\blur14\\fscx82\\fscy82\\t(0,260,\\blur0\\fscx100\\fscy100)}}IllumWorld",2);chip(a+.45,b,cx,yy+(560 if V else 520),"illumed.co.uk",56);E(a,b,"Big",f"{{\\pos(0,0)\\an7\\bord0\\shad0\\c&H3A1410&\\alpha&H70&\\fad(200,0)\\p1}}m 0 0 l {W} 0 {W} {H} 0 {H}{{\\p0}}",0)
  if f["tag"]: chip(0,2.4,W//2,250,f["tag"],58)
  p=f"/home/claude/promo/out/{v}.ass";open(p,"w").write("\n".join(out)+"\n");return p
def audio(v,f):
  n=int(f["total"]*SR);vo=np.zeros(n+SR*3);se=np.zeros(n+SR*8)
  for i,l in enumerate(f["lines"]):
    a,r=sf.read(f"/home/claude/promo/vo/{v}-{i:02d}.wav");m=int(len(a)*SR/r);a=np.interp(np.arange(m)*r/SR,np.arange(len(a)),a);s=int(l["vo"]*SR);vo[s:s+len(a)]+=a
    base=l["plate"].split("@")[0];prev=f["lines"][i-1]["plate"] if i else None
    if l["plate"]!=prev:
      if i: x=fx("whoosh");s=max(0,int((l["t"]-.2)*SR));se[s:s+len(x)]+=x*.5
      for name,at in SFX.get(base,[]):
        q=at-l["off"]
        if q<-.01 and name!="siren": continue
        x=fx(name);x=x[:int((l["dur"]+(1.0 if name in("hit","clang","ding","good","gavel") else 0))*SR)] if name in("siren","engine","steps") else x
        if name in("siren","engine","steps"): x=x[:int(l["dur"]*SR)].copy();k=min(len(x),2400);x[-k:]*=np.linspace(1,0,k)
        s=int((l["t"]+max(0,q))*SR);se[s:s+len(x)]+=x*.8
    if l["clock"]: x=fx("pop");s=int(l["t"]*SR);se[s:s+len(x)]+=x*.6
  vo=vo[:n];se=se[:n];vo=vo/np.sqrt(np.mean(vo[np.abs(vo)>.01]**2))*.13
  env=np.convolve(np.abs(vo),np.ones(9600)/9600,"same");duck=1-.62*np.clip(env/.045,0,1)
  mu=music(f["mood"],f["total"])*.34;k=int(.7*SR);mu[-k:]*=np.linspace(1,0,k)[:,None]
  mix=mu*duck[:,None]+vo[:,None]*1.15+se[:,None]*.42;mix=np.tanh(mix*1.25)/1.12;p=f"/home/claude/promo/out/{v}.wav";sf.write(p,mix.astype("float32"),SR);return p
def run(v,only=None):
  f=TL[v];fmt=f["fmt"];inp=[];fl=[];launch=v.startswith("08")
  if launch: inp=["-i",f"{P}/launch-L.mp4"];chain="[0:v]null[j]"
  else:
    for i,l in enumerate(f["lines"]):
      n=l["plate"];d=l["dur"];nf=round((l["t"]+d)*30)-round(l["t"]*30)
      if n.startswith("r:"): src=f"/home/claude/film/{n[2:]}-v.mp4";fl.append(f"[{i}:v]setpts=PTS*{max(1,nf/30):.4f},fps=30,trim=end_frame={nf},setpts=PTS-STARTPTS[v{i}]")
      else: src=f"{P}/{n}-{fmt}.mp4";s=round(l["off"]*30);z="" ;fl.append(f"[{i}:v]trim=start_frame={s}:end_frame={s+nf},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1,trim=end_frame={nf}[v{i}]")
      assert os.path.exists(src),src
      inp+=["-i",src]
    chain=";".join(fl)+";"+"".join(f"[v{i}]" for i in range(len(f["lines"])))+f"concat=n={len(f['lines'])}:v=1[j]"
  a=audio(v,f);out=f"/home/claude/promo/out/IllumWorld-{v}.mp4"
  if not launch: chain+=f";[j]subtitles={ass(v,f)}:fontsdir=/home/claude/promo/fonts[o]"
  else: chain+=";[j]null[o]"
  subprocess.run(["ffmpeg","-y","-loglevel","error",*inp,"-i",a,"-filter_complex",chain,"-map","[o]","-map",f"{len(inp)//2}:a","-c:v","libx264","-crf","21","-preset","fast","-pix_fmt","yuv420p","-r","30","-c:a","aac","-b:a","192k","-t",f"{f['total']:.3f}","-movflags","+faststart",out],check=True);print(v,"cut",flush=True)
if __name__=="__main__":
  for v in (sys.argv[1:] or TL):
    v=[k for k in TL if k.startswith(v)][0]
    try: run(v)
    except AssertionError as e: print(v,"waiting for",e)
