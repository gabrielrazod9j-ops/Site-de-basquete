import { useState } from 'react'
import { useFavorito } from '../../hooks/useFavorito'
import { useFetch } from '../../hooks/useFetch'
import { fetchStandings, type StandingRow } from '../../lib/espn'
import { IconHeart, IconTable } from '../../components/Icons'
import { EmptyState, ErrorState, PageHeader, TeamLogo } from '../../components/ui'

function zona(seed: number) {
  if (seed <= 6) return { cor: 'bg-win', rotulo: 'Playoffs' }
  if (seed <= 10) return { cor: 'bg-gold-400', rotulo: 'Play-in' }
  return { cor: 'bg-transparent', rotulo: '' }
}

function Linha({ r }: { r: StandingRow }) {
  const { favorito, ehFavorito } = useFavorito()
  const meu = ehFavorito({ abbr: r.team.abbr, id: r.team.id })
  const z = zona(r.seed)
  const subindo = r.streak.startsWith('W')
  return (
    <tr
      className={`group border-b border-white/[0.05] transition hover:bg-white/[0.04] ${meu ? 'relative' : ''}`}
      style={
        meu && favorito
          ? {
              backgroundImage: `linear-gradient(90deg, ${favorito.color}38, ${favorito.color}0d 45%, transparent)`,
              boxShadow: `inset 0 1px 0 ${favorito.color}55, inset 0 -1px 0 ${favorito.color}55, 0 0 24px -6px ${favorito.color}88`,
            }
          : undefined
      }
      aria-label={meu ? 'Seu time do coração' : undefined}
    >
      <td className="relative py-3 pl-5 pr-2 font-display text-xl font-bold text-slate-500">
        <span className={`absolute inset-y-2 left-0 w-1 rounded-r-full ${z.cor}`} title={z.rotulo} />
        {r.seed}
      </td>
      <td className="py-3 pr-4">
        <div className="flex items-center gap-3">
          <TeamLogo src={r.team.logo} alt="" size={32} fallback={r.team.abbr} />
          {meu && <IconHeart size={14} className="-mr-1 flex-none text-ember-400" />}
          <span className="font-semibold text-white">
            <span className="hidden sm:inline">{r.team.name}</span>
            <span className="font-display text-lg font-bold uppercase tracking-wide sm:hidden">{r.team.abbr}</span>
          </span>
        </div>
      </td>
      <td className="px-2 text-center font-bold tabular-nums text-white">{r.wins}</td>
      <td className="px-2 text-center tabular-nums text-slate-400">{r.losses}</td>
      <td className="px-2 text-center tabular-nums text-slate-300">{r.pct.toFixed(3).replace(/^0/, '')}</td>
      <td className="hidden px-2 text-center tabular-nums text-slate-400 md:table-cell">{r.gb}</td>
      <td className="hidden px-2 text-center tabular-nums text-slate-400 lg:table-cell">{r.ppg?.toFixed(1) ?? '–'}</td>
      <td className="hidden px-2 text-center tabular-nums text-slate-400 lg:table-cell">{r.oppg?.toFixed(1) ?? '–'}</td>
      <td
        className={`hidden px-2 text-center font-semibold tabular-nums lg:table-cell ${
          r.diff === null ? 'text-slate-500' : r.diff >= 0 ? 'text-win' : 'text-live'
        }`}
      >
        {r.diff === null ? '–' : `${r.diff > 0 ? '+' : ''}${r.diff.toFixed(1)}`}
      </td>
      <td className="py-3 pl-2 pr-5 text-right">
        <span
          className={`inline-block min-w-[2.6rem] rounded-md px-2 py-1 text-center text-xs font-bold ${
            subindo ? 'bg-win/15 text-win' : 'bg-live/15 text-live'
          }`}
        >
          {r.streak}
        </span>
      </td>
    </tr>
  )
}

function Confronto({ a, b, rotuloB }: { a?: StandingRow; b?: StandingRow; rotuloB?: string }) {
  const { ehFavorito } = useFavorito()
  const linha = (r?: StandingRow, rotulo?: string) => (
    <div className={`flex items-center gap-3 px-4 py-3 ${r && ehFavorito({ abbr: r.team.abbr, id: r.team.id }) ? 'bg-ember-500/10' : ''}`}>
      <span className="font-display w-5 text-center text-lg font-bold text-slate-500">{r?.seed ?? '–'}</span>
      {r ? <TeamLogo src={r.team.logo} alt="" size={28} fallback={r.team.abbr} /> : <span className="h-7 w-7 rounded-full bg-white/5" />}
      <span className="flex-1 truncate font-semibold text-white">{rotulo ?? r?.team.name ?? 'A definir'}</span>
      {r && (
        <span className="text-xs tabular-nums text-slate-400">
          {r.wins}-{r.losses}
        </span>
      )}
    </div>
  )
  return (
    <div className="card divide-y divide-white/[0.06] overflow-hidden">
      {linha(a)}
      {linha(b, rotuloB)}
    </div>
  )
}

