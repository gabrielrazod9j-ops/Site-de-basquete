import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useFetch } from '../../hooks/useFetch'
import { useSalvos } from '../../hooks/useSalvos'
import { fetchScoreboard } from '../../lib/espn'
import { fetchNoticiasAgregadas } from '../../lib/noticias'
import { listaJogadores, rankingTitulos } from '../../lib/dados'
import { temWebGL } from '../../three/suporte'
import NoticiaCard, { NoticiaSkeleton } from '../../components/NoticiaCard'
import GameCard, { GameCardSkeleton } from '../../components/GameCard'
import { BallMark, IconArrowRight, IconChart, IconHoop, IconLive, IconNews, IconShield, IconTable, IconTarget, IconTrophy, IconUsers } from '../../components/Icons'
import TimeDoCoracao from '../../components/TimeDoCoracao'
import { Reveal, TeamLogo } from '../../components/ui'

// three.js só é baixado quando a Home abre (e nunca bloqueia o texto)
const Bola3D = lazy(() => import('../../components/Bola3D'))

const atalhos = [
  { to: '/jogos', titulo: 'Jogos', texto: 'Placar ao vivo e a agenda de cada dia. Abra um jogo para ver tudo o que aconteceu nele.', icon: IconLive },
  { to: '/classificacao', titulo: 'Classificação', texto: 'Leste e Oeste, sequência, saldo e a projeção do chaveamento dos playoffs.', icon: IconTable },
  { to: '/times', titulo: 'Times', texto: 'As 30 franquias, o elenco atual e os últimos resultados de cada uma.', icon: IconShield },
  { to: '/jogadores', titulo: 'Lendas', texto: 'Os nomes que moldaram o jogo, com vídeos das melhores jogadas.', icon: IconUsers },
  { to: '/titulos', titulo: 'Títulos', texto: 'O ranking histórico das franquias campeãs e os anos de cada conquista.', icon: IconTrophy },
  { to: '/noticias', titulo: 'Notícias', texto: 'Veículos brasileiros e americanos juntos, com filtro por time e notícias salvas.', icon: IconNews },
]

function Bola2D() {
  return (
    <div className="grid aspect-square w-full place-items-center">
      <BallMark size={300} className="animate-float drop-shadow-[0_30px_60px_rgba(242,107,29,0.35)]" />
    </div>
  )
}

