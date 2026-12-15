import { timesReserva } from './times'
import { idValido, urlSegura } from './seguranca'

/**
 * Cliente da API pública (gratuita e sem chave) da ESPN para a NBA.
 * Os dados são normalizados aqui para que as páginas não dependam do formato bruto.
 */
const SITE = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba'
const WEB = 'https://site.web.api.espn.com/apis/v2/sports/basketball/nba'

/* ---------- tipos brutos (parciais) ---------- */
type Raw = any // eslint-disable-line @typescript-eslint/no-explicit-any

async function getJson(url: string, signal?: AbortSignal): Promise<Raw> {
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`A API respondeu com status ${res.status}`)
  return res.json()
}

/* ---------- tipos normalizados ---------- */
export interface TeamLite {
  id: string
  abbr: string
  name: string
  logo: string
  color: string
  record?: string
  score?: number
  winner?: boolean
}

export interface Game {
  id: string
  date: string
  state: 'pre' | 'in' | 'post'
  statusText: string
  clock?: string
  period?: number
  venue?: string
  broadcast?: string
  home: TeamLite
  away: TeamLite
}

export interface Team {
  id: string
  abbr: string
  name: string
  city: string
  nickname: string
  logo: string
  color: string
  altColor: string
}

export interface StandingRow {
  team: Pick<TeamLite, 'id' | 'abbr' | 'name' | 'logo'>
  seed: number
  wins: number
  losses: number
  pct: number
  gb: string
  streak: string
  ppg: number | null
  oppg: number | null
  diff: number | null
}

export interface Conference {
  name: string
  rows: StandingRow[]
}

/* ---------- helpers ---------- */
const hex = (c?: string, fallback = 'ff7a1a') => `#${(c || fallback).replace('#', '')}`

function toTeamLite(c: Raw): TeamLite {
  const t = c.team ?? {}
  return {
    id: String(t.id ?? ''),
    abbr: t.abbreviation ?? '—',
    name: t.displayName ?? t.name ?? 'Time',
    logo: urlSegura(t.logo ?? t.logos?.[0]?.href) ?? '',
    color: hex(t.color),
    record: c.records?.find((r: Raw) => r.type === 'total')?.summary ?? c.records?.[0]?.summary,
    score: c.score !== undefined && c.score !== '' ? Number(c.score) : undefined,
    winner: c.winner,
  }
}

