import { useMemo, useState } from 'react'
import type { BoxTime, EquipeJogo, LinhaJogador } from '../../lib/espnJogo'
import { aproveitamentoReal, marcos, pct } from '../../lib/espnJogo'
import { IconTarget } from '../Icons'
import { TeamLogo } from '../ui'

type Col = { id: keyof LinhaJogador | 'fg' | 'tp' | 'ft'; rotulo: string; titulo: string; ordem: (l: LinhaJogador) => number }

const COLS: Col[] = [
  { id: 'min', rotulo: 'MIN', titulo: 'Minutos', ordem: (l) => l.min },
  { id: 'pts', rotulo: 'PTS', titulo: 'Pontos', ordem: (l) => l.pts },
  { id: 'reb', rotulo: 'REB', titulo: 'Rebotes', ordem: (l) => l.reb },
  { id: 'ast', rotulo: 'AST', titulo: 'Assistências', ordem: (l) => l.ast },
  { id: 'stl', rotulo: 'ROB', titulo: 'Roubos de bola', ordem: (l) => l.stl },
  { id: 'blk', rotulo: 'TOC', titulo: 'Tocos', ordem: (l) => l.blk },
  { id: 'fg', rotulo: 'AR', titulo: 'Arremessos convertidos/tentados', ordem: (l) => l.fgm },
  { id: 'tp', rotulo: '3PT', titulo: 'Bolas de 3 convertidas/tentadas', ordem: (l) => l.tpm },
  { id: 'ft', rotulo: 'LL', titulo: 'Lances livres convertidos/tentados', ordem: (l) => l.ftm },
  { id: 'to', rotulo: 'ERR', titulo: 'Erros (turnovers)', ordem: (l) => l.to },
  { id: 'pf', rotulo: 'FAL', titulo: 'Faltas', ordem: (l) => l.pf },
  { id: 'pm', rotulo: '+/-', titulo: 'Saldo de pontos com o jogador em quadra', ordem: (l) => l.pm ?? -999 },
]

function valor(l: LinhaJogador, c: Col): string {
  switch (c.id) {
    case 'fg':
      return `${l.fgm}-${l.fga}`
    case 'tp':
      return `${l.tpm}-${l.tpa}`
    case 'ft':
      return `${l.ftm}-${l.fta}`
    case 'pm':
      return l.pm === null ? '–' : l.pm > 0 ? `+${l.pm}` : String(l.pm)
    default:
      return String(l[c.id as keyof LinhaJogador] ?? '')
  }
}

function Foto({ l, size = 36 }: { l: LinhaJogador; size?: number }) {
  const [erro, setErro] = useState(false)
  if (!l.foto || erro)
    return (
      <span className="grid flex-none place-items-center rounded-full bg-court-700 text-[0.65rem] font-bold text-slate-300" style={{ width: size, height: size }}>
        {l.camisa || l.nome.slice(0, 2)}
      </span>
    )
  return (
    <img
      src={l.foto}
      alt=""
      loading="lazy"
      onError={() => setErro(true)}
      className="flex-none rounded-full bg-court-700 object-cover object-top"
      style={{ width: size, height: size }}
    />
  )
}

