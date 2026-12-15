import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useFavorito, type TimeFavorito } from '../hooks/useFavorito'
import { useFetch } from '../hooks/useFetch'
import { fetchTeamSchedule, type Game } from '../lib/espn'
import { timesReserva } from '../lib/times'
import Modal from './Modal'
import { IconArrowRight, IconCalendar, IconHeart, IconPin } from './Icons'
import { Reveal, TeamLogo } from './ui'

export const paraFavorito = (t: { id: string; abbr: string; name: string; logo: string; color: string }): TimeFavorito => ({
  id: t.id,
  abbr: t.abbr,
  name: t.name,
  logo: t.logo,
  color: t.color,
})

/** Janela com os 30 times para escolher o favorito. */
export function EscolherTime({ onClose }: { onClose: () => void }) {
  const { definir, favorito } = useFavorito()
  return (
    <Modal label="Escolha o seu time do coração" onClose={onClose} wide>
      <header className="flex-none border-b border-white/[0.07] p-6 pr-16">
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-ember-400">Personalize o site</p>
        <h2 className="font-display-tight text-3xl font-extrabold text-white">Qual é o seu time do coração?</h2>
        <p className="mt-1 text-sm text-slate-400">Ele fica salvo neste navegador. Não precisa de login.</p>
      </header>
      <div className="overflow-y-auto p-4 sm:p-6">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {timesReserva.map((t) => {
            const ativo = favorito?.abbr === t.abbr
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => {
                    definir(paraFavorito(t))
                    onClose()
                  }}
                  aria-pressed={ativo}
                  className={`group flex h-full w-full flex-col items-center gap-2 rounded-2xl border p-4 text-center transition hover:-translate-y-0.5 ${
                    ativo ? 'border-ember-500/70 bg-ember-500/10' : 'border-white/[0.08] bg-court-900/60 hover:border-ember-500/40'
                  }`}
                  style={{ backgroundImage: `radial-gradient(80% 90% at 50% 0%, ${t.color}33, transparent)` }}
                >
                  <TeamLogo src={t.logo} alt="" size={52} fallback={t.abbr} />
                  <span className="font-display text-lg font-bold uppercase leading-tight tracking-wide text-white">{t.nickname}</span>
                  <span className="text-[0.65rem] text-slate-500">{t.city}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </Modal>
  )
}

function tempoAte(iso: string, agora: number) {
  const ms = new Date(iso).getTime() - agora
  if (ms <= 0) return 'Começando'
  const min = Math.floor(ms / 60000)
  const d = Math.floor(min / 1440)
  const h = Math.floor((min % 1440) / 60)
  const m = min % 60
  if (d > 0) return `em ${d}d ${h}h`
  if (h > 0) return `em ${h}h ${String(m).padStart(2, '0')}min`
  return `em ${m}min`
}

function ProximoJogo({ fav }: { fav: TimeFavorito }) {
  const { data, loading, error } = useFetch((s) => fetchTeamSchedule(fav.abbr || fav.id, s), [fav.abbr], { refreshMs: 60_000 })
  const [agora] = useState(() => Date.now())

  const jogo: Game | undefined = useMemo(() => {
    if (!data) return undefined
    return data.find((g) => g.state === 'in') ?? [...data].filter((g) => g.state === 'pre').sort((a, b) => +new Date(a.date) - +new Date(b.date))[0]
  }, [data])

  const ultimo = useMemo(() => (data ? [...data].reverse().find((g) => g.state === 'post') : undefined), [data])

  if (loading) return <div className="skeleton h-24 w-full" />
  if (error || !jogo) {
    return (
      <p className="text-sm text-slate-400">
        {error ? 'Não foi possível carregar o calendário agora.' : 'Nenhum jogo agendado no momento.'}{' '}
        <Link to="/jogos" className="font-semibold text-ember-400 hover:text-ember-300">
          Ver jogos
        </Link>
      </p>
    )
  }

  const casa = jogo.home.abbr === fav.abbr
  const rival = casa ? jogo.away : jogo.home
  const data1 = new Date(jogo.date)
  const quando = data1.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).replace('.', '')
  const hora = data1.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="flex items-center gap-3">
        <TeamLogo src={fav.logo} alt="" size={44} fallback={fav.abbr} />
        <span className="font-display text-sm font-bold uppercase tracking-widest text-slate-500">{casa ? 'x' : '@'}</span>
        <TeamLogo src={rival.logo} alt="" size={44} fallback={rival.abbr} />
        <div className="ml-1">
          <p className="font-display text-2xl font-bold uppercase leading-none text-white">{rival.name}</p>
          <p className="mt-1 text-xs text-slate-400">{casa ? 'Em casa' : 'Fora de casa'}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        {jogo.state === 'in' ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-live/15 px-3 py-1.5 text-live">
            <span className="h-2 w-2 animate-pulse-live rounded-full bg-live" /> Ao vivo ·{' '}
            {casa ? `${jogo.home.score ?? 0} x ${jogo.away.score ?? 0}` : `${jogo.away.score ?? 0} x ${jogo.home.score ?? 0}`}
          </span>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1.5 capitalize text-slate-200">
              <IconCalendar size={13} /> {quando} · {hora}
            </span>
            <span className="rounded-full bg-ember-500/15 px-3 py-1.5 text-ember-300">{tempoAte(jogo.date, agora)}</span>
          </>
        )}
        {jogo.venue && (
          <span className="hidden items-center gap-1.5 text-slate-500 md:inline-flex">
            <IconPin size={13} /> {jogo.venue}
          </span>
        )}
      </div>
      {ultimo && <UltimoJogo g={ultimo} fav={fav} />}
    </div>
  )
}

