# Voces con Gemini TTS: python voces.py salida [modelo]. La clave la pone el entorno (Network secrets, encabezado x-goog-api-key).
import sys,os,json,base64,wave,time,urllib.request,urllib.error
D=sys.argv[1]; mod=sys.argv[2] if len(sys.argv)>2 else 'gemini-2.5-flash-preview-tts'; os.makedirs(D,exist_ok=True)
G=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'guion.json')))
for i,q,como,t in G['lineas']:
    f=f'{D}/{i}_{q}.wav'
    if os.path.exists(f): continue
    voz,quien=G['voces'][q]
    b=json.dumps({"contents":[{"parts":[{"text":f"Actúa esta línea en español de México. Personaje: {quien}. Emoción: {como}. Di solo esto: {t}"}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voz}}}}}).encode()
    for n in range(4):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{mod}:generateContent',b,{'content-type':'application/json','x-goog-api-key':'puesta-por-el-entorno'}),timeout=60)); break
        except urllib.error.HTTPError as e:
            if e.code in(429,500,503) and n<3: time.sleep(15*(n+1)); continue
            sys.exit(f'Gemini respondió {e.code}: {e.read()[:200].decode()}')
    p=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    with wave.open(f,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(p)
    print(i,q,voz,round(len(p)/48000,1),'s',flush=True)
