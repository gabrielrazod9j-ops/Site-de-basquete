import { useCallback, useEffect, useRef, useState } from 'react'
import { estaMudo, salvarMudo, tocarAro, tocarSwish, tocarToque, tocarTorcida } from '../../lib/som'
import { temWebGL } from '../../three/suporte'
import type { EventoJogo, JogoArremesso, Modo, Placar } from '../../three/JogoArremesso'
import { IconFlame, IconHoop, IconRefresh, IconVolume, IconVolumeOff } from '../../components/Icons'

const CHAVE_RECORDE = 'nbarazo:recorde-arremesso'

function lerRecorde() {
  try {
    const n = Number(localStorage.getItem(CHAVE_RECORDE))
    return Number.isFinite(n) && n > 0 && n < 10_000 ? n : 0
  } catch {
    return 0
  }
}

interface Aviso {
  id: number
  texto: string
  tom: 'bom' | 'ruim' | 'fogo'
}

const MOTIVOS: Record<string, string> = {
  curto: 'Curto. Arraste um pouco mais.',
  longo: 'Passou. Arraste um pouco menos.',
  aro: 'No aro!',
  lado: 'Saiu de lado. Arraste mais reto.',
}

export default function Arremesso() {
  const host = useRef<HTMLDivElement>(null)
  const jogo = useRef<JogoArremesso | null>(null)
  const [mudo, setMudo] = useState(estaMudo)
  const mudoRef = useRef(mudo)
  const [placar, setPlacar] = useState<Placar | null>(null)
  const [avisos, setAvisos] = useState<Aviso[]>([])
  const [recorde, setRecorde] = useState(lerRecorde)
  const [novoRecorde, setNovoRecorde] = useState(false)
  const [suporte] = useState(temWebGL)
  const [carregando, setCarregando] = useState(true)
  const [ajuda, setAjuda] = useState(true)

  const avisar = useCallback((texto: string, tom: Aviso['tom']) => {
    const id = Date.now() + Math.random()
    setAvisos((a) => [...a.slice(-2), { id, texto, tom }])
    window.setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 1600)
  }, [])

  const aoEvento = useCallback(
    (e: EventoJogo) => {
      const som = !mudoRef.current
      if (e.tipo === 'cesta') {
        if (som) {
          tocarSwish()
          if (e.limpa || e.emChamas) tocarTorcida()
        }
        avisar(`${e.limpa ? 'Swish! ' : 'Cesta! '}+${e.pontos}${e.emChamas ? ' · em chamas' : ''}`, e.emChamas ? 'fogo' : 'bom')
        setAjuda(false)
      } else if (e.tipo === 'erro') avisar(MOTIVOS[e.motivo], 'ruim')
      else if (e.tipo === 'aro') {
        if (som) tocarAro(e.forca)
      } else if (e.tipo === 'chao') {
        if (som) tocarToque(e.forca)
      }
      else if (e.tipo === 'fim') {
        setRecorde((r) => {
          if (e.pontos > r) {
            try {
              localStorage.setItem(CHAVE_RECORDE, String(e.pontos))
            } catch {
              /* sem armazenamento */
            }
            setNovoRecorde(true)
            return e.pontos
          }
          return r
        })
      }
    },
    [avisar],
  )

  useEffect(() => {
    if (!suporte) return
    let vivo = true
    import('../../three/JogoArremesso').then(({ JogoArremesso }) => {
      if (!vivo || !host.current) return
      jogo.current = new JogoArremesso(host.current, setPlacar, aoEvento)
      setCarregando(false)
    })
    return () => {
      vivo = false
      jogo.current?.destruir()
      jogo.current = null
    }
  }, [suporte, aoEvento])

  // teclado: espaço = força, setas = mira
  useEffect(() => {
    const ok = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement
      return !['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName) && [' ', 'ArrowLeft', 'ArrowRight'].includes(e.key)
    }
    const desce = (e: KeyboardEvent) => {
      if (!ok(e) || (e.target as HTMLElement).tagName === 'BUTTON') return
      e.preventDefault()
      if (!e.repeat || e.key !== ' ') jogo.current?.teclaApertada(e.key)
    }
    const sobe = (e: KeyboardEvent) => {
      if (!ok(e)) return
      jogo.current?.teclaSolta(e.key)
    }
    window.addEventListener('keydown', desce)
    window.addEventListener('keyup', sobe)
    return () => {
      window.removeEventListener('keydown', desce)
      window.removeEventListener('keyup', sobe)
    }
  }, [])

  function comecar(modo: Modo) {
    setNovoRecorde(false)
    jogo.current?.iniciar(modo)
  }

  const p = placar
  const aproveitamento = p && p.arremessos > 0 ? Math.round((p.cestas / p.arremessos) * 100) : 0

  return (
    <section className="relative">
      <div className="container-page flex flex-wrap items-end justify-between gap-4 pb-6 pt-10">
        <div className="max-w-xl">
          <h1 className="font-display text-4xl font-extrabold uppercase leading-none text-white sm:text-5xl">Desafio de arremessos</h1>
          <p className="mt-3 text-slate-400">
            Arraste o dedo ou o mouse para cima e solte para arremessar. Quanto mais longo o gesto, mais forte. Três cestas seguidas
            e você entra em chamas: pontos em dobro.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip !py-2" aria-pressed={p?.modo === 'treino'} onClick={() => comecar('treino')}>
            Treino livre
          </button>
          <button type="button" className="chip !py-2" aria-pressed={p?.modo === 'desafio'} onClick={() => comecar('desafio')}>
            Desafio de 60 s
          </button>
          <button
            type="button"
            className="chip !py-2"
            onClick={() => {
              const novo = !mudoRef.current
              mudoRef.current = novo
              salvarMudo(novo)
              setMudo(novo)
            }}
            aria-pressed={mudo}
            aria-label={mudo ? 'Ligar som' : 'Desligar som'}
          >
            {mudo ? <IconVolumeOff size={16} /> : <IconVolume size={16} />}
          </button>
        </div>
      </div>

      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-court-950 shadow-card">
          {!suporte ? (
            <div className="grid h-[60vh] place-items-center p-8 text-center text-slate-400">
              Seu navegador não liberou gráficos 3D (WebGL). Tente atualizar o navegador ou ativar a aceleração de hardware.
            </div>
          ) : (
            <div ref={host} className="relative h-[68vh] min-h-[420px] w-full select-none sm:h-[72vh]" aria-label="Quadra 3D do desafio de arremessos" role="application" />
          )}

          {carregando && suporte && (
            <div className="absolute inset-0 grid place-items-center bg-court-950">
              <p className="animate-pulse text-slate-400">Montando a quadra…</p>
            </div>
          )}

          {p && (
            <>
              {/* placar no estilo de ginásio */}
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-5">
                <div className="placar-led rounded-2xl px-4 py-2.5">
                  <p className="text-[0.7rem] text-slate-400">Pontos</p>
                  <p className="font-display text-4xl font-extrabold leading-none tabular-nums text-gold-300">{p.pontos}</p>
                </div>
                <div className="placar-led hidden rounded-2xl px-4 py-2.5 text-center sm:block">
                  <p className="text-[0.7rem] text-slate-400">{p.posicao.pontos === 3 ? 'Bola de 3' : 'Bola de 2'}</p>
                  <p className="font-display text-lg font-bold leading-tight text-white">{p.posicao.nome}</p>
                </div>
                <div className="placar-led rounded-2xl px-4 py-2.5 text-right">
                  {p.modo === 'desafio' ? (
                    <>
                      <p className="text-[0.7rem] text-slate-400">Tempo</p>
                      <p className={`font-display text-4xl font-extrabold leading-none tabular-nums ${p.tempoRestante <= 10 ? 'text-live' : 'text-white'}`}>
                        {Math.ceil(p.tempoRestante)}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-[0.7rem] text-slate-400">Acertos</p>
                      <p className="font-display text-4xl font-extrabold leading-none tabular-nums text-white">
                        {p.cestas}/{p.arremessos}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* barra de força */}
              {p.fase === 'mirando' && p.potencia !== null && (
                <div className="pointer-events-none absolute bottom-6 left-1/2 w-56 -translate-x-1/2">
                  <div className="relative h-2.5 overflow-hidden rounded-full bg-white/15">
                    <span className="absolute inset-y-0 left-[44%] w-[9%] bg-win/50" />
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-ember-400 to-gold-300"
                      style={{ width: `${Math.max(0, Math.min(1, (p.potencia - 0.75) / 0.5)) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-center text-xs text-slate-300">Força</p>
                </div>
              )}

              {/* sequência */}
              {p.sequencia >= 2 && p.fase !== 'fim' && (
                <p className="pointer-events-none absolute bottom-6 right-4 inline-flex items-center gap-1.5 rounded-full bg-ember-500/20 px-3 py-1.5 text-sm font-bold text-ember-200 backdrop-blur">
                  <IconFlame size={16} /> {p.sequencia} seguidas
                </p>
              )}

              {/* avisos */}
              <div className="pointer-events-none absolute inset-x-0 top-24 flex flex-col items-center gap-2 sm:top-28" aria-live="polite">
                {avisos.map((a) => (
                  <p
                    key={a.id}
                    className={`animate-fade-up rounded-full px-4 py-2 font-display text-xl font-bold uppercase backdrop-blur ${
                      a.tom === 'fogo' ? 'bg-ember-500/80 text-white' : a.tom === 'bom' ? 'bg-win/80 text-court-950' : 'bg-court-950/70 text-slate-200'
                    }`}
                  >
                    {a.texto}
                  </p>
                ))}
              </div>

              {ajuda && p.arremessos === 0 && p.fase === 'pronto' && (
                <div className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 text-center">
                  <span className="dica-gesto grid h-12 w-12 place-items-center rounded-full border-2 border-white/70" aria-hidden="true">
                    <span className="h-3 w-3 rounded-full bg-white" />
                  </span>
                  <p className="rounded-full bg-court-950/70 px-4 py-2 text-sm text-slate-200 backdrop-blur">
                    Arraste para cima e solte · no teclado, segure Espaço
                  </p>
                </div>
              )}

              {p.fase === 'fim' && (
                <div className="absolute inset-0 grid place-items-center bg-court-950/80 p-6 backdrop-blur-sm">
                  <div className="w-full max-w-sm text-center">
                    <IconHoop size={40} className="mx-auto text-ember-400" />
                    <p className="mt-3 text-slate-400">{novoRecorde ? 'Novo recorde!' : 'Fim de jogo'}</p>
                    <p className="font-display text-7xl font-extrabold leading-none tabular-nums text-white">{p.pontos}</p>
                    <p className="mt-1 text-slate-400">pontos</p>
                    <dl className="mt-6 grid grid-cols-3 gap-2 text-center">
                      {[
                        ['Cestas', `${p.cestas}/${p.arremessos}`],
                        ['Aproveit.', `${aproveitamento}%`],
                        ['Sequência', String(p.melhorSequencia)],
                      ].map(([r, v]) => (
                        <div key={r} className="rounded-xl bg-white/[0.05] py-2">
                          <dd className="font-display text-2xl font-bold text-white">{v}</dd>
                          <dt className="text-xs text-slate-500">{r}</dt>
                        </div>
                      ))}
                    </dl>
                    <button type="button" className="btn-primary mt-6 w-full" onClick={() => comecar('desafio')}>
                      <IconRefresh size={16} /> Jogar de novo
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400">
          <p>
            Recorde neste aparelho: <strong className="font-display text-lg text-white">{recorde}</strong> pontos
          </p>
          <div className="flex items-center gap-3">
            {p && p.modo === 'treino' && (
              <button type="button" className="chip" onClick={() => jogo.current?.proximaPosicao()}>
                Mudar de posição
              </button>
            )}
            <p className="hidden md:block">Cesta de 2 ou 3 · Swish (sem tocar no aro) vale +1</p>
          </div>
        </div>
      </div>
    </section>
  )
}