/** yyyymmdd para o parâmetro `dates` da ESPN. */
export function toEspnDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}${m}${day}`
}

/* ---------- endpoints ---------- */
export async function fetchScoreboard(date: Date, signal?: AbortSignal): Promise<Game[]> {
  const json = await getJson(`${SITE}/scoreboard?dates=${toEspnDate(date)}`, signal)
  return (json.events ?? []).map((ev: Raw): Game => {
    const comp = ev.competitions?.[0] ?? {}
    const competitors: Raw[] = comp.competitors ?? []
    const home = competitors.find((c) => c.homeAway === 'home') ?? competitors[0]
    const away = competitors.find((c) => c.homeAway === 'away') ?? competitors[1]
    const status = ev.status ?? comp.status ?? {}
    return {
      id: String(ev.id),
      date: ev.date,
      state: status.type?.state ?? 'pre',
      statusText: status.type?.shortDetail ?? status.type?.description ?? '',
      clock: status.displayClock,
      period: status.period,
      venue: comp.venue?.fullName,
      broadcast: comp.broadcasts?.[0]?.names?.[0] ?? comp.geoBroadcasts?.[0]?.media?.shortName,
      home: toTeamLite(home ?? {}),
      away: toTeamLite(away ?? {}),
    }
  })
}

export async function fetchTeams(signal?: AbortSignal): Promise<Team[]> {
  try {
    const lista = await fetchTeamsApi(signal)
    return lista.length >= 30 ? lista : timesReserva
  } catch {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    return timesReserva
  }
}

async function fetchTeamsApi(signal?: AbortSignal): Promise<Team[]> {
  const json = await getJson(`${SITE}/teams?limit=40`, signal)
  const list: Raw[] = json.sports?.[0]?.leagues?.[0]?.teams ?? []
  return list
    .map(({ team: t }: Raw): Team => ({
      id: String(t.id),
      abbr: t.abbreviation,
      name: t.displayName,
      city: t.location,
      nickname: t.name,
      logo: t.logos?.[0]?.href ?? '',
      color: hex(t.color),
      altColor: hex(t.alternateColor, '111623'),
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function fetchStandings(signal?: AbortSignal): Promise<Conference[]> {
  const json = await getJson(`${WEB}/standings?level=2&sort=playoffseed:asc`, signal)
  const children: Raw[] = json.children ?? []
  return children.map((conf): Conference => {
    const entries: Raw[] = conf.standings?.entries ?? []
    const rows = entries.map((e, i): StandingRow => {
      const stat = (name: string): Raw => e.stats?.find((s: Raw) => s.name === name)
      const num = (name: string) => {
        const v = stat(name)?.value
        return typeof v === 'number' ? v : null
      }
      const ppg = num('avgPointsFor')
      const oppg = num('avgPointsAgainst')
      return {
        team: {
          id: String(e.team?.id ?? i),
          abbr: e.team?.abbreviation ?? '—',
          name: e.team?.displayName ?? e.team?.name ?? 'Time',
          logo: e.team?.logos?.[0]?.href ?? '',
        },
        seed: num('playoffSeed') ?? i + 1,
        wins: num('wins') ?? 0,
        losses: num('losses') ?? 0,
        pct: num('winPercent') ?? 0,
        gb: stat('gamesBehind')?.displayValue ?? '-',
        streak: stat('streak')?.displayValue ?? '-',
        ppg,
        oppg,
        diff: ppg !== null && oppg !== null ? ppg - oppg : num('differential'),
      }
    })
    rows.sort((a, b) => a.seed - b.seed)
    return { name: (conf.name ?? '').replace(' Conference', ''), rows }
  })
}

/* ---------- melhores momentos de um jogo ---------- */
export interface GameVideo {
  id: string
  titulo: string
  duracao?: number
  thumb?: string
  src: string
}

/** Extrai os vídeos (highlights) do JSON de /summary. Só aceita MP4 em https. */
export function parseVideos(json: Raw): GameVideo[] {
  const list: Raw[] = json?.videos ?? []
  return list
    .map((v, i): GameVideo | null => {
      const l = v.links ?? {}
      const bruto: string | undefined =
        l.source?.HD?.href ?? l.source?.full?.href ?? l.source?.href ?? l.mobile?.source?.href ?? l.source?.mezzanine?.href
      const src = urlSegura(bruto)
      if (!src || !/\.mp4(\?|$)/i.test(src)) return null
      return {
        id: String(v.id ?? i),
        titulo: v.headline ?? v.description ?? 'Melhores momentos',
        duracao: typeof v.duration === 'number' ? v.duration : undefined,
        thumb: urlSegura(v.thumbnail),
        src,
      }
    })
    .filter((v): v is GameVideo => v !== null)
}

/** Busca os vídeos (highlights) que a ESPN publica para um jogo finalizado. */
export async function fetchGameVideos(gameId: string, signal?: AbortSignal): Promise<GameVideo[]> {
  if (!idValido(gameId)) return []
  return parseVideos(await getJson(`${SITE}/summary?event=${gameId}`, signal))
}

/* ---------- elenco atual de um time ---------- */
export interface Player {
  id: string
  nome: string
  camisa: string
  posicao: string
  altura?: string
  peso?: string
  idade?: number
  experiencia?: number
  foto?: string
}

export async function fetchRoster(teamId: string, signal?: AbortSignal): Promise<Player[]> {
  // aceita id numérico ou a sigla do time (ex.: "lal")
  const ref = /^\d+$/.test(teamId) ? teamId : teamId.toLowerCase()
  const json = await getJson(`${SITE}/teams/${encodeURIComponent(ref)}/roster`, signal)
  const raw: Raw[] = json.athletes ?? []
  // alguns esportes agrupam por posição ({ items: [...] }); a NBA devolve lista direta
  const flat: Raw[] = raw.flatMap((a) => (Array.isArray(a.items) ? a.items : [a]))
  return flat
    .map((a): Player => ({
      id: String(a.id),
      nome: a.displayName ?? a.fullName ?? 'Jogador',
      camisa: a.jersey ?? '',
      posicao: a.position?.abbreviation ?? a.position?.displayName ?? '',
      altura: a.displayHeight,
      peso: a.displayWeight,
      idade: typeof a.age === 'number' ? a.age : undefined,
      experiencia: typeof a.experience?.years === 'number' ? a.experience.years : undefined,
      foto: urlSegura(a.headshot?.href),
    }))
    .sort((a, b) => (parseInt(a.camisa) || 99) - (parseInt(b.camisa) || 99))
}

/* ================================================================== */
/*  Notícias                                                           */
/* ================================================================== */
const BASKET = 'https://site.api.espn.com/apis/site/v2/sports/basketball'

export type LigaNoticias = 'nba' | 'wnba' | 'mens-college-basketball' | 'womens-college-basketball'

export const NOME_LIGA: Record<LigaNoticias, string> = {
  nba: 'NBA',
  wnba: 'WNBA',
  'mens-college-basketball': 'Universitário',
  'womens-college-basketball': 'Universitário (F)',
}

export interface Noticia {
  id: string
  titulo: string
  resumo: string
  data: string
  imagem?: string
  link: string
  /** só para matérias da ESPN */
  liga?: LigaNoticias
  autor?: string
  fonte: string
  idioma: 'pt' | 'en'
}

/**
 * Busca notícias de uma ou mais ligas de basquete na API pública da ESPN
 * (sem chave). Se uma liga falhar, as outras continuam; só dá erro se todas falharem.
 */
export async function fetchNews(ligas: LigaNoticias[], limit = 15, signal?: AbortSignal): Promise<Noticia[]> {
  const respostas = await Promise.allSettled(ligas.map((l) => getJson(`${BASKET}/${l}/news?limit=${limit}`, signal)))

  if (respostas.every((r) => r.status === 'rejected')) {
    const motivo = (respostas[0] as PromiseRejectedResult).reason
    throw motivo instanceof Error ? motivo : new Error('Falha ao buscar notícias')
  }

  const vistos = new Set<string>()
  const lista: Noticia[] = []
  respostas.forEach((r, i) => {
    if (r.status !== 'fulfilled') return
    for (const a of (r.value.articles ?? []) as Raw[]) {
      const link = urlSegura(a.links?.web?.href)
      if (!a.headline || !link || vistos.has(link)) continue
      vistos.add(link)
      const imgs: Raw[] = a.images ?? []
      lista.push({
        id: String(a.id ?? link),
        titulo: a.headline,
        resumo: a.description ?? '',
        data: a.published ?? a.lastModified ?? '',
        imagem: urlSegura((imgs.find((m) => (m.width ?? 0) >= 500) ?? imgs[0])?.url),
        link,
        liga: ligas[i],
        autor: a.byline,
        fonte: 'ESPN',
        idioma: 'en',
      })
    }
  })
  return lista.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
}

/**
 * Calendário de um time (jogos passados e futuros). `chave` é o id ou a sigla do time.
 * No calendário o placar vem como objeto ({ displayValue }), por isso o tratamento extra.
 */
export async function fetchTeamSchedule(chave: string, signal?: AbortSignal): Promise<Game[]> {
  const json = await getJson(`${SITE}/teams/${encodeURIComponent(chave.toLowerCase())}/schedule`, signal)
  const placar = (s: Raw) => (s && typeof s === 'object' ? s.displayValue ?? s.value : s)
  return ((json.events ?? []) as Raw[]).map((ev): Game => {
    const comp = ev.competitions?.[0] ?? {}
    const cs: Raw[] = comp.competitors ?? []
    const lado = (c: Raw): TeamLite => {
      const base = toTeamLite({ ...c, score: placar(c?.score) })
      return { ...base, logo: base.logo || c?.team?.logos?.[0]?.href || '' }
    }
    const home = cs.find((c) => c.homeAway === 'home') ?? cs[0] ?? {}
    const away = cs.find((c) => c.homeAway === 'away') ?? cs[1] ?? {}
    const status = comp.status ?? ev.status ?? {}
    return {
      id: String(ev.id),
      date: ev.date ?? comp.date,
      state: status.type?.state ?? 'pre',
      statusText: status.type?.shortDetail ?? '',
      clock: status.displayClock,
      period: status.period,
      venue: comp.venue?.fullName,
      home: lado(home),
      away: lado(away),
    }
  })
}
