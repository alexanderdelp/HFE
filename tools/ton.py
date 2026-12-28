"""Nimmt die Sätze aus der Liste von tools/ton.mjs auf und legt sie als MP3 unter ton/ ab.

  pip install sherpa-onnx numpy
  python tools/ton.py LISTE MODELLORDNER [--teil 0/4]

Modell: https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models, sherpa-onnx-supertonic-3-tts-int8 (OpenRAIL-M).
ffmpeg muss installiert sein. Vorhandene Aufnahmen bleiben, ein Abbruch schadet also nicht.
"""
import json, os, subprocess, sys
import numpy as np
import sherpa_onnx as so

liste, modell = sys.argv[1:3]
teil, von = map(int, sys.argv[4].split('/')) if len(sys.argv) > 4 else (0, 1)
ziel = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ton')
M = lambda n: os.path.join(modell, n)
tts = so.OfflineTts(so.OfflineTtsConfig(max_num_sentences=1, model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(
    M('duration_predictor.int8.onnx'), M('text_encoder.int8.onnx'), M('vector_estimator.int8.onnx'), M('vocoder.int8.onnx'), M('tts.json'), M('unicode_indexer.bin'), M('voice.bin')))))

def aufnahme(a):
    c = so.GenerationConfig()
    c.sid, c.num_steps, c.extra = a['sid'], 16, {'lang': 'de'}
    c.speed = a['tempo'] / a['hoehe']  # wird unten schneller abgespielt, das hebt Höhe und Tempo zugleich
    q = tts.generate(a['text'], c)
    x, sr = np.asarray(q.samples, dtype=np.float32), q.sample_rate
    laut = np.abs(x) > 0.012
    if not laut.any():
        raise RuntimeError('stumm')
    i, j = laut.argmax(), len(x) - laut[::-1].argmax()
    x = x[max(0, i - int(.05 * sr)):j + int(.12 * sr)]
    # Gleiche Lautheit für alle, gemessen nur dort, wo gesprochen wird.
    x = x * (0.1 / np.sqrt(np.mean(x[np.abs(x) > 0.012] ** 2)))
    n = int(.008 * sr)
    x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    return x, int(sr * a['hoehe'])

for k, a in enumerate(json.load(open(liste))):
    datei = os.path.join(ziel, a['id'] + '.mp3')
    if k % von != teil or os.path.exists(datei):
        continue
    try:
        x, sr = aufnahme(a)
    except Exception as e:
        print('Fehler', a['id'], e, flush=True)
        continue
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'aresample=24000,alimiter=limit=0.9:level=false', '-ar', '24000', '-b:a', '40k', '-map_metadata', '-1', '-f', 'mp3', datei + '.neu'], input=x.tobytes(), check=True)
    os.replace(datei + '.neu', datei)
print('fertig', teil, flush=True)
