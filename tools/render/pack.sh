cd /tmp/w/r; O=/home/claude/shunyi-site/assets/film; mkdir -p $O/lobby-walk $O/desk; G="-colorspace Gray -level 0.5%,78%,1.2 -sigmoidal-contrast 1.6x40%"; T="-colorspace Gray -level 0.5%,82%,1.12 -sigmoidal-contrast 2x40%"
z(){ printf %03d $1; }
for i in $(seq 0 28); do convert Lcurtain_$(z $i).png $G -quality 70 $O/lobby-walk/$i.webp; done
for i in $(seq 1 71); do cp $O/lobby/$i.webp $O/lobby-walk/$((i+28)).webp; done
for i in $(seq 0 25); do convert Lpush_$(z $i).png $G g_p$i.png; done
# the table darkens a little on the way down, to meet the desk
for i in $(seq 0 21); do e=$(python3 -c "print(100-max(0,$i-8)*2.2)"); convert Ltable_$(z $i).png $T -evaluate multiply $(python3 -c "print($e/100)") g_t$i.png; done
convert stamp_000.png $G g_s.png
n=0; for i in $(seq 0 20); do convert g_p$i.png -quality 70 $O/desk/$n.webp; n=$((n+1)); done
for i in 0 1 2 3 4; do convert g_p$((21+i)).png g_t$i.png -define compose:args=$((i*100/6+17)) -compose blend -composite -quality 70 $O/desk/$n.webp; n=$((n+1)); done
for i in $(seq 5 16); do convert g_t$i.png -quality 70 $O/desk/$n.webp; n=$((n+1)); done
for i in 0 1 2 3 4; do convert g_t$((17+i)).png g_s.png -define compose:args=$((i*100/6+17)) -compose blend -composite -quality 70 $O/desk/$n.webp; n=$((n+1)); done
for i in $(seq 1 63); do cp $O/stamp/$i.webp $O/desk/$n.webp; n=$((n+1)); done
echo frames $n $(ls $O/lobby-walk | wc -l)
