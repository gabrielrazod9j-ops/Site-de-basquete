import * as THREE from 'three'

/**
 * Texturas geradas no próprio navegador (canvas), sem baixar imagens:
 * - bola: couro laranja com "pebbles" e as 8 costuras pretas
 * - piso: tábuas de madeira com as linhas da quadra da NBA
 */

/* ruído determinístico (mesma bola a cada carregamento) */
function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cache: { bola?: { map: THREE.Texture; bump: THREE.Texture } } = {}

/** Textura equiretangular da bola (cor + relevo). Fica em cache: as cenas reaproveitam. */
export function texturaBola(largura = 1024) {
  if (cache.bola) return cache.bola
  const W = largura
  const H = largura / 2
  const cor = document.createElement('canvas')
  const rel = document.createElement('canvas')
  cor.width = rel.width = W
  cor.height = rel.height = H
  const cc = cor.getContext('2d')!
  const cr = rel.getContext('2d')!
  const imgC = cc.createImageData(W, H)
  const imgR = cr.createImageData(W, H)
  const rnd = rng(23)
  const larguraCostura = 0.02

  for (let py = 0; py < H; py++) {
    const theta = ((py + 0.5) / H) * Math.PI
    const st = Math.sin(theta)
    const y = Math.cos(theta)
    for (let px = 0; px < W; px++) {
      const phi = ((px + 0.5) / W) * Math.PI * 2
      // mesma convenção de UV da THREE.SphereGeometry
      const x = -Math.cos(phi) * st
      const z = Math.sin(phi) * st

      // duas costuras retas (círculos máximos) + duas curvas em volta do eixo X
      const a = Math.atan2(y, z)
      const alvo = 0.7 + 0.2 * Math.cos(2 * a)
      const d = Math.min(Math.abs(y), Math.abs(z), Math.abs(Math.abs(x) - alvo))
      const costura = Math.max(0, 1 - d / larguraCostura) // 1 no meio da costura
      const borda = Math.max(0, 1 - d / (larguraCostura * 2.2)) // sulco ao redor

      const grao = rnd()
      const pebble = grao > 0.55 ? (grao - 0.55) * 2.2 : 0
      // variação suave de tom (couro gasto)
      const mancha = 0.5 + 0.5 * Math.sin(px * 0.013 + Math.sin(py * 0.021) * 2) * Math.cos(py * 0.017)

      const i = (py * W + px) * 4
      const k = 1 - costura
      const r = (205 + mancha * 18 - pebble * 22) * k + 22 * costura
      const g = (92 + mancha * 14 - pebble * 14) * k + 14 * costura
      const b = (34 + mancha * 6 - pebble * 6) * k + 10 * costura
      imgC.data[i] = r
      imgC.data[i + 1] = g
      imgC.data[i + 2] = b
      imgC.data[i + 3] = 255

      const h = (0.62 + pebble * 0.35) * (1 - borda * 0.85)
      imgR.data[i] = imgR.data[i + 1] = imgR.data[i + 2] = h * 255
      imgR.data[i + 3] = 255
    }
  }
  cc.putImageData(imgC, 0, 0)
  cr.putImageData(imgR, 0, 0)

  const map = new THREE.CanvasTexture(cor)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  const bump = new THREE.CanvasTexture(rel)
  cache.bola = { map, bump }
  return cache.bola
}

/** Material padrão da bola. */
export function materialBola() {
  const { map, bump } = texturaBola()
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.6, roughness: 0.78, metalness: 0 })
}

/* ------------------------------------------------------------------ */
/*  Piso                                                               */
/* ------------------------------------------------------------------ */

/**
 * Meia quadra em metros. Origem = centro do aro projetado no chão.
 * x: -9 a 9 · z: -1.575 (linha de fundo) a 12.4.
 */
export const PISO = { x0: -9, x1: 9, z0: -1.575, z1: 12.4 }

