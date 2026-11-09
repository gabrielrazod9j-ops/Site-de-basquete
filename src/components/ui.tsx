import { useState, type CSSProperties, type ReactNode } from 'react'
import { useInView } from '../hooks/useInView'
import { IconAlert, IconRefresh } from './Icons'

/** Envolve o conteúdo e o revela com animação ao entrar na tela. */
export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const { ref, visible } = useInView<HTMLDivElement>(0.12)
  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ '--delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  )
}

/** Cabeçalho padrão de página interna. */
export function PageHeader({
  eyebrow,
  title,
  highlight,
  description,
  children,
}: {
  eyebrow: string
  title: string
  highlight?: string
  description: string
  children?: ReactNode
}) {
  return (
    <section className="court-bg relative overflow-hidden border-b border-white/[0.06]">
      <div className="container-page relative flex flex-col gap-8 pb-12 pt-16 md:flex-row md:items-end md:justify-between md:pb-14 md:pt-20">
        <div className="max-w-2xl animate-fade-up">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="font-display-tight mt-4 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
            {title} {highlight && <span className="text-gradient-ember">{highlight}</span>}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400">{description}</p>
        </div>
        {children && <div className="animate-fade-up [animation-delay:120ms] md:min-w-[320px]">{children}</div>}
      </div>
    </section>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="card mx-auto flex max-w-xl flex-col items-center px-8 py-12 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-live/30 bg-live/10 text-live">
        <IconAlert size={26} />
      </span>
      <h3 className="mt-5 font-display text-xl font-bold uppercase tracking-wide text-white">
        Não foi possível carregar os dados
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        Verifique sua conexão e tente novamente. <span className="text-slate-500">({message})</span>
      </p>
      <button type="button" onClick={onRetry} className="btn-primary mt-6">
        <IconRefresh size={16} /> Tentar novamente
      </button>
    </div>
  )
}

export function EmptyState({ title, description, icon }: { title: string; description: string; icon: ReactNode }) {
  return (
    <div className="card mx-auto flex max-w-xl flex-col items-center px-8 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-ember-400">
        {icon}
      </span>
      <h3 className="mt-5 font-display text-xl font-bold uppercase tracking-wide text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
    </div>
  )
}

export function TeamLogo({
  src,
  alt,
  size = 40,
  fallback,
}: {
  src?: string
  alt: string
  size?: number
  fallback?: string
}) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <span
        className="grid flex-none place-items-center rounded-full bg-court-700 font-display text-sm font-bold text-slate-300"
        style={{ width: size, height: size }}
      >
        {fallback ?? alt.slice(0, 3).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      className="object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
      style={{ width: size, height: size }}
    />
  )
}
