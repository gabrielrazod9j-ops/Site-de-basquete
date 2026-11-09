import { useState } from 'react'
import { rankingTitulos, type TituloFranquia } from '../../lib/dados'
import { IconChevronDown, IconTrophy } from '../../components/Icons'
import { PageHeader, Reveal, TeamLogo } from '../../components/ui'

const maximo = Math.max(...rankingTitulos.map((t) => t.quantidade))
const total = rankingTitulos.reduce((s, t) => s + t.quantidade, 0)

function Podio({ t, pos }: { t: TituloFranquia; pos: 1 | 2 | 3 }) {
  const estilos = {
    1: { medalha: 'from-gold-300 to-gold-500', altura: 'md:pt-10', glow: 'shadow-[0_0_60px_-15px_rgb(251_201_74/0.5)]', borda: 'border-gold-400/40' },
    2: { medalha: 'from-slate-200 to-slate-400', altura: 'md:mt-10', glow: '', borda: 'border-white/[0.09]' },
    3: { medalha: 'from-amber-600 to-amber-800', altura: 'md:mt-16', glow: '', borda: 'border-white/[0.09]' },
  }[pos]
  return (
    <div
      className={`card relative flex flex-col items-center overflow-hidden px-6 pb-8 pt-8 text-center ${estilos.altura} ${estilos.glow} ${estilos.borda} ${
        pos === 1 ? 'md:order-2' : pos === 2 ? 'md:order-1' : 'md:order-3'
      }`}
    >
      <div className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, transparent, ${t.cor}, transparent)` }} />
      <span className={`grid h-9 w-9 place-items-center rounded-full bg-gradient-to-b ${estilos.medalha} font-display text-xl font-extrabold text-court-950`}>
        {pos}
      </span>
      <div className="mt-5"><TeamLogo src={t.logo} alt={t.time} size={96} fallback={t.sigla} /></div>
      <h3 className="font-display mt-4 text-xl font-bold uppercase tracking-wide text-white">{t.time}</h3>
      <p className="font-display-tight mt-2 text-6xl font-extrabold text-gradient-gold">{t.quantidade}</p>
      <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-slate-500">campeonatos</p>
    </div>
  )
}

function LinhaRanking({ t, pos }: { t: TituloFranquia; pos: number }) {
  const [aberto, setAberto] = useState(false)
  const id = `anos-${t.sigla}`
  return (
    <li className="border-b border-white/[0.06] last:border-0">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-controls={id}
        className="grid w-full grid-cols-[2rem_1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-4 text-left transition hover:bg-white/[0.03] sm:grid-cols-[2.5rem_14rem_1fr_auto_1.5rem] sm:px-6"
      >
        <span className="font-display text-xl font-extrabold text-slate-600">{pos}</span>

        <span className="flex items-center gap-3">
          <TeamLogo src={t.logo} alt="" size={36} fallback={t.sigla} />
          <span>
            <span className="block font-display text-xl font-bold uppercase leading-tight tracking-wide text-white">{t.time}</span>
            <span className="text-[0.65rem] font-bold tracking-[0.18em] text-slate-500">{t.sigla}</span>
          </span>
        </span>

        {/* barra proporcional */}
        <span className="order-last col-span-3 h-2 overflow-hidden rounded-full bg-white/[0.06] sm:order-none sm:col-span-1">
          <span
            className="block h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${(t.quantidade / maximo) * 100}%`, background: `linear-gradient(90deg, ${t.cor}, var(--color-ember-500))` }}
          />
        </span>

        <span className="inline-flex items-center gap-2 justify-self-end font-display-tight text-2xl font-extrabold text-ember-400">
          <IconTrophy size={18} className="text-gold-400" /> {t.quantidade}
        </span>
        <IconChevronDown
          size={18}
          className={`hidden text-slate-500 transition-transform duration-300 sm:block ${aberto ? 'rotate-180 text-ember-400' : ''}`}
        />
      </button>

      <div id={id} className={`grid transition-all duration-500 ${aberto ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="flex flex-wrap gap-2 px-6 pb-6 pt-1 sm:pl-[4.5rem]">
            {t.anos.map((ano) => (
              <span key={ano} className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-bold tabular-nums text-slate-300">
                {ano}
              </span>
            ))}
          </div>
        </div>
      </div>
    </li>
  )
}

export default function Titulos() {
  return (
    <>
      <PageHeader
        eyebrow="Troféu Larry O'Brien"
        title="Maiores"
        highlight="campeões da NBA"
        description="Ranking das franquias que conquistaram o cobiçado Troféu Larry O'Brien. Toque em uma franquia para ver todos os anos de conquista."
      >
        <div className="rounded-2xl border border-white/[0.07] bg-court-950/50 p-6 backdrop-blur">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-slate-500">Títulos das 8 maiores franquias</p>
          <p className="font-display-tight mt-1 text-5xl font-extrabold text-gradient-gold">{total}</p>
        </div>
      </PageHeader>

      <section className="container-page py-14">
        <div className="grid gap-5 md:grid-cols-3">
          <Podio t={rankingTitulos[0]} pos={1} />
          <Podio t={rankingTitulos[1]} pos={2} />
          <Podio t={rankingTitulos[2]} pos={3} />
        </div>

        <Reveal className="mt-14">
          <div className="mb-5 flex items-end justify-between">
            <h2 className="font-display-tight text-3xl font-extrabold text-white">Ranking completo</h2>
            <p className="text-xs text-slate-500">Clique para expandir</p>
          </div>
          <ul className="card overflow-hidden">
            {rankingTitulos.map((t, i) => (
              <LinhaRanking key={t.sigla} t={t} pos={i + 1} />
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  )
}
