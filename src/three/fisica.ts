import { Vector3 } from 'three'

/**
 * Física do desafio de arremessos, em metros e segundos.
 * Separada da parte visual para poder ser testada e ajustada sem navegador.
 * Origem: centro do aro projetado no chão. z cresce em direção ao arremessador.
 */
export const G = -9.81
export const RAIO_BOLA = 0.12
export const ARO = { y: 3.05, raio: 0.2286, tubo: 0.011 }
/** face da tabela voltada para a quadra */
export const TABELA = { z: -0.381, meiaLargura: 0.915, base: 2.9, topo: 3.97 }
export const ALTURA_SOLTURA = 2.15
export const REDE = { fundo: 2.62, raioFundo: 0.14 }

export interface Bola {
  p: Vector3
  v: Vector3
  /** velocidade angular só para o visual (rad/s) */
  w: Vector3
  tocouAro: boolean
  tocouTabela: boolean
  cesta: boolean
  quiquesNoChao: number
  tempo: number
}

export type EventoFisica =
  | { tipo: 'aro'; forca: number }
  | { tipo: 'tabela'; forca: number }
  | { tipo: 'chao'; forca: number }
  | { tipo: 'cesta'; limpa: boolean }
  | { tipo: 'rede' }

export function novaBola(p: Vector3, v: Vector3): Bola {
  return { p: p.clone(), v: v.clone(), w: new Vector3(), tocouAro: false, tocouTabela: false, cesta: false, quiquesNoChao: 0, tempo: 0 }
}

/** Tempo de voo usado pela "mira ideal": arremessos longos sobem mais. */
export const MIRA = { t0: 0.85, t1: 0.09, profundidade: 0.12 }
export const tempoDeVoo = (dist: number) => MIRA.t0 + MIRA.t1 * dist

/** Velocidade que acerta o centro do aro em cheio saindo de `origem`. */
export function velocidadeIdeal(origem: Vector3): Vector3 {
  const dh = Math.hypot(origem.x, origem.z)
  // mira um pouco além do centro (em direção à tabela): a bola entra caindo
  const alvo = new Vector3((-origem.x / dh) * MIRA.profundidade, ARO.y, (-origem.z / dh) * MIRA.profundidade)
  const t = tempoDeVoo(dh)
  return new Vector3((alvo.x - origem.x) / t, (alvo.y - origem.y) / t - 0.5 * G * t, (alvo.z - origem.z) / t)
}

/**
 * Converte o gesto em velocidade.
 * - potencia: 1 = força perfeita (0,9 fica curto, 1,1 passa do aro)
 * - desvio: ângulo lateral em radianos (0 = reto no aro)
 */
export function velocidadeDoGesto(origem: Vector3, potencia: number, desvio: number): Vector3 {
  const v = velocidadeIdeal(origem).multiplyScalar(potencia)
  return v.applyAxisAngle(new Vector3(0, 1, 0), desvio)
}

/** Avança a simulação. Faz sub-passos para a bola não "atravessar" o aro. */
export function simular(b: Bola, dt: number, aoEvento?: (e: EventoFisica) => void, subpassos = 8) {
  const h = dt / subpassos
  for (let i = 0; i < subpassos; i++) passo(b, h, aoEvento)
}

const tmp = new Vector3()
const n = new Vector3()

