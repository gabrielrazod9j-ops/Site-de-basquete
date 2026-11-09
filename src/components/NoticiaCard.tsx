import { useState } from 'react'
import { NOME_LIGA, type Noticia } from '../lib/espn'
import { tempoRelativo } from '../lib/tempo'
import { BallMark, IconExternal } from './Icons'

function Imagem({ n, className }: { n: Noticia; className: string }) {
  const [falhou, setFalhou] = useState(false)
  if (!n.imagem || falhou) {
    return (
      <div className={`${className} grid place-items-center bg-gradient-to-br from-court-700 to-court-850`}>
        <BallMark size={56} className="opacity-60" />
      </div>
    )
  }
  return (
    <img
      src={n.imagem}
      alt=""
      loading="lazy"
      onError={() => setFalhou(true)}
      className={`${className} object-cover transition duration-700 group-hover:scale-105`}
    />
  )
}

export default function NoticiaCard({ n, destaque = false }: { n: Noticia; destaque?: boolean }) {
  return (
    <a
      href={n.link}
      target="_blank"
      rel="noopener noreferrer"
      className={`card card-hover group flex h-full overflow-hidden ${destaque ? 'flex-col lg:flex-row' : 'flex-col'}`}
    >
      <div className={`relative overflow-hidden ${destaque ? 'aspect-[16/9] lg:aspect-auto lg:w-[58%]' : 'aspect-[16/9]'}`}>
        <Imagem n={n} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-court-950/60 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-court-950/75 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ember-300 backdrop-blur">
          {NOME_LIGA[n.liga]}
        </span>
      </div>

      <div className={`flex flex-grow flex-col p-5 ${destaque ? 'lg:justify-center lg:p-9' : ''}`}>
        <p className="text-xs font-semibold text-slate-500">
          {tempoRelativo(n.data)}
          {n.autor ? ` · ${n.autor}` : ''}
        </p>
        <h3
          className={`mt-2 font-display font-bold leading-[1.05] tracking-wide text-white transition group-hover:text-ember-300 ${
            destaque ? 'text-3xl uppercase lg:text-4xl' : 'text-xl uppercase'
          }`}
        >
          {n.titulo}
        </h3>
        {n.resumo && (
          <p className={`mt-3 text-sm leading-relaxed text-slate-400 ${destaque ? 'line-clamp-4' : 'line-clamp-3'}`}>{n.resumo}</p>
        )}
        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-xs font-bold uppercase tracking-widest text-ember-400">
          Ler matéria <IconExternal size={14} className="transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  )
}

export function NoticiaSkeleton() {
  return <div className="skeleton h-[360px]" />
}
