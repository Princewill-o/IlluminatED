cd /home/claude/promo
up(){ curl -s -m 90 -o /dev/null localhost:3130/ || { bash /home/claude/shots/dev.sh; sleep 5; curl -s -m 120 -o /dev/null "localhost:3130/games/city-showcase?map=city"; }; }
while read n f s; do for k in 1 2 3; do [ -f plates/$n-$f.mp4 ] && break; up; timeout 420 python3 one.py $n $f $s </dev/null 2>&1 | grep -v "a frame" | tail -2; done; done <jobs; echo ALLDONE