function passo(b: Bola, dt: number, aoEvento?: (e: EventoFisica) => void) {
  const yAntes = b.p.y
  b.v.y += G * dt
  b.v.multiplyScalar(1 - 0.02 * dt) // arrasto do ar (leve)
  b.p.addScaledVector(b.v, dt)
  b.tempo += dt

  /* ---------- aro (um anel: acha o ponto mais próximo do anel) ---------- */
  tmp.set(b.p.x, 0, b.p.z)
  const dh = tmp.length()
  if (dh > 1e-5) tmp.multiplyScalar(ARO.raio / dh)
  else tmp.set(ARO.raio, 0, 0)
  tmp.y = ARO.y
  n.subVectors(b.p, tmp)
  const dist = n.length()
  const minimo = RAIO_BOLA + ARO.tubo
  if (dist < minimo && dist > 1e-6) {
    n.divideScalar(dist)
    b.p.addScaledVector(n, minimo - dist)
    const vn = b.v.dot(n)
    if (vn < 0) {
      b.v.addScaledVector(n, -(1 + 0.55) * vn)
      b.v.multiplyScalar(0.92)
      b.w.x += vn * 6
      if (-vn > 0.4) aoEvento?.({ tipo: 'aro', forca: Math.min(1, -vn / 5) })
      b.tocouAro = true
    }
  }

  /* ---------- tabela ---------- */
  const naFrente = b.p.z - RAIO_BOLA < TABELA.z && b.p.z > TABELA.z - 0.08
  const dentroX = Math.abs(b.p.x) < TABELA.meiaLargura + RAIO_BOLA * 0.5
  const dentroY = b.p.y > TABELA.base - RAIO_BOLA * 0.5 && b.p.y < TABELA.topo + RAIO_BOLA * 0.5
  if (naFrente && dentroX && dentroY && b.v.z < 0) {
    b.p.z = TABELA.z + RAIO_BOLA
    const forca = -b.v.z
    b.v.z = -b.v.z * 0.62
    b.v.x *= 0.85
    b.v.y *= 0.85
    b.tocouTabela = true
    if (forca > 0.4) aoEvento?.({ tipo: 'tabela', forca: Math.min(1, forca / 6) })
  }

  /* ---------- cesta: centro cruza o plano do aro descendo, por dentro ---------- */
  const dentroDoAro = Math.hypot(b.p.x, b.p.z) < ARO.raio - 0.02
  if (!b.cesta && yAntes >= ARO.y && b.p.y < ARO.y && b.v.y < 0 && dentroDoAro) {
    b.cesta = true
    aoEvento?.({ tipo: 'cesta', limpa: !b.tocouAro && !b.tocouTabela })
  }

  /* ---------- rede: segura a bola e a centraliza ---------- */
  if (b.p.y < ARO.y && b.p.y > REDE.fundo && dentroDoAro) {
    b.v.x *= 1 - 6 * dt
    b.v.z *= 1 - 6 * dt
    b.v.y *= 1 - 2.5 * dt
    b.p.x *= 1 - 3 * dt
    b.p.z *= 1 - 3 * dt
  }

  /* ---------- chão ---------- */
  if (b.p.y < RAIO_BOLA) {
    b.p.y = RAIO_BOLA
    if (b.v.y < 0) {
      const forca = -b.v.y
      b.v.y = forca > 0.6 ? forca * 0.68 : 0
      b.v.x *= 0.86
      b.v.z *= 0.86
      if (forca > 0.6) {
        b.quiquesNoChao++
        aoEvento?.({ tipo: 'chao', forca: Math.min(1, forca / 7) })
      }
    }
  }
}

/** A jogada acabou? (bola parada no chão, longe demais ou tempo esgotado) */
export function terminou(b: Bola) {
  return (
    b.tempo > 4.5 ||
    b.quiquesNoChao >= 2 ||
    (b.p.y <= RAIO_BOLA + 0.01 && b.v.length() < 0.5) ||
    Math.abs(b.p.x) > 14 ||
    b.p.z > 16 ||
    b.p.z < -4
  )
}

/** Pontos da trajetória prevista (sem colisões) para desenhar a mira. */
export function trajetoria(origem: Vector3, v: Vector3, passos = 40, duracao = 1.8): Vector3[] {
  const pts: Vector3[] = []
  for (let i = 0; i <= passos; i++) {
    const t = (i / passos) * duracao
    const p = new Vector3(origem.x + v.x * t, origem.y + v.y * t + 0.5 * G * t * t, origem.z + v.z * t)
    pts.push(p)
    if (p.y < 0) break
  }
  return pts
}

/* ---------------- posições de arremesso ---------------- */
export interface Posicao {
  nome: string
  x: number
  z: number
  pontos: 2 | 3
}

export const POSICOES: Posicao[] = [
  { nome: 'Lance livre', x: 0, z: 4.6, pontos: 2 },
  { nome: 'Meia distância, esquerda', x: -3.2, z: 3.4, pontos: 2 },
  { nome: 'Meia distância, direita', x: 3.2, z: 3.4, pontos: 2 },
  { nome: 'Perto do garrafão', x: 1.4, z: 2.4, pontos: 2 },
  { nome: 'Topo da linha de 3', x: 0, z: 7.6, pontos: 3 },
  { nome: '45° esquerda, 3 pontos', x: -5.4, z: 5.4, pontos: 3 },
  { nome: '45° direita, 3 pontos', x: 5.4, z: 5.4, pontos: 3 },
  { nome: 'Canto esquerdo, 3 pontos', x: -6.95, z: 0.6, pontos: 3 },
  { nome: 'Canto direito, 3 pontos', x: 6.95, z: 0.6, pontos: 3 },
]

export function pontoDeSoltura(pos: Posicao) {
  // a bola sai um pouco à frente do corpo, na direção do aro
  const d = Math.hypot(pos.x, pos.z)
  return new Vector3(pos.x - (pos.x / d) * 0.35, ALTURA_SOLTURA, pos.z - (pos.z / d) * 0.35)
}