/** Barra empilhada: quanto cada jogador contribuiu para o placar do time. */
export function DistribuicaoPontos({ box, cor, time }: { box: BoxTime; cor: string; time: EquipeJogo }) {
  const pontuadores = box.jogadores.filter((l) => l.pts > 0).sort((a, b) => b.pts - a.pts)
  const total = box.totais.pts || pontuadores.reduce((s, l) => s + l.pts, 0)
  if (total === 0) return null
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="flex items-center gap-2 font-display text-lg font-bold uppercase text-white">
          <TeamLogo src={time.logo} alt="" size={22} fallback={time.abbr} /> {time.nomeCurto}
        </p>
        <p className="text-sm tabular-nums text-slate-400">{total} pontos</p>
      </div>
      <div className="mt-3 flex h-4 w-full overflow-hidden rounded-full bg-white/[0.05]" role="img" aria-label={`Distribuição dos ${total} pontos do ${time.nome}`}>
        {pontuadores.map((l, i) => (
          <span
            key={l.id}
            title={`${l.nome}: ${l.pts} pts`}
            className="h-full border-r border-court-900 last:border-0"
            style={{ width: `${(l.pts / total) * 100}%`, background: cor, opacity: Math.max(0.28, 1 - i * 0.11) }}
          />
        ))}
      </div>
      <ol className="mt-4 space-y-2">
        {pontuadores.map((l) => (
          <li key={l.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 text-sm sm:grid-cols-[10rem_1fr_auto]">
            <span className="truncate text-slate-200">{l.curto}</span>
            <span className="order-last col-span-2 h-1.5 overflow-hidden rounded-full bg-white/[0.05] sm:order-none sm:col-span-1">
              <span className="block h-full rounded-full" style={{ width: `${(l.pts / pontuadores[0].pts) * 100}%`, background: cor }} />
            </span>
            <span className="tabular-nums text-slate-400">
              <strong className="text-white">{l.pts}</strong> · {pct(l.pts, total).toFixed(0)}%
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Ficha({ l, totalTime, cor, onArremessos }: { l: LinhaJogador; totalTime: number; cor: string; onArremessos: () => void }) {
  const m = marcos(l)
  const dados = [
    { r: 'Arremessos', v: `${l.fgm}/${l.fga}`, s: l.fga ? `${pct(l.fgm, l.fga).toFixed(0)}%` : '–' },
    { r: 'Bolas de 3', v: `${l.tpm}/${l.tpa}`, s: l.tpa ? `${pct(l.tpm, l.tpa).toFixed(0)}%` : '–' },
    { r: 'Lances livres', v: `${l.ftm}/${l.fta}`, s: l.fta ? `${pct(l.ftm, l.fta).toFixed(0)}%` : '–' },
    { r: 'Aproveit. real', v: `${aproveitamentoReal(l).toFixed(1)}%`, s: 'TS%' },
    { r: 'Rebotes', v: String(l.reb), s: `${l.oreb} of · ${l.dreb} def` },
    { r: 'Dos pontos do time', v: `${pct(l.pts, totalTime).toFixed(0)}%`, s: `${l.pts} de ${totalTime}` },
  ]
  return (
    <div className="grid gap-4 border-t border-white/[0.06] bg-court-950/50 p-4 sm:grid-cols-[auto_1fr] sm:p-5">
      <div className="flex items-center gap-4 sm:flex-col sm:items-start">
        <div className="rounded-2xl p-1" style={{ background: `linear-gradient(160deg, ${cor}, transparent)` }}>
          <Foto l={l} size={84} />
        </div>
        <div>
          <p className="text-sm text-slate-400">
            {l.posicao && `${l.posicao} · `}#{l.camisa}
          </p>
          {m && <span className="mt-1 inline-block rounded-full bg-gold-400/15 px-2.5 py-0.5 text-xs font-bold text-gold-300">{m}</span>}
        </div>
      </div>
      <div>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {dados.map((d) => (
            <div key={d.r} className="rounded-xl bg-white/[0.04] px-3 py-2">
              <dt className="text-xs text-slate-500">{d.r}</dt>
              <dd className="font-display text-xl font-bold tabular-nums text-white">
                {d.v} <span className="text-xs font-semibold text-slate-500">{d.s}</span>
              </dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={onArremessos} className="chip mt-3">
          <IconTarget size={14} /> Ver arremessos no mapa
        </button>
      </div>
    </div>
  )
}

export default function BoxScore({
  box,
  times,
  cores,
  onVerArremessos,
}: {
  box: BoxTime[]
  times: { casa: EquipeJogo; fora: EquipeJogo }
  cores: { casa: string; fora: string }
  onVerArremessos: (timeId: string, jogadorId: string) => void
}) {
  const ordemTimes = [times.fora, times.casa]
  const [timeId, setTimeId] = useState(ordemTimes[0].id)
  const [ordem, setOrdem] = useState<{ col: Col['id'] | null; desc: boolean }>({ col: null, desc: true })
  const [aberto, setAberto] = useState<string | null>(null)

  const atual = box.find((b) => b.timeId === timeId) ?? box[0]
  const time = timeId === times.casa.id ? times.casa : times.fora
  const cor = timeId === times.casa.id ? cores.casa : cores.fora

  const { jogaram, fora } = useMemo(() => {
    const lista = atual?.jogadores ?? []
    const jogaram = lista.filter((l) => !l.naoJogou)
    const col = COLS.find((c) => c.id === ordem.col)
    if (col) jogaram.sort((a, b) => (ordem.desc ? col.ordem(b) - col.ordem(a) : col.ordem(a) - col.ordem(b)))
    return { jogaram, fora: lista.filter((l) => l.naoJogou) }
  }, [atual, ordem])

  // maior valor de cada coluna (para destacar)
  const maximos = useMemo(() => {
    const m: Partial<Record<string, number>> = {}
    for (const c of COLS) if (!['to', 'pf', 'min'].includes(c.id as string)) m[c.id as string] = Math.max(...jogaram.map(c.ordem), 0)
    return m
  }, [jogaram])

  if (!atual) return null

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Escolher time">
        {ordemTimes.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === timeId}
            onClick={() => {
              setTimeId(t.id)
              setAberto(null)
            }}
            className="chip !py-2"
          >
            <TeamLogo src={t.logo} alt="" size={20} fallback={t.abbr} /> {t.nomeCurto}
          </button>
        ))}
        <p className="ml-auto self-center text-xs text-slate-500">Toque num jogador para ver a ficha. Toque no cabeçalho para ordenar.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-sm tabular-nums">
            <caption className="sr-only">Estatísticas individuais do {time.nome}</caption>
            <thead>
              <tr className="border-b border-white/[0.08] bg-court-950/60 text-xs text-slate-500">
                <th className="sticky left-0 z-10 bg-court-950 py-3 pl-4 pr-3 text-left font-semibold">Jogador</th>
                {COLS.map((c) => (
                  <th key={c.id as string} className="px-2 font-semibold" aria-sort={ordem.col === c.id ? (ordem.desc ? 'descending' : 'ascending') : 'none'}>
                    <button
                      type="button"
                      title={c.titulo}
                      onClick={() => setOrdem((o) => ({ col: c.id, desc: o.col === c.id ? !o.desc : true }))}
                      className={`rounded px-1 py-0.5 transition hover:text-white ${ordem.col === c.id ? 'text-ember-300' : ''}`}
                    >
                      {c.rotulo}
                      {ordem.col === c.id ? (ordem.desc ? ' ↓' : ' ↑') : ''}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            {(['titular', 'reserva'] as const).map((grupo) => {
              const linhas = ordem.col ? (grupo === 'titular' ? jogaram : []) : jogaram.filter((l) => (grupo === 'titular' ? l.titular : !l.titular))
              if (linhas.length === 0) return null
              return (
                <tbody key={grupo}>
                  {!ordem.col && (
                    <tr>
                      <th colSpan={COLS.length + 1} className="bg-white/[0.02] py-1.5 pl-4 text-left text-xs font-semibold text-slate-500">
                        {grupo === 'titular' ? 'Titulares' : 'Banco'}
                      </th>
                    </tr>
                  )}
                  {linhas.map((l) => {
                    const ab = aberto === l.id
                    return [
                      <tr key={l.id} className={`border-b border-white/[0.05] transition hover:bg-white/[0.03] ${ab ? 'bg-white/[0.04]' : ''}`}>
                        <th scope="row" className="sticky left-0 z-10 bg-court-850 py-2 pl-4 pr-3 text-left font-normal">
                          <button
                            type="button"
                            aria-expanded={ab}
                            onClick={() => setAberto(ab ? null : l.id)}
                            className="flex items-center gap-3 text-left"
                          >
                            <Foto l={l} />
                            <span className="min-w-0">
                              <span className="block max-w-[9rem] truncate font-semibold text-white">{l.curto}</span>
                              <span className="text-xs text-slate-500">{l.posicao}</span>
                            </span>
                          </button>
                        </th>
                        {COLS.map((c) => {
                          const top = maximos[c.id as string] !== undefined && c.ordem(l) === maximos[c.id as string] && c.ordem(l) > 0
                          const pm = c.id === 'pm' && l.pm !== null ? (l.pm > 0 ? 'text-win' : l.pm < 0 ? 'text-live' : '') : ''
                          return (
                            <td key={c.id as string} className={`px-2 text-center ${c.id === 'pts' ? 'font-display text-base font-bold text-white' : 'text-slate-300'} ${pm}`}>
                              {top ? (
                                <span className="rounded-md px-1.5 py-0.5" style={{ background: `${cor}33`, color: '#fff' }}>
                                  {valor(l, c)}
                                </span>
                              ) : (
                                valor(l, c)
                              )}
                            </td>
                          )
                        })}
                      </tr>,
                      ab && (
                        <tr key={l.id + '-ficha'}>
                          <td colSpan={COLS.length + 1} className="p-0">
                            <Ficha l={l} totalTime={atual.totais.pts} cor={cor} onArremessos={() => onVerArremessos(timeId, l.id)} />
                          </td>
                        </tr>
                      ),
                    ]
                  })}
                </tbody>
              )
            })}
            <tfoot>
              <tr className="border-t border-white/[0.1] bg-court-950/60 font-semibold text-white">
                <th scope="row" className="sticky left-0 bg-court-950 py-3 pl-4 text-left">Total</th>
                <td className="px-2 text-center text-slate-500">–</td>
                <td className="font-display px-2 text-center text-base">{atual.totais.pts}</td>
                <td className="px-2 text-center">{atual.totais.reb}</td>
                <td className="px-2 text-center">{atual.totais.ast}</td>
                <td className="px-2 text-center">{atual.totais.stl}</td>
                <td className="px-2 text-center">{atual.totais.blk}</td>
                <td className="px-2 text-center">
                  {atual.totais.fgm}-{atual.totais.fga}
                  <span className="block text-[0.65rem] text-slate-500">{pct(atual.totais.fgm, atual.totais.fga).toFixed(1)}%</span>
                </td>
                <td className="px-2 text-center">
                  {atual.totais.tpm}-{atual.totais.tpa}
                  <span className="block text-[0.65rem] text-slate-500">{pct(atual.totais.tpm, atual.totais.tpa).toFixed(1)}%</span>
                </td>
                <td className="px-2 text-center">
                  {atual.totais.ftm}-{atual.totais.fta}
                  <span className="block text-[0.65rem] text-slate-500">{pct(atual.totais.ftm, atual.totais.fta).toFixed(1)}%</span>
                </td>
                <td className="px-2 text-center">{atual.totais.to}</td>
                <td className="px-2 text-center">{atual.totais.pf}</td>
                <td className="px-2 text-center text-slate-500">–</td>
              </tr>
            </tfoot>
          </table>
        </div>
        {fora.length > 0 && (
          <p className="border-t border-white/[0.06] px-4 py-3 text-xs text-slate-500">
            <span className="font-semibold text-slate-400">Não jogaram:</span>{' '}
            {fora.map((l) => `${l.curto}${l.motivo ? ` (${l.motivo.toLowerCase()})` : ''}`).join(', ')}
          </p>
        )}
      </div>

      <div className="card p-5 sm:p-6">
        <h3 className="font-display text-xl font-bold uppercase text-white">Quem fez os pontos</h3>
        <p className="mt-1 text-sm text-slate-400">Participação de cada jogador no placar do time.</p>
        <div className="mt-6">
          <DistribuicaoPontos box={atual} cor={cor} time={time} />
        </div>
      </div>
    </div>
  )
}
