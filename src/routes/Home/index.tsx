import { Link } from 'react-router'
import { useCountUp } from '../../hooks/useCountUp'
import { useFetch } from '../../hooks/useFetch'
import { useInView } from '../../hooks/useInView'
import { fetchNews, fetchScoreboard } from '../../lib/espn'
import { listaJogadores, rankingTitulos } from '../../lib/dados'
import NoticiaCard, { NoticiaSkeleton } from '../../components/NoticiaCard'
import GameCard, { GameCardSkeleton } from '../../components/GameCard'
import BolaInterativa from '../../components/BolaInterativa'
import { IconArrowRight, IconLive, IconNews, IconShield, IconTable, IconTrophy, IconUsers } from '../../components/Icons'
import { Reveal, TeamLogo } from '../../components/ui'

function Stat({ valor, sufixo = '', rotulo, start }: { valor: number; sufixo?: string; rotulo: string; start: boolean }) {
  const n = useCountUp(valor, start)
  return (
    <div className="px-2 text-center sm:px-6">
      <p className="font-display-tight text-3xl font-extrabold text-white sm:text-4xl">
        <span className="text-gradient-ember">{n}</span>
        {sufixo}
      </p>
      <p className="mt-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-slate-500 sm:text-xs">{rotulo}</p>
    </div>
  )
}

const atalhos = [
  {
    to: '/jogos',
    titulo: 'Jogos',
    texto: 'Placares ao vivo, resultados da rodada e a agenda dos próximos jogos. Clique em um jogo finalizado para ver os melhores momentos.',
    tags: ['Ao vivo', 'Resultados', 'Melhores momentos'],
    icon: IconLive,
  },
  {
    to: '/classificacao',
    titulo: 'Classificação',
    texto: 'Leste e Oeste, aproveitamento, sequência e saldo de pontos.',
    tags: ['Leste', 'Oeste'],
    icon: IconTable,
  },
  {
    to: '/times',
    titulo: 'Times',
    texto: 'As 30 franquias da liga, com logos e o elenco atual de cada uma.',
    tags: ['30 times', 'Elencos'],
    icon: IconShield,
  },
  {
    to: '/jogadores',
    titulo: 'Lendas',
    texto: 'Os maiores nomes que moldaram a história do jogo, com vídeos das melhores jogadas.',
    tags: ['6 lendas', 'Vídeos'],
    icon: IconUsers,
  },
  {
    to: '/titulos',
    titulo: 'Títulos',
    texto: 'O ranking histórico das franquias campeãs da NBA.',
    tags: ['Ranking', 'Anos'],
    icon: IconTrophy,
  },
  {
    to: '/noticias',
    titulo: 'Notícias',
    texto: 'O portal de notícias do basquete: manchetes da NBA, da WNBA e do basquete universitário, atualizadas ao longo do dia.',
    tags: ['NBA', 'WNBA', 'Universitário'],
    icon: IconNews,
  },
]

