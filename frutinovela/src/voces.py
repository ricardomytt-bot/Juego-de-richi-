# Voces con Gemini TTS: python voces.py salida [toma]. La clave la pone el entorno (Secretos de red, encabezado x-goog-api-key).
# El modelo lee el texto tal cual; el personaje y la emoción van en speechMetadata.style.
import sys,os,json,base64,time,urllib.request,urllib.error
from concurrent.futures import ThreadPoolExecutor
D=sys.argv[1]; toma=sys.argv[2] if len(sys.argv)>2 else '1'; os.makedirs(D,exist_ok=True)
MOD=os.environ.get('MODELO','gemini-3.8-flash-tts') # gratis: 10 grabaciones al día por modelo
U=f'https://generativelanguage.googleapis.com/v1beta/models/{MOD}:generateContent'
G=json.load(open(os.environ.get('GUION') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'guion.json')))
def graba(l):
    i,q,como,t=l; f=f'{D}/{i}_{q}_{toma}.wav'
    if os.path.exists(f): return f'{i} ya estaba'
    voz,quien=G['voces'][q]
    b=json.dumps({"contents":[{"parts":[{"text":t,"speechMetadata":{"style":f"{quien}. Acento mexicano. En esta línea: {como}."}}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voz}}}}}).encode()
    for n in range(4):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(U,b,{'content-type':'application/json','x-goog-api-key':'puesta-por-el-entorno'}),timeout=60))
            p=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data']); open(f,'wb').write(p); return f'{i} {q} {voz} {len(p)/48000:.1f}s {p[:4]}'
        except urllib.error.HTTPError as e:
            m=e.read().decode()
            if e.code in(429,500,503) and n<3 and 'per day' not in m: time.sleep(12*(n+1)); continue
            return f'{i} ERROR {e.code}: {m[:400]}'
        except (KeyError,IndexError): time.sleep(2)
    return f'{i} sin audio'
with ThreadPoolExecutor(3) as T:
    for x in T.map(graba,G['lineas']): print(x,flush=True)
