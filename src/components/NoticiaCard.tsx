import { useState } from 'react'
import { NOME_LIGA, type Noticia } from '../lib/espn'
import { tempoRelativo } from '../lib/tempo'
import { BallMark, IconBookmark, IconShare } from './Icons'

function Imagem({ n, className }: { n: Noticia; className: string }) {
  const [falhou, setFalhou] = useState(false)
  if (!n.imagem || falhou) {
    return (
      <div className={`${className} court-bg grid place-items-center bg-court-800`}>
        <BallMark size={48} className="opacity-50" />
      </div>
    )
  }
  return (
    <img
      src={n.imagem}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFalhou(true)}
      className={`${className} object-cover transition duration-700 group-hover:scale-[1.03]`}
    />
  )
}

export interface AcoesNoticia {
  salva?: boolean
  lida?: boolean
  onSalvar?: () => void
  onAbrir?: () => void
}

function Selo({ n }: { n: Noticia }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
      <span className="font-semibold text-maple-300">{n.liga ? `${n.fonte} · ${NOME_LIGA[n.liga]}` : n.fonte}</span>
      {n.idioma === 'en' && <span className="rounded border border-white/15 px-1 text-[0.6rem] font-bold text-slate-400" title="Matéria em inglês">EN</span>}
      <span aria-hidden="true">·</span>
      <time dateTime={n.data}>{tempoRelativo(n.data)}</time>
    </span>
  )
}

function Acoes({ n, salva, onSalvar }: { n: Noticia; salva?: boolean; onSalvar?: () => void }) {
  const [copiado, setCopiado] = useState(false)
  async function compartilhar() {
    try {
      if (navigator.share) await navigator.share({ title: n.titulo, url: n.link })
      else {
        await navigator.clipboard.writeText(n.link)
        setCopiado(true)
        window.setTimeout(() => setCopiado(false), 1600)
      }
    } catch {
      /* cancelado */
    }
  }
  return (
    <div className="relative z-10 flex items-center gap-1">
      {onSalvar && (
        <button
          type="button"
          onClick={onSalvar}
          aria-pressed={!!salva}
          aria-label={salva ? 'Remover dos salvos' : 'Salvar para ler depois'}
          title={salva ? 'Salva' : 'Salvar para ler depois'}
          className={`grid h-9 w-9 place-items-center rounded-full transition hover:bg-white/10 ${salva ? 'text-gold-400' : 'text-slate-400 hover:text-white'}`}
        >
          <IconBookmark size={17} className={salva ? 'fill-current' : ''} />
        </button>
      )}
      <button
        type="button"
        onClick={compartilhar}
        aria-label="Compartilhar notícia"
        title={copiado ? 'Link copiado' : 'Compartilhar'}
        className="grid h-9 w-9 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
      >
        <IconShare size={17} />
      </button>
      {copiado && <span className="text-xs text-win">Copiado</span>}
    </div>
  )
}

/** Card de notícia. `variante`: destaque (manchete), grade (padrão) ou lista (compacto). */
export default function NoticiaCard({
  n,
  variante = 'grade',
  salva,
  lida,
  onSalvar,
  onAbrir,
}: { n: Noticia; variante?: 'destaque' | 'grade' | 'lista' } & AcoesNoticia) {
  const link = (
    <a
      href={n.link}
      target="_blank"
      rel="noopener noreferrer"
      referrerPolicy="no-referrer"
      onClick={onAbrir}
      onAuxClick={onAbrir}
      className="link-card focus-visible:outline-none"
    >
      {n.titulo}
    </a>
  )

  if (variante === 'lista') {
    return (
      <article className={`group relative flex gap-4 rounded-2xl p-3 transition hover:bg-white/[0.04] focus-within:bg-white/[0.04] ${lida ? 'opacity-60' : ''}`}>
        <div className="relative aspect-[4/3] w-28 flex-none overflow-hidden rounded-xl sm:w-36">
          <Imagem n={n} className="h-full w-full" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <Selo n={n} />
          <h3 className="mt-1 line-clamp-3 font-semibold leading-snug text-white group-hover:text-ember-200">{link}</h3>
          <div className="mt-auto flex justify-end pt-1">
            <Acoes n={n} salva={salva} onSalvar={onSalvar} />
          </div>
        </div>
      </article>
    )
  }

  const destaque = variante === 'destaque'
  return (
    <article
      className={`card group relative flex h-full overflow-hidden transition hover:border-white/[0.16] focus-within:border-ember-500/60 ${
        destaque ? 'flex-col' : 'flex-col'
      } ${lida ? 'opacity-70' : ''}`}
    >
      <div className={`relative overflow-hidden ${destaque ? 'aspect-[16/9]' : 'aspect-[16/9]'}`}>
        <Imagem n={n} className="h-full w-full" />
        {destaque && <div className="absolute inset-0 bg-gradient-to-t from-court-850 via-court-850/20 to-transparent" />}
      </div>
      <div className={`flex flex-grow flex-col ${destaque ? '-mt-24 p-6 sm:p-8' : 'p-5'} relative`}>
        <Selo n={n} />
        <h3
          className={`mt-2 text-white transition group-hover:text-ember-200 ${
            destaque ? 'font-display text-3xl font-bold uppercase leading-[0.98] sm:text-[2.6rem]' : 'text-lg font-semibold leading-snug'
          }`}
        >
          {link}
        </h3>
        {n.resumo && <p className={`mt-3 text-sm leading-relaxed text-slate-400 ${destaque ? 'line-clamp-3 max-w-2xl' : 'line-clamp-2'}`}>{n.resumo}</p>}
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-xs text-slate-500">{n.autor ?? (n.idioma === 'en' ? 'Abre em outra aba, em inglês' : 'Abre em outra aba')}</span>
          <Acoes n={n} salva={salva} onSalvar={onSalvar} />
        </div>
      </div>
    </article>
  )
}

export function NoticiaSkeleton({ lista = false }: { lista?: boolean }) {
  return <div className={`skeleton ${lista ? 'h-28' : 'h-[340px]'}`} />
}