function UltimoJogo({ g, fav }: { g: Game; fav: TimeFavorito }) {
  const casa = g.home.abbr === fav.abbr
  const eu = casa ? g.home : g.away
  const rival = casa ? g.away : g.home
  return (
    <Link to={`/jogo/${g.id}`} className="group basis-full text-sm text-slate-400 hover:text-white">
      Último jogo:{' '}
      <strong className={eu.winner ? 'text-win' : 'text-live'}>{eu.winner ? 'vitória' : 'derrota'}</strong> por {eu.score}–{rival.score} contra{' '}
      {rival.name}. <span className="font-semibold text-ember-300 group-hover:text-ember-200">Ver estatísticas</span>
    </Link>
  )
}

/** Faixa da Home: escolher o time do coração e ver o próximo jogo dele em destaque. */
export default function TimeDoCoracao() {
  const { favorito, limpar } = useFavorito()
  const [escolhendo, setEscolhendo] = useState(false)

  return (
    <section className="container-page pt-16">
      <Reveal>
        <div
          className="card relative overflow-hidden p-6 sm:p-8"
          style={favorito ? { backgroundImage: `radial-gradient(70% 160% at 0% 0%, ${favorito.color}40, transparent 70%)`, borderColor: `${favorito.color}66` } : undefined}
        >
          {favorito ? (
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ember-400">
                  <IconHeart size={14} /> Time do coração · Próximo jogo
                </p>
                <h2 className="font-display-tight mt-2 text-2xl font-extrabold text-white sm:text-3xl">{favorito.name}</h2>
              </div>
              <div className="min-w-0 flex-1 lg:px-8">
                <ProximoJogo fav={favorito} />
              </div>
              <div className="flex gap-2">
                <button type="button" className="chip" onClick={() => setEscolhendo(true)}>
                  Trocar
                </button>
                <button type="button" className="chip" onClick={limpar}>
                  Remover
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl border border-ember-500/25 bg-gradient-to-br from-ember-500/20 to-ember-500/5 text-ember-400">
                  <IconHeart size={28} />
                </span>
                <div>
                  <h2 className="font-display-tight text-2xl font-extrabold text-white sm:text-3xl">Escolha o seu time do coração</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Fixamos o próximo jogo dele aqui e destacamos o time na classificação.
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setEscolhendo(true)} className="btn-primary flex-none">
                Escolher time <IconArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </Reveal>
      {escolhendo && <EscolherTime onClose={() => setEscolhendo(false)} />}
    </section>
  )
}
