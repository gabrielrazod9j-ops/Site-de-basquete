import { parseVideos, type GameVideo } from './espn'
import { idValido, urlSegura } from './seguranca'

/**
 * "Central do jogo": tudo o que a ESPN publica sobre uma partida no endpoint /summary
 * (placar por quarto, box score de cada jogador, estatísticas de time, lance a lance,
 * coordenadas dos arremessos, probabilidade de vitória e vídeos), já normalizado.
 */
const SITE = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba'

type Raw = any // eslint-disable-line @typescript-eslint/no-explicit-any

export interface EquipeJogo {
  id: string
  abbr: string
  nome: string
  nomeCurto: string
  logo: string
  cor: string
  corAlt: string
  placar?: number
  vencedor?: boolean
  campanha?: string
  lado: 'home' | 'away'
  /** pontos por período (Q1..Q4, prorrogações) */
  parciais: number[]
}

export interface LinhaJogador {
  id: string
  nome: string
  curto: string
  camisa: string
  posicao: string
  foto?: string
  titular: boolean
  naoJogou: boolean
  motivo?: string
  min: number
  pts: number
  reb: number
  oreb: number
  dreb: number
  ast: number
  stl: number
  blk: number
  to: number
  pf: number
  fgm: number
  fga: number
  tpm: number
  tpa: number
  ftm: number
  fta: number
  pm: number | null
}

export type Totais = Omit<LinhaJogador, 'id' | 'nome' | 'curto' | 'camisa' | 'posicao' | 'foto' | 'titular' | 'naoJogou' | 'motivo'>

export interface BoxTime {
  timeId: string
  jogadores: LinhaJogador[]
  totais: Totais
}

export interface EstatTime {
  chave: string
  rotulo: string
  valor: string
  numero: number | null
}

export interface Lance {
  id: string
  periodo: number
  relogio: string
  /** segundos corridos desde o início do jogo */
  segundos: number
  texto: string
  tipo: string
  timeId?: string
  jogadorId?: string
  placarCasa: number
  placarFora: number
  pontuou: boolean
  valor: number
  arremesso: boolean
  tentativa: number
  /** posição do arremesso em pés: x 0–50 (lateral), y 0–47 (distância do aro até o meio da quadra) */
  x?: number
  y?: number
}

export interface Lider {
  timeId: string
  categoria: string
  rotulo: string
  valor: string
  atleta: { id?: string; nome: string; foto?: string; camisa?: string; posicao?: string }
}

export interface PontoProb {
  segundos: number
  casa: number
}

export interface ResumoJogo {
  id: string
  estado: 'pre' | 'in' | 'post'
  status: string
  detalhe: string
  relogio?: string
  periodo: number
  data: string
  local?: string
  cidade?: string
  publico?: number
  arbitros: string[]
  transmissao?: string
  serie?: string
  aposta?: string
  casa: EquipeJogo
  fora: EquipeJogo
  box: BoxTime[]
  estatTimes: Record<string, EstatTime[]>
  lances: Lance[]
  lideres: Lider[]
  probabilidade: PontoProb[]
  videos: GameVideo[]
}

/* ---------------- helpers ---------------- */
const hex = (c?: string, fb = 'ff7a1a') => `#${String(c || fb).replace('#', '')}`
const num = (v: unknown): number => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace('+', ''))
  return Number.isFinite(n) ? n : 0
}
const par = (v: unknown): [number, number] => {
  const m = String(v ?? '').match(/^(\d+)-(\d+)$/)
  return m ? [Number(m[1]), Number(m[2])] : [0, 0]
}

/** "7:32" ou "45.2" → segundos restantes no período. */
function relogioEmSegundos(r: string): number {
  if (!r) return 0
  if (r.includes(':')) {
    const [m, s] = r.split(':')
    return num(m) * 60 + num(s)
  }
  return num(r)
}

