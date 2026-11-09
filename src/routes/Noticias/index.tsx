import { useMemo, useState } from 'react'
import { useDebounce } from '../../hooks/useDebounce'
import { useFetch } from '../../hooks/useFetch'
import { fetchNews, type LigaNoticias } from '../../lib/espn'
import NoticiaCard, { NoticiaSkeleton } from '../../components/NoticiaCard'
import { tempoRelativo } from '../../lib/tempo'
import { IconNews, IconRefresh, IconSearch } from '../../components/Icons'
import { EmptyState, ErrorState, PageHeader, Reveal } from '../../components/ui'

type Aba = 'todas' | LigaNoticias

const TODAS: LigaNoticias[] = ['nba', 'wnba', 'mens-college-basketball', 'womens-college-basketball']

const abas: Array<{ id: Aba; label: string; ligas: LigaNoticias[] }> = [
  { id: 'todas', label: 'Todas', ligas: TODAS },
  { id: 'nba', label: 'NBA', ligas: ['nba'] },
  { id: 'wnba', label: 'WNBA', ligas: ['wnba'] },
  { id: 'mens-college-basketball', label: 'Universitário', ligas: ['mens-college-basketball'] },
  { id: 'womens-college-basketball', label: 'Universitário (F)', ligas: ['womens-college-basketball'] },
]

const POR_PAGINA = 9

export default function Noticias() {
  const [aba, setAba] = useState<Aba>('todas')
  const [busca, setBusca] = useState('')
  const [visiveis, setVisiveis] = useState(POR_PAGINA)
  const termo = useDebounce(busca, 200)

  const ligas = abas.find((a) => a.id === aba)!.ligas
  const { data, loading, error, refetch, updatedAt } = useFetch((s) => fetchNews(ligas, 15, s), [aba], {
    refreshMs: 5 * 60_000, // atualiza sozinho a cada 5 minutos
  })

  const filtradas = useMemo(() => {
    const t = termo.trim().toLowerCase()
    if (!t) return data ?? []
    return (data ?? []).filter((n) => `${n.titulo} ${n.resumo}`.toLowerCase().includes(t))
  }, [data, termo])

  const buscando = termo.trim().length > 0
  const principal = !buscando ? filtradas[0] : undefined
  const resto = principal ? filtradas.slice(1) : filtradas
  const mostradas = resto.slice(0, visiveis)

  function trocarAba(id: Aba) {
    setAba(id)
    setVisiveis(POR_PAGINA)
  }

  return (
    <>
      <PageHeader
        eyebrow="Portal de notícias"
        title="Últimas do"
        highlight="basquete"
        description="Manchetes da NBA, da WNBA e do basquete universitário, atualizadas automaticamente. As matérias são da ESPN e abrem em outra aba, em inglês."
      >
        <div className="relative">
          <IconSearch size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setVisiveis(POR_PAGINA)
            }}
            placeholder="Buscar nas notícias (em inglês)..."
            aria-label="Buscar notícias"
            className="input"
          />
        </div>
      </PageHeader>

      <section className="container-page py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por liga">
            {abas.map((a) => (
              <button key={a.id} type="button" className="chip" aria-pressed={aba === a.id} onClick={() => trocarAba(a.id)}>
                {a.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            {updatedAt && <span>Atualizado {tempoRelativo(updatedAt.toISOString())}</span>}
            <button type="button" onClick={refetch} className="chip" aria-label="Atualizar notícias">
              <IconRefresh size={14} className={loading ? 'animate-spin' : ''} /> Atualizar
            </button>
          </div>
        </div>

        {error && !data ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : loading && !data ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <NoticiaSkeleton key={i} />
            ))}
          </div>
        ) : filtradas.length === 0 ? (
          <EmptyState
            icon={<IconNews size={26} />}
            title="Nenhuma notícia encontrada"
            description={buscando ? 'Tente outra palavra (as matérias estão em inglês) ou troque a liga.' : 'Não há notícias nesta categoria agora.'}
          />
        ) : (
          <>
            {principal && (
              <Reveal className="mb-6">
                <NoticiaCard n={principal} destaque />
              </Reveal>
            )}

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {mostradas.map((n, i) => (
                <Reveal key={n.id + n.link} delay={(i % 3) * 70}>
                  <NoticiaCard n={n} />
                </Reveal>
              ))}
            </div>

            {resto.length > visiveis && (
              <div className="mt-10 flex justify-center">
                <button type="button" onClick={() => setVisiveis((v) => v + POR_PAGINA)} className="btn-ghost">
                  Carregar mais notícias ({resto.length - visiveis})
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}