export function texturaPiso(corGarrafao = '#b8431a') {
  const pxPorM = 96
  const W = Math.round((PISO.x1 - PISO.x0) * pxPorM)
  const H = Math.round((PISO.z1 - PISO.z0) * pxPorM)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  const rnd = rng(7)

  // tábuas no sentido do comprimento da quadra
  const tabua = 0.075 * pxPorM
  for (let x = 0; x < W; x += tabua) {
    let y = -rnd() * 300
    while (y < H) {
      const comp = 180 + rnd() * 420
      const tom = 0.86 + rnd() * 0.2
      g.fillStyle = `rgb(${Math.round(196 * tom)}, ${Math.round(140 * tom)}, ${Math.round(86 * tom)})`
      g.fillRect(x, y, tabua - 1, comp - 1)
      // veios
      g.strokeStyle = `rgba(90, 50, 20, ${0.05 + rnd() * 0.08})`
      g.lineWidth = 1
      for (let v = 0; v < 3; v++) {
        const vx = x + 2 + rnd() * (tabua - 4)
        g.beginPath()
        g.moveTo(vx, y)
        g.bezierCurveTo(vx + 2, y + comp * 0.3, vx - 2, y + comp * 0.6, vx + 1, y + comp)
        g.stroke()
      }
      y += comp
    }
  }
  // juntas
  g.fillStyle = 'rgba(40, 20, 8, 0.35)'
  for (let x = 0; x < W; x += tabua) g.fillRect(x + tabua - 1, 0, 1, H)

  const X = (m: number) => (m - PISO.x0) * pxPorM
  const Z = (m: number) => (m - PISO.z0) * pxPorM

  // garrafão pintado
  g.fillStyle = corGarrafao
  g.globalAlpha = 0.78
  g.fillRect(X(-2.44), Z(-1.575), 4.88 * pxPorM, 5.8 * pxPorM)
  g.globalAlpha = 1

  g.strokeStyle = 'rgba(255,255,255,0.92)'
  g.lineWidth = 0.05 * pxPorM
  g.strokeRect(X(-2.44), Z(-1.575), 4.88 * pxPorM, 5.8 * pxPorM)
  // linha de fundo
  g.beginPath()
  g.moveTo(0, Z(-1.575) + g.lineWidth / 2)
  g.lineTo(W, Z(-1.575) + g.lineWidth / 2)
  g.stroke()
  // círculo do lance livre
  g.beginPath()
  g.arc(X(0), Z(4.225), 1.83 * pxPorM, 0, Math.PI * 2)
  g.stroke()
  // área restrita
  g.beginPath()
  g.arc(X(0), Z(0), 1.22 * pxPorM, 0, Math.PI)
  g.stroke()
  // linha de 3
  const raio3 = 7.24
  const lateral = 6.71
  const zCanto = Math.sqrt(raio3 * raio3 - lateral * lateral)
  g.beginPath()
  g.moveTo(X(-lateral), Z(-1.575))
  g.lineTo(X(-lateral), Z(zCanto))
  g.arc(X(0), Z(0), raio3 * pxPorM, Math.PI - Math.atan2(zCanto, lateral), Math.atan2(zCanto, lateral), true)
  g.lineTo(X(lateral), Z(-1.575))
  g.stroke()
  // meia lua central (no limite do piso)
  g.beginPath()
  g.arc(X(0), Z(12.4), 1.83 * pxPorM, Math.PI, 0)
  g.stroke()

  // verniz: leve brilho/vinheta
  const v = g.createRadialGradient(X(0), Z(2), 50, X(0), Z(2), W * 0.8)
  v.addColorStop(0, 'rgba(255,230,190,0.10)')
  v.addColorStop(1, 'rgba(0,0,0,0.35)')
  g.fillStyle = v
  g.fillRect(0, 0, W, H)

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Sprite circular suave (para partículas e brilhos). */
export function texturaBrilho(cor = '255,190,120') {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, `rgba(${cor},1)`)
  grad.addColorStop(0.35, `rgba(${cor},0.45)`)
  grad.addColorStop(1, `rgba(${cor},0)`)
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