/** Projeção do chaveamento: "se a temporada acabasse hoje". */
function Chaveamento({ rows }: { rows: StandingRow[] }) {
  const s = (n: number) => rows.find((r) => r.seed === n)
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
      <div>
        <h3 className="font-display text-xl font-bold uppercase text-white">Play-in</h3>
        <p className="mt-1 text-sm text-slate-400">Quem vence 7º × 8º fica com a 7ª vaga. A 8ª sai do perdedor desse jogo contra o vencedor de 9º × 10º.</p>
        <div className="mt-4 space-y-3">
          <Confronto a={s(7)} b={s(8)} />
          <Confronto a={s(9)} b={s(10)} />
        </div>
      </div>
      <div>
        <h3 className="font-display text-xl font-bold uppercase text-white">Primeira rodada</h3>
        <p className="mt-1 text-sm text-slate-400">Séries melhor de 7. O time de melhor campanha joga mais vezes em casa.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Confronto a={s(1)} b={undefined} rotuloB="Vencedor da vaga 8 (play-in)" />
          <Confronto a={s(4)} b={s(5)} />
          <Confronto a={s(3)} b={s(6)} />
          <Confronto a={s(2)} b={undefined} rotuloB="Vencedor da vaga 7 (play-in)" />
        </div>
      </div>
    </div>
  )
}

export default function Classificacao() {
  const { data, loading, error, refetch } = useFetch(fetchStandings, [])
  const [ativa, setAtiva] = useState(0)
  const [vista, setVista] = useState<'tabela' | 'chave'>('tabela')
  const conf = data?.[ativa]

  return (
    <>
      <PageHeader
        eyebrow="Temporada regular"
        title="Tabela de"
        highlight="classificação"
        description="Leste e Oeste lado a lado: vitórias, derrotas, aproveitamento, sequência atual e saldo de pontos por jogo."
      >
        {data && (
          <div className="flex gap-2 rounded-2xl border border-white/[0.08] bg-court-950/60 p-1.5 backdrop-blur" role="tablist" aria-label="Conferência">
            {data.map((c, i) => (
              <button
                key={c.name}
                role="tab"
                type="button"
                aria-selected={ativa === i}
                onClick={() => setAtiva(i)}
                className={`flex-1 rounded-xl px-5 py-3 font-display text-lg font-bold uppercase tracking-widest transition ${
                  ativa === i ? 'bg-gradient-to-b from-ember-400 to-ember-600 text-court-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {c.name === 'Eastern' ? 'Leste' : c.name === 'Western' ? 'Oeste' : c.name}
              </button>
            ))}
          </div>
        )}
      </PageHeader>

      <section className="container-page py-12">
        {error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : loading ? (
          <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="skeleton h-14" />
            ))}
          </div>
        ) : !conf || conf.rows.length === 0 ? (
          <EmptyState icon={<IconTable size={26} />} title="Classificação indisponível" description="Os dados desta temporada ainda não foram publicados." />
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Visualização">
              <button type="button" className="chip" aria-pressed={vista === 'tabela'} onClick={() => setVista('tabela')}>
                Tabela
              </button>
              <button type="button" className="chip" aria-pressed={vista === 'chave'} onClick={() => setVista('chave')}>
                Chaveamento se acabasse hoje
              </button>
            </div>
            {vista === 'chave' ? (
              <Chaveamento rows={conf.rows} />
            ) : (
            <>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] border-collapse text-sm">
                  <thead className="sticky top-0 z-10">
                    <tr className="border-b border-white/[0.08] bg-court-950/70 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-500">
                      <th className="py-4 pl-5 pr-2 text-left">#</th>
                      <th className="py-4 text-left">Time</th>
                      <th className="px-2 text-center">V</th>
                      <th className="px-2 text-center">D</th>
                      <th className="px-2 text-center">PCT</th>
                      <th className="hidden px-2 text-center md:table-cell">GB</th>
                      <th className="hidden px-2 text-center lg:table-cell">PPJ</th>
                      <th className="hidden px-2 text-center lg:table-cell">PSJ</th>
                      <th className="hidden px-2 text-center lg:table-cell">DIF</th>
                      <th className="py-4 pl-2 pr-5 text-right">Seq.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {conf.rows.map((r) => (
                      <Linha key={r.team.id} r={r} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-2"><span className="h-3 w-1 rounded-full bg-win" /> Playoffs (1º–6º)</span>
              <span className="inline-flex items-center gap-2"><span className="h-3 w-1 rounded-full bg-gold-400" /> Play-in (7º–10º)</span>
              <span>V vitórias · D derrotas · PCT aproveitamento · GB jogos atrás · PPJ pontos feitos/jogo · PSJ pontos sofridos/jogo · DIF saldo</span>
            </div>
            </>
            )}
          </>
        )}
      </section>
    </>
  )
}
