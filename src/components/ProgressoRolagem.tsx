import { useEffect, useRef } from 'react'

/** Barrinha laranja no topo que enche conforme você rola a página. */
export default function ProgressoRolagem() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let quadro = 0
    const atualizar = () => {
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(() => {
        const total = document.documentElement.scrollHeight - window.innerHeight
        const p = total > 0 ? Math.min(1, window.scrollY / total) : 0
        if (ref.current) ref.current.style.transform = `scaleX(${p})`
      })
    }
    atualizar()
    window.addEventListener('scroll', atualizar, { passive: true })
    window.addEventListener('resize', atualizar)
    return () => {
      cancelAnimationFrame(quadro)
      window.removeEventListener('scroll', atualizar)
      window.removeEventListener('resize', atualizar)
    }
  }, [])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px]" aria-hidden="true">
      <div ref={ref} className="h-full origin-left bg-gradient-to-r from-ember-500 via-ember-400 to-gold-400 shadow-[0_0_12px_rgb(255_122_26/0.8)]" style={{ transform: 'scaleX(0)' }} />
    </div>
  )
}
