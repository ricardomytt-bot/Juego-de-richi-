# espera las tomas verticales, compone cada tramo cuando está listo y arma el video
cd "$(dirname "$0")"; export VERT=1
v/bin/python - <<'P' > segs
import json
for x in json.load(open('tl.json')):print(x['n'],x['a'],x['z'])
P
while read n a z; do while [ "$(ls fv/$n 2>/dev/null | wc -l)" -lt $((z-a)) ]; do sleep 5; done; sleep 2; v/bin/python comp.py $a $z w_$n.mp4 </dev/null; echo "$n listo"; done < segs
(echo "file 'v0.mp4'"; while read n a z; do echo "file 'w_$n.mp4'"; done < segs; echo "file 'v9.mp4'") > lstv
F=$(v/bin/python -c "import imageio_ffmpeg as i;print(i.get_ffmpeg_exe())"); O=ent/trailer-vertical-RM-Studios.mp4
$F -y -v error -f concat -safe 0 -i lstv -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset faster -crf 21 -maxrate 10M -bufsize 16M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 224k -movflags +faststart $O
$F -y -v error -i $O -vf "fps=1/1.33,scale=216:-1,tile=12x3" -frames:v 1 sheetv.png; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 $O; ls -la ent; cat v?.log
