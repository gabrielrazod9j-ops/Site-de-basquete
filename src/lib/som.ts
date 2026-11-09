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

export function tocarToque() {
  const c = audio()
  if (!c) return
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(150, c.currentTime)
  osc.frequency.exponentialRampToValueAtTime(55, c.currentTime + 0.14)
  gain.gain.setValueAtTime(0.35, c.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.16)
  osc.connect(gain).connect(c.destination)
  osc.start()
  osc.stop(c.currentTime + 0.18)
}
