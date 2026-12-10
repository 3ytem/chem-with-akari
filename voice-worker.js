/* Runs the Kokoro text-to-speech model off the main thread.
   Messages in:  {type:'load', quality:'auto'|'fast'|'light'}  {type:'gen', id, text, voice, speed}
   Messages out: {type:'progress', pct}  {type:'ready', device}  {type:'error', msg}  {type:'audio', id, audio, sr} */
const LIB = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm';
const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
let tts = null, loading = null;
const post = (m, t) => self.postMessage(m, t || []);

async function load(quality) {
  const { KokoroTTS } = await import(LIB);
  let device = 'wasm', dtype = 'q8';
  if (quality !== 'light' && self.navigator && navigator.gpu) {
    try { if (await navigator.gpu.requestAdapter()) { device = 'webgpu'; dtype = 'fp32'; } } catch {}
  }
  const open = (device, dtype) => KokoroTTS.from_pretrained(MODEL, {
    dtype, device,
    progress_callback: p => { if (p.status === 'progress' && /\.onnx$/.test(p.file || '')) post({ type: 'progress', pct: p.progress || 0 }); },
  });
  try { tts = await open(device, dtype); }
  catch (e) {
    if (device !== 'webgpu') throw e;
    device = 'wasm'; dtype = 'q8';
    tts = await open(device, dtype);
  }
  await tts.generate('Okay.', { voice: 'af_heart' }); // warm up so the first real line is quick
  post({ type: 'ready', device });
}

self.onmessage = async e => {
  const m = e.data || {};
  if (m.type === 'load') {
    if (!loading) loading = load(m.quality).catch(err => { loading = null; post({ type: 'error', msg: String((err && err.message) || err) }); });
    return;
  }
  if (m.type === 'gen') {
    try {
      if (!tts) throw new Error('not loaded');
      const a = await tts.generate(m.text, { voice: m.voice || 'af_heart', speed: m.speed || 1 });
      const audio = a.audio instanceof Float32Array ? a.audio : Float32Array.from(a.audio);
      post({ type: 'audio', id: m.id, audio, sr: a.sampling_rate || 24000 }, [audio.buffer]);
    } catch (err) {
      post({ type: 'audio', id: m.id, error: String((err && err.message) || err) });
    }
  }
};
