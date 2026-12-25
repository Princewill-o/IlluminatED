"""The other films' game shots again, at the same quality as the story."""
import sys,os
os.environ["FILM"]="/home/claude/promo2/q"
sys.path[:0]=["/home/claude/promo2","/home/claude/promo"]
import acted
os.environ["FILM"]="/home/claude/promo2/q"
import plates as p
p.STAGE=p.STAGE.replace("const FIT={","const FIT={cop:{top:'top-blocky-police-navy',topColor:'topcol-auto',bottom:'bottom-blocky-police-navy',hat:'hat-cap'},ward:{top:'top-blocky-paramedic-emerald',topColor:'topcol-auto'},mech:{top:'top-dungarees',shoes:'shoes-boots'},fire:{top:'top-hivis',topColor:'topcol-auto',hat:'hat-hardhat',shoes:'shoes-boots'},barb:{top:'top-apron',topColor:'topcol-auto'},teach:{top:'top-suit',face:'face-round'},",1)
st=p.store;p.store=lambda *a:st(*a)+acted.QUAL
for r,fit,clip in(("pizza-chef","chef","cook"),("nurse","ward","clipboard"),("firefighter","fire","em:hero-pose"),("mechanic","mech","hammer"),("police","cop","em:point"),("teacher","teach","direct"),("builder","builder","hammer"),("barber","barb","em:thumbs-up")):
  p.plate("r-"+r,"role-"+r,"act(H,'%s',[[0,9,10.8,'%s',0]])"%(fit,clip),"C(8.4+t*.5,1.35,15.2-t*.5,9,1.0,10.8,38)","C(8.5+t*.5,1.35,15-t*.6,9,1.05,10.8,44)",clear=6,at=(9,12))
n,f,s=sys.argv[1],sys.argv[2],float(sys.argv[3]);S=[float(x) for x in sys.argv[4:]] or None
if n.startswith('gp-'):
  import shutil,importlib.util as U;z=U.spec_from_file_location('gplay','/home/claude/promo2/play.py');play=U.module_from_spec(z);z.loader.exec_module(play);r=n[3:];play.play(r,{'builder':7}.get(r,1),f);shutil.copy(f'/home/claude/promo2/plates/{n}-{f}.mp4',f'/home/claude/promo2/q/{n}-{f}.mp4')
elif n=="race":
  import scenes;o=scenes.film
  def g(*a,**k): k["storage"]=acted.QUAL;return o(*a,**k)
  scenes.film=g;sys.argv=["one.py","race",f,str(s)];src=open("/home/claude/promo/one.py").read().replace('/home/claude/promo/plates"','/home/claude/promo2/q"');exec(src)
else: p.shoot(n,s,f,S)
