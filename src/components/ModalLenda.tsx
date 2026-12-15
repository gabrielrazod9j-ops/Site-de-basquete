import { useEffect, useRef, useState } from 'react'
import type { Jogador } from '../lib/dados'
import { urlSegura } from '../lib/seguranca'
import { IconClose, IconPlay, IconTrophy, IconVideo } from './Icons'

/** Converte o link informado no que o player precisa (iframe do YouTube/Vimeo ou <video>). */
function resolverVideo(url: string): { tipo: 'iframe' | 'arquivo'; src: string } | null {
  const u = url.trim()
  const yt = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)
  if (yt) return { tipo: 'iframe', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&autoplay=1` }
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) return { tipo: 'iframe', src: `https://player.vimeo.com/video/${vm[1]}?autoplay=1` }
  const seguro = urlSegura(u)
  if (seguro && /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(seguro)) return { tipo: 'arquivo', src: seguro }
  // qualquer outro endereço é recusado: um iframe de site desconhecido seria um risco
  return null
}

export default function ModalLenda({ jogador, onClose }: { jogador: Jogador; onClose: () => void }) {
  const [indice, setIndice] = useState(0)
  const fechar = useRef<HTMLButtonElement>(null)
  const video = jogador.videos[indice]
  const fonte = video ? resolverVideo(video.url) : null

  // Esc fecha, trava o scroll da página e foca o botão de fechar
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
        aria-label={`Jogadas de ${jogador.nome}`}
        className="card relative flex max-h-[94vh] w-full max-w-4xl animate-fade-up flex-col overflow-hidden rounded-b-none !bg-court-850 sm:rounded-b-2xl"
      >
        <div className="h-1 w-full flex-none" style={{ background: `linear-gradient(90deg, ${jogador.corDestaque}, transparent)` }} />

        <header className="flex flex-none items-center gap-4 border-b border-white/[0.07] p-4 sm:p-5">
          <img
            src={jogador.imagem}
            alt=""
            style={{ objectPosition: jogador.foco }}
            className="h-14 w-14 flex-none rounded-xl object-cover ring-1 ring-white/15"
          />
          <div className="min-w-0 flex-grow">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ember-400">
              {jogador.apelido} · #{jogador.camisa}
            </p>
            <h2 className="font-display-tight truncate text-2xl font-extrabold text-white sm:text-3xl">{jogador.nome}</h2>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-3 py-1 text-xs font-extrabold text-court-950 sm:inline-flex">
            <IconTrophy size={14} /> {jogador.titulos} títulos
          </span>
          <button
            ref={fechar}
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="grid h-10 w-10 flex-none place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <IconClose size={20} />
          </button>
        </header>

        <div className="overflow-y-auto p-4 sm:p-5">
          <div className="aspect-video w-full overflow-hidden rounded-xl border border-white/[0.08] bg-court-950">
            {fonte ? (
              fonte.tipo === 'arquivo' ? (
                <video key={fonte.src} src={fonte.src} controls autoPlay className="h-full w-full" />
              ) : (
                <iframe
                  key={fonte.src}
                  src={fonte.src}
                  title={video.titulo}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                  sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
                  allowFullScreen
                />
              )
            ) : (
              <div className="court-bg flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full border border-ember-500/30 bg-ember-500/10 text-ember-400">
                  <IconPlay size={28} />
                </span>
                <p className="font-display text-xl font-bold uppercase tracking-wide text-white">Vídeos das jogadas em breve</p>
                <p className="max-w-sm text-sm text-slate-400">Os melhores momentos de {jogador.nome} vão aparecer aqui.</p>
              </div>
            )}
          </div>

          {video && (
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-xs font-semibold text-slate-500 underline-offset-4 transition hover:text-ember-400 hover:underline"
            >
              O vídeo não carregou? Abrir em uma nova aba
            </a>
          )}

          {jogador.videos.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-slate-500">
                <IconVideo size={14} /> {jogador.videos.length} {jogador.videos.length === 1 ? 'vídeo' : 'vídeos'}
              </p>
              <div className="flex flex-wrap gap-2">
                {jogador.videos.map((v, i) => (
                  <button key={v.url + i} type="button" className="chip" aria-pressed={i === indice} onClick={() => setIndice(i)}>
                    <IconPlay size={12} /> {v.titulo}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-5 text-sm leading-relaxed text-slate-400">{jogador.descricao}</p>
        </div>
      </div>
    </div>
  )
}