/** Segundos corridos do jogo (quartos de 12 min, prorrogação de 5 min). */
export function segundosCorridos(periodo: number, relogio: string): number {
  const dur = periodo <= 4 ? 720 : 300
  const inicio = periodo <= 4 ? (periodo - 1) * 720 : 2880 + (periodo - 5) * 300
  return inicio + Math.max(0, dur - relogioEmSegundos(relogio))
}

export const nomePeriodo = (p: number) => (p <= 4 ? `${p}º Q` : p === 5 ? 'Prorr.' : `${p - 4}ª Prorr.`)

/** Lê uma linha de estatísticas usando os rótulos (a ordem das colunas muda entre temporadas). */
function lerLinha(rotulos: string[], valores: Raw[]): Totais {
  const pega = (r: string) => valores?.[rotulos.indexOf(r)]
  const [fgm, fga] = par(pega('FG'))
  const [tpm, tpa] = par(pega('3PT'))
  const [ftm, fta] = par(pega('FT'))
  const pmBruto = pega('+/-')
  return {
    min: num(pega('MIN')),
    pts: num(pega('PTS')),
    reb: num(pega('REB')),
    oreb: num(pega('OREB')),
    dreb: num(pega('DREB')),
    ast: num(pega('AST')),
    stl: num(pega('STL')),
    blk: num(pega('BLK')),
    to: num(pega('TO')),
    pf: num(pega('PF')),
    fgm,
    fga,
    tpm,
    tpa,
    ftm,
    fta,
    pm: pmBruto === undefined || pmBruto === '' ? null : num(pmBruto),
  }
}

function lerEquipe(c: Raw): EquipeJogo {
  const t = c?.team ?? {}
  const recs: Raw[] = Array.isArray(c?.record) ? c.record : Array.isArray(c?.records) ? c.records : []
  return {
    id: String(t.id ?? c?.id ?? ''),
    abbr: t.abbreviation ?? '—',
    nome: t.displayName ?? t.name ?? 'Time',
    nomeCurto: t.shortDisplayName ?? t.name ?? t.abbreviation ?? 'Time',
    logo: urlSegura(t.logos?.[0]?.href ?? t.logo) ?? '',
    cor: hex(t.color),
    corAlt: hex(t.alternateColor, '1b2336'),
    placar: c?.score !== undefined && c?.score !== '' ? num(c.score) : undefined,
    vencedor: typeof c?.winner === 'boolean' ? c.winner : undefined,
    campanha: (recs.find((r) => r.type === 'total') ?? recs[0])?.summary,
    lado: c?.homeAway === 'away' ? 'away' : 'home',
    parciais: ((c?.linescores ?? []) as Raw[]).map((l) => num(l.displayValue ?? l.value)),
  }
}

/* ---------------- endpoint ---------------- */
export async function fetchResumoJogo(id: string, signal?: AbortSignal): Promise<ResumoJogo> {
  if (!idValido(id)) throw new Error('Jogo inválido')
  const res = await fetch(`${SITE}/summary?event=${id}`, { signal })
  if (!res.ok) throw new Error(`A API respondeu com status ${res.status}`)
  const json: Raw = await res.json()

  const comp: Raw = json.header?.competitions?.[0] ?? {}
  const cs: Raw[] = comp.competitors ?? []
  const casa = lerEquipe(cs.find((c) => c.homeAway === 'home') ?? cs[0])
  const fora = lerEquipe(cs.find((c) => c.homeAway === 'away') ?? cs[1])

  // cores dos times vêm mais completas no boxscore
  for (const bt of (json.boxscore?.teams ?? []) as Raw[]) {
    const alvo = String(bt.team?.id) === casa.id ? casa : String(bt.team?.id) === fora.id ? fora : null
    if (alvo && bt.team?.color) alvo.cor = hex(bt.team.color)
    if (alvo && bt.team?.alternateColor) alvo.corAlt = hex(bt.team.alternateColor)
    if (alvo && !alvo.logo) alvo.logo = urlSegura(bt.team?.logo) ?? ''
  }

  const status: Raw = comp.status ?? {}

  /* box score */
  const box: BoxTime[] = ((json.boxscore?.players ?? []) as Raw[]).map((p) => {
    const st: Raw = p.statistics?.[0] ?? {}
    const rotulos: string[] = (st.labels ?? st.names ?? []).map((x: string) => String(x).toUpperCase())
    const jogadores: LinhaJogador[] = ((st.athletes ?? []) as Raw[]).map((a) => {
      const at = a.athlete ?? {}
      const semStats = !Array.isArray(a.stats) || a.stats.length === 0
      return {
        id: String(at.id ?? ''),
        nome: at.displayName ?? 'Jogador',
        curto: at.shortName ?? at.displayName ?? 'Jogador',
        camisa: at.jersey ?? '',
        posicao: at.position?.abbreviation ?? '',
        foto: urlSegura(at.headshot?.href),
        titular: !!a.starter,
        naoJogou: !!a.didNotPlay || semStats,
        motivo: a.reason ? String(a.reason) : undefined,
        ...lerLinha(rotulos, semStats ? [] : a.stats),
      }
    })
    return { timeId: String(p.team?.id ?? ''), jogadores, totais: lerLinha(rotulos, st.totals ?? []) }
  })

  /* estatísticas de time */
  const estatTimes: Record<string, EstatTime[]> = {}
  for (const bt of (json.boxscore?.teams ?? []) as Raw[]) {
    estatTimes[String(bt.team?.id)] = ((bt.statistics ?? []) as Raw[]).map((s) => ({
      chave: String(s.name ?? ''),
      rotulo: String(s.label ?? s.abbreviation ?? s.name ?? ''),
      valor: String(s.displayValue ?? ''),
      numero: Number.isFinite(parseFloat(s.displayValue)) ? parseFloat(s.displayValue) : null,
    }))
  }

  /* lance a lance */
  const lances: Lance[] = ((json.plays ?? []) as Raw[]).map((p, i) => {
    const periodo = num(p.period?.number) || 1
    const relogio = String(p.clock?.displayValue ?? '')
    const x = num(p.coordinate?.x)
    const y = num(p.coordinate?.y)
    const coordOk = p.coordinate && x >= -2 && x <= 52 && y >= -2 && y <= 94
    return {
      id: String(p.id ?? i),
      periodo,
      relogio,
      segundos: segundosCorridos(periodo, relogio),
      texto: String(p.text ?? p.shortDescription ?? ''),
      tipo: String(p.type?.text ?? ''),
      timeId: p.team?.id ? String(p.team.id) : undefined,
      jogadorId: p.participants?.[0]?.athlete?.id ? String(p.participants[0].athlete.id) : undefined,
      placarCasa: num(p.homeScore),
      placarFora: num(p.awayScore),
      pontuou: !!p.scoringPlay,
      valor: num(p.scoreValue),
      arremesso: !!p.shootingPlay,
      tentativa: num(p.pointsAttempted),
      x: coordOk ? x : undefined,
      y: coordOk ? y : undefined,
    }
  })

  /* probabilidade de vitória (só existe para alguns jogos) */
  const porId = new Map(lances.map((l) => [l.id, l.segundos]))
  const probabilidade: PontoProb[] = ((json.winprobability ?? []) as Raw[])
    .map((w) => ({ segundos: porId.get(String(w.playId)) ?? -1, casa: num(w.homeWinPercentage) }))
    .filter((p) => p.segundos >= 0)

  /* líderes */
  const lideres: Lider[] = []
  for (const bloco of (json.leaders ?? []) as Raw[]) {
    const timeId = String(bloco.team?.id ?? '')
    for (const cat of (bloco.leaders ?? []) as Raw[]) {
      const l = cat.leaders?.[0]
      if (!l?.athlete) continue
      lideres.push({
        timeId,
        categoria: String(cat.name ?? ''),
        rotulo: String(cat.displayName ?? cat.name ?? ''),
        valor: String(l.displayValue ?? ''),
        atleta: {
          id: l.athlete.id ? String(l.athlete.id) : undefined,
          nome: l.athlete.displayName ?? 'Jogador',
          foto: urlSegura(l.athlete.headshot?.href ?? l.athlete.headshot),
          camisa: l.athlete.jersey,
          posicao: l.athlete.position?.abbreviation,
        },
      })
    }
  }

  const gi: Raw = json.gameInfo ?? {}
  return {
    id,
    estado: status.type?.state ?? 'pre',
    status: status.type?.shortDetail ?? status.type?.description ?? '',
    detalhe: status.type?.detail ?? '',
    relogio: status.displayClock,
    periodo: num(status.period),
    data: comp.date ?? json.header?.competitions?.[0]?.date ?? '',
    local: gi.venue?.fullName,
    cidade: [gi.venue?.address?.city, gi.venue?.address?.state].filter(Boolean).join(', ') || undefined,
    publico: gi.attendance ? num(gi.attendance) : undefined,
    arbitros: ((gi.officials ?? []) as Raw[]).map((o) => o.displayName ?? o.fullName).filter(Boolean),
    transmissao: comp.broadcasts?.[0]?.media?.shortName ?? comp.broadcasts?.[0]?.names?.[0],
    serie: json.seasonseries?.[0]?.summary,
    aposta: json.pickcenter?.[0]?.details,
    casa,
    fora,
    box,
    estatTimes,
    lances,
    lideres,
    probabilidade,
    videos: parseVideos(json),
  }
}

