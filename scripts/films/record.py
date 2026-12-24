import sys,os,json,re,warnings;warnings.filterwarnings("ignore")
sys.path.insert(0,"/home/claude/promo2")
import numpy as np,soundfile as sf,torch,torchaudio
from story import S,CAST
R="/home/claude/promo2/vo";os.makedirs(R+"/ref",exist_ok=True);torch.set_num_threads(2)
TXT="Right, listen. I didn't plan any of this, honestly. I got up, I had some toast, and then the whole day just went sideways. But you know what? I'd do it all again tomorrow."
if not os.path.exists(R+"/ref/ok"):
  from kokoro_onnx import Kokoro
  k=Kokoro("/home/claude/tts/kokoro-v1.0.onnx","/home/claude/tts/voices-v1.0.bin")
  for v in set(CAST.values()):
    a,r=k.create(TXT,voice=v,speed=1.0,lang="en-gb" if v[0]=="b" else "en-us");sf.write(f"{R}/ref/{v}.wav",a,r)
  open(R+"/ref/ok","w").write("1");del k
from faster_whisper import WhisperModel
W=WhisperModel("base.en",compute_type="int8")
import logging;logging.disable(logging.WARNING)
import chatterbox.models.t3.t3 as t3m
t3m.tqdm=lambda x,**k:x
from chatterbox.tts import ChatterboxTTS
m=ChatterboxTTS.from_pretrained(device="cpu")
norm=lambda s:re.sub(r"[^a-z0-9 ]","",s.lower().replace("'","")).split()
NUM={"fifteen":"15","two":"2","ten":"10","eleven":"11","thirty":"30","eight":"8","seven":"7","five":"5","four":"4","three":"3","twenty":"20","percent":""}
def score(a,sr,text):
  n=int(len(a)*16000/sr);b=np.interp(np.arange(n)*sr/16000,np.arange(len(a)),a).astype("float32");h=norm(" ".join(s.text for s in W.transcribe(b,language="en")[0]));g=norm(text)
  f=lambda L:[NUM.get(x,x) for x in L if NUM.get(x,x)];h,g=f(h),f(g);import difflib;return difflib.SequenceMatcher(None,h,g).ratio()," ".join(h)
import copy
CC={}
def cond(v,x):
  if v not in CC: m.prepare_conditionals(f"{R}/ref/{v}.wav",exaggeration=x);CC[v]=m.conds
  m.conds=CC[v]
order=["cell","meet","pizza","pizza_end","nurse","nurse_end","build","build_end","cert","car","drive","siren","chase","arrest","court","yard","library","release","back","title","day","prison","boss","sim","jobs","launch"]
T=json.load(open(R+"/times.json")) if os.path.exists(R+"/times.json") else {}
for sc in order:
  for i,(who,line,feel,gap) in enumerate(S[sc]):
    f=f"{R}/{sc}-{i:02d}.wav"
    if os.path.exists(f): continue
    best=None
    for k in range(4):
      torch.manual_seed(1000*k+i*7+len(line))
      cond(CAST[who],feel);t0=__import__('time').time();w=m.generate(line,exaggeration=feel,cfg_weight=max(.25,.55-feel*.3),temperature=.75).squeeze(0).numpy()
      e=np.abs(w)>.012*max(1e-3,np.abs(w).max())/.5;b,c=np.argmax(e),len(w)-np.argmax(e[::-1]);w=w[max(0,b-900):c+2200]
      q,h=score(w,m.sr,line);d=len(w)/m.sr;exp=max(.35,len(line)/15);pen=max(0,d/exp-1.9)*.4;q-=pen
      if best is None or q>best[0]: best=(q,h,w)
      if q>.93: break
    w=best[2];w=w/np.sqrt(np.mean(w[np.abs(w)>.02]**2))*.12;w=np.tanh(w*1.1)/1.1
    sf.write(f,w,m.sr);T[f"{sc}-{i:02d}"]=round(len(w)/m.sr,3);json.dump(T,open(R+"/times.json","w"))
    print(f"{sc}-{i} {who} {best[0]:.2f} {len(w)/m.sr:.1f}s [{best[1]}]",flush=True)
print("RECORDED",flush=True)
