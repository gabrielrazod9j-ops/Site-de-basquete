import { useState } from 'react'
import { Link } from 'react-router'
import { useFavorito } from '../hooks/useFavorito'
import { paraFavorito } from './TimeDoCoracao'
import { useFetch } from '../hooks/useFetch'
import { fetchRoster, fetchTeamSchedule, type Game, type Player } from '../lib/espn'
import { idValido } from '../lib/seguranca'
import type { Team } from '../lib/espn'
import Modal from './Modal'
import { IconHeart, IconRefresh, IconUsers } from './Icons'
import { TeamLogo } from './ui'

function Foto({ p }: { p: Player }) {
  const [falhou, setFalhou] = useState(false)
  if (!p.foto || falhou) {
    const ini = p.nome.split(' ').map((x) => x[0]).slice(0, 2).join('')
    return <span className="grid h-full w-full place-items-center bg-court-700 font-display text-2xl font-bold text-slate-400">{ini}</span>
  }
  return <img src={p.foto} alt={p.nome} loading="lazy" onError={() => setFalhou(true)} className="h-full w-full object-cover object-top" />
}

function Dado({ rotulo, valor }: { rotulo: string; valor?: string | number }) {
  if (valor === undefined || valor === '') return null
  return (
    <div className="rounded-lg bg-white/[0.04] px-2 py-1.5 text-center">
      <p className="text-xs font-bold tabular-nums text-white">{valor}</p>
      <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-slate-500">{rotulo}</p>
    </div>
  )
}

