# Una sola grabación por personaje, con una parte por frase y su propio estilo. python voces_grupo.py guion.json salida
import sys,os,json,base64,urllib.request,urllib.error
from concurrent.futures import ThreadPoolExecutor
G=json.load(open(sys.argv[1])); D=sys.argv[2]; os.makedirs(D,exist_ok=True); MOD=os.environ.get('MODELO','gemini-3.8-flash-lite-tts')
def graba(q):
    f=f'{D}/grupo_{q}.wav'
    if os.path.exists(f): return q+' ya estaba'
    voz,quien=G['voces'][q]; ps=[{"text":l[3]+"\n\n","speechMetadata":{"style":f"{quien}. Acento mexicano. En esta línea: {l[2]}. Al terminar, un segundo de silencio."}} for l in G['lineas'] if l[1]==q and not os.path.exists(f'{D}/{l[0]}_{q}_1.wav')]
    b=json.dumps({"contents":[{"parts":ps}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voz}}}}}).encode()
    try:
        r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MOD}:generateContent',b,{'content-type':'application/json','x-goog-api-key':'puesta-por-el-entorno'}),timeout=80))
        p=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data']); open(f,'wb').write(p); return f'{q} {len(ps)} frases {len(p)/48000:.1f}s'
    except urllib.error.HTTPError as e:
        m=e.read().decode(); i=m.find('Quota exceeded'); return f'{q} ERROR {e.code} {m[max(i,0):][:330]}'
    except (KeyError,IndexError): return q+' sin audio'
with ThreadPoolExecutor(3) as T:
    for x in T.map(graba,G['voces']): print(x,flush=True)
