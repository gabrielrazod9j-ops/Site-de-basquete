/**
 * GET /api/noticias?idioma=pt|en|todos
 *
 * Função serverless (Vercel) que junta notícias de basquete de feeds RSS públicos
 * e, se houver chave, da API do GNews. Roda no servidor por três motivos:
 *  1. RSS não libera CORS: o navegador não consegue ler esses feeds direto;
 *  2. a chave do GNews fica só no servidor (nunca vai para o JavaScript do site);
 *  3. a resposta fica em cache na CDN, então os feeds são consultados poucas vezes.
 *
 * Segurança: a lista de feeds é fixa (não aceita URL do usuário → sem SSRF), o único
 * parâmetro aceito é validado, há limite de tempo e de tamanho e o HTML dos feeds é
 * removido antes de devolver o texto.
 */

export type Idioma = 'pt' | 'en'

export interface ItemNoticia {
  id: string
  titulo: string
  resumo: string
  link: string
  imagem?: string
  data: string
  fonte: string
  idioma: Idioma
}

interface Feed {
  fonte: string
  url: string
  idioma: Idioma
}

/** Para adicionar ou remover fontes, edite esta lista. Se um feed cair, os outros continuam. */
const FEEDS: Feed[] = [
  { fonte: 'Jumper Brasil', url: 'https://jumperbrasil.com.br/feed/', idioma: 'pt' },
  { fonte: 'ge', url: 'https://ge.globo.com/rss/ge/basquete/', idioma: 'pt' },
  {
    fonte: 'Google Notícias',
    url: 'https://news.google.com/rss/search?q=NBA+basquete&hl=pt-BR&gl=BR&ceid=BR:pt-419',
    idioma: 'pt',
  },
  { fonte: 'HoopsHype', url: 'https://hoopshype.com/feed/', idioma: 'en' },
  { fonte: 'CBS Sports', url: 'https://www.cbssports.com/rss/headlines/nba/', idioma: 'en' },
  { fonte: 'Yahoo Sports', url: 'https://sports.yahoo.com/nba/rss/', idioma: 'en' },
]

const TEMPO_LIMITE_MS = 6000
const TAMANHO_MAX = 3_000_000
const CACHE_MS = 5 * 60_000
const POR_FEED = 15

/* ---------------- utilitários ---------------- */
const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

function decodificar(s: string) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(Number(n), 0x10ffff)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(Math.min(parseInt(n, 16), 0x10ffff)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTIDADES[n.toLowerCase()] ?? m)
}

function semCdata(s: string) {
  return s.replace(/^\s*<!\[CDATA\[/, '').replace(/\]\]>\s*$/, '')
}

function textoPuro(html: string, max = 320) {
  const t = decodificar(
    semCdata(html)
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]*>/g, ' '),
  )
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ') // entidades que viraram tags
    .replace(/\s+/g, ' ')
    .trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

function urlSegura(bruta?: string): string | undefined {
  if (!bruta) return undefined
  try {
    const u = new URL(decodificar(semCdata(bruta)).trim())
    if (u.protocol === 'http:') u.protocol = 'https:'
    return u.protocol === 'https:' && !u.username && !u.password ? u.toString() : undefined
  } catch {
    return undefined
  }
}

function tag(xml: string, nome: string) {
  const m = xml.match(new RegExp(`<${nome}(?:\\s[^>]*)?>([\\s\\S]*?)</${nome}>`, 'i'))
  return m ? m[1] : ''
}

function atributo(xml: string, nome: string, attr: string) {
  const m = xml.match(new RegExp(`<${nome}\\s[^>]*${attr}=["']([^"']+)["']`, 'i'))
  return m ? m[1] : undefined
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0).toString(36)
}

