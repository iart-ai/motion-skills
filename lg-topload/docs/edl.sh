# Builds assets/base/f_%04d.jpg (40 s @ 30 fps: 4.4 s intro + 35.6 s main) from the user's footage. Usage: bash docs/edl.sh assets/base
U=/root/.claude/uploads/cdaff20c-b743-5c4e-ada0-5f6295e048d3
W1=$U/b4471bc2-302280994205910220.mp4; W2=$U/6930c404-1285252883371801937.mp4; W3=$U/368b7343-5786667371817444391.mp4
W5=$U/edacf253-8116890524953943138.mp4; W6=$U/9d0e5ec3-7762475154080166219.mp4; W7=$U/79aa7bd7-667873542692453774.mp4
W8=$U/1a34ea3c-6826089569463704071.mp4
seg(){ echo "[$1:v]trim=$2:$3,setpts=(PTS-STARTPTS)*$4/($3-$2),fps=30,scale=720:1280,setsar=1[$5];"; }
X=""
X+=$(seg 6 0 4.4 4.4 s0)       # 0-4.4     W8 LG control panel (intro: Nurul Jannah)
X+=$(seg 0 0 2.2 2.2 s1)       # +4.4: 0-2.2 W1 machine on stand (hook); times below are main-timeline
X+=$(seg 4 0.5 2.7 2.2 s2)     # 2.2-4.4   W6 No.1 sign
X+=$(seg 2 0.3 7.0 6.7 s3)     # 4.4-11.1  W3 drum pan (problem, grey)
X+=$(seg 3 0 2.9 2.9 s4)       # 11.1-14   W5 20.0kg label
X+=$(seg 1 1.0 4.9 3.9 s5)     # 14-17.9   W2 AI DD 24% poster
X+=$(seg 2 3.5 6.8 3.3 s6)     # 17.9-21.2 W3 drum (TurboWash)
X+=$(seg 6 5.5 9.0 3.5 s7)     # 21.2-24.7 W8 control panel -> 10-year badge
X+=$(seg 5 0 5.4 5.4 s8)       # 24.7-30.1 W7 machine wide (price)
X+=$(seg 0 0 5.5 5.5 s9)       # 30.1-35.6 W1, blurred under CTA
X+="[s0][s1][s2][s3][s4][s5][s6][s7][s8][s9]concat=n=10:v=1:a=0,trim=0:40[v]"
rm -f "$1"/f_*.jpg
ffmpeg -v error -y -i $W1 -i $W2 -i $W3 -i $W5 -i $W6 -i $W7 -i $W8 -filter_complex "$X" -map "[v]" -q:v 3 "$1/f_%04d.jpg"
