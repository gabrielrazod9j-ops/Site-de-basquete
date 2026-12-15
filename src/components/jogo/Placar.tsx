import { useEffect, useState } from 'react'
import type { EquipeJogo, ResumoJogo } from '../../lib/espnJogo'
import { nomePeriodo } from '../../lib/espnJogo'
import { IconPin, IconTv } from '../Icons'
import { TeamLogo } from '../ui'

function Contagem({ iso }: { iso: string }) {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  const s = Math.max(0, Math.floor((new Date(iso).getTime() - agora) / 1000))
  if (s === 0) return <span>Começando</span>
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = s % 60
  const p = (n: number) => String(n).padStart(2, '0')
  return (
    <span className="tabular-nums">
      {d > 0 && `${d}d `}
      {p(h)}:{p(m)}:{p(ss)}
    </span>
  )
}

function Lado({ t, cor, perdeu, alinhar }: { t: EquipeJogo; cor: string; perdeu: boolean; alinhar: 'esq' | 'dir' }) {
  return (
    <div
      className={`flex min-w-0 flex-1 flex-col items-center gap-2 text-center sm:gap-5 ${
        alinhar === 'dir' ? 'sm:flex-row-reverse sm:text-right' : 'sm:flex-row sm:text-left'
      }`}
    >
      <div className="relative flex-none">
        <span className="absolute inset-0 -z-10 rounded-full blur-2xl" style={{ background: cor, opacity: 0.35 }} aria-hidden="true" />
        <TeamLogo src={t.logo} alt={t.nome} size={64} fallback={t.abbr} />
      </div>
      <div className="min-w-0">
        <p className="hidden truncate text-sm text-slate-400 sm:block">{t.campanha ? `${t.campanha} na temporada` : t.lado === 'home' ? 'Mandante' : 'Visitante'}</p>
        <p className="font-display truncate text-xl font-extrabold uppercase leading-none text-white sm:text-4xl">
          <span className="sm:hidden">{t.abbr}</span>
          <span className="hidden sm:inline">{t.nomeCurto}</span>
        </p>
      </div>
      {t.placar !== undefined && (
        <p
          className={`font-display flex-none text-5xl font-extrabold leading-none tabular-nums sm:text-7xl ${
            alinhar === 'dir' ? 'sm:mr-auto' : 'sm:ml-auto'
          } ${perdeu ? 'text-slate-500' : 'text-white'}`}
        >
          {t.placar}
        </p>
      )}
    </div>
  )
}

export default function Placar({ j, cores }: { j: ResumoJogo; cores: { casa: string; fora: string } }) {
  const fim = j.estado === 'post'
  const aoVivo = j.estado === 'in'
  const periodos = Math.max(4, j.casa.parciais.length, j.fora.parciais.length)
  const data = new Date(j.data)

  return (
    <section className="relative overflow-hidden border-b border-white/[0.07]">
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{ background: `linear-gradient(100deg, ${cores.fora} 0%, transparent 42%, transparent 58%, ${cores.casa} 100%)` }}
        aria-hidden="true"
      />
      <div className="container-page relative py-8 sm:py-12">
        <div className="flex items-center gap-3 sm:gap-8">
          <Lado t={j.fora} cor={cores.fora} perdeu={fim && j.fora.vencedor === false} alinhar="esq" />

          <div className="flex w-24 flex-none flex-col items-center text-center sm:w-40">
            {aoVivo ? (
              <>
                <span className="inline-flex items-center gap-2 rounded-full bg-live/15 px-3 py-1 text-xs font-bold text-live">
                  <span className="h-2 w-2 animate-pulse-live rounded-full bg-live" /> Ao vivo
                </span>
                <p className="font-display mt-2 text-2xl font-bold tabular-nums text-white">{j.relogio}</p>
                <p className="text-xs text-slate-400">{nomePeriodo(j.periodo)}</p>
              </>
            ) : fim ? (
              <>
                <span className="rounded-full bg-white/[0.07] px-3 py-1 text-xs font-bold text-slate-300">Final{j.periodo > 4 ? ` · ${j.periodo - 4} prorr.` : ''}</span>
                <p className="mt-2 text-xs text-slate-500">{data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</p>
              </>
            ) : (
              <>
                <span className="rounded-full bg-ember-500/15 px-3 py-1 text-xs font-bold text-ember-300">
                  {data.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })}
                </span>
                <p className="font-display mt-2 text-3xl font-bold text-white">
                  {data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-xs text-slate-400">
                  <Contagem iso={j.data} />
                </p>
              </>
            )}
          </div>

          <Lado t={j.casa} cor={cores.casa} perdeu={fim && j.casa.vencedor === false} alinhar="dir" />
        </div>

        {(j.casa.parciais.length > 0 || j.fora.parciais.length > 0) && (
          <div className="mx-auto mt-8 max-w-xl overflow-x-auto">
            <table className="w-full text-center text-sm tabular-nums">
              <caption className="sr-only">Pontos por período</caption>
              <thead>
                <tr className="text-xs text-slate-500">
                  <th className="py-1.5 text-left font-semibold">Time</th>
                  {Array.from({ length: periodos }).map((_, i) => (
                    <th key={i} className="px-2 font-semibold">{i < 4 ? `${i + 1}º` : `P${i - 3}`}</th>
                  ))}
                  <th className="px-2 font-semibold text-slate-300">Total</th>
                </tr>
              </thead>
              <tbody>
                {[j.fora, j.casa].map((t, k) => {
                  const outro = k === 0 ? j.casa : j.fora
                  return (
                    <tr key={t.id} className="border-t border-white/[0.06]">
                      <th scope="row" className="py-2 text-left">
                        <span className="inline-flex items-center gap-2 font-display text-base font-bold text-white">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: k === 0 ? cores.fora : cores.casa }} />
                          {t.abbr}
                        </span>
                      </th>
                      {Array.from({ length: periodos }).map((_, i) => {
                        const v = t.parciais[i]
                        const ganhou = v !== undefined && outro.parciais[i] !== undefined && v > outro.parciais[i]
                        return (
                          <td key={i} className={`px-2 ${ganhou ? 'font-bold text-white' : 'text-slate-400'}`}>
                            {v ?? '–'}
                          </td>
                        )
                      })}
                      <td className="px-2 font-display text-lg font-bold text-white">{t.placar ?? '–'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {(j.local || j.transmissao) && (
          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-slate-400">
            {j.local && (
              <span className="inline-flex items-center gap-1.5">
                <IconPin size={14} /> {j.local}
                {j.cidade ? `, ${j.cidade}` : ''}
              </span>
            )}
            {j.transmissao && (
              <span className="inline-flex items-center gap-1.5">
                <IconTv size={14} /> {j.transmissao}
              </span>
            )}
          </p>
        )}
      </div>
    </section>
  )
}