/* ---------------- RSS / Atom ---------------- */
export function lerRss(xml: string, feed: Feed): ItemNoticia[] {
  const blocos = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? []
  const itens: ItemNoticia[] = []
  for (const b of blocos.slice(0, POR_FEED)) {
    const titulo = textoPuro(tag(b, 'title'), 220)
    const link = urlSegura(tag(b, 'link') || atributo(b, 'link', 'href'))
    if (!titulo || !link) continue
    const descricao = tag(b, 'description') || tag(b, 'summary')
    const html = tag(b, 'content:encoded') || tag(b, 'content') || descricao
    const imgHtml = decodificar(semCdata(html + descricao)).match(/<img[^>]+src=["']([^"']+)["']/i)?.[1]
    const imagem = urlSegura(
      atributo(b, 'media:content', 'url') ?? atributo(b, 'media:thumbnail', 'url') ?? atributo(b, 'enclosure', 'url') ?? imgHtml,
    )
    const dataBruta = textoPuro(tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date'))
    const data = Number.isNaN(Date.parse(dataBruta)) ? new Date().toISOString() : new Date(dataBruta).toISOString()
    // o Google Notícias informa o veículo original na tag <source>
    const fonteOriginal = textoPuro(tag(b, 'source'), 60)
    const tituloLimpo = fonteOriginal
      ? titulo.replace(new RegExp(`\\s+-\\s+${fonteOriginal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), '')
      : titulo
    let resumo = textoPuro(descricao || html)
    if (resumo.startsWith(tituloLimpo)) resumo = ''
    itens.push({
      id: hash(link),
      titulo: tituloLimpo,
      resumo,
      link,
      imagem: imagem && /\.(svg)(\?|$)/i.test(imagem) ? undefined : imagem,
      data,
      fonte: fonteOriginal || feed.fonte,
      idioma: feed.idioma,
    })
  }
  return itens
}

async function baixar(url: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    redirect: 'follow',
    signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    headers: { 'user-agent': 'NBARazo/2.0 (+https://github.com)', accept: 'application/rss+xml, application/xml, text/xml, application/json', ...init?.headers },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const tamanho = Number(res.headers.get('content-length') ?? 0)
  if (tamanho > TAMANHO_MAX) throw new Error('Resposta grande demais')
  const texto = await res.text()
  if (texto.length > TAMANHO_MAX) throw new Error('Resposta grande demais')
  return texto
}

async function gnews(chave: string): Promise<ItemNoticia[]> {
  const url = new URL('https://gnews.io/api/v4/search')
  url.searchParams.set('q', 'NBA OR basquete')
  url.searchParams.set('lang', 'pt')
  url.searchParams.set('max', '20')
  url.searchParams.set('apikey', chave)
  const json = JSON.parse(await baixar(url.toString()))
  const artigos: Array<Record<string, unknown>> = Array.isArray(json?.articles) ? json.articles : []
  return artigos
    .map((a): ItemNoticia | null => {
      const link = urlSegura(String(a.url ?? ''))
      const titulo = textoPuro(String(a.title ?? ''), 220)
      if (!link || !titulo) return null
      const fonte = (a.source as { name?: string } | undefined)?.name
      return {
        id: hash(link),
        titulo,
        resumo: textoPuro(String(a.description ?? '')),
        link,
        imagem: urlSegura(String(a.image ?? '')),
        data: Number.isNaN(Date.parse(String(a.publishedAt))) ? new Date().toISOString() : String(a.publishedAt),
        fonte: textoPuro(fonte ?? 'GNews', 60),
        idioma: 'pt',
      }
    })
    .filter((x): x is ItemNoticia => x !== null)
}

/* ---------------- agregador com cache em memória ---------------- */
const cache = new Map<string, { em: number; dados: { itens: ItemNoticia[]; fontes: string[] } }>()

export async function buscarNoticias(idioma: Idioma | 'todos', chaveGnews?: string) {
  const memo = cache.get(idioma)
  if (memo && Date.now() - memo.em < CACHE_MS) return memo.dados

  const feeds = FEEDS.filter((f) => idioma === 'todos' || f.idioma === idioma)
  const tarefas: Array<Promise<ItemNoticia[]>> = feeds.map((f) => baixar(f.url).then((xml) => lerRss(xml, f)))
  if (chaveGnews && idioma !== 'en') tarefas.push(gnews(chaveGnews))

  const resultados = await Promise.allSettled(tarefas)
  const vistos = new Set<string>()
  const titulos = new Set<string>()
  const itens: ItemNoticia[] = []
  for (const r of resultados) {
    if (r.status !== 'fulfilled') continue
    for (const n of r.value) {
      const chaveTitulo = n.titulo.toLowerCase().replace(/[^a-z0-9à-ú]/g, '').slice(0, 60)
      if (vistos.has(n.link) || titulos.has(chaveTitulo)) continue
      vistos.add(n.link)
      titulos.add(chaveTitulo)
      itens.push(n)
    }
  }
  itens.sort((a, b) => Date.parse(b.data) - Date.parse(a.data))
  const dados = { itens: itens.slice(0, 80), fontes: [...new Set(itens.map((i) => i.fonte))] }
  if (itens.length) cache.set(idioma, { em: Date.now(), dados })
  return dados
}

/* ---------------- handler HTTP (Vercel, padrão Web) ---------------- */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const pedido = url.searchParams.get('idioma') ?? 'todos'
  const idioma = (['pt', 'en', 'todos'] as const).find((i) => i === pedido) ?? 'todos'

  const cabecalhos = {
    'content-type': 'application/json; charset=utf-8',
    'x-content-type-options': 'nosniff',
    // cache na CDN da Vercel: 10 min frescos + 1 h servindo o antigo enquanto atualiza
    'cache-control': 'public, s-maxage=600, stale-while-revalidate=3600',
  }
  try {
    const dados = await buscarNoticias(idioma, process.env.GNEWS_API_KEY || undefined)
    // se todos os feeds falharam, não guarda a resposta vazia por muito tempo
    const headers = dados.itens.length ? cabecalhos : { ...cabecalhos, 'cache-control': 'public, s-maxage=60' }
    return new Response(JSON.stringify({ atualizadoEm: new Date().toISOString(), ...dados }), { status: 200, headers })
  } catch {
    // nunca devolve detalhes internos do erro
    return new Response(JSON.stringify({ erro: 'Não foi possível carregar as notícias agora.' }), {
      status: 502,
      headers: { ...cabecalhos, 'cache-control': 'no-store' },
    })
  }
}
