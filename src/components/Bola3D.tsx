import { useEffect, useRef, useState } from 'react'
import { estaMudo, salvarMudo, tocarToque } from '../lib/som'
import { prefereMenosMovimento } from '../three/suporte'
import type { CenaBola } from '../three/CenaBola'
import { IconVolume, IconVolumeOff } from './Icons'

/**
 * Bola de basquete em 3D (three.js). Este componente é carregado sob demanda
 * (React.lazy) para que o three.js não pese no carregamento inicial do site.
 */
export default function Bola3D() {
  const host = useRef<HTMLDivElement>(null)
  const cena = useRef<CenaBola | null>(null)
  const [mudo, setMudo] = useState(estaMudo)
  const mudoRef = useRef(mudo)
  const [toques, setToques] = useState(0)

  useEffect(() => {
    let vivo = true
    import('../three/CenaBola').then(({ CenaBola }) => {
      if (!vivo || !host.current) return
      cena.current = new CenaBola(host.current, {
        reduzirMovimento: prefereMenosMovimento(),
        aoTocar: () => setToques((t) => t + 1),
        aoQuicar: (f) => {
          if (!mudoRef.current && f > 0.15) tocarToque(f)
        },
      })
    })
    return () => {
      vivo = false
      cena.current?.destruir()
      cena.current = null
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      <div
        ref={host}
        role="button"
        tabIndex={0}
        aria-label="Bola de basquete em 3D: arraste para girar, clique ou aperte Enter para ela quicar"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            cena.current?.pular()
          }
        }}
        className="relative aspect-square w-full cursor-grab rounded-3xl active:cursor-grabbing"
      />
      <div className="mt-2 flex items-center gap-3 text-sm text-slate-400">
        <p>{toques === 0 ? 'Arraste para girar · toque para quicar' : `${toques} ${toques === 1 ? 'quique' : 'quiques'}`}</p>
        <button
          type="button"
          onClick={() => {
            const novo = !mudoRef.current
            mudoRef.current = novo
            salvarMudo(novo)
            setMudo(novo)
          }}
          aria-pressed={mudo}
          aria-label={mudo ? 'Ativar som da bola' : 'Silenciar som da bola'}
          className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-slate-400 transition hover:border-white/30 hover:text-white"
        >
          {mudo ? <IconVolumeOff size={14} /> : <IconVolume size={14} />}
        </button>
      </div>
    </div>
  )
}
