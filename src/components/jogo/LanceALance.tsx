import { useMemo, useState } from 'react'
import { useDebounce } from '../../hooks/useDebounce'
import type { EquipeJogo, Lance } from '../../lib/espnJogo'
import { nomePeriodo } from '../../lib/espnJogo'
import { IconSearch } from '../Icons'
import { TeamLogo } from '../ui'

const POR_VEZ = 60

export default function LanceALance({
  lances,
  times,
  cores,
}: {
  lances: Lance[]
  times: { casa: EquipeJogo; fora: EquipeJogo }
  cores: { casa: string; fora: string }
}) {
  const periodos = useMemo(() => [...new Set(lances.map((l) => l.periodo))].sort((a, b) => a - b), [lances])
  const [periodo, setPeriodo] = useState(() => periodos[periodos.length - 1] ?? 1)
  const [soPontos, setSoPontos] = useState(false)
  const [busca, setBusca] = useState('')
  const [limite, setLimite] = useState(POR_VEZ)
  const termo = useDebounce(busca, 150).trim().toLowerCase()

  // mais recente primeiro, como num aplicativo de placar
  const lista = useMemo(
    () =>
      lances
        .filter((l) => (termo ? true : l.periodo === periodo) && (!soPontos || l.pontuou) && (!termo || l.texto.toLowerCase().includes(termo)))
        .reverse(),
    [lances, periodo, soPontos, termo],
  )

  if (lances.length === 0) return <p className="card p-8 text-center text-slate-400">O lance a lance aparece quando o jogo começar.</p>

  const logo = (id?: string) => (id === times.casa.id ? times.casa : id === times.fora.id ? times.fora : null)

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Período">
          {periodos.map((p) => (
            <button
              key={p}
              type="button"
              className="chip"
              aria-pressed={!termo && periodo === p}
              onClick={() => {
                setPeriodo(p)
                setLimite(POR_VEZ)
                setBusca('')
              }}
            >
              {nomePeriodo(p)}
            </button>
          ))}
          <button type="button" className="chip" aria-pressed={soPontos} onClick={() => setSoPontos((v) => !v)}>
            Só cestas
          </button>
        </div>
        <div className="relative lg:w-72">
          <IconSearch size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar jogador ou jogada (em inglês)"
            aria-label="Buscar no lance a lance"
            className="input !py-2.5"
          />
        </div>
      </div>

      <ol className="card divide-y divide-white/[0.05] overflow-hidden">
        {lista.slice(0, limite).map((l) => {
          const t = logo(l.timeId)
          const cor = l.timeId === times.casa.id ? cores.casa : cores.fora
          return (
            <li key={l.id} className={`grid grid-cols-[3.5rem_1.75rem_1fr_auto] items-center gap-3 px-4 py-3 text-sm ${l.pontuou ? 'bg-white/[0.025]' : ''}`}>
              <span className="tabular-nums text-slate-500">
                {termo && <span className="block text-[0.65rem]">{nomePeriodo(l.periodo)}</span>}
                {l.relogio}
              </span>
              <span>{t ? <TeamLogo src={t.logo} alt={t.abbr} size={24} fallback={t.abbr} /> : null}</span>
              <span className={l.pontuou ? 'font-semibold text-white' : 'text-slate-300'}>
                {l.pontuou && (
                  <span className="mr-2 inline-block rounded px-1.5 text-xs font-bold text-court-950" style={{ background: cor }}>
                    +{l.valor}
                  </span>
                )}
                {l.texto}
              </span>
              <span className={`font-display text-base font-bold tabular-nums ${l.pontuou ? 'text-white' : 'text-slate-500'}`}>
                {l.placarFora}–{l.placarCasa}
              </span>
            </li>
          )
        })}
        {lista.length === 0 && <li className="p-6 text-center text-slate-400">Nenhum lance encontrado.</li>}
      </ol>
      {lista.length > limite && (
        <div className="flex justify-center">
          <button type="button" className="btn-ghost" onClick={() => setLimite((v) => v + POR_VEZ)}>
            Mostrar mais {Math.min(POR_VEZ, lista.length - limite)} lances
          </button>
        </div>
      )}
    </div>
  )
}
