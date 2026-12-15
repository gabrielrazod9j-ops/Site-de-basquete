import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useFetch } from '../../hooks/useFetch'
import { coresDoJogo } from '../../lib/cores'
import { fetchResumoJogo } from '../../lib/espnJogo'
import { idValido } from '../../lib/seguranca'
import Placar from '../../components/jogo/Placar'
import Resumo from '../../components/jogo/Resumo'
import BoxScore from '../../components/jogo/BoxScore'
import MapaArremessos, { type FiltroMapa } from '../../components/jogo/MapaArremessos'
import GraficoFluxo from '../../components/jogo/GraficoFluxo'
import LanceALance from '../../components/jogo/LanceALance'
import Videos from '../../components/jogo/Videos'
import { IconChevronLeft, IconRefresh, IconShare } from '../../components/Icons'
import { EmptyState, ErrorState } from '../../components/ui'

type Aba = 'resumo' | 'box' | 'arremessos' | 'fluxo' | 'lances' | 'videos'
const ABAS: Array<{ id: Aba; rotulo: string }> = [
  { id: 'resumo', rotulo: 'Resumo' },
  { id: 'box', rotulo: 'Estatísticas' },
  { id: 'arremessos', rotulo: 'Arremessos' },
  { id: 'fluxo', rotulo: 'Fluxo do jogo' },
  { id: 'lances', rotulo: 'Lance a lance' },
  { id: 'videos', rotulo: 'Vídeos' },
]

export default function Jogo() {
  const { id = '' } = useParams()
  const valido = idValido(id)
  const [params, setParams] = useSearchParams()
  const aba = (ABAS.find((a) => a.id === params.get('aba'))?.id ?? 'resumo') as Aba
  const [copiado, setCopiado] = useState(false)

  const [aoVivo, setAoVivo] = useState(false)
  const { data: j, loading, error, refetch, updatedAt } = useFetch(
    (s) => (valido ? fetchResumoJogo(id, s) : Promise.reject(new Error('Jogo inválido'))),
    [id],
    { refreshMs: aoVivo ? 20_000 : 0 },
  )
  useEffect(() => setAoVivo(j?.estado === 'in'), [j?.estado])

  const cores = useMemo(() => (j ? coresDoJogo(j.casa, j.fora) : { casa: '#f26b1d', fora: '#5b8cff' }), [j])
  const [filtro, setFiltro] = useState<FiltroMapa | null>(null)
  const filtroMapa: FiltroMapa = filtro ?? { timeId: j?.fora.id ?? '', jogadorId: '' }

  useEffect(() => {
    if (j) document.title = `NBARazo · ${j.fora.abbr} ${j.fora.placar ?? ''} × ${j.casa.placar ?? ''} ${j.casa.abbr}`.replace(/\s+/g, ' ')
  }, [j])

  function irPara(a: Aba) {
    setParams(a === 'resumo' ? {} : { aba: a }, { replace: true })
  }

  async function compartilhar() {
    const url = window.location.href
    const titulo = j ? `${j.fora.nome} × ${j.casa.nome}` : 'Jogo da NBA'
    try {
      if (navigator.share) await navigator.share({ title: titulo, url })
      else {
        await navigator.clipboard.writeText(url)
        setCopiado(true)
        window.setTimeout(() => setCopiado(false), 2000)
      }
    } catch {
      /* usuário cancelou */
    }
  }

  if (!valido) {
    return (
      <div className="container-page py-24">
        <EmptyState icon={<IconChevronLeft size={26} />} title="Jogo não encontrado" description="O endereço deste jogo está incompleto. Volte para a agenda e escolha uma partida." />
      </div>
    )
  }

  const abas = j?.estado === 'pre' ? ABAS.filter((a) => a.id === 'resumo') : ABAS

  return (
    <>
      <div className="container-page flex items-center justify-between gap-3 pt-6">
        <Link to="/jogos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400 transition hover:text-white">
          <IconChevronLeft size={18} /> Todos os jogos
        </Link>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {aoVivo && updatedAt && <span className="hidden sm:inline">Atualiza a cada 20 s · {updatedAt.toLocaleTimeString('pt-BR')}</span>}
          <button type="button" onClick={refetch} className="chip" aria-label="Atualizar dados do jogo">
            <IconRefresh size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button type="button" onClick={compartilhar} className="chip">
            <IconShare size={14} /> {copiado ? 'Link copiado' : 'Compartilhar'}
          </button>
        </div>
      </div>

      {error && !j ? (
        <div className="container-page py-16">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      ) : !j ? (
        <div className="container-page space-y-6 py-10">
          <div className="skeleton h-48" />
          <div className="skeleton h-12" />
          <div className="skeleton h-96" />
        </div>
      ) : (
        <>
          <Placar j={j} cores={cores} />

          <nav className="sticky top-[72px] z-30 border-b border-white/[0.07] bg-court-900/85 backdrop-blur-xl" aria-label="Seções do jogo">
            <div className="container-page flex gap-1 overflow-x-auto" role="tablist">
              {abas.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  role="tab"
                  aria-selected={aba === a.id}
                  onClick={() => irPara(a.id)}
                  className={`relative whitespace-nowrap px-4 py-4 text-sm font-semibold transition ${
                    aba === a.id ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {a.id === 'resumo' && j.estado === 'pre' ? 'Prévia' : a.rotulo}
                  {a.id === 'videos' && j.videos.length > 0 && <span className="ml-1.5 text-xs text-slate-500">{j.videos.length}</span>}
                  <span className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-ember-500 transition-transform ${aba === a.id ? 'scale-x-100' : 'scale-x-0'}`} />
                </button>
              ))}
            </div>
          </nav>

          <section className="container-page py-10" role="tabpanel">
            {aba === 'resumo' && <Resumo j={j} cores={cores} />}
            {aba === 'box' &&
              (j.box.length ? (
                <BoxScore
                  box={j.box}
                  times={{ casa: j.casa, fora: j.fora }}
                  cores={cores}
                  onVerArremessos={(timeId, jogadorId) => {
                    setFiltro({ timeId, jogadorId })
                    irPara('arremessos')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
              ) : (
                <p className="card p-8 text-center text-slate-400">As estatísticas aparecem quando a bola subir.</p>
              ))}
            {aba === 'arremessos' && (
              <MapaArremessos lances={j.lances} times={{ casa: j.casa, fora: j.fora }} cores={cores} box={j.box} filtro={filtroMapa} setFiltro={setFiltro} />
            )}
            {aba === 'fluxo' && <GraficoFluxo lances={j.lances} times={{ casa: j.casa, fora: j.fora }} cores={cores} probabilidade={j.probabilidade} />}
            {aba === 'lances' && <LanceALance lances={j.lances} times={{ casa: j.casa, fora: j.fora }} cores={cores} />}
            {aba === 'videos' && <Videos videos={j.videos} j={j} />}
          </section>
        </>
      )}
    </>
  )
}
