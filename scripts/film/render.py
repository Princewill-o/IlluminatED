import sys,os,traceback
from scenes import *
import scenes
W=("w",1920,1080);P=("v",1080,1920)
R=["pizza-chef","nurse","firefighter","mechanic","police","teacher","builder","barber"]
MAIN=[("hook",3)]+[(r,1.5) for r in R]+[("shift",4),("phone",2.5),("panic",2.5),("race",2.5),("drive",2),("friends",3),("sim",3),("cert",2.5),("end",4)]
VERT=[("hook",2.5)]+[(r,1) for r in R]+[("race",2.5),("friends",2.5),("sim",2.5),("cert",2.5),("end",3.5)]
if __name__=="__main__":
  jobs=[(n,s,1920,1080) for n,s in MAIN]+[(n,s,1080,1920) for n,s in VERT]
  me=int(sys.argv[1])
  for i,(n,s,w,h) in enumerate(jobs):
    out=f"film-out/{n}{'-v' if h>w else ''}.mp4"
    if i%2!=me or os.path.exists(out): continue
    for k in range(2):
      try: role(n,s,w,h) if n in ROLES else getattr(scenes,n)(s,w,h); break
      except Exception as e: print(n,"ERR",str(e)[:200],flush=True)
