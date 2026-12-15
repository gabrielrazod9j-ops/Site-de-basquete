import { useMemo, useState } from 'react'
import type { BoxTime, EquipeJogo, Lance } from '../../lib/espnJogo'
import { nomePeriodo, pct } from '../../lib/espnJogo'
import { TeamLogo } from '../ui'

/* Meia quadra da NBA em pés × 10 (50 × 47 pés). O aro fica a 5,25 pés da linha de fundo. */
const ARO = { x: 250, y: 52.5 }

function Quadra() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="1" y="1" width="498" height="468" rx="2" />
      <rect x="170" y="1" width="160" height="189" />
      <circle cx="250" cy="190" r="60" />
      <path d="M210 52.5a40 40 0 0 0 80 0" />
      <line x1="220" y1="40" x2="280" y2="40" strokeWidth="3" />
      <circle cx={ARO.x} cy={ARO.y} r="7.5" />
      <path d="M30 1v141.9A237.5 237.5 0 0 0 470 141.9V1" />
      <path d="M190 469a60 60 0 0 1 120 0" />
    </g>
  )
}

export interface FiltroMapa {
  timeId: string
  jogadorId: string
}

function zona(l: Lance) {
  if (l.tentativa === 3) return '3 pontos'
  const d = Math.hypot((l.x ?? 25) - 25, l.y ?? 0)
  return d < 8 ? 'Garrafão' : 'Média distância'
}

