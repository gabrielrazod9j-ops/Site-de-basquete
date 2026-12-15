import { fetchNews, type LigaNoticias, type Noticia } from './espn'
import { timesReserva } from './times'
import { textoPuro, urlSegura } from './seguranca'

export type FiltroIdioma = 'todos' | 'pt' | 'en'

export interface ResultadoNoticias {
  itens: Noticia[]
  fontes: string[]
  /** true se a nossa API (/api/noticias) não respondeu e só a ESPN apareceu */
  parcial: boolean
}

/** Lê e valida a resposta da nossa função serverless. */
async function fetchApi(idioma: FiltroIdioma, signal?: AbortSignal): Promise<Noticia[]> {
  const res = await fetch(`/api/noticias?idioma=${idioma}`, { signal, headers: { accept: 'application/json' } })
  if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) throw new Error('API de notícias indisponível')
  const json: unknown = await res.json()
  const itens = (json as { itens?: unknown[] })?.itens
  if (!Array.isArray(itens)) return []
  return itens
    .map((x): Noticia | null => {
      const o = x as Record<string, unknown>
      const link = urlSegura(o.link)
      const titulo = textoPuro(o.titulo, 220)
      if (!link || !titulo) return null
      return {
        id: String(o.id ?? link).slice(0, 64),
        titulo,
        resumo: textoPuro(o.resumo, 320),
        link,
        imagem: urlSegura(o.imagem),
        data: typeof o.data === 'string' && !Number.isNaN(Date.parse(o.data)) ? o.data : new Date().toISOString(),
        fonte: textoPuro(o.fonte, 60) || 'Notícias',
        idioma: o.idioma === 'en' ? 'en' : 'pt',
      }
    })
    .filter((n): n is Noticia => n !== null)
}

const LIGAS_ESPN: LigaNoticias[] = ['nba', 'wnba', 'mens-college-basketball']

/**
 * Junta a ESPN (API pública, chamada direto do navegador) com os feeds em português
 * e inglês da nossa função /api/noticias. Se uma das partes falhar, mostra a outra.
 */
export async function fetchNoticiasAgregadas(idioma: FiltroIdioma, signal?: AbortSignal): Promise<ResultadoNoticias> {
  const [espn, api] = await Promise.allSettled([
    idioma === 'pt' ? Promise.resolve([]) : fetchNews(LIGAS_ESPN, 20, signal),
    fetchApi(idioma, signal),
  ])
  if (espn.status === 'rejected' && api.status === 'rejected') throw espn.reason instanceof Error ? espn.reason : new Error('Falha ao buscar notícias')

  const vistos = new Set<string>()
  const itens: Noticia[] = []
  for (const lista of [espn, api]) {
    if (lista.status !== 'fulfilled') continue
    for (const n of lista.value) {
      if (vistos.has(n.link)) continue
      vistos.add(n.link)
      itens.push(n)
    }
  }
  itens.sort((a, b) => Date.parse(b.data) - Date.parse(a.data))
  return { itens, fontes: [...new Set(itens.map((n) => n.fonte))].sort(), parcial: api.status === 'rejected' || api.value.length === 0 }
}

/* ---------------- times citados nas manchetes ---------------- */
const APELIDOS = timesReserva.map((t) => ({ abbr: t.abbr, nome: t.nickname, logo: t.logo, re: new RegExp(`\\b${t.nickname}\\b`) }))

export function timesCitados(n: Pick<Noticia, 'titulo' | 'resumo'>) {
  const texto = `${n.titulo} ${n.resumo}`
  return APELIDOS.filter((a) => a.re.test(texto)).map((a) => a.abbr)
}

export function timesEmAlta(itens: Noticia[], max = 8) {
  const conta = new Map<string, number>()
  for (const n of itens) for (const abbr of timesCitados(n)) conta.set(abbr, (conta.get(abbr) ?? 0) + 1)
  return [...conta.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([abbr, total]) => ({ ...APELIDOS.find((a) => a.abbr === abbr)!, total }))
}
