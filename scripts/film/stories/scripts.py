# Each line: (id, plate, spoken words, caption or None to use the words, extra seconds after)
# "Illume" is only how the voice needs to see the name.
F="bm_fable";G="bm_george";E="bf_emma"
V={}
V["01-jason-the-film"]=dict(fmt="L",voice=G,speed=1.02,mood="story",lines=[
 ("cell","This is Jason. This morning, he was the best worker in the city.",None,.35),
 ("cell","Let's rewind.",None,.45),
 ("home","Eight a.m. New flat. Big plans.",None,.25),
 ("pizza","He started at the bottom. Making pizza.",None,.15),
 ("nurse","Then the hospital.",None,.1),
 ("builder","Then the building site.",None,.1),
 ("cert","He did the work. He earned the certificates.",None,.35),
 ("square","The whole square knew his name.",None,.35),
 ("car","Then Jason bought a car.",None,.45),
 ("drive","And he drove it like he owned the place.",None,.2),
 ("red","One red light. Then another.",None,.3),
 ("siren","The city keeps count.",None,.6),
 ("chase","So he ran.",None,.9),
 ("arrest","He did not run far.",None,.8),
 ("booking","They booked him in.",None,.25),
 ("court","The judge was not impressed.",None,.6),
 ("yard","So now, Jason wears orange.",None,.5),
 ("library","But in this city, even the prison has a library.",None,.3),
 ("library","So he studied.",None,.4),
 ("release","He served his time. He walked out.",None,.3),
 ("pizza2","And on Monday, he was back at work.",None,.4),
 ("end","Illume World. Live a whole career. Try not to get arrested.","Live a whole career. Try not to get arrested.",1.6)])
V["02-jason-part-1-the-rise"]=dict(fmt="V",voice=G,speed=1.06,mood="up",tag="JASON · PART 1",lines=[
 ("square","Everyone in this city knows Jason.",None,.15),
 ("home","Three weeks ago, he had an empty flat.",None,.1),
 ("pizza","So he got a job. He made the pizza.",None,.1),
 ("nurse","He helped out on the ward.",None,.1),
 ("builder","He built half the street.",None,.1),
 ("cert","And he earned every certificate.",None,.3),
 ("car","Then he bought this.",None,.5),
 ("drive","That was his first mistake.",None,.5),
 ("end","Part two. Jason meets the police.",None,1.3)])
V["03-jason-part-2-the-arrest"]=dict(fmt="V",voice=G,speed=1.06,mood="chase",tag="JASON · PART 2",lines=[
 ("arrest","How did Jason lose everything in one night?",None,.2),
 ("drive","New car. No patience.",None,.15),
 ("red","He ran one red light. Then another.",None,.2),
 ("siren","Every offence adds a star. At five, they come for you.",None,.3),
 ("chase","He ran.",None,.9),
 ("arrest","They were faster.",None,.6),
 ("booking","Fingerprints. Photo. Phone call.",None,.2),
 ("cell","And one very quiet cell.",None,.5),
 ("end","Part three. Jason goes to court.",None,1.3)])
V["04-jason-part-3-the-comeback"]=dict(fmt="V",voice=G,speed=1.05,mood="story",tag="JASON · PART 3",lines=[
 ("court","All rise. Jason is in serious trouble.",None,.3),
 ("court","The judge has seen the video.",None,.3),
 ("yard","So he swaps his uniform for this one.",None,.4),
 ("library","But here is the twist. Prison has a library.",None,.2),
 ("library","So Jason sits down, and he studies.",None,.35),
 ("release","He serves his time. He walks out.",None,.3),
 ("pizza2","And he goes straight back to work.",None,.3),
 ("square","Everyone in this city knows Jason.",None,.35),
 ("end","Now make your own story.",None,1.5)])
