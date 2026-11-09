import { useEffect, useState } from 'react'
import type { Game, TeamLite } from '../lib/espn'
import { IconClock, IconPin, IconPlay, IconStar, IconTv } from './Icons'
import ModalJogo from './ModalJogo'
import { TeamLogo } from './ui'

function horario(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function Contagem({ iso }: { iso: string }) {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  const min = Math.floor((new Date(iso).getTime() - agora) / 60_000)
  if (min <= 0) return <span>Já vai começar</span>
  const h = String(Math.floor(min / 60)).padStart(2, '0')
  const m = String(min % 60).padStart(2, '0')
  return <span>Começa em {h}h {m}m</span>
}

function Side({ team, state }: { team: TeamLite; state: Game['state'] }) {
  const lost = state === 'post' && team.winner === false
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
      <TeamLogo src={team.logo} alt={team.name} size={52} fallback={team.abbr} />
      <p className={`mt-1 font-display text-xl font-bold uppercase leading-none ${lost ? 'text-slate-500' : 'text-white'}`}>
        {team.abbr}
      </p>
      <p className="max-w-full truncate text-xs text-slate-500">{team.record ?? team.name}</p>
      {state !== 'pre' && (
        <span className={`mt-1 font-display text-3xl font-extrabold leading-none tabular-nums ${lost ? 'text-slate-600' : 'text-white'}`}>
          {team.score ?? 0}
        </span>
      )}
    </div>
  )
}

export default function GameCard({ game, noite = false }: { game: Game; noite?: boolean }) {
  const live = game.state === 'in'
  const [aberto, setAberto] = useState(false)
  const clicavel = game.state === 'post'
  return (
    <>
    <article
      {...(clicavel && {
        role: 'button',
        tabIndex: 0,
        'aria-label': `Ver melhores momentos: ${game.away.name} contra ${game.home.name}`,
        onClick: () => setAberto(true),
        onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setAberto(true)),
      })}
      className={`group card card-hover overflow-hidden p-5 ${clicavel ? 'cursor-pointer' : ''} ${live ? '!border-live/40 shadow-[0_0_40px_-12px_rgb(255_59_78/0.5)]' : ''} ${noite && !live ? '!border-gold-400/40 shadow-[0_0_44px_-14px_rgb(251_201_74/0.45)]' : ''}`}
    >
      {noite && (
        <div className="-mx-5 -mt-5 mb-4 flex items-center justify-between gap-2 border-b border-gold-400/20 bg-gradient-to-r from-gold-400/15 to-transparent px-5 py-2 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-gold-300">
          <span className="inline-flex items-center gap-1.5"><IconStar size={13} /> Jogo da Noite</span>
          {game.state === 'pre' && (
            <span className="inline-flex items-center gap-1.5 tabular-nums"><IconClock size={13} /><Contagem iso={game.date} /></span>
          )}
        </div>
      )}
      <div className="flex items-center justify-between text-xs">
        {live ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-live/15 px-3 py-1 font-bold uppercase tracking-widest text-live">
            <span className="h-2 w-2 animate-pulse-live rounded-full bg-live" />
            Ao vivo
          </span>
        ) : game.state === 'post' ? (
          <span className="rounded-full bg-white/[0.06] px-3 py-1 font-bold uppercase tracking-widest text-slate-400">
            Final
          </span>
        ) : (
          <span className="rounded-full bg-ember-500/15 px-3 py-1 font-bold uppercase tracking-widest text-ember-300">
            {horario(game.date)}
          </span>
        )}
        <span className="font-semibold tabular-nums text-slate-400">
          {live ? `${game.period ? `${game.period}º Q · ` : ''}${game.clock ?? game.statusText}` : game.statusText}
        </span>
      </div>

      <div className="mt-5 flex items-start gap-2">
        <Side team={game.away} state={game.state} />
        <span className="mt-5 font-display text-sm font-bold uppercase tracking-widest text-slate-600">@</span>
        <Side team={game.home} state={game.state} />
      </div>

      {(game.venue || game.broadcast) && (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-white/[0.06] pt-3 text-xs text-slate-500">
          {game.venue && (
            <span className="inline-flex items-center gap-1.5">
              <IconPin size={14} /> {game.venue}
            </span>
          )}
          {game.broadcast && (
            <span className="inline-flex items-center gap-1.5">
              <IconTv size={14} /> {game.broadcast}
            </span>
          )}
        </div>
      )}
      {clicavel && (
        <p className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-ember-500/10 py-2 text-xs font-bold uppercase tracking-widest text-ember-300 transition group-hover:bg-ember-500/20">
          <IconPlay size={13} /> Ver melhores momentos
        </p>
      )}
    </article>
    {aberto && <ModalJogo game={game} onClose={() => setAberto(false)} />}
    </>
  )
}

export function GameCardSkeleton() {
  return <div className="skeleton h-[260px]" />
}
