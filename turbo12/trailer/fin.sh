cd "$(dirname "$0")"; F=$(v/bin/python -c "import imageio_ffmpeg as i;print(i.get_ffmpeg_exe())")
v/bin/python cards.py RM STUDIOS & VERT=1 v/bin/python cards.py RM STUDIOS & wait
v/bin/python comp.py 1089 1243 s6.mp4 & VERT=1 v/bin/python comp.py 1089 1243 w_titulo.mp4 & wait
enc(){ $F -y -v error -f concat -safe 0 -i $1 -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset faster -crf 21 -maxrate 10M -bufsize 16M -threads 2 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 224k -movflags +faststart ent/$2; ffprobe -v error -show_entries stream=width,height,nb_frames,duration -of csv=p=0 ent/$2; }
enc lst trailer-horizontal-RM-Studios.mp4; enc lstv trailer-vertical-RM-Studios.mp4
$F -y -v error -i ent/trailer-vertical-RM-Studios.mp4 -vf "select='eq(n,60)+eq(n,1290)+eq(n,1395)',scale=360:-1,tile=3x1" -frames:v 1 a1.png; $F -y -v error -i ent/trailer-horizontal-RM-Studios.mp4 -vf "select='eq(n,60)+eq(n,1395)',scale=640:-1,tile=1x2" -frames:v 1 a2.png; echo LISTO
