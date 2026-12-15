import { useMemo, useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import { fetchScoreboard } from '../../lib/espn'
import GameCard, { GameCardSkeleton } from '../../components/GameCard'
import { IconCalendar, IconChevronLeft, IconChevronRight, IconLive, IconRefresh } from '../../components/Icons'
import { EmptyState, ErrorState, PageHeader } from '../../components/ui'

/** % de vitórias a partir de um recorde como "30-10" */
function aproveitamento(record?: string) {
  const m = record?.match(/^(\d+)-(\d+)/)
  if (!m) return 0.5
  const v = Number(m[1])
  const d = Number(m[2])
  return v + d === 0 ? 0.5 : v / (v + d)
}

function addDias(d: Date, n: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
const mesmoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString()

type Filtro = 'todos' | 'in' | 'pre' | 'post'
const filtros: Array<{ id: Filtro; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'in', label: 'Ao vivo' },
  { id: 'pre', label: 'Agendados' },
  { id: 'post', label: 'Finalizados' },
]

export default function Jogos() {
  const [data, setData] = useState(() => new Date())
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const hoje = mesmoDia(data, new Date())

  // Atualiza sozinho a cada 20s quando estamos olhando o dia de hoje
  const { data: jogos, loading, error, refetch, updatedAt } = useFetch(
    (s) => fetchScoreboard(data, s),
    [data.toDateString()],
    { refreshMs: hoje ? 20_000 : 0 },
  )

  const aoVivo = jogos?.filter((g) => g.state === 'in').length ?? 0
  const lista = useMemo(
    () => (jogos ?? []).filter((g) => filtro === 'todos' || g.state === filtro),
    [jogos, filtro],
  )

  // "Jogo da Noite": o duelo entre os dois times com melhor campanha entre os jogos que ainda não acabaram
  const idNoite = useMemo(() => {
    const candidatos = (jogos ?? []).filter((g) => g.state !== 'post')
    if (candidatos.length < 2) return null // com um jogo só, destacar não faz sentido
    const nota = (g: (typeof candidatos)[number]) => aproveitamento(g.home.record) + aproveitamento(g.away.record)
    return candidatos.reduce((a, b) => (nota(b) > nota(a) ? b : a)).id
  }, [jogos])

  const bruta = data.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
  const dataExtenso = bruta.charAt(0).toUpperCase() + bruta.slice(1)

  return (
    <>
      <PageHeader
        eyebrow="Placar em tempo real"
        title="Jogos da"
        highlight="NBA"
        description="Placar ao vivo e resultados de cada rodada. Toque num jogo para ver os pontos de cada jogador, o mapa de arremessos e os vídeos."
      >
        <div className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-court-950/60 p-2 backdrop-blur">
          <button
            type="button"
            onClick={() => setData((d) => addDias(d, -1))}
            aria-label="Dia anterior"
            className="grid h-11 w-11 place-items-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <IconChevronLeft size={20} />
          </button>
          <div className="flex-grow px-2 text-center">
            <p className="flex items-center justify-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ember-400">
              <IconCalendar size={13} /> {hoje ? 'Hoje' : 'Data'}
            </p>
            <p className="text-sm font-semibold text-white">{dataExtenso}</p>
          </div>
          <button
            type="button"
            onClick={() => setData((d) => addDias(d, 1))}
            aria-label="Próximo dia"
            className="grid h-11 w-11 place-items-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <IconChevronRight size={20} />
          </button>
        </div>
        {!hoje && (
          <button type="button" onClick={() => setData(new Date())} className="mt-3 w-full text-center text-xs font-bold uppercase tracking-widest text-ember-400 hover:text-ember-300">
            Voltar para hoje
          </button>
        )}
      </PageHeader>

      <section className="container-page py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar jogos">
            {filtros.map((f) => (
              <button key={f.id} type="button" className="chip" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
                {f.id === 'in' && aoVivo > 0 && <span className="h-2 w-2 animate-pulse-live rounded-full bg-live" />}
                {f.label}
                {f.id === 'in' && aoVivo > 0 && <span className="text-live">({aoVivo})</span>}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            {updatedAt && <span>Atualizado às {updatedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>}
            <button type="button" onClick={refetch} className="chip" aria-label="Atualizar agora">
              <IconRefresh size={14} className={loading ? 'animate-spin' : ''} /> Atualizar
            </button>
          </div>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : loading && !jogos ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <GameCardSkeleton key={i} />
            ))}
          </div>
        ) : lista.length === 0 ? (
          <EmptyState
            icon={<IconLive size={26} />}
            title={filtro === 'todos' ? 'Sem jogos neste dia' : 'Nenhum jogo nesta categoria'}
            description="Use as setas para navegar entre os dias ou troque o filtro."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {lista.map((g) => (
              <GameCard key={g.id} game={g} noite={g.id === idNoite} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