/* ---------------- cálculos derivados ---------------- */
export const pct = (a: number, b: number) => (b > 0 ? (a / b) * 100 : 0)

/** Aproveitamento real (TS%): pontos / (2 × (FGA + 0,44 × FTA)). */
export const aproveitamentoReal = (l: Pick<Totais, 'pts' | 'fga' | 'fta'>) => {
  const d = 2 * (l.fga + 0.44 * l.fta)
  return d > 0 ? (l.pts / d) * 100 : 0
}

/** Linha "à moda NBA": duplo-duplo / triplo-duplo. */
export function marcos(l: Totais): string | null {
  const dez = [l.pts, l.reb, l.ast, l.stl, l.blk].filter((v) => v >= 10).length
  if (dez >= 3) return 'Triplo-duplo'
  if (dez === 2) return 'Duplo-duplo'
  return null
}

/** Momentos de virada e maior vantagem de cada lado a partir do lance a lance. */
export function fluxoDoJogo(lances: Lance[]) {
  let viradas = 0
  let empates = 0
  let maxCasa = 0
  let maxFora = 0
  let lider: 'casa' | 'fora' | null = null
  const pontos: Array<{ s: number; dif: number }> = [{ s: 0, dif: 0 }]
  for (const l of lances) {
    const dif = l.placarCasa - l.placarFora
    if (l.pontuou) {
      pontos.push({ s: l.segundos, dif })
      const agora = dif > 0 ? 'casa' : dif < 0 ? 'fora' : null
      if (agora && lider && agora !== lider) viradas++
      if (!agora && lider) empates++
      if (agora) lider = agora
    }
    maxCasa = Math.max(maxCasa, dif)
    maxFora = Math.max(maxFora, -dif)
  }
  const fim = lances.length ? lances[lances.length - 1].segundos : 2880
  return { pontos, viradas, empates, maxCasa, maxFora, fim: Math.max(fim, 2880) }
}

/** Sequências de pontos sem resposta (ex.: 12–0), as 3 maiores. */
export function corridas(lances: Lance[]) {
  const res: Array<{ timeId: string; pontos: number; inicio: number; fim: number; periodo: number; relogio: string }> = []
  let atual: (typeof res)[number] | null = null
  for (const l of lances) {
    if (!l.pontuou || !l.timeId || l.valor <= 0) continue
    if (atual && atual.timeId === l.timeId) {
      atual.pontos += l.valor
      atual.fim = l.segundos
    } else {
      if (atual) res.push(atual)
      atual = { timeId: l.timeId, pontos: l.valor, inicio: l.segundos, fim: l.segundos, periodo: l.periodo, relogio: l.relogio }
    }
  }
  if (atual) res.push(atual)
  return res.sort((a, b) => b.pontos - a.pontos).slice(0, 3)
}
