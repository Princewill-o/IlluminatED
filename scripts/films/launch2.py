"""The launch film again: new shots, new voice, real music, and a question on screen from the first frame."""
import sys;sys.path[:0]=["/home/claude/promo2","/home/claude/promo"]
import json,re,subprocess,os,soundfile as sf,cut2
from story import S
import hpages
hpages.P="/home/claude/promo2/q"
K=["hello","city","jobs","shift","sim","race","friends","cert","end"];MIN=[2.3,2.4,2.5,3.6,2.6,2.4,2.4,2.9,5.2]
t=0;L=[]
for k,(w,x,f,g),m,i in zip(K,S["launch"],MIN,range(9)):
  d=0 if i==0 else len(sf.read(f"vo/launch-{i:02d}.wav")[0])/24000
  dur=round(max(m,d+.55)*30)/30;L.append(dict(plate="a:"+k,t=t,dur=dur,vo=t+(.55 if k!="end" else 1.0),i=i,text=x,d=d));t=round(t+dur,4)
src=open("/home/claude/promo/hpages.py").read();a=src.index("def launch(");code=src[a:]
code=code.replace('hello=("Hello.","")','hello=("What if you could ","try the job first?")').replace("k==='hello'?'230px'","k==='hello'?'150px'")
code=code.replace("const z=0","").replace("z=out((u-.12)/.55),x=","z=k===K[0]?1:out((u-.12)/.55),x=")
hpages.__dict__.update(b64=hpages.b64)
fr=hpages.frames
def frames(p,n):
  s={"end-L":"q/end-L","nurse-L":"q/nurse-L","pizza-L":"plates/gp-pizza-chef-L","square-L":"q/square-L","pizza2-L":"q/pizza2-L","builder-L":"q/builder-L"}.get(p)
  P=hpages.P;hpages.P="/home/claude/promo2/"+os.path.dirname(s) if s else "/home/claude/promo/plates";r=fr(os.path.basename(s) if s else p,n);hpages.P=P;return r
code=code.replace('.tk{{position:absolute;','.tk{{display:none;position:absolute;')
hpages.frames=frames;exec(code,hpages.__dict__)
st=[float(x) for x in sys.argv[1:]] or None
hpages.launch(L,t,st)
if not st:
  sg=[dict(plate="launch",off=0,dur=t,lines=[dict(who="CALM",text=l["text"],t=l["vo"],d=l["d"],n="launch",i=l["i"],gap=0,quiet=True) for l in L if l["i"]],sfx=[("whoosh",l["t"]-.05,.45) for l in L[1:]]+[("ding",L[7]["t"]+.75,.7),("impact",L[8]["t"]+.05,.8)],bed=None,mus="732",label=None)]
  f=dict(fmt="L",hook=("",0),segs=sg);wav,tot=cut2.audio("08-the-launch-film",f)
  m=subprocess.run(["ffmpeg","-i",wav,"-af","loudnorm=I=-16:TP=-4:LRA=11:print_format=json","-f","null","-"],capture_output=True,text=True).stderr;j=json.loads(m[m.rindex("{"):])
  subprocess.run(["ffmpeg","-y","-loglevel","error","-i","q/launch-L.mp4","-i",wav,"-map","0:v","-map","1:a","-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-af",f"loudnorm=I=-16:TP=-4:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']},aresample=48000","-c:a","aac","-b:a","192k","-t",f"{tot:.3f}","-movflags","+faststart","out/IllumWorld-08-the-launch-film.mp4"],check=True);print("launch",tot)
