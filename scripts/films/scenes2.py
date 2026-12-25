"""Acted scenes: who stands where, what they do, and which way the camera looks for each line."""
CITY="city&time=day&weather=clear";NIGHT="city&time=night&weather=clear";EVE="city&time=dusk&weather=clear"
# pair: two talkers and where they stand; side: which side the camera is on (+1 = towards +z)
SC={}
def sc(n,map,js,A,B,base="abs",side=1,clear=0,at=(0,0),jail=False,fx="",first="two",shots=None,hero="jason",lines=None,dist=1.0,night=False): SC[n]=dict(map=map,js=js,A=A,B=B,base=base,side=side,clear=clear,at=at,jail=jail,fx=fx,first=first,shots=shots or {},hero=hero,lines=lines or n,dist=dist)
crowd="const cl=['em:clap','em:cheer','em:wave'];[[-2.9,-1.3],[2.9,-1.3],[-3.9,-2.1],[3.9,-2.1],[-1.9,-2.5],[1.9,-2.5]].forEach((p,i)=>act('c'+i,['casual','office','nurse','builder','doctor','casual'][i],[[0,p[0],p[1],cl[i%3],-p[0]*.12]]));"
PI="Math.PI"
sc("cell","police-station","act('OFFICER','police',[[0,16.3,7.0,'clipboard',Math.PI-.15]]);act('JASON','casual',[[0,15.5,3.6,'idle',.15]])",("JASON",15.5,3.6),("OFFICER",16.3,7.0),clear=6,at=(15.5,6),fx="cold",
  shots={0:"C(14.2+u*.5,1.75,9.6-u*.5,15.9,1.0,4.6,40)",1:"C(15.2+u*.12,1.32,5.95,15.5,1.02,3.6,42)",2:"C(14.6,1.3,5.6,16.3,1.0,7.0,44)",3:"C(15.3,1.3,6.1-u*.3,15.5,1.03,3.6,36)",4:"C(15.45,1.25,5.75-u*.25,15.5,1.03,3.6,34)"})
