import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { listaJogadores, type Jogador, type Posicao } from '../../lib/dados'
import { useDebounce } from '../../hooks/useDebounce'
import ModalLenda from '../../components/ModalLenda'
import { IconMedal, IconPlay, IconSearch, IconTrophy, IconUsers } from '../../components/Icons'
import { EmptyState, PageHeader, Reveal } from '../../components/ui'

type Ordem = 'titulos' | 'pontos' | 'assistencias' | 'nome'

const posicoes: Array<'Todos' | Posicao> = ['Todos', 'Armador', 'Ala', 'Pivô']
const ordens: Array<{ id: Ordem; label: string }> = [
  { id: 'titulos', label: 'Títulos' },
  { id: 'pontos', label: 'Pontos' },
  { id: 'assistencias', label: 'Assistências' },
  { id: 'nome', label: 'A–Z' },
]

function Stat({ rotulo, valor }: { rotulo: string; valor: string | number }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-court-950/60 px-3 py-2.5 text-center">
      <p className="font-display-tight text-xl font-extrabold tabular-nums text-white">{valor}</p>
      <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-slate-500">{rotulo}</p>
    </div>
  )
}

function CardJogador({ j, i, onOpen }: { j: Jogador; i: number; onOpen: () => void }) {
  return (
    <Reveal delay={(i % 3) * 80}>
      <article
        role="button"
        tabIndex={0}
        aria-label={`Ver jogadas de ${j.nome}`}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen()
          }
        }}
        className="card card-hover group flex h-full cursor-pointer flex-col overflow-hidden"
      >
        <div className="relative aspect-[4/3.4] overflow-hidden">
          <img
            src={j.imagem}
            alt={j.nome}
            loading="lazy"
            style={{ objectPosition: j.foco }}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-court-850 via-court-850/10 to-transparent" />
          <div
            className="absolute inset-x-0 top-0 h-1"
            style={{ background: `linear-gradient(90deg, ${j.corDestaque}, transparent)` }}
          />
          <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-court-950/70 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-200 backdrop-blur">
            {j.posicao}
          </span>
          <span className="absolute right-4 top-2 font-display text-5xl font-extrabold leading-none text-white/25">
            {j.camisa}
          </span>
          <span className="absolute inset-0 grid place-items-center opacity-0 transition duration-300 group-hover:opacity-100">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-ember-500/90 text-court-950 shadow-glow backdrop-blur">
              <IconPlay size={26} />
            </span>
          </span>
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-3 py-1 text-xs font-extrabold text-court-950 shadow-lg">
            <IconTrophy size={14} /> {j.titulos} {j.titulos === 1 ? 'título' : 'títulos'}
          </span>
        </div>

        <div className="flex flex-grow flex-col p-6 pt-4">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-ember-400">
            {j.apelido} · {j.era}
          </p>
          <h3 className="font-display-tight mt-1.5 text-2xl font-extrabold text-white">{j.nome}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{j.time}</p>
          <p className="mt-4 flex-grow text-sm leading-relaxed text-slate-400">{j.descricao}</p>

          <div className="mt-6 grid grid-cols-4 gap-2">
            <Stat rotulo="PTS" valor={j.pontos.toFixed(1)} />
            <Stat rotulo="REB" valor={j.rebotes.toFixed(1)} />
            <Stat rotulo="AST" valor={j.assistencias.toFixed(1)} />
            <Stat rotulo="MVP" valor={j.mvps} />
          </div>
          <p className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ember-400">
            <IconPlay size={14} /> Ver jogadas
          </p>
        </div>
      </article>
    </Reveal>
  )
}

export default function Jogadores() {
  const [busca, setBusca] = useState('')
  const [posicao, setPosicao] = useState<'Todos' | Posicao>('Todos')
  const [ordem, setOrdem] = useState<Ordem>('titulos')
  const termo = useDebounce(busca, 150)
  const [aberto, setAberto] = useState<Jogador | null>(null)

  // Vindo da busca rápida (Ctrl+K): /jogadores?abrir=<id> abre direto a janela da lenda
  const [params, setParams] = useSearchParams()
  const abrirId = params.get('abrir')
  useEffect(() => {
    if (!abrirId) return
    const j = listaJogadores.find((x) => String(x.id) === abrirId)
    if (j) setAberto(j)
    setParams({}, { replace: true })
  }, [abrirId, setParams])

  const visiveis = useMemo(() => {
    const t = termo.trim().toLowerCase()
    return listaJogadores
      .filter((j) => (posicao === 'Todos' || j.posicao === posicao) && (j.nome + ' ' + j.apelido).toLowerCase().includes(t))
      .sort((a, b) => (ordem === 'nome' ? a.nome.localeCompare(b.nome) : b[ordem] - a[ordem]))
  }, [termo, posicao, ordem])

  return (
    <>
      <PageHeader
        eyebrow="Hall da fama"
        title="Grandes lendas do"
        highlight="basquete"
        description="Atletas lendários que moldaram a identidade da liga ao longo das décadas. Médias de carreira na temporada regular."
      >
        <div className="grid grid-cols-3 gap-3">
          {[
            { v: listaJogadores.length, l: 'Lendas', i: <IconUsers size={18} /> },
            { v: listaJogadores.reduce((s, j) => s + j.titulos, 0), l: 'Anéis somados', i: <IconTrophy size={18} /> },
            { v: listaJogadores.reduce((s, j) => s + j.mvps, 0), l: 'MVPs somados', i: <IconMedal size={18} /> },
          ].map((x) => (
            <div key={x.l} className="rounded-2xl border border-white/[0.07] bg-court-950/50 p-4 backdrop-blur">
              <span className="text-ember-400">{x.i}</span>
              <p className="font-display-tight mt-2 text-3xl font-extrabold text-white">{x.v}</p>
              <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-slate-500">{x.l}</p>
            </div>
          ))}
        </div>
      </PageHeader>

      <section className="container-page py-12">
        {/* Barra de filtros */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <IconSearch size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              placeholder="Pesquisar jogador..."
              aria-label="Pesquisar jogador"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="input"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por posição">
              {posicoes.map((p) => (
                <button key={p} type="button" className="chip" aria-pressed={posicao === p} onClick={() => setPosicao(p)}>
                  {p}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Ordenar por">
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">Ordenar</span>
              {ordens.map((o) => (
                <button key={o.id} type="button" className="chip" aria-pressed={ordem === o.id} onClick={() => setOrdem(o.id)}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm text-slate-500" aria-live="polite">
          {visiveis.length} {visiveis.length === 1 ? 'jogador encontrado' : 'jogadores encontrados'}
        </p>

        {visiveis.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visiveis.map((j, i) => (
              <CardJogador key={j.id} j={j} i={i} onOpen={() => setAberto(j)} />
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState
              icon={<IconSearch size={26} />}
              title="Nenhum jogador encontrado"
              description="Tente outro nome ou limpe os filtros para ver todas as lendas."
            />
          </div>
        )}
      </section>

      {aberto && <ModalLenda jogador={aberto} onClose={() => setAberto(null)} />}
    </>
  )
}
