import { useMemo, useState } from 'react'
import { useDebounce } from '../../hooks/useDebounce'
import { useFavorito } from '../../hooks/useFavorito'
import { useFetch } from '../../hooks/useFetch'
import { useSalvos } from '../../hooks/useSalvos'
import { fetchNoticiasAgregadas, timesCitados, timesEmAlta, type FiltroIdioma } from '../../lib/noticias'
import { tempoRelativo } from '../../lib/tempo'
import NoticiaCard, { NoticiaSkeleton } from '../../components/NoticiaCard'
import { IconBookmark, IconGrid, IconHeart, IconList, IconNews, IconRefresh, IconSearch } from '../../components/Icons'
import { EmptyState, ErrorState, TeamLogo } from '../../components/ui'

const IDIOMAS: Array<{ id: FiltroIdioma; rotulo: string }> = [
  { id: 'todos', rotulo: 'Todas' },
  { id: 'pt', rotulo: 'Em português' },
  { id: 'en', rotulo: 'Em inglês' },
]
const POR_PAGINA = 12

export default function Noticias() {
  const [idioma, setIdioma] = useState<FiltroIdioma>('todos')
  const [busca, setBusca] = useState('')
  const [fonte, setFonte] = useState('')
  const [time, setTime] = useState('')
  const [soSalvas, setSoSalvas] = useState(false)
  const [modo, setModo] = useState<'grade' | 'lista'>('grade')
  const [visiveis, setVisiveis] = useState(POR_PAGINA)
  const termo = useDebounce(busca, 200).trim().toLowerCase()
  const { favorito } = useFavorito()
  const { salvos, alternar, estaSalva, lidas, marcarLida } = useSalvos()

  const { data, loading, error, refetch, updatedAt } = useFetch((s) => fetchNoticiasAgregadas(idioma, s), [idioma], {
    refreshMs: 5 * 60_000,
  })

  const base = useMemo(() => (soSalvas ? salvos : (data?.itens ?? [])), [soSalvas, salvos, data])
  const filtradas = useMemo(
    () =>
      base.filter(
        (n) =>
          (!termo || `${n.titulo} ${n.resumo}`.toLowerCase().includes(termo)) &&
          (!fonte || n.fonte === fonte) &&
          (!time || timesCitados(n).includes(time)),
      ),
    [base, termo, fonte, time],
  )
  const emAlta = useMemo(() => timesEmAlta(data?.itens ?? []), [data])

  const filtrando = !!(termo || fonte || time || soSalvas)
  const manchete = !filtrando ? filtradas[0] : undefined
  const laterais = !filtrando ? filtradas.slice(1, 5) : []
  const resto = filtrando ? filtradas : filtradas.slice(5)
  const pagina = resto.slice(0, visiveis)

  function limpar() {
    setBusca('')
    setFonte('')
    setTime('')
    setSoSalvas(false)
    setVisiveis(POR_PAGINA)
  }

  const props = (n: (typeof filtradas)[number]) => ({
    salva: estaSalva(n.link),
    lida: lidas.has(n.link),
    onSalvar: () => alternar(n),
    onAbrir: () => marcarLida(n.link),
  })

  return (
    <>
      <header className="court-bg border-b border-white/[0.06]">
        <div className="container-page flex flex-col gap-6 pb-8 pt-12 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display-tight text-5xl font-extrabold text-white sm:text-6xl">Notícias</h1>
            <p className="mt-3 max-w-xl text-slate-400">
              Manchetes de veículos brasileiros e americanos num só lugar. As matérias abrem no site de origem.
            </p>
          </div>
          <div className="relative md:w-80">
            <IconSearch size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value)
                setVisiveis(POR_PAGINA)
              }}
              placeholder="Buscar por jogador, time…"
              aria-label="Buscar notícias"
              maxLength={80}
              className="input"
            />
          </div>
        </div>

        <div className="container-page flex flex-wrap items-center gap-2 pb-5">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Idioma">
            {IDIOMAS.map((i) => (
              <button
                key={i.id}
                type="button"
                className="chip"
                aria-pressed={!soSalvas && idioma === i.id}
                onClick={() => {
                  setIdioma(i.id)
                  setSoSalvas(false)
                  setFonte('')
                  setVisiveis(POR_PAGINA)
                }}
              >
                {i.rotulo}
              </button>
            ))}
          </div>
          <span className="mx-1 hidden h-5 w-px bg-white/10 sm:block" />
          <button type="button" className="chip" aria-pressed={soSalvas} onClick={() => setSoSalvas((v) => !v)}>
            <IconBookmark size={14} /> Salvas {salvos.length > 0 && <span className="text-slate-500">{salvos.length}</span>}
          </button>
          {favorito && (
            <button type="button" className="chip" aria-pressed={time === favorito.abbr} onClick={() => setTime((t) => (t === favorito.abbr ? '' : favorito.abbr))}>
              <IconHeart size={14} /> Do meu time
            </button>
          )}
          {data && data.fontes.length > 1 && !soSalvas && (
            <select
              value={fonte}
              onChange={(e) => setFonte(e.target.value)}
              aria-label="Filtrar por veículo"
              className="rounded-full border border-white/10 bg-court-850 px-3.5 py-1.5 text-sm text-slate-300 focus:border-ember-500/70 focus:outline-none"
            >
              <option value="">Todos os veículos</option>
              {data.fontes.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          )}
          <div className="ml-auto flex items-center gap-2 text-xs text-slate-500">
            {updatedAt && <span className="hidden sm:inline">Atualizado {tempoRelativo(updatedAt.toISOString())}</span>}
            <button type="button" onClick={refetch} className="chip" aria-label="Atualizar notícias">
              <IconRefresh size={14} className={loading ? 'animate-spin' : ''} />
            </button>
            <div className="flex rounded-full border border-white/10 p-0.5" role="group" aria-label="Modo de exibição">
              <button type="button" aria-pressed={modo === 'grade'} aria-label="Grade" onClick={() => setModo('grade')} className={`grid h-8 w-8 place-items-center rounded-full ${modo === 'grade' ? 'bg-white/10 text-white' : 'text-slate-500'}`}>
                <IconGrid size={15} />
              </button>
              <button type="button" aria-pressed={modo === 'lista'} aria-label="Lista" onClick={() => setModo('lista')} className={`grid h-8 w-8 place-items-center rounded-full ${modo === 'lista' ? 'bg-white/10 text-white' : 'text-slate-500'}`}>
                <IconList size={15} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="container-page grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0">
          {data?.parcial && !soSalvas && idioma !== 'en' && (
            <p className="mb-6 rounded-xl border border-gold-400/20 bg-gold-400/5 px-4 py-3 text-sm text-gold-300">
              As fontes em português não responderam agora. Mostrando só a ESPN. Tente atualizar em alguns minutos.
            </p>
          )}

          {error && !data && !soSalvas ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : loading && !data && !soSalvas ? (
            <div className="grid gap-5 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <NoticiaSkeleton key={i} />
              ))}
            </div>
          ) : filtradas.length === 0 ? (
            <EmptyState
              icon={soSalvas ? <IconBookmark size={26} /> : <IconNews size={26} />}
              title={soSalvas ? 'Nenhuma notícia salva' : 'Nada encontrado'}
              description={
                soSalvas
                  ? 'Toque no marcador de uma notícia para guardá-la aqui. Fica salvo neste navegador.'
                  : 'Tente outra palavra, troque o idioma ou limpe os filtros.'
              }
            />
          ) : (
            <>
              {filtrando && (
                <div className="mb-5 flex items-center justify-between text-sm text-slate-400">
                  <span aria-live="polite">
                    {filtradas.length} {filtradas.length === 1 ? 'notícia' : 'notícias'}
                  </span>
                  <button type="button" onClick={limpar} className="font-semibold text-ember-300 hover:text-ember-200">
                    Limpar filtros
                  </button>
                </div>
              )}

              {manchete && (
                <div className="mb-10 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                  <NoticiaCard n={manchete} variante="destaque" {...props(manchete)} />
                  <div className="flex flex-col divide-y divide-white/[0.06]">
                    {laterais.map((n) => (
                      <NoticiaCard key={n.link} n={n} variante="lista" {...props(n)} />
                    ))}
                  </div>
                </div>
              )}

              {modo === 'grade' ? (
                <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                  {pagina.map((n) => (
                    <NoticiaCard key={n.link} n={n} {...props(n)} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-white/[0.06]">
                  {pagina.map((n) => (
                    <NoticiaCard key={n.link} n={n} variante="lista" {...props(n)} />
                  ))}
                </div>
              )}

              {resto.length > visiveis && (
                <div className="mt-10 flex justify-center">
                  <button type="button" onClick={() => setVisiveis((v) => v + POR_PAGINA)} className="btn-ghost">
                    Carregar mais {Math.min(POR_PAGINA, resto.length - visiveis)} notícias
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          {emAlta.length > 0 && (
            <div>
              <h2 className="font-display text-xl font-bold uppercase text-white">Times em alta</h2>
              <p className="mt-1 text-xs text-slate-500">Mais citados nas manchetes de agora</p>
              <ul className="mt-4 space-y-1">
                {emAlta.map((t) => (
                  <li key={t.abbr}>
                    <button
                      type="button"
                      aria-pressed={time === t.abbr}
                      onClick={() => {
                        setTime((x) => (x === t.abbr ? '' : t.abbr))
                        setVisiveis(POR_PAGINA)
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition ${
                        time === t.abbr ? 'bg-ember-500/15 text-white' : 'text-slate-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      <TeamLogo src={t.logo} alt="" size={26} fallback={t.abbr} />
                      <span className="flex-1">{t.nome}</span>
                      <span className="text-xs tabular-nums text-slate-500">{t.total}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data && (
            <div>
              <h2 className="font-display text-xl font-bold uppercase text-white">Fontes</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{data.fontes.join(', ')}.</p>
              <p className="mt-2 text-xs text-slate-500">Atualiza sozinho a cada 5 minutos.</p>
            </div>
          )}
        </aside>
      </section>
    </>
  )
}
