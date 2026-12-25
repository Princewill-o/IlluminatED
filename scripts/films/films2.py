import sys
from cut2 import *
def jason(fmt):
  g=lambda r,n,**k:G(r,n,fmt,**k)
  return dict(
   cell=lambda **k:A("cell",sfx=[("jail",0,.9),("keys",.25,.5)],bed=("resto",.25),**k),
   meet=lambda **k:A("meet",bed=("park",1),**k),
   pizza=lambda **k:g("pizza-chef","pizza",bed=("fry",1),**k),
   pizza_end=lambda **k:A("pizza_end",bed=("resto",.8),**k),
   nurse=lambda **k:g("nurse","nurse",**k),nurse_end=lambda **k:A("nurse_end",**k),
   build=lambda **k:g("builder","build",bed=("site",.8),**k),build_end=lambda **k:A("build_end",sfx=[("brick",1.35,.5)],bed=("site",.7),**k),
   cert=lambda **k:A("cert",sfx=[("cheer",0,.55,4)],bed=("park",.7),**k),
   car=lambda **k:A("car",sfx=[("driveby",0,.7,1.6),("doorslam",1.75,.7),("horn",.9,.3)],bed=("park",1),**k),
   drive=lambda **k:A("drive",sfx=[("engine",0,.6),("horn",1.5,.5),("horn",5.0,.5)],bed=("park",1.6),**k),
   siren=lambda **k:A("siren",sfx=[("siren",0,.6,2.4)],bed=("night",1),**k),
   chase=lambda **k:A("chase",sfx=[("run",0,.9,4),("siren",0,.28,4)],bed=("night",1),**k),
   arrest=lambda **k:A("arrest",sfx=[("impact",0,.7),("siren",0,.16,3)],bed=("night",1.4),**k),
   court=lambda **k:A("court",sfx=[("gavel",.05,1),("gavel",.4,1),("gavel",SR_G(),1.2)],**k),
   yard=lambda **k:A("yard",sfx=[("jail",0,.9)],bed=("park",.6),**k),
   library=lambda **k:A("library",**k),
   release=lambda **k:A("release",sfx=[("jail",0,.7)],bed=("park",1),**k),
   back=lambda **k:A("back",sfx=[("clap",4.6,.5,3)],bed=("resto",.8),**k))
def SR_G():
  L,_=seq("court");return L[2]["t"]+L[2]["d"]+.12
END=lambda d=3,line=None:P("end",d,line=line,lead=.5,sfx=[("impact",0,.6)],mus="=")
def j(n,fmt="V"):
  J=jason("L" if n.startswith("01") else fmt)
  if n=="01-jason-the-film": return dict(fmt="L",hook=("He said it was orange.",2.4),cta="Live a whole career. Try not to get arrested.",segs=[
    J["cell"](mus=None),J["meet"](mus="371",label="Three weeks earlier"),J["pizza"](label="First shift"),J["pizza_end"](),J["nurse"](label="Second shift"),J["nurse_end"](),J["build"](label="Third shift"),J["build_end"](),J["cert"](label="Payday"),J["car"](),J["drive"](mus="738"),J["siren"](mus="676"),J["chase"](),J["arrest"](mus=None),J["court"](),J["yard"](mus="135",label="HMP Thames"),J["library"](),J["release"](mus=("130",0),label="Day of release"),J["back"](),END(3.6,("title",None))])
  if n=="02-jason-episode-1": return dict(fmt="V",hook=("He moved to the city with nothing",2.8),cta="Next: Jason goes for a drive",segs=[
    J["meet"](mus="371"),J["pizza"](label="First shift"),J["pizza_end"](),J["nurse"](label="Second shift"),J["nurse_end"](),J["build"](label="Third shift"),J["build_end"](),J["cert"](),J["car"](mus="738"),END(2.6)])
  if n=="03-jason-episode-2": return dict(fmt="V",hook=("How many red lights is too many?",2.8),cta="Next: life inside",segs=[
    J["cell"](mus=None),J["drive"](mus="738",label="Earlier that night"),J["siren"](mus="676"),J["chase"](),J["arrest"](mus=None),J["court"](),END(2.6)])
  if n=="04-jason-episode-3": return dict(fmt="V",hook=("Prison. For traffic lights.",2.8),cta="Write your own story",segs=[
    J["yard"](mus="135"),J["library"](),J["release"](mus="130",label="Day of release"),J["back"](),END(3.4,("title",None))])