export default function Home() {
  const { ref: statsRef, visible: statsVisible } = useInView<HTMLDivElement>(0.4)
  const { data: jogos, loading, error } = useFetch((s) => fetchScoreboard(new Date(), s), [], { refreshMs: 30_000 })

  const { data: noticias, loading: carregandoNoticias } = useFetch((s) => fetchNews(['nba'], 6, s), [])

  const destaque = jogos?.slice(0, 3) ?? []
  const top3 = rankingTitulos.slice(0, 3)

  return (
    <>
      {/* ───────────── HERO ───────────── */}
      <section className="court-bg relative -mt-[72px] overflow-hidden pt-[72px]">
        {/* linhas de quadra decorativas */}
        <svg
          className="pointer-events-none absolute -right-40 top-10 hidden h-[620px] w-[620px] text-white/[0.06] lg:block"
          viewBox="0 0 200 200"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.8"
          aria-hidden="true"
        >
          <circle cx="100" cy="100" r="98" />
          <circle cx="100" cy="100" r="34" />
          <path d="M100 2v196M2 100h196" />
          <path d="M20 28c28 20 40 46 40 72s-12 52-40 72M180 28c-28 20-40 46-40 72s12 52 40 72" />
        </svg>

        <div className="container-page relative grid items-center gap-12 pb-24 pt-20 lg:grid-cols-[1.25fr_0.75fr] lg:pb-32 lg:pt-28">
          <div className="animate-fade-up">
            <h1 className="font-display-tight text-[2.2rem] font-extrabold text-white sm:text-[3.2rem] lg:text-[4rem]">
              Tudo sobre <span className="text-gradient-ember">basquete</span>
              <br />
              em um só lugar.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400">
              Acompanhe os jogos ao vivo, confira a classificação, explore os 30 times e reviva as maiores lendas que
              dominaram as quadras.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/jogos" className="btn-primary">
                Ver jogos de hoje <IconArrowRight size={18} />
              </Link>
              <Link to="/jogadores" className="btn-ghost">
                Explorar lendas
              </Link>
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-sm lg:block">
            <div className="pointer-events-none absolute inset-0 -z-10 scale-125 rounded-full bg-ember-500/20 blur-[90px]" aria-hidden="true" />
            <BolaInterativa size={340} />
          </div>
        </div>

        {/* Faixa de estatísticas */}
        <div className="relative border-y border-white/[0.07] bg-court-950/60 backdrop-blur-md">
          <div ref={statsRef} className="container-page grid grid-cols-2 gap-y-8 py-10 md:grid-cols-4 md:divide-x md:divide-white/[0.07]">
            <Stat valor={30} rotulo="Franquias na liga" start={statsVisible} />
            <Stat valor={18} rotulo="Títulos do recordista" start={statsVisible} />
            <Stat valor={73} sufixo="–9" rotulo="Recorde de vitórias (GSW)" start={statsVisible} />
            <Stat valor={100} rotulo="Pontos de Wilt num jogo" start={statsVisible} />
          </div>
        </div>
      </section>

      {/* ───────────── JOGOS DE HOJE ───────────── */}
      <section className="container-page pt-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Hoje na NBA</span>
            <h2 className="font-display-tight mt-3 text-2xl font-extrabold text-white sm:text-3xl">Jogos em destaque</h2>
          </div>
          <Link to="/jogos" className="group inline-flex items-center gap-2 text-sm font-bold text-ember-400 hover:text-ember-300">
            Todos os jogos <IconArrowRight size={16} className="transition group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loading && [0, 1, 2].map((i) => <GameCardSkeleton key={i} />)}
          {!loading && destaque.map((g) => <GameCard key={g.id} game={g} />)}
        </div>

        {!loading && (error || destaque.length === 0) && (
          <Reveal>
            <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-ember-400">
                <IconLive size={24} />
              </span>
              <p className="font-display text-xl font-bold uppercase tracking-wide text-white">
                {error ? 'Placares indisponíveis no momento' : 'Sem jogos agendados para hoje'}
              </p>
              <p className="max-w-md text-sm text-slate-400">
                {error
                  ? 'Não conseguimos falar com a API agora. Você ainda pode explorar o resto do site.'
                  : 'Navegue entre os dias na página de jogos.'}
              </p>
              <Link to="/jogos" className="btn-ghost mt-2">
                Abrir agenda
              </Link>
            </div>
          </Reveal>
        )}
      </section>

      {/* ───────────── ÚLTIMAS NOTÍCIAS ───────────── */}
      {(carregandoNoticias || (noticias && noticias.length > 0)) && (
        <section className="container-page pt-24">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Portal de notícias</span>
              <h2 className="font-display-tight mt-3 text-2xl font-extrabold text-white sm:text-3xl">Últimas notícias</h2>
            </div>
            <Link to="/noticias" className="group inline-flex items-center gap-2 text-sm font-bold text-ember-400 hover:text-ember-300">
              Ver todas <IconArrowRight size={16} className="transition group-hover:translate-x-1" />
            </Link>
          </Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {carregandoNoticias && [0, 1, 2].map((i) => <NoticiaSkeleton key={i} />)}
            {noticias?.slice(0, 3).map((n) => (
              <NoticiaCard key={n.link} n={n} />
            ))}
          </div>
        </section>
      )}

      {/* ───────────── ATALHOS ───────────── */}
      <section className="container-page pt-28">
        <Reveal>
          <span className="eyebrow">Explore</span>
          <h2 className="font-display-tight mt-3 text-2xl font-extrabold text-white sm:text-3xl">Tudo sobre a liga</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {atalhos.map(({ to, titulo, texto, tags, icon: Icon }, i) => {
            const primeiro = i === 0
            const ultimo = i === atalhos.length - 1
            const destaque = primeiro || ultimo
            return (
              <Reveal key={to} delay={i * 70} className={primeiro ? 'sm:col-span-2' : ultimo ? 'sm:col-span-2 lg:col-span-3' : ''}>
                <Link
                  to={to}
                  className={`explore-card group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] p-7 transition duration-300 hover:-translate-y-1.5 hover:border-ember-500/50 sm:p-8 ${
                    destaque ? 'min-h-[260px] sm:flex-row sm:items-end sm:gap-10' : 'min-h-[260px]'
                  }`}
                >
                  {/* número e marca d'água de quadra */}
                  <span className="pointer-events-none absolute right-6 top-4 font-display text-6xl font-extrabold leading-none text-white/[0.05] transition group-hover:text-ember-500/20 sm:text-7xl">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <svg
                    className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 text-white/[0.04] transition duration-500 group-hover:rotate-12 group-hover:text-ember-500/15"
                    viewBox="0 0 100 100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    aria-hidden="true"
                  >
                    <circle cx="50" cy="50" r="46" />
                    <path d="M50 4v92M4 50h92M16 16c14 10 20 22 20 34s-6 24-20 34M84 16c-14 10-20 22-20 34s6 24 20 34" />
                  </svg>

                  <div className="relative flex flex-col sm:flex-grow">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl border border-ember-500/30 bg-gradient-to-br from-ember-500/25 to-ember-700/5 text-ember-300 shadow-[0_8px_30px_-8px_rgb(255_122_26/0.55)] transition duration-300 group-hover:scale-110 group-hover:-rotate-3">
                      <Icon size={26} />
                    </span>
                    <h3 className="font-display mt-6 text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">{titulo}</h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">{texto}</p>
                  </div>

                  <div className="relative mt-6 flex flex-wrap items-center justify-between gap-4 sm:mt-auto">
                    <ul className="flex flex-wrap gap-2">
                      {tags.map((t) => (
                        <li key={t} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-slate-300">
                          {t}
                        </li>
                      ))}
                    </ul>
                    <span className="grid h-11 w-11 flex-none place-items-center rounded-full border border-white/15 text-white transition duration-300 group-hover:border-transparent group-hover:bg-gradient-to-b group-hover:from-ember-400 group-hover:to-ember-600 group-hover:text-court-950">
                      <IconArrowRight size={18} className="transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* ───────────── LENDAS ───────────── */}
      <section className="container-page pt-28">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Hall da fama</span>
            <h2 className="font-display-tight mt-3 text-2xl font-extrabold text-white sm:text-3xl">Lendas do jogo</h2>
          </div>
          <Link to="/jogadores" className="group inline-flex items-center gap-2 text-sm font-bold text-ember-400 hover:text-ember-300">
            Ver todos <IconArrowRight size={16} className="transition group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <div className="-mx-5 mt-8 flex snap-x gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8">
          {listaJogadores.map((j) => (
            <Link
              key={j.id}
              to="/jogadores"
              className="group relative aspect-[3/4] w-[240px] flex-none snap-start overflow-hidden rounded-2xl border border-white/[0.08] sm:w-[270px]"
            >
              <img
                src={j.imagem}
                alt={j.nome}
                loading="lazy"
                style={{ objectPosition: j.foco }}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-court-950 via-court-950/30 to-transparent" />
              <span className="absolute right-4 top-3 font-display text-5xl font-extrabold text-white/20">{j.camisa}</span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-ember-400">{j.posicao}</p>
                <p className="font-display-tight mt-1 text-2xl font-extrabold text-white">{j.nome}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────────── PÓDIO DE TÍTULOS ───────────── */}
      <section className="container-page pt-24">
        <Reveal>
          <div className="card relative overflow-hidden p-8 sm:p-12">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-400/10 blur-[80px]" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
              <div>
                <span className="eyebrow !text-gold-400 before:!bg-gold-400">Troféu Larry O'Brien</span>
                <h2 className="font-display-tight mt-4 text-2xl font-extrabold text-white sm:text-4xl">
                  As dinastias que <span className="text-gradient-gold">escreveram</span> a história
                </h2>
                <p className="mt-5 max-w-md text-slate-400">
                  Celtics e Lakers dominam o ranking de campeões. Veja todos os anos de conquista de cada franquia.
                </p>
                <Link to="/titulos" className="btn-primary mt-8">
                  Ver ranking completo <IconArrowRight size={18} />
                </Link>
              </div>
              <ul className="space-y-3">
                {top3.map((t, i) => (
                  <li
                    key={t.sigla}
                    className="flex items-center gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 pr-6"
                  >
                    <span className="font-display w-8 text-center text-3xl font-extrabold text-slate-600">{i + 1}</span>
                    <TeamLogo src={t.logo} alt="" size={48} fallback={t.sigla} />
                    <span className="flex-grow font-display text-xl font-bold uppercase tracking-wide text-white">{t.time}</span>
                    <span className="font-display-tight text-3xl font-extrabold text-gradient-gold">{t.quantidade}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
