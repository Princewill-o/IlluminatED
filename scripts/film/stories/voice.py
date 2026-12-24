import sys,json,os
sys.path.insert(0,"/home/claude/promo")
from scripts import V
from kokoro_onnx import Kokoro
import soundfile as sf,numpy as np
os.makedirs("/home/claude/promo/vo",exist_ok=True)
k=Kokoro("/home/claude/tts/kokoro-v1.0.onnx","/home/claude/tts/voices-v1.0.bin");T={}
for v,d in V.items():
  T[v]=[]
  for i,l in enumerate(d["lines"]):
    a,r=k.create(l[1],voice=d["voice"],speed=d["speed"],lang="en-gb")
    m=np.abs(a)>.01;b,e=np.argmax(m),len(a)-np.argmax(m[::-1]);a=a[max(0,b-300):e+1500]
    sf.write(f"/home/claude/promo/vo/{v}-{i:02d}.wav",a,r);T[v].append(round(len(a)/r,3))
  print(v,round(sum(T[v])+sum(l[3] for l in d["lines"]),1),flush=True)
json.dump(T,open("/home/claude/promo/vo/times.json","w"))