m="@maya"
def others(n):
  D=lambda i:[i]
  if n=="05-a-day-in-the-life": return dict(fmt="V",hook=("A day in my life. I am already late.",2.6),segs=[
    P("home"+m,0,line=("day",[0]),clock="07:00",mus="140",sfx=[("shutter",0,.4)]),P("walk"+m,0,line=("day",[1]),clock="08:00",bed=("park",1),sfx=[("steps",0,.5)]),P("nurse"+m,0,line=("day",[2,3]),clock="09:00",sfx=[("tick",0,.5)]),
    P("square"+m,0,line=("day",[4]),clock="12:30",bed=("park",1),sfx=[("cheer",.4,.4,3)]),P("builder"+m,0,line=("day",[5,6]),clock="13:30",bed=("site",.8)),P("court"+m,0,line=("day",[7]),clock="15:00",sfx=[("gavel",0,.9)]),
    P("race",0,line=("day",[8]),clock="16:00",sfx=[("engine",0,.5)]),P("night"+m,0,line=("day",[9]),clock="21:00",bed=("night",1)),END(3,("day",[10]))])
  if n=="06-pick-a-job": 
    r=["pizza-chef","nurse","firefighter","mechanic","police","teacher","builder","barber"];bed={"pizza-chef":("fry",1),"builder":("site",1)}
    s=[P("hook",0,line=("jobs",[0]),mus="702",sfx=[("riser",.4,.5)])]+[P("r-"+x,1.0,line=("jobs",[i+1]),lead=.06,sfx=[("tick",0,.7)],bed=bed.get(x)) for i,x in enumerate(r)]
    return dict(fmt="V",hook=("You have 10 seconds. Pick a job.",2.6),cta="Which one did you pick?",segs=s+[P("gp-pizza-chef",0,off=0,line=("jobs",[9,10,11]),bed=("fry",1),sfx=[("impact",0,.7),("ding",3,.4)]),END(2.6)])
  if n=="07-prison-in-a-careers-game": 
    A_=lambda p,l,**k:P(p,0,line=("prison",l),**k)
    return dict(fmt="V",names={"CUST":"Friend"},hook=("Wait. You can go to PRISON?",2.6),cta="It's a careers game. Mostly.",segs=[A_("yard@o",[0],mus="135"),A_("red",[1,2,3],sfx=[("engine",0,.5),("horn",1.2,.5)],mus="738"),A_("arrest@o",[4],off=.3,sfx=[("siren",0,.5,2.2),("impact",0,.7)],bed=("night",1)),A_("cell@o",[5],sfx=[("jail",0,.9)]),A_("court@o",[6,7],sfx=[("gavel",1.0,.9),("gavel",2.4,1)]),A_("library@o",[8,9],mus="135"),A_("yard@o",[10,11],off=1.7),END(2.6)])
  if n=="09-beat-the-boss":
    Q=lambda p,l,**k:P("q:"+p,0,line=("boss",l),**k)
    return dict(fmt="V",names={"CUST":"You","MARCUS":"Your boss"},hook=("Your boss has one question",2.4),cta="Your turn.",segs=[Q("ask",[0],mus="834",sfx=[("impact",0,.6)]),Q("q1",[1],sfx=[("tick",x,.7) for x in(2.8,3.8,4.6,5.1,5.4)]),Q("a1",[2,3,4],sfx=[("ding",0,.8)]),Q("q2",[5],sfx=[("tick",x,.7) for x in(1.9,2.7,3.2,3.5)]),Q("a2",[6,7],sfx=[("ding",0,.8)]),P("q:ask",0,line=("boss",[8]),off=2.4),END(2.8)])
  if n=="10-first-day-as-an-engineer":
    X=lambda p,l,**k:P(p,0,line=("sim",l),**k)
    return dict(fmt="V",names={"GRACE":"Your manager","JASON":"You"},hook=("Your first day. It's already on fire.",2.6),cta="Try the job before you choose it.",segs=[X("simv",[0,1,2],mus="834",sfx=[("pop",.1,.6)]),X("simv",[3,4,5],off=5.2,sfx=[("click",1.6,.7),("click",2.2,.7)]),X("path",[6],sfx=[("whoosh",0,.6)]),X("cert@o",[7],sfx=[("ding",.55,.7)]),END(2.6)])
ALL=["01-jason-the-film","02-jason-episode-1","03-jason-episode-2","04-jason-episode-3","05-a-day-in-the-life","06-pick-a-job","07-prison-in-a-careers-game","09-beat-the-boss","10-first-day-as-an-engineer"]
if __name__=="__main__":
  for q in sys.argv[1:] or ALL:
    n=[x for x in ALL if x.startswith(q)][0]
    try: run(n,j(n) if "jason" in n else others(n))
    except (AssertionError,FileNotFoundError) as e: print(n,"waiting for",e)
