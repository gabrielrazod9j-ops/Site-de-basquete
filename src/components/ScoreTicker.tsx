import { Link } from 'react-router'
import { useFetch } from '../hooks/useFetch'
import { fetchScoreboard, type Game } from '../lib/espn'
import { TeamLogo } from './ui'

const ordem = { in: 0, pre: 1, post: 2 } as const

function hora(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function Item({ g }: { g: Game }) {
  const vencedorCasa = g.state === 'post' && (g.home.score ?? 0) > (g.away.score ?? 0)
  const vencedorFora = g.state === 'post' && (g.away.score ?? 0) > (g.home.score ?? 0)
  const forte = 'text-white'
  const fraco = 'text-slate-500'

  return (
    <Link
      to="/jogos"
      className="flex flex-none items-center gap-3 whitespace-nowrap border-r border-white/[0.07] px-5 text-[0.78rem] transition hover:bg-white/[0.05]"
      tabIndex={-1}
    >
      <span className="flex items-center gap-1.5">
        <TeamLogo src={g.away.logo} alt="" size={18} fallback={g.away.abbr} />
        <span className={`font-display text-sm font-bold tracking-wide ${vencedorCasa ? fraco : forte}`}>{g.away.abbr}</span>
        {g.state !== 'pre' && (
          <span className={`font-bold tabular-nums ${vencedorCasa ? fraco : forte}`}>{g.away.score ?? 0}</span>
        )}
      </span>

      <span className="text-slate-600">{g.state === 'pre' ? 'vs' : 'x'}</span>

      <span className="flex items-center gap-1.5">
        {g.state !== 'pre' && (
          <span className={`font-bold tabular-nums ${vencedorFora ? fraco : forte}`}>{g.home.score ?? 0}</span>
        )}
        <span className={`font-display text-sm font-bold tracking-wide ${vencedorFora ? fraco : forte}`}>{g.home.abbr}</span>
        <TeamLogo src={g.home.logo} alt="" size={18} fallback={g.home.abbr} />
      </span>

      {g.state === 'in' ? (
        <span className="inline-flex items-center gap-1.5 font-bold text-live">
          <span className="h-1.5 w-1.5 animate-pulse-live rounded-full bg-live" />
          {g.period ? `Q${g.period} ` : ''}
          {g.clock}
        </span>
      ) : g.state === 'post' ? (
        <span className="font-semibold text-slate-500">Final</span>
      ) : (
        <span className="font-semibold text-ember-300">Hoje {hora(g.date)}</span>
      )}
    </Link>
  )
}

/** Faixa deslizante no topo com os jogos do dia (estilo ESPN / NBA.com). */
export default function ScoreTicker() {
  const { data } = useFetch((s) => fetchScoreboard(new Date(), s), [], { refreshMs: 30_000 })
  if (!data || data.length === 0) return null

  const jogos = [...data].sort((a, b) => ordem[a.state] - ordem[b.state])
  // 2 cópias da lista: quando a primeira sai da tela, a segunda já está no lugar (loop sem cortes)
  const lista = [...jogos, ...jogos]

  return (
    <div
      className="group/ticker relative z-[51] flex h-9 items-stretch overflow-hidden border-b border-white/[0.07] bg-court-950"
      role="region"
      aria-label="Placares de hoje"
    >
      <span className="relative z-10 flex flex-none items-center gap-2 bg-gradient-to-b from-ember-400 to-ember-600 px-4 font-display text-sm font-extrabold uppercase tracking-[0.18em] text-court-950">
        <span className="h-1.5 w-1.5 rounded-full bg-court-950" />
        Placares
      </span>
      <div className="relative flex-grow overflow-hidden">
        <div
          className="flex h-full w-max animate-marquee items-center group-hover/ticker:[animation-play-state:paused]"
          style={{ animationDuration: `${Math.max(jogos.length * 7, 20)}s` }}
        >
          {lista.map((g, i) => (
            <Item key={`${g.id}-${i}`} g={g} />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-court-950 to-transparent" />
      </div>
    </div>
  )
}
