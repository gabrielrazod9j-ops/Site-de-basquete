import { useState } from 'react'
import type { ResumoJogo } from '../../lib/espnJogo'
import { DistribuicaoPontos } from './BoxScore'

const NOMES_CATEGORIA: Record<string, string> = {
  points: 'Pontos',
  rebounds: 'Rebotes',
  assists: 'Assistências',
  pointsPerGame: 'Pontos por jogo',
  reboundsPerGame: 'Rebotes por jogo',
  assistsPerGame: 'Assistências por jogo',
}

/** estatísticas de time exibidas na comparação. `menor` = quanto menos, melhor. */
const COMPARAR: Array<{ chave: string; rotulo: string; pctg?: boolean; menor?: boolean }> = [
  { chave: 'fieldGoalPct', rotulo: 'Aproveitamento nos arremessos', pctg: true },
  { chave: 'threePointFieldGoalPct', rotulo: 'Bolas de 3', pctg: true },
  { chave: 'freeThrowPct', rotulo: 'Lances livres', pctg: true },
  { chave: 'totalRebounds', rotulo: 'Rebotes' },
  { chave: 'offensiveRebounds', rotulo: 'Rebotes ofensivos' },
  { chave: 'assists', rotulo: 'Assistências' },
  { chave: 'steals', rotulo: 'Roubos de bola' },
  { chave: 'blocks', rotulo: 'Tocos' },
  { chave: 'totalTurnovers', rotulo: 'Erros (turnovers)', menor: true },
  { chave: 'pointsInPaint', rotulo: 'Pontos no garrafão' },
  { chave: 'fastBreakPoints', rotulo: 'Pontos de contra-ataque' },
  { chave: 'turnoverPoints', rotulo: 'Pontos após erros do rival' },
  { chave: 'largestLead', rotulo: 'Maior vantagem' },
  { chave: 'fouls', rotulo: 'Faltas', menor: true },
]

function FotoLider({ src, nome }: { src?: string; nome: string }) {
  const [erro, setErro] = useState(false)
  if (!src || erro)
    return <span className="grid h-14 w-14 flex-none place-items-center rounded-full bg-court-700 text-sm font-bold text-slate-300">{nome.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
  return <img src={src} alt="" loading="lazy" onError={() => setErro(true)} className="h-14 w-14 flex-none rounded-full bg-court-700 object-cover object-top" />
}

export default function Resumo({ j, cores }: { j: ResumoJogo; cores: { casa: string; fora: string } }) {
  const categorias = [...new Set(j.lideres.map((l) => l.categoria))].filter((c) => NOMES_CATEGORIA[c]).slice(0, 3)
  const estC = j.estatTimes[j.casa.id] ?? []
  const estF = j.estatTimes[j.fora.id] ?? []
  const linhas = COMPARAR.map((c) => ({
    ...c,
    casa: estC.find((e) => e.chave === c.chave),
    fora: estF.find((e) => e.chave === c.chave),
  })).filter((l) => l.casa?.numero != null && l.fora?.numero != null)

  const boxCasa = j.box.find((b) => b.timeId === j.casa.id)
  const boxFora = j.box.find((b) => b.timeId === j.fora.id)

  return (
    <div className="space-y-8">
      {categorias.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold uppercase text-white">{j.estado === 'pre' ? 'Destaques da temporada' : 'Destaques da partida'}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {categorias.map((cat) => {
              const f = j.lideres.find((l) => l.categoria === cat && l.timeId === j.fora.id)
              const c = j.lideres.find((l) => l.categoria === cat && l.timeId === j.casa.id)
              return (
                <div key={cat} className="card p-4">
                  <p className="text-sm text-slate-400">{NOMES_CATEGORIA[cat]}</p>
                  <div className="mt-3 space-y-3">
                    {[
                      { l: f, cor: cores.fora },
                      { l: c, cor: cores.casa },
                    ].map(({ l, cor }, i) =>
                      l ? (
                        <div key={i} className="flex items-center gap-3">
                          <span className="rounded-full p-0.5" style={{ background: cor }}>
                            <FotoLider src={l.atleta.foto} nome={l.atleta.nome} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-white">{l.atleta.nome}</p>
                            <p className="truncate text-xs text-slate-400">{l.valor}</p>
                          </div>
                        </div>
                      ) : null,
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {linhas.length > 0 && (
        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className="font-display text-xl font-bold uppercase" style={{ color: cores.fora }}>{j.fora.abbr}</span>
            <h2 className="font-display text-xl font-bold uppercase text-white">Comparação</h2>
            <span className="font-display text-xl font-bold uppercase" style={{ color: cores.casa }}>{j.casa.abbr}</span>
          </div>
          <dl className="mt-5 space-y-4">
            {linhas.map((l) => {
              const a = l.fora!.numero!
              const b = l.casa!.numero!
              const tot = a + b || 1
              const melhorF = l.menor ? a < b : a > b
              const melhorC = l.menor ? b < a : b > a
              return (
                <div key={l.chave}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className={`tabular-nums ${melhorF ? 'font-bold text-white' : 'text-slate-400'}`}>{l.fora!.valor}{l.pctg ? '%' : ''}</span>
                    <dt className="text-center text-xs text-slate-400">{l.rotulo}</dt>
                    <span className={`tabular-nums ${melhorC ? 'font-bold text-white' : 'text-slate-400'}`}>{l.casa!.valor}{l.pctg ? '%' : ''}</span>
                  </div>
                  <dd className="mt-1.5 flex h-2 gap-1">
                    <span className="flex flex-1 justify-end overflow-hidden rounded-l-full bg-white/[0.05]">
                      <span className="h-full rounded-l-full" style={{ width: `${(a / tot) * 100}%`, background: cores.fora, opacity: melhorF ? 1 : 0.45 }} />
                    </span>
                    <span className="flex flex-1 overflow-hidden rounded-r-full bg-white/[0.05]">
                      <span className="h-full rounded-r-full" style={{ width: `${(b / tot) * 100}%`, background: cores.casa, opacity: melhorC ? 1 : 0.45 }} />
                    </span>
                  </dd>
                </div>
              )
            })}
          </dl>
        </section>
      )}

      {boxCasa && boxFora && (boxCasa.totais.pts > 0 || boxFora.totais.pts > 0) && (
        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold uppercase text-white">Quem fez os pontos</h2>
          <div className="mt-6 grid gap-10 md:grid-cols-2">
            <DistribuicaoPontos box={boxFora} cor={cores.fora} time={j.fora} />
            <DistribuicaoPontos box={boxCasa} cor={cores.casa} time={j.casa} />
          </div>
        </section>
      )}

      {(j.publico || j.arbitros.length > 0 || j.serie) && (
        <section className="grid gap-4 sm:grid-cols-3">
          {j.serie && (
            <div className="card p-4">
              <p className="text-xs text-slate-500">Confronto na temporada</p>
              <p className="mt-1 font-semibold text-white">{j.serie}</p>
            </div>
          )}
          {j.publico ? (
            <div className="card p-4">
              <p className="text-xs text-slate-500">Público</p>
              <p className="font-display mt-1 text-2xl font-bold tabular-nums text-white">{j.publico.toLocaleString('pt-BR')}</p>
            </div>
          ) : null}
          {j.arbitros.length > 0 && (
            <div className="card p-4">
              <p className="text-xs text-slate-500">Arbitragem</p>
              <p className="mt-1 text-sm text-slate-200">{j.arbitros.join(', ')}</p>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
