import { useRef, useState } from 'react'
import { BallMark, IconVolume, IconVolumeOff } from './Icons'
import { estaMudo, salvarMudo, tocarSwish, tocarToque } from '../lib/som'

/* ┌──────────────────────────────────────────────────────────────┐
   │  VELOCIDADE DO PULO: tempo total, em MILISSEGUNDOS.          │
   │  1000 = 1 segundo.  3000 = 3s (padrão)  6000 = 6s (bem lento)│
   └──────────────────────────────────────────────────────────────┘ */
const TEMPO_DO_PULO_MS = 1000

/**
 * Bola do hero: a cada clique ela pula e a sombra no chão acompanha.
 * A animação roda direto pelo JavaScript (element.animate), então não depende
 * de nenhuma classe do CSS e funciona mesmo com "reduzir animações" ligado.
 */
export default function BolaInterativa({ size = 340 }: { size?: number }) {
  const [cliques, setCliques] = useState(0)
  const [pulando, setPulando] = useState(false)
  const [mudo, setMudo] = useState(estaMudo)
  const bolaRef = useRef<HTMLSpanElement>(null)
  const sombraRef = useRef<HTMLSpanElement>(null)
  const altura = Math.round(size * 0.32)

  function aoClicar() {
    if (pulando || !bolaRef.current || !sombraRef.current) return // espera o pulo terminar
    setCliques((c) => c + 1)
    setPulando(true)

    if (!mudo) {
      // chuá quando a bola desce, toque quando bate no chão
      window.setTimeout(tocarSwish, TEMPO_DO_PULO_MS * 0.5)
      window.setTimeout(tocarToque, TEMPO_DO_PULO_MS * 0.88)
    }

    const opcoes = { duration: TEMPO_DO_PULO_MS, fill: 'none' as const }
    // sobe desacelerando, cai acelerando (gravidade) e achata ao pousar
    const subida = 'cubic-bezier(0.2, 0.7, 0.3, 1)'
    const queda = 'cubic-bezier(0.7, 0, 0.9, 0.4)'

    const bola = bolaRef.current.animate(
      [
        { transform: 'translateY(0) scale(1, 1)', offset: 0, easing: subida },
        { transform: `translateY(-${altura}px) scale(0.98, 1.03)`, offset: 0.45, easing: queda },
        { transform: 'translateY(0) scale(1.07, 0.93)', offset: 0.88, easing: 'ease-out' },
        { transform: 'translateY(0) scale(1, 1)', offset: 1 },
      ],
      opcoes,
    )

    // a sombra encolhe e fica difusa quando a bola está no alto
    sombraRef.current.animate(
      [
        { transform: 'scale(1)', opacity: 0.9, filter: 'blur(7px)', offset: 0, easing: subida },
        { transform: 'scale(0.5)', opacity: 0.35, filter: 'blur(14px)', offset: 0.45, easing: queda },
        { transform: 'scale(1.1)', opacity: 1, filter: 'blur(6px)', offset: 0.88, easing: 'ease-out' },
        { transform: 'scale(1)', opacity: 0.9, filter: 'blur(7px)', offset: 1 },
      ],
      opcoes,
    )

    bola.onfinish = () => setPulando(false)
    bola.oncancel = () => setPulando(false)
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <button
          type="button"
          onClick={aoClicar}
          aria-label="Bola de basquete: clique para ela pular"
          className="group relative block cursor-pointer rounded-full border-0 bg-transparent p-0 outline-offset-8"
        >
          <span ref={bolaRef} className="block" style={{ transformOrigin: '50% 100%' }}>
            <BallMark
              size={size}
              className="drop-shadow-[0_0_50px_rgba(255,122,26,0.28)] transition-transform duration-700 group-hover:scale-[1.02]"
            />
          </span>
        </button>

        {/* brilho fixo no chão: faz a sombra aparecer no fundo escuro */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-9 left-1/2 block h-20 w-[115%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,122,26,0.22),transparent)]"
        />

        {/* sombra no chão */}
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-6 left-1/2 block h-9 w-[80%] -translate-x-1/2">
          <span
            ref={sombraRef}
            className="block h-full w-full rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.95),rgba(0,0,0,0.6)_60%,transparent)]"
            style={{ filter: 'blur(7px)', opacity: 0.9 }}
          />
        </span>
      </div>

      <div className="mt-10 flex items-center gap-3 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-slate-500">
        <p>{cliques === 0 ? 'Clique na bola' : `${cliques} ${cliques === 1 ? 'clique' : 'cliques'}`}</p>
        <button
          type="button"
          onClick={() => {
            setMudo((m) => {
              salvarMudo(!m)
              return !m
            })
          }}
          aria-pressed={mudo}
          aria-label={mudo ? 'Ativar som da bola' : 'Silenciar som da bola'}
          title={mudo ? 'Som desligado' : 'Som ligado'}
          className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-slate-400 transition hover:border-white/30 hover:text-white"
        >
          {mudo ? <IconVolumeOff size={14} /> : <IconVolume size={14} />}
        </button>
      </div>
    </div>
  )
}