sc("meet",CITY,"act('JASON','casual',[[0,-4.4,1.2],[1.5,-.62,1.6,'idle',.95]]);act('MIA','mia',[[0,.72,1.55,'em:wave',-.8],[1.4,.72,1.55,'idle',-.95]]);",("JASON",-.62,1.6),("MIA",.72,1.55),base="me",clear=8,fx="warm")
sc("pizza_end","role-pizza-chef","act('JASON','chef',[[0,8.3,10.7,'idle',.9]]);act('MARCUS','boss',[[0,9.7,10.6,'idle',-.9]])",("JASON",8.3,10.7),("MARCUS",9.7,10.6),clear=9,at=(9,14))
sc("nurse_end","role-nurse","act('JASON','nurse',[[0,8.3,10.7,'idle',.9]]);act('GRACE','matron',[[0,9.7,10.6,'idle',-.9]])",("JASON",8.3,10.7),("GRACE",9.7,10.6),clear=9,at=(9,14))
sc("build_end","role-builder","act('JASON','builder',[[0,8.3,10.7,'idle',.9]]);act('BEV','builder',[[0,9.7,10.6,'clipboard',-.9]])",("JASON",8.3,10.7),("BEV",9.7,10.6),clear=9,at=(9,14))
sc("cert",EVE,"act('JASON','casual',[[0,-.68,1.6,'em:hero-pose',.8]]);act('MIA','mia',[[0,.72,1.55,'idle',-.95]]);"+crowd,("JASON",-.68,1.6),("MIA",.72,1.55),base="me",clear=9,fx="warm")
sc("car",CITY,"motor('hatchback-sports',[[0,-15,8.4],[1.6,-7.2,8.4,0]]);act('JASON','casual',[[0,-7.5,10.1,'em:clap',.9],[2.4,-7.5,10.1,'idle',.9]]);act('MIA','mia',[[0,-6.05,10.05,'idle',-.95]])",("JASON",-7.5,10.1),("MIA",-6.05,10.05),base="me",clear=9,shots={0:"C(m.x-8.6+u*.9,1.45,m.z+14.6-u*.6,m.x-(V?6.8:7.1),.95,m.z+9.2,V?58:44)"})
DRV="__drive('hatchback-sports');window.__each=t=>{if(!window.__k){window.__k=1;dispatchEvent(new KeyboardEvent('keydown',{key:'w',bubbles:true}))}}"
sc("siren",NIGHT,"motor('hatchback-sports',[[0,-6,8.4],[9,-60,8.4]]);copcar([[0,-1.6,8.4],[9,-55.6,8.4]]);copcar([[0,2.6,8.4],[9,-51.4,8.4]])",None,None,base="me",fx="police",shots={0:"const x=m.x-6-6*t;V?C(x-7.4,3.0,m.z+5.4,x+2.4,.6,m.z+8.4,52):C(x-4.4+t*.6,1.5,m.z+3.4,x+2,.6,m.z+8.4,52)"})
sc("chase",NIGHT,"act('JASON','casual',[[0,7,3.4],[7,-27,3.4]]);act('OFFICER','police',[[0,8.5,2.8],[7,-25.7,2.9]]);act('p2','police',[[0,8.9,4.1],[7,-25.3,4.0]])",None,None,base="me",clear=30,fx="police",shots={0:"const x=m.x+7-34/7*t;C(x-(V?5.8:4.6)-1.2,1.3,m.z+4.8,x+1.6,1,m.z+3.2,42)",1:"const x=m.x+7-34/7*t;C(x-(V?3.9:3.0),1.15,m.z+4.0,x+.4,1.0,m.z+3.4,40)"})
sc("arrest",NIGHT,"copcar([[0,-9.6,8.2,2.8]]);copcar([[0,-4.4,8.4,.35]]);act('JASON','casual',[[0,-7,4.4,'cuffed',Math.PI-.75]]);act('OFFICER','police',[[0,-5.65,4.35,'idle',Math.PI+.85]]);act('p2','police',[[0,-8.25,4.75,'calm',Math.PI-.7]]);act('MIA','mia',[[0,-22,4.6],[4.4,-9.7,4.6,'argue',Math.PI-.75]])",("JASON",-7,4.4),("OFFICER",-5.65,4.35),base="me",side=-1,clear=30,fx="police",first="close",shots={2:"C(m.x-9.1,1.2,m.z+2.2,m.x-9.65,1.0,m.z+4.6,42)"})
sc("court","court","act('JASON','casual',[[0,11.5,9,'cuffed',Math.PI]]);act('p1','police',[[0,9.9,9.3,'idle',Math.PI]]);act('p2','police',[[0,13.1,9.3,'idle',Math.PI]]);act('JUDGE','judge',[[0,11.5,2.35,'idle',0]]).y=1.05",None,None,clear=1.6,at=(11.5,2.3),shots={0:"u<.45?C(9.9+u*1.4,2.5,14.6-u*1.2,11.5,1.6,3.2,V?44:38):C(11.5,2.45,5.9-u*.3,11.5,2.2,2.3,40)",1:"C(11.9-u*.2,1.25,7.35,11.5,.95,9,V?66:56)",2:"C(11.5,2.4,5.5-u*.35,11.5,2.25,2.3,36)"})
sc("yard","city","act('JASON','prison',[[0,11.3,28.2,'idle',.9]]);act('SAM','prison',[[0,12.7,28.1,'idle',-.9]]);act('i1','prison',[[0,8.6,26.2,'em:press-ups',.8]]);act('i2','prison',[[0,15.6,26.3,'em:star-jumps',-.4]]);act('g','police',[[0,6.4,25.2],[16,18,25.1]])",("JASON",11.3,28.2),("SAM",12.7,28.1),clear=7,at=(12,29),jail=True)
sc("library","city","act('JASON','prison',[[0,18.3,14.2,'sit-read',.45]]);act('SAM','prison',[[0,19.9,14.2,'sit',-.55]])",("JASON",18.3,14.2),("SAM",19.9,14.2),clear=6,at=(19,15),jail=True,fx="warm",first="close")
sc("release",CITY,"act('JASON','casual',[[0,-.7,-3.4],[2.2,-.68,1.4,'idle',.9]]);act('MIA','mia',[[0,.72,1.5,'idle',-1.1]])",("JASON",-.68,1.4),("MIA",.72,1.5),base="me",clear=9,fx="warm")
sc("back","role-pizza-chef","act('JASON','casual',[[0,8.0,14.6],[1.7,8.3,10.8,'idle',.9]]);act('MARCUS','boss',[[0,9.7,10.6,'idle',-.7]]);act('x','chef',[[0,5.4,10.2,'em:clap',.6]])",("JASON",8.3,10.8),("MARCUS",9.7,10.6),clear=9,at=(9,14))
# the drive: one straight road, one very confident driver
sc("drive",EVE,"motor('hatchback-sports',[[0,14,8.4],[12,-70,8.4]]);act('w1','casual',[[0,-6,3.2],[12,8,3.2]]);act('w2','office',[[0,-24,3.0],[5,-24,3.0,'em:shrug',0]]);act('w3','builder',[[0,-38,3.2,'em:facepalm',.2]])",None,None,base="me",fx="warm",shots={
 0:"const x=m.x+14-7*t;V?C(x-6.6+u*.8,2.1,m.z+4.3,x+.6,.8,m.z+8.4,50):C(x-4.9+u*.7,1.5,m.z+4.0,x+.5,.7,m.z+8.4,48)",
 1:"const x=m.x+14-7*t;V?C(x+6,1.8,m.z+6.7,x-2,.9,m.z+8.5,54):C(x+4.6,1.2,m.z+5.4,x-3,.8,m.z+8.2,50)",
 2:"const x=m.x+14-7*t;C(x+4.9,1.35,m.z+(V?7.7:7.2),x-3,1.0,m.z+8.5,50)",
 3:"const x=m.x+14-7*t;C(x-5.2+u*.8,1.1,m.z+(V?7.0:6.4),x+1,.7,m.z+8.4,46)"})