export default function Home() {
  const { data: jogos, loading, error } = useFetch((s) => fetchScoreboard(new Date(), s), [], { refreshMs: 30_000 })
  const { data: noticias, loading: carregandoNoticias } = useFetch((s) => fetchNoticiasAgregadas('todos', s), [])
  const { estaSalva, alternar, lidas, marcarLida } = useSalvos()
  const [webgl] = useState(temWebGL)

  const aoVivo = jogos?.filter((g) => g.state === 'in').length ?? 0
  // ao vivo primeiro, depois os próximos, depois os encerrados
  const destaque = useMemo(() => {
    const ordem = { in: 0, pre: 1, post: 2 } as const
    return [...(jogos ?? [])].sort((a, b) => ordem[a.state] - ordem[b.state]).slice(0, 3)
  }, [jogos])
  const top3 = rankingTitulos.slice(0, 3)
  const hojeBruto = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  const hoje = hojeBruto.charAt(0).toUpperCase() + hojeBruto.slice(1)

  const manchete = noticias?.itens[0]
  const outras = noticias?.itens.slice(1, 5) ?? []

  return (
    <>
      {/* ───────────── HERO ───────────── */}
      <section className="relative -mt-[72px] overflow-hidden pt-[72px]">
        <div className="container-page relative grid items-center gap-8 pb-16 pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:pb-20 lg:pt-16">
          <div className="animate-fade-up">
            <p className="text-sm text-maple-300">
              <span>{hoje}</span>
              {jogos && jogos.length > 0 && (
                <>
                  {' · '}
                  {jogos.length} {jogos.length === 1 ? 'jogo' : 'jogos'} hoje
                </>
              )}
              {aoVivo > 0 && (
                <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-live/15 px-2 py-0.5 text-xs font-bold text-live">
                  <span className="h-1.5 w-1.5 animate-pulse-live rounded-full bg-live" /> {aoVivo} ao vivo
                </span>
              )}
            </p>
            <h1 className="font-display-tight mt-5 text-[3.2rem] font-extrabold text-white sm:text-[4.6rem] lg:text-[5.6rem]">
              A noite da NBA,
              <br />
              lance a lance.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">
              Placar ao vivo, os pontos de cada jogador, o mapa de arremessos e as notícias do dia, em português.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/jogos" className="btn-primary">
                Ver jogos de hoje <IconArrowRight size={18} />
              </Link>
              <Link to="/arremesso" className="btn-ghost">
                <IconHoop size={18} /> Desafio de arremessos
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[320px] sm:max-w-[460px]">
            {/* refletor do ginásio sobre a bola */}
            <div
              className="pointer-events-none absolute -inset-x-16 -top-24 bottom-10 -z-10 rounded-full opacity-80 blur-3xl"
              style={{ background: 'radial-gradient(closest-side, rgb(255 190 130 / 0.16), transparent)' }}
              aria-hidden="true"
            />
            {webgl ? (
              <Suspense fallback={<Bola2D />}>
                <Bola3D />
              </Suspense>
            ) : (
              <Bola2D />
            )}
          </div>
        </div>
      </section>

      <TimeDoCoracao />

      {/* ───────────── JOGOS DE HOJE ───────────── */}
      <section className="container-page pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display-tight text-4xl font-extrabold text-white">Jogos de hoje</h2>
          <Link to="/jogos" className="group inline-flex items-center gap-2 text-sm font-semibold text-ember-300 hover:text-ember-200">
            Agenda completa <IconArrowRight size={16} className="transition group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loading && [0, 1, 2].map((i) => <GameCardSkeleton key={i} />)}
          {!loading && destaque.map((g) => <GameCard key={g.id} game={g} />)}
        </div>

        {!loading && (error || destaque.length === 0) && (
          <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
            <IconLive size={28} className="text-ember-400" />
            <p className="font-display text-2xl font-bold uppercase text-white">{error ? 'Placar fora do ar' : 'Hoje não tem jogo'}</p>
            <p className="max-w-md text-sm text-slate-400">
              {error ? 'A ESPN não respondeu agora. Tente de novo em instantes.' : 'Veja os resultados de ontem ou a agenda dos próximos dias.'}
            </p>
            <Link to="/jogos" className="btn-ghost mt-2">
              Abrir agenda
            </Link>
          </div>
        )}
      </section>

      {/* ───────────── CENTRAL DO JOGO (explica o recurso novo) ───────────── */}
      <section className="container-page pt-20">
        <div className="card court-bg grid gap-8 overflow-hidden p-7 sm:p-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <h2 className="font-display-tight text-4xl font-extrabold text-white">Cada jogo, por dentro</h2>
            <p className="mt-4 max-w-md text-slate-300">
              Toque em qualquer partida para abrir a central do jogo: quantos pontos cada jogador fez, de onde arremessou, como o
              placar mudou e os melhores momentos em vídeo.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              { i: IconUsers, t: 'Estatísticas por jogador', d: 'Pontos, rebotes, assistências, aproveitamento e +/-.' },
              { i: IconTarget, t: 'Mapa de arremessos', d: 'Cada cesta e cada erro na quadra, por jogador e quarto.' },
              { i: IconChart, t: 'Fluxo do jogo', d: 'Vantagem no placar minuto a minuto, viradas e sequências.' },
              { i: IconLive, t: 'Lance a lance', d: 'Tudo o que aconteceu, com busca por jogador.' },
            ].map(({ i: I, t, d }) => (
              <li key={t} className="rounded-2xl border border-white/[0.07] bg-court-950/50 p-4">
                <I size={22} className="text-ember-400" />
                <p className="mt-3 font-semibold text-white">{t}</p>
                <p className="mt-1 text-sm text-slate-400">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── NOTÍCIAS ───────────── */}
      {(carregandoNoticias || manchete) && (
        <section className="container-page pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display-tight text-4xl font-extrabold text-white">Últimas notícias</h2>
            <Link to="/noticias" className="group inline-flex items-center gap-2 text-sm font-semibold text-ember-300 hover:text-ember-200">
              Todas as notícias <IconArrowRight size={16} className="transition group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            {carregandoNoticias && !manchete ? (
              <>
                <NoticiaSkeleton />
                <div className="space-y-3">
                  {[0, 1, 2, 3].map((i) => (
                    <NoticiaSkeleton key={i} lista />
                  ))}
                </div>
              </>
            ) : (
              manchete && (
                <>
                  <NoticiaCard
                    n={manchete}
                    variante="destaque"
                    salva={estaSalva(manchete.link)}
                    lida={lidas.has(manchete.link)}
                    onSalvar={() => alternar(manchete)}
                    onAbrir={() => marcarLida(manchete.link)}
                  />
                  <div className="flex flex-col divide-y divide-white/[0.06]">
                    {outras.map((n) => (
                      <NoticiaCard
                        key={n.link}
                        n={n}
                        variante="lista"
                        salva={estaSalva(n.link)}
                        lida={lidas.has(n.link)}
                        onSalvar={() => alternar(n)}
                        onAbrir={() => marcarLida(n.link)}
                      />
                    ))}
                  </div>
                </>
              )
            )}
          </div>
        </section>
      )}

      {/* ───────────── EXPLORE ───────────── */}
      <section className="container-page pt-24">
        <h2 className="font-display-tight text-4xl font-extrabold text-white">Explore o site</h2>
        <div className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
          {atalhos.map(({ to, titulo, texto, icon: Icon }) => (
            <Link key={to} to={to} className="group flex flex-col bg-court-850 p-6 transition hover:bg-court-800 sm:p-7">
              <Icon size={26} className="text-ember-400" />
              <h3 className="font-display mt-5 flex items-center gap-2 text-2xl font-bold uppercase text-white">
                {titulo}
                <IconArrowRight size={18} className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-ember-300" />
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{texto}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────────── LENDAS ───────────── */}
      <section className="container-page pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display-tight text-4xl font-extrabold text-white">Lendas do jogo</h2>
          <Link to="/jogadores" className="group inline-flex items-center gap-2 text-sm font-semibold text-ember-300 hover:text-ember-200">
            Ver todas <IconArrowRight size={16} className="transition group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="-mx-5 mt-6 flex snap-x gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8">
          {listaJogadores.map((j) => (
            <Link
              key={j.id}
              to={`/jogadores?abrir=${j.id}`}
              className="group relative aspect-[3/4] w-[230px] flex-none snap-start overflow-hidden rounded-2xl border border-white/[0.08] sm:w-[260px]"
            >
              <img src={j.imagem} alt={j.nome} loading="lazy" style={{ objectPosition: j.foco }} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-court-950 via-court-950/20 to-transparent" />
              <span className="font-display absolute right-4 top-2 text-5xl font-extrabold text-white/25">{j.camisa}</span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-sm text-maple-300">
                  {j.posicao} · {j.titulos} {j.titulos === 1 ? 'título' : 'títulos'}
                </p>
                <p className="font-display-tight mt-1 text-3xl font-extrabold text-white">{j.nome}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────────── TÍTULOS ───────────── */}
      <section className="container-page pt-20">
        <Reveal>
          <div className="card grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <h2 className="font-display-tight text-4xl font-extrabold text-white sm:text-5xl">As dinastias da liga</h2>
              <p className="mt-4 max-w-md text-slate-400">Celtics e Lakers dividem o topo. Veja os anos de cada conquista das franquias campeãs.</p>
              <Link to="/titulos" className="btn-ghost mt-8">
                Ranking completo <IconArrowRight size={18} />
              </Link>
            </div>
            <ol className="space-y-3">
              {top3.map((t, i) => (
                <li key={t.sigla} className="flex items-center gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 pr-6">
                  <span className="font-display w-6 text-center text-2xl font-bold text-slate-500">{i + 1}</span>
                  <TeamLogo src={t.logo} alt="" size={44} fallback={t.sigla} />
                  <span className="flex-grow font-display text-xl font-bold uppercase text-white">{t.time}</span>
                  <span className="font-display text-4xl font-extrabold text-gold-400">{t.quantidade}</span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </section>
    </>
  )
}