function Jogos({ time }: { time: Team }) {
  const { data, loading, error } = useFetch((s) => fetchTeamSchedule(time.abbr, s), [time.abbr])
  if (loading) return <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-14" />)}</div>
  if (error || !data) return <p className="py-10 text-center text-slate-400">Não foi possível carregar os jogos agora.</p>
  const feitos = data.filter((g) => g.state === 'post').slice(-10).reverse()
  const proximos = data.filter((g) => g.state !== 'post').slice(0, 5)
  const vitorias = feitos.filter((g) => (g.home.id === time.id || g.home.abbr === time.abbr ? g.home.winner : g.away.winner)).length

  const Linha = ({ g }: { g: Game }) => {
    const casa = g.home.abbr === time.abbr || g.home.id === time.id
    const eu = casa ? g.home : g.away
    const rival = casa ? g.away : g.home
    const venceu = g.state === 'post' && eu.winner
    const data1 = new Date(g.date)
    const conteudo = (
      <>
        <span className="w-16 flex-none text-xs capitalize text-slate-500">{data1.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')}</span>
        <span className="w-5 flex-none text-center text-xs text-slate-500">{casa ? 'x' : '@'}</span>
        <TeamLogo src={rival.logo} alt="" size={28} fallback={rival.abbr} />
        <span className="flex-1 truncate text-sm text-white">{rival.name}</span>
        {g.state === 'post' ? (
          <span className="flex items-center gap-2 text-sm tabular-nums">
            <span className={`grid h-6 w-6 place-items-center rounded-md text-xs font-bold ${venceu ? 'bg-win/20 text-win' : 'bg-live/15 text-live'}`}>{venceu ? 'V' : 'D'}</span>
            <span className="text-slate-300">
              {eu.score}–{rival.score}
            </span>
          </span>
        ) : (
          <span className="text-xs text-slate-400">{data1.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
        )}
      </>
    )
    return idValido(g.id) ? (
      <Link to={`/jogo/${g.id}`} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-white/[0.05]">
        {conteudo}
      </Link>
    ) : (
      <div className="flex items-center gap-3 px-3 py-2.5">{conteudo}</div>
    )
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <p className="mb-2 flex items-baseline justify-between text-sm text-slate-400">
          <span className="font-semibold text-white">Últimos jogos</span>
          {feitos.length > 0 && (
            <span>
              {vitorias}V {feitos.length - vitorias}D nos últimos {feitos.length}
            </span>
          )}
        </p>
        {feitos.length ? feitos.map((g) => <Linha key={g.id} g={g} />) : <p className="text-sm text-slate-500">Nenhum jogo nesta temporada ainda.</p>}
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-white">Próximos jogos</p>
        {proximos.length ? proximos.map((g) => <Linha key={g.id} g={g} />) : <p className="text-sm text-slate-500">Nenhum jogo marcado.</p>}
      </div>
    </div>
  )
}

export default function ModalTime({ time, onClose }: { time: Team; onClose: () => void }) {
  const [aba, setAba] = useState<'elenco' | 'jogos'>('elenco')
  const { data, loading, error, refetch } = useFetch((s) => fetchRoster(time.id, s), [time.id])
  const { ehFavorito, definir, limpar } = useFavorito()
  const favorito = ehFavorito({ abbr: time.abbr, id: time.id })

  return (
    <Modal label={`Elenco do ${time.name}`} onClose={onClose} wide>
      <header className="relative flex flex-none items-center gap-5 overflow-hidden border-b border-white/[0.07] p-5 pr-16 sm:p-6 sm:pr-16">
        <div className="absolute inset-0 opacity-25" style={{ background: `radial-gradient(60% 140% at 0% 0%, ${time.color}, transparent)` }} />
        <div className="relative flex-none">
          <TeamLogo src={time.logo} alt={time.name} size={64} fallback={time.abbr} />
        </div>
        <div className="relative min-w-0">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-ember-400">{time.city} · Elenco atual</p>
          <h2 className="font-display-tight truncate text-2xl font-extrabold text-white sm:text-3xl">{time.name}</h2>
          {data && <p className="mt-1 text-xs text-slate-400">{data.length} jogadores</p>}
        </div>
        <button
          type="button"
          aria-pressed={favorito}
          onClick={() => (favorito ? limpar() : definir(paraFavorito(time)))}
          className="chip relative ml-auto hidden flex-none sm:inline-flex"
        >
          <IconHeart size={14} className={favorito ? 'fill-ember-400 text-ember-400' : ''} />
          {favorito ? 'Time do coração' : 'Escolher como favorito'}
        </button>
      </header>

      <div className="flex flex-none gap-2 border-b border-white/[0.07] px-4 py-3 sm:px-6" role="tablist">
        <button type="button" role="tab" className="chip" aria-selected={aba === 'elenco'} onClick={() => setAba('elenco')}>
          Elenco
        </button>
        <button type="button" role="tab" className="chip" aria-selected={aba === 'jogos'} onClick={() => setAba('jogos')}>
          Resultados e agenda
        </button>
      </div>

      <div className="overflow-y-auto p-4 sm:p-6">
        {aba === 'jogos' ? (
          <Jogos time={time} />
        ) : loading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="skeleton h-52" />
            ))}
          </div>
        ) : error || !data || data.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-ember-400">
              <IconUsers size={26} />
            </span>
            <p className="font-display text-xl font-bold uppercase tracking-wide text-white">
              {error ? 'Não foi possível carregar o elenco' : 'Elenco indisponível'}
            </p>
            <p className="max-w-sm text-sm text-slate-400">Verifique sua conexão e tente novamente.</p>
            <button type="button" onClick={refetch} className="btn-primary !px-4 !py-2.5">
              <IconRefresh size={14} /> Tentar novamente
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {data.map((p) => (
              <li key={p.id} className="group overflow-hidden rounded-xl border border-white/[0.07] bg-court-900/70 transition hover:-translate-y-0.5 hover:border-ember-500/40">
                <div className="relative aspect-[4/3] overflow-hidden" style={{ background: `linear-gradient(160deg, ${time.color}55, transparent 70%)` }}>
                  <Foto p={p} />
                  {p.camisa && (
                    <span className="absolute right-2 top-1 font-display text-3xl font-extrabold leading-none text-white/70 drop-shadow">#{p.camisa}</span>
                  )}
                  {p.posicao && (
                    <span className="absolute bottom-2 left-2 rounded-full bg-court-950/80 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-widest text-ember-300 backdrop-blur">
                      {p.posicao}
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate font-display text-lg font-bold uppercase leading-tight tracking-wide text-white">{p.nome}</p>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    <Dado rotulo="Altura" valor={p.altura?.replace(' ', '')} />
                    <Dado rotulo="Idade" valor={p.idade} />
                    <Dado rotulo="Exp." valor={p.experiencia !== undefined ? (p.experiencia === 0 ? 'Novato' : `${p.experiencia}a`) : undefined} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
