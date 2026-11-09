import { useEffect, useRef, type ReactNode } from 'react'
import { IconClose } from './Icons'

/** Janela modal genérica: fecha com Esc ou clique fora, trava o scroll e foca o botão de fechar. */
export default function Modal({
  label,
  onClose,
  children,
  wide = false,
}: {
  label: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}) {
  const fechar = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    fechar.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = anterior
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-court-950/85 p-0 backdrop-blur-md sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`card relative flex max-h-[94vh] w-full animate-fade-up flex-col overflow-hidden rounded-b-none !bg-court-850 sm:rounded-b-2xl ${
          wide ? 'max-w-5xl' : 'max-w-3xl'
        }`}
      >
        <button
          ref={fechar}
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-court-950/70 text-slate-300 backdrop-blur transition hover:bg-white/10 hover:text-white"
        >
          <IconClose size={20} />
        </button>
        {children}
      </div>
    </div>
  )
}
