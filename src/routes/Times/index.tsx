import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useFavorito } from '../../hooks/useFavorito'
import { useDebounce } from '../../hooks/useDebounce'
import { useFetch } from '../../hooks/useFetch'
import { fetchTeams, type Team } from '../../lib/espn'
import ModalTime from '../../components/ModalTime'
import { IconHeart, IconSearch, IconShield, IconUsers } from '../../components/Icons'
import { EmptyState, ErrorState, PageHeader, Reveal, TeamLogo } from '../../components/ui'

export default function Times() {
  const { data, loading, error, refetch } = useFetch(fetchTeams, [])
  const [busca, setBusca] = useState('')
  const termo = useDebounce(busca, 150)
  const [aberto, setAberto] = useState<Team | null>(null)
  const { ehFavorito } = useFavorito()

  // Vindo da busca rápida (Ctrl+K): /times?abrir=<sigla> abre direto o elenco do time
  const [params, setParams] = useSearchParams()
  const abrirSigla = params.get('abrir')
  useEffect(() => {
    if (!abrirSigla || !data) return
    const t = data.find((x) => x.abbr.toUpperCase() === abrirSigla.toUpperCase())
    if (t) setAberto(t)
    setParams({}, { replace: true })
  }, [abrirSigla, data, setParams])

  const times = useMemo(() => {
    const t = termo.trim().toLowerCase()
    return (data ?? []).filter((x) => `${x.name} ${x.abbr} ${x.city}`.toLowerCase().includes(t))
  }, [data, termo])

  return (
    <>
      <PageHeader
        eyebrow="As 30 franquias"
        title="Todos os"
        highlight="times"
        description="Escudos, cidades e cores oficiais de cada franquia. Toque em um time para ver o elenco e os últimos resultados."
      >
        <div className="relative">
          <IconSearch size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar time ou cidade..."
            aria-label="Buscar time"
            className="input"
          />
        </div>
      </PageHeader>

      <section className="container-page py-12">
        {error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="skeleton h-56" />
            ))}
          </div>
        ) : times.length === 0 ? (
          <EmptyState icon={<IconShield size={26} />} title="Nenhum time encontrado" description="Tente buscar por outro nome ou cidade." />
        ) : (
          <>
            <p className="mb-6 text-sm text-slate-500" aria-live="polite">{times.length} times</p>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {times.map((t, i) => (
                <Reveal key={t.id} delay={(i % 5) * 50}>
                  <button
                    type="button"
                    onClick={() => setAberto(t)}
                    aria-label={`Ver elenco do ${t.name}`}
                    className="card card-hover group relative flex h-full w-full cursor-pointer flex-col items-center overflow-hidden px-4 pb-6 pt-8 text-center"
                  >
                    {ehFavorito({ abbr: t.abbr, id: t.id }) && (
                      <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-ember-500/20 px-2 py-1 text-[0.6rem] font-bold uppercase tracking-widest text-ember-300">
                        <IconHeart size={11} className="fill-ember-400" /> Favorito
                      </span>
                    )}
                    <div
                      className="absolute inset-x-0 top-0 h-24 opacity-30 transition-opacity duration-300 group-hover:opacity-60"
                      style={{ background: `radial-gradient(60% 100% at 50% 0%, ${t.color}, transparent)` }}
                    />
                    <div
                      className="relative transition-transform duration-300 group-hover:scale-105"
                      style={{ filter: `drop-shadow(0 0 16px ${t.color}66)` }}
                    >
                      <TeamLogo src={t.logo} alt={t.name} size={84} fallback={t.abbr} />
                    </div>
                    <p className="relative mt-5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-500">{t.city}</p>
                    <h3 className="font-display relative text-xl font-bold uppercase leading-tight tracking-wide text-white">{t.nickname}</h3>
                    <span className="relative mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-bold text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full ring-2 ring-white/20" style={{ background: t.color }} />
                      {t.abbr}
                    </span>
                    <span className="relative mt-3 inline-flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-widest text-ember-400 opacity-70 transition group-hover:opacity-100">
                      <IconUsers size={13} /> Ver elenco
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          </>
        )}
      </section>

      {aberto && <ModalTime time={aberto} onClose={() => setAberto(null)} />}
    </>
  )
}