/** Utilitários de cor para usar as cores oficiais dos times sobre o fundo escuro. */

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '').padEnd(6, '0').slice(0, 6)
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}
const paraHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')

export function luminancia(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Clareia a cor até ela ter contraste mínimo sobre o fundo escuro do site. */
export function corVisivel(hex: string, minimo = 0.16): string {
  let [r, g, b] = rgb(hex)
  for (let i = 0; i < 12 && luminancia(paraHex(r, g, b)) < minimo; i++) {
    r += (255 - r) * 0.18
    g += (255 - g) * 0.18
    b += (255 - b) * 0.18
  }
  return paraHex(r, g, b)
}

function distancia(a: string, b: string) {
  const [r1, g1, b1] = rgb(a)
  const [r2, g2, b2] = rgb(b)
  return Math.hypot(r1 - r2, g1 - g2, b1 - b2)
}

/**
 * Cores para os dois lados de um jogo. Se ficarem parecidas (ex.: dois times vermelhos),
 * o visitante usa a cor alternativa; se ainda assim colidirem, usa um azul neutro.
 */
export function coresDoJogo(casa: { cor: string; corAlt: string }, fora: { cor: string; corAlt: string }) {
  // times de cor quase preta (ex.: Nets) usam a cor alternativa
  const base = (t: { cor: string; corAlt: string }) => (luminancia(t.cor) < 0.02 && luminancia(t.corAlt) > luminancia(t.cor) ? t.corAlt : t.cor)
  const c = corVisivel(base(casa))
  let f = corVisivel(base(fora))
  if (distancia(c, f) < 70) f = corVisivel(fora.corAlt)
  if (distancia(c, f) < 70) f = '#5b8cff'
  return { casa: c, fora: f }
}