export default function MapaArremessos({
  lances,
  times,
  cores,
  box,
  filtro,
  setFiltro,
}: {
  lances: Lance[]
  times: { casa: EquipeJogo; fora: EquipeJogo }
  cores: { casa: string; fora: string }
  box: BoxTime[]
  filtro: FiltroMapa
  setFiltro: (f: FiltroMapa) => void
}) {
  const [resultado, setResultado] = useState<'todos' | 'cestas' | 'erros'>('todos')
  const [periodo, setPeriodo] = useState(0)
  const [foco, setFoco] = useState<Lance | null>(null)

  const arremessos = useMemo(
    () => lances.filter((l) => l.arremesso && l.tentativa >= 2 && l.x !== undefined && l.y !== undefined && l.y <= 47),
    [lances],
  )
  const periodos = useMemo(() => [...new Set(arremessos.map((l) => l.periodo))].sort((a, b) => a - b), [arremessos])
  const jogadores = box.find((b) => b.timeId === filtro.timeId)?.jogadores.filter((j) => j.fga > 0) ?? []

  const visiveis = arremessos.filter(
    (l) =>
      l.timeId === filtro.timeId &&
      (!filtro.jogadorId || l.jogadorId === filtro.jogadorId) &&
      (!periodo || l.periodo === periodo) &&
      (resultado === 'todos' || (resultado === 'cestas') === l.pontuou),
  )
  const cor = filtro.timeId === times.casa.id ? cores.casa : cores.fora

  const zonas = ['Garrafão', 'Média distância', '3 pontos'].map((z) => {
    const daZona = visiveis.filter((l) => zona(l) === z)
    const feitos = daZona.filter((l) => l.pontuou).length
    return { z, feitos, tentados: daZona.length }
  })

  if (arremessos.length === 0) {
    return <p className="card p-8 text-center text-slate-400">A ESPN ainda não publicou as posições dos arremessos deste jogo.</p>
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <figure className="card relative overflow-hidden p-3 sm:p-5">
        <svg viewBox="0 0 500 470" className="mx-auto max-h-[72vh] w-full text-white/25" role="img" aria-label={`Mapa com ${visiveis.length} arremessos`}>
          <defs>
            <linearGradient id="piso" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c58b4f" stopOpacity="0.16" />
              <stop offset="1" stopColor="#c58b4f" stopOpacity="0.04" />
            </linearGradient>
          </defs>
          <rect width="500" height="470" fill="url(#piso)" />
          <Quadra />
          {visiveis.map((l) => {
            const cx = (l.x ?? 25) * 10
            const cy = ARO.y + (l.y ?? 0) * 10
            const ativo = foco?.id === l.id
            return l.pontuou ? (
              <circle
                key={l.id}
                cx={cx}
                cy={cy}
                r={ativo ? 11 : 7}
                fill={cor}
                stroke="#0b1020"
                strokeWidth="1.5"
                className="cursor-pointer transition-all"
                onMouseEnter={() => setFoco(l)}
                onClick={() => setFoco(l)}
              />
            ) : (
              <g key={l.id} className="cursor-pointer" onMouseEnter={() => setFoco(l)} onClick={() => setFoco(l)}>
                <circle cx={cx} cy={cy} r="9" fill="transparent" />
                <path
                  d={`M${cx - 5} ${cy - 5}l10 10m0 -10l-10 10`}
                  stroke={ativo ? '#fff' : '#94a3b8'}
                  strokeWidth={ativo ? 3 : 2}
                  strokeLinecap="round"
                  opacity="0.8"
                />
              </g>
            )
          })}
        </svg>
        <figcaption className="mt-3 min-h-[2.5rem] text-sm text-slate-300" aria-live="polite">
          {foco ? (
            <>
              <span className="text-slate-500">
                {nomePeriodo(foco.periodo)} · {foco.relogio} ·{' '}
              </span>
              {foco.texto}
            </>
          ) : (
            <span className="text-slate-500">Passe o mouse ou toque num arremesso para ver o lance. Círculo = cesta, X = erro.</span>
          )}
        </figcaption>
      </figure>

      <div className="space-y-5">
        <div className="flex gap-2">
          {[times.fora, times.casa].map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={filtro.timeId === t.id}
              onClick={() => setFiltro({ timeId: t.id, jogadorId: '' })}
              className="chip flex-1 justify-center !py-2"
            >
              <TeamLogo src={t.logo} alt="" size={20} fallback={t.abbr} /> {t.abbr}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="text-xs text-slate-500">Jogador</span>
          <select
            value={filtro.jogadorId}
            onChange={(e) => setFiltro({ ...filtro, jogadorId: e.target.value })}
            className="mt-1 w-full rounded-xl border border-white/10 bg-court-850 px-3 py-2.5 text-sm text-white focus:border-ember-500/70 focus:outline-none"
          >
            <option value="">Todos os jogadores</option>
            {jogadores.map((j) => (
              <option key={j.id} value={j.id}>
                {j.nome} ({j.fgm}/{j.fga})
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Resultado">
          {(
            [
              ['todos', 'Todos'],
              ['cestas', 'Cestas'],
              ['erros', 'Erros'],
            ] as const
          ).map(([id, r]) => (
            <button key={id} type="button" className="chip" aria-pressed={resultado === id} onClick={() => setResultado(id)}>
              {r}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Período">
          <button type="button" className="chip" aria-pressed={periodo === 0} onClick={() => setPeriodo(0)}>
            Jogo todo
          </button>
          {periodos.map((p) => (
            <button key={p} type="button" className="chip" aria-pressed={periodo === p} onClick={() => setPeriodo(p)}>
              {nomePeriodo(p)}
            </button>
          ))}
        </div>

        <dl className="card divide-y divide-white/[0.06]">
          {zonas.map(({ z, feitos, tentados }) => (
            <div key={z} className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="text-sm text-slate-300">{z}</dt>
              <dd className="text-right">
                <span className="font-display text-xl font-bold tabular-nums text-white">
                  {feitos}/{tentados}
                </span>
                <span className="ml-2 text-xs tabular-nums text-slate-500">{tentados ? `${pct(feitos, tentados).toFixed(0)}%` : '–'}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-slate-500">Lances livres não aparecem no mapa.</p>
      </div>
    </div>
  )
}
