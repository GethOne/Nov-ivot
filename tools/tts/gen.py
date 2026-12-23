"""Nahraje texty z texts.json přirozeným hlasem (Kokoro, hlas af_heart) do audio/<hash>.mp3 a zapíše audio/index.js.
Použití: python3 gen.py [shard počet]   |   python3 gen.py index   (jen přepíše manifest)
Model: ~/tts/kokoro.int8.onnx a voices.bin (github.com/thewh1teagle/kokoro-onnx, model-files-v1.0)."""
import sys, os, json, hashlib, subprocess, tempfile
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); AUD = os.path.join(ROOT, 'audio')
os.makedirs(AUD, exist_ok=True)
texts = json.load(open(os.path.join(HERE, 'texts.json')))
H = lambda k: hashlib.md5(k.encode()).hexdigest()[:10]
VOICE = os.environ.get('VOICE', 'af_heart')
NP = 10
if sys.argv[1:2] == ['index']:
    # balíčky: všechny nahrávky slepené do 4 souborů (méně souborů na webu); manifest: klíč -> [balíček, posun, délka]
    have = sorted(k for k in texts if os.path.exists(os.path.join(AUD, H(k) + '.mp3')))
    packs = [bytearray() for _ in range(NP)]; man = {}
    for k in have:
        h = H(k); i = int(h[:2], 16) % NP; b = open(os.path.join(AUD, h + '.mp3'), 'rb').read()
        man[k] = [i, len(packs[i]), len(b)]; packs[i] += b
    ver = hashlib.md5(b''.join(bytes(p) for p in packs)).hexdigest()[:8]
    os.makedirs(os.path.join(ROOT, 'audiopack'), exist_ok=True)
    for i, p in enumerate(packs): open(os.path.join(ROOT, 'audiopack', 'p%d.mp3' % i), 'wb').write(p)
    js = ('// Nahrané výslovnosti (Kokoro, %s), slepené do balíčků audiopack/p0-3.mp3 (slepené mp3). Klíč: malá písmena bez interpunkce.\n'
          'window.AUDIO_PACKS = %s;\nwindow.AUDIO = %s;\n') % (VOICE, json.dumps(['audiopack/p%d.mp3?v=%s' % (i, ver) for i in range(NP)]), json.dumps(man, separators=(',', ':')))
    open(os.path.join(ROOT, 'audiopack', 'index.js'), 'w').write(js)
    print(len(have), 'z', len(texts), [len(p) for p in packs]); sys.exit()
shard, n = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, 1)
import soundfile as sf
from kokoro_onnx import Kokoro
# při běhu ve více procesech dostane každý jen svůj díl jader, jinak si navzájem překážejí
import onnxruntime as ort
so = ort.SessionOptions(); so.intra_op_num_threads = max(1, (os.cpu_count() or 2) // n); so.add_session_config_entry('session.intra_op.allow_spinning', '0')
k = Kokoro.from_session(ort.InferenceSession(os.path.expanduser('/home/claude/tts/kokoro.int8.onnx'), so, providers=['CPUExecutionProvider']), '/home/claude/tts/voices.bin')
todo = [(kk, t) for i, (kk, t) in enumerate(sorted(texts.items())) if i % n == shard and not os.path.exists(os.path.join(AUD, H(kk) + '.mp3'))]
print('shard', shard, 'todo', len(todo), flush=True)
for i, (kk, t) in enumerate(todo):
    say = t
    if ' ' not in t.strip(' .?!'):           # jedno slovo: s tečkou zní přirozeně ukončeně
        say = t if t[-1:] in '.?!' else t + '.'
        if say[:1].islower() and say not in ('i.',): say = say[0].upper() + say[1:]
        if say == 'I.' or say == 'i.': say = 'I.'
    try:
        s, sr = k.create(say, voice=VOICE, speed=0.88 if ' ' in t else 0.84, lang='en-us')
    except Exception as e:
        print('ERR', kk, e, flush=True); continue
    a = np.abs(s); thr = 0.01; idx = np.where(a > thr)[0]
    if len(idx): s = s[max(0, idx[0] - int(sr*.04)): idx[-1] + int(sr*.12)]
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        sf.write(w.name, s, sr)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w.name, '-ac', '1', '-ar', '24000', '-b:a', '48k', os.path.join(AUD, H(kk) + '.mp3')], check=True)
    if i % 25 == 0: print(shard, i, len(todo), kk, flush=True)
print('shard', shard, 'hotovo', flush=True)