V["05-a-day-in-the-life"]=dict(fmt="V",voice=E,speed=1.1,mood="up",lines=[
 ("home","A day in my life, in a city where I can be anything.","A day in my life, in a city where I can be anything",.2,"07:00"),
 ("walk","Eight o'clock. Walk to work.",None,.15,"08:00"),
 ("nurse","Nine. I'm a nurse. Bed two needs me.",None,.15,"09:00"),
 ("square","Lunch. We dance. It's tradition.",None,.35,"12:30"),
 ("builder","One thirty. Now I'm a builder.",None,.15,"13:30"),
 ("court","Three o'clock. I watch a trial.",None,.25,"15:00"),
 ("race","Four. Race my friends. You have to answer maths to go faster.",None,.2,"16:00"),
 ("drive","Six. Drive home.",None,.3,"18:00"),
 ("night","And tomorrow, I might be a firefighter.",None,.4,"21:00"),
 ("end","What would you be?",None,1.5)])
V["06-eight-jobs-one-city"]=dict(fmt="V",voice=F,speed=1.12,mood="up",lines=[
 ("hook","Pick a job. Any job.",None,.25),
 ("r:pizza-chef","Chef.","",.35),("r:nurse","Nurse.","",.35),("r:firefighter","Firefighter.","",.2),("r:mechanic","Mechanic.","",.2),
 ("r:police","Police officer.","",.15),("r:teacher","Teacher.","",.35),("r:builder","Builder.","",.35),("r:barber","Barber.","",.35),
 ("pizza","Real customers. Real tasks. Real choices.",None,.2),
 ("cert","Do the work, and earn the certificate.",None,.3),
 ("end","So, what do you want to be?",None,1.5)])
V["07-can-you-go-to-prison-in-this-game"]=dict(fmt="V",voice=F,speed=1.1,mood="chase",lines=[
 ("yard","Can you go to prison in this game? Yes. Yes, you can.",None,.2),
 ("red","Run a red light, and you get a wanted star.",None,.15),
 ("siren","Get five, and the police come looking.",None,.25),
 ("arrest","You get arrested.",None,.5),
 ("cell","You wait in a cell.",None,.3),
 ("court","You stand trial, in front of a judge.",None,.3),
 ("yard","Lose, and you do time.",None,.3),
 ("library","Then you study, and start again.",None,.3),
 ("end","It's a careers game. We promise.",None,1.6)])
V["08-the-launch-film"]=dict(fmt="L",voice=E,speed=1.0,mood="launch",lines=[
 ("a:hello","Hello.","",.9),
 ("a:city","This is Illume World.","This is IllumWorld.",.5),
 ("a:jobs","Step into a job.",None,.9),
 ("a:shift","Do the work.",None,1.0),
 ("a:sim","Handle a real working day.",None,.9),
 ("a:race","Play.",None,1.3),
 ("a:friends","Bring your friends.",None,.9),
 ("a:cert","And earn something that proves it.",None,1.0),
 ("a:end","Experience your future, before you choose it.",None,2.0)])
V["09-beat-the-boss"]=dict(fmt="V",voice=F,speed=1.1,mood="quiz",lines=[
 ("q:ask","Your boss has one question. Get it wrong, and you're back to intern.",None,.15),
 ("q:q1","What is fifteen percent of two hundred?","",3.0),
 ("q:a1","Thirty. Ten percent is twenty. Five percent is ten.","",.4),
 ("race","Too easy? Try it at racing speed.","Too easy? Try it at racing speed.",.4),
 ("q:q2","Eight times seven?","",2.0),
 ("q:a2","Fifty six. You're hired.","",.6),
 ("end","Come and beat the boss.",None,1.5)])
V["10-this-is-not-a-quiz"]=dict(fmt="V",voice=E,speed=1.07,mood="story",lines=[
 ("simv","It's nine fifteen. Customers are being overcharged. You're the engineer.",None,.2),
 ("simv","What do you fix first?",None,.5),
 ("builder","This isn't a quiz. It's a working day.",None,.25),
 ("path","Then go further. Ten weeks. About fifty five hours. Real skills.",None,.3),
 ("cert","That is why the certificate means something.",None,.4),
 ("end","Try the job before you choose it.",None,1.5)])
