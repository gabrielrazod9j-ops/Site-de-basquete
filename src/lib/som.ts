/**
 * Sons feitos direto no navegador (Web Audio API), sem baixar nenhum arquivo.
 * "Chuá" = barulho de bola passando pela rede; "toque" = quique no chão.
 */
const CHAVE = 'nbarazo:mudo'

export function estaMudo(): boolean {
  try {
    return localStorage.getItem(CHAVE) === '1'
  } catch {
    return false
  }
}
export function salvarMudo(v: boolean) {
  try {
    localStorage.setItem(CHAVE, v ? '1' : '0')
  } catch {
    /* sem localStorage: tudo bem, só não lembra */
  }
}

let ctx: AudioContext | null = null
function audio(): AudioContext | null {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

export function tocarSwish() {
  const c = audio()
  if (!c) return
  const dur = 0.42
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 // ruído branco
  const src = c.createBufferSource()
  src.buffer = buf
  const filtro = c.createBiquadFilter()
  filtro.type = 'bandpass'
  filtro.Q.value = 0.9
  filtro.frequency.setValueAtTime(5200, c.currentTime)
  filtro.frequency.exponentialRampToValueAtTime(1400, c.currentTime + dur)
  const gain = c.createGain()
  gain.gain.setValueAtTime(0.0001, c.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.28, c.currentTime + 0.06)
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur)
  src.connect(filtro).connect(gain).connect(c.destination)
  src.start()
}

export function tocarToque(forca = 1) {
  const c = audio()
  if (!c) return
  const vol = 0.35 * Math.max(0.15, Math.min(1, forca))
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(150, c.currentTime)
  osc.frequency.exponentialRampToValueAtTime(55, c.currentTime + 0.14)
  gain.gain.setValueAtTime(vol, c.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.16)
  osc.connect(gain).connect(c.destination)
  osc.start()
  osc.stop(c.currentTime + 0.18)
}

/** "Clang" metálico da bola no aro. */
export function tocarAro(forca = 1) {
  const c = audio()
  if (!c) return
  const t = c.currentTime
  const vol = 0.12 * Math.max(0.2, Math.min(1, forca))
  for (const f of [520, 1310, 2150]) {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(f, t)
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
    o.connect(g).connect(c.destination)
    o.start(t)
    o.stop(t + 0.4)
  }
}

/** Torcida curta (ruído filtrado com subida e descida). */
export function tocarTorcida() {
  const c = audio()
  if (!c) return
  const dur = 1.4
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 1100
  f.Q.value = 0.6
  const g = c.createGain()
  const t = c.currentTime
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.16, t + 0.25)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(c.destination)
  src.start()
}
