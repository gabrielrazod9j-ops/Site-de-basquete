import { useMemo, useRef, useState } from 'react'
import type { EquipeJogo, Lance, PontoProb } from '../../lib/espnJogo'
import { corridas, fluxoDoJogo, nomePeriodo } from '../../lib/espnJogo'

const W = 800
const H = 240
const PAD = { l: 8, r: 8, t: 14, b: 26 }

function rotuloTempo(s: number) {
  const periodo = s < 2880 ? Math.floor(s / 720) + 1 : 5 + Math.floor((s - 2880) / 300)
  const ini = periodo <= 4 ? (periodo - 1) * 720 : 2880 + (periodo - 5) * 300
  const dur = periodo <= 4 ? 720 : 300
  const resta = Math.max(0, dur - (s - ini))
  return `${nomePeriodo(periodo)} ${Math.floor(resta / 60)}:${String(Math.floor(resta % 60)).padStart(2, '0')}`
}

/** Gráfico da vantagem no placar ao longo do jogo (acima da linha = mandante na frente). */
export default function GraficoFluxo({
  lances,
  times,
  cores,
  probabilidade,
}: {
  lances: Lance[]
  times: { casa: EquipeJogo; fora: EquipeJogo }
  cores: { casa: string; fora: string }
  probabilidade: PontoProb[]
}) {
  const [modo, setModo] = useState<'placar' | 'prob'>('placar')
  const [hover, setHover] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const f = useMemo(() => fluxoDoJogo(lances), [lances])
  const runs = useMemo(() => corridas(lances), [lances])

  const maxAbs = Math.max(8, f.maxCasa, f.maxFora)
  const x = (s: number) => PAD.l + (s / f.fim) * (W - PAD.l - PAD.r)
  const yDif = (d: number) => PAD.t + ((maxAbs - d) / (2 * maxAbs)) * (H - PAD.t - PAD.b)
  const yProb = (p: number) => PAD.t + (1 - p) * (H - PAD.t - PAD.b)
  const meio = (H - PAD.b + PAD.t) / 2

  const temProb = probabilidade.length > 10
  const serie: Array<{ s: number; v: number }> =
    modo === 'prob' && temProb ? probabilidade.map((p) => ({ s: p.segundos, v: p.casa })) : f.pontos.map((p) => ({ s: p.s, v: p.dif }))
  const y = modo === 'prob' && temProb ? yProb : yDif

  // linha em degraus (o placar só muda quando alguém pontua)
  let d = ''
  serie.forEach((p, i) => {
    if (i === 0) d += `M${x(p.s)} ${y(p.v)}`
    else d += `H${x(p.s)}V${y(p.v)}`
  })
  d += `H${x(f.fim)}`
  const area = `${d}V${meio}H${x(0)}Z`

  const periodos = f.fim > 2880 ? 4 + Math.ceil((f.fim - 2880) / 300) : 4
  const divisorias = Array.from({ length: periodos - 1 }, (_, i) => (i < 3 ? (i + 1) * 720 : 2880 + (i - 3) * 300))

  const ponto = hover !== null ? serie.reduce((a, b) => (Math.abs(b.s - hover) < Math.abs(a.s - hover) ? b : a), serie[0]) : null
  const lancePonto = ponto ? [...lances].reverse().find((l) => l.segundos <= ponto.s && l.pontuou) : undefined

  function mover(e: React.PointerEvent) {
    const r = svgRef.current?.getBoundingClientRect()
    if (!r) return
    const px = ((e.clientX - r.left) / r.width) * W
    setHover(Math.max(0, Math.min(f.fim, ((px - PAD.l) / (W - PAD.l - PAD.r)) * f.fim)))
  }

  if (f.pontos.length < 3) return <p className="card p-8 text-center text-slate-400">O gráfico aparece assim que o jogo começar.</p>

  const nomeTime = (id: string) => (id === times.casa.id ? times.casa.nomeCurto : times.fora.nomeCurto)

  return (
    <div className="space-y-6">
      <div className="card p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-2 text-slate-300">
              <span className="h-3 w-3 rounded-sm" style={{ background: cores.casa }} /> {times.casa.nomeCurto} na frente
            </span>
            <span className="inline-flex items-center gap-2 text-slate-300">
              <span className="h-3 w-3 rounded-sm" style={{ background: cores.fora }} /> {times.fora.nomeCurto} na frente
            </span>
          </div>
          {temProb && (
            <div className="flex gap-2" role="group" aria-label="Tipo de gráfico">
              <button type="button" className="chip" aria-pressed={modo === 'placar'} onClick={() => setModo('placar')}>
                Vantagem no placar
              </button>
              <button type="button" className="chip" aria-pressed={modo === 'prob'} onClick={() => setModo('prob')}>
                Chance de vitória
              </button>
            </div>
          )}
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none select-none"
          onPointerMove={mover}
          onPointerDown={mover}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label="Evolução da vantagem no placar ao longo do jogo"
        >
          <defs>
            <clipPath id="acima">
              <rect x="0" y="0" width={W} height={meio} />
            </clipPath>
            <clipPath id="abaixo">
              <rect x="0" y={meio} width={W} height={H} />
            </clipPath>
          </defs>
          {divisorias.map((s) => (
            <line key={s} x1={x(s)} x2={x(s)} y1={PAD.t} y2={H - PAD.b} stroke="rgb(255 255 255 / 0.08)" strokeDasharray="3 4" />
          ))}
          {Array.from({ length: periodos }).map((_, i) => {
            const ini = i < 4 ? i * 720 : 2880 + (i - 4) * 300
            const fim = i < 4 ? ini + 720 : ini + 300
            return (
              <text key={i} x={(x(ini) + x(fim)) / 2} y={H - 8} textAnchor="middle" className="fill-slate-500 text-[11px]">
                {i < 4 ? `${i + 1}º Q` : `P${i - 3}`}
              </text>
            )
          })}
          <line x1={PAD.l} x2={W - PAD.r} y1={meio} y2={meio} stroke="rgb(255 255 255 / 0.25)" />
          {modo === 'placar' || !temProb ? (
            <>
              <text x={PAD.l + 4} y={yDif(maxAbs) + 4} className="fill-slate-500 text-[11px]">{times.casa.abbr} +{maxAbs}</text>
              <text x={PAD.l + 4} y={yDif(-maxAbs) + 4} className="fill-slate-500 text-[11px]">{times.fora.abbr} +{maxAbs}</text>
            </>
          ) : (
            <>
              <text x={PAD.l + 4} y={yProb(1) + 4} className="fill-slate-500 text-[11px]">{times.casa.abbr} 100%</text>
              <text x={PAD.l + 4} y={yProb(0) + 4} className="fill-slate-500 text-[11px]">{times.fora.abbr} 100%</text>
            </>
          )}
          <path d={area} fill={cores.casa} opacity="0.3" clipPath="url(#acima)" />
          <path d={area} fill={cores.fora} opacity="0.3" clipPath="url(#abaixo)" />
          <path d={d} fill="none" stroke={cores.casa} strokeWidth="2" clipPath="url(#acima)" />
          <path d={d} fill="none" stroke={cores.fora} strokeWidth="2" clipPath="url(#abaixo)" />
          {ponto && (
            <>
              <line x1={x(ponto.s)} x2={x(ponto.s)} y1={PAD.t} y2={H - PAD.b} stroke="#fff" strokeOpacity="0.5" />
              <circle cx={x(ponto.s)} cy={y(ponto.v)} r="5" fill="#fff" />
            </>
          )}
        </svg>
        <p className="mt-2 min-h-[2.5rem] text-sm text-slate-300" aria-live="polite">
          {ponto && lancePonto ? (
            <>
              <strong className="tabular-nums text-white">
                {times.fora.abbr} {lancePonto.placarFora} × {lancePonto.placarCasa} {times.casa.abbr}
              </strong>
              <span className="text-slate-500"> · {rotuloTempo(ponto.s)}</span>
              {modo === 'prob' && temProb && <span className="text-slate-500"> · {times.casa.abbr} {(ponto.v * 100).toFixed(0)}%</span>}
              <span className="block truncate text-slate-400">{lancePonto.texto}</span>
            </>
          ) : (
            <span className="text-slate-500">Passe o mouse ou arraste o dedo no gráfico para ver o placar em cada momento.</span>
          )}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { r: 'Viradas', v: f.viradas },
          { r: 'Empates', v: f.empates },
          { r: `Maior vantagem ${times.fora.abbr}`, v: f.maxFora },
          { r: `Maior vantagem ${times.casa.abbr}`, v: f.maxCasa },
        ].map((x) => (
          <div key={x.r} className="card px-4 py-3">
            <dt className="text-xs text-slate-500">{x.r}</dt>
            <dd className="font-display text-3xl font-bold tabular-nums text-white">{x.v}</dd>
          </div>
        ))}
      </dl>

      {runs.length > 0 && (
        <div className="card p-5">
          <h3 className="font-display text-lg font-bold uppercase text-white">Maiores sequências sem resposta</h3>
          <ul className="mt-3 space-y-2">
            {runs.map((r, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ background: r.timeId === times.casa.id ? cores.casa : cores.fora }} />
                <span className="font-display text-xl font-bold tabular-nums text-white">{r.pontos}–0</span>
                <span className="text-slate-300">{nomeTime(r.timeId)}</span>
                <span className="ml-auto text-xs text-slate-500">
                  a partir de {nomePeriodo(r.periodo)} {r.relogio}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
