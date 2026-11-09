import { useEffect, useState } from 'react'
import { IconChevronRight } from './Icons'

export default function VoltarAoTopo() {
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const checar = () => setVisivel(window.scrollY > 400)
    window.addEventListener('scroll', checar, { passive: true })
    return () => window.removeEventListener('scroll', checar)
  }, [])

  if (!visivel) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Voltar ao topo da página"
      className="fixed bottom-6 right-6 z-40 grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-court-850/90 text-ember-400 shadow-glow backdrop-blur-md transition hover:-translate-y-1 hover:border-ember-500/50 hover:bg-court-800"
    >
      <span className="-rotate-90">
        <IconChevronRight size={20} />
      </span>
    </button>
  )
}