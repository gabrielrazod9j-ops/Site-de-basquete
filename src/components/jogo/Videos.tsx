import { useState } from 'react'
import type { GameVideo } from '../../lib/espn'
import type { ResumoJogo } from '../../lib/espnJogo'
import { IconPlay, IconVideo } from '../Icons'

const dur = (s?: number) => (s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '')

export default function Videos({ videos, j }: { videos: GameVideo[]; j: ResumoJogo }) {
  const [indice, setIndice] = useState(0)
  const atual = videos[indice]
  const data = new Date(j.data).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const busca = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${j.fora.nome} vs ${j.casa.nome} full game highlights ${data}`)}`

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-black">
          {atual ? (
            <video key={atual.src} src={atual.src} poster={atual.thumb} controls playsInline preload="metadata" className="h-full w-full" />
          ) : (
            <div className="court-bg flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
              <IconVideo size={32} className="text-ember-400" />
              <p className="font-display text-xl font-bold uppercase text-white">A ESPN ainda não publicou vídeos deste jogo</p>
              <a href={busca} target="_blank" rel="noopener noreferrer" className="btn-primary mt-2 !px-4 !py-2.5">
                <IconPlay size={14} /> Procurar no YouTube
              </a>
            </div>
          )}
        </div>
        {atual && <p className="mt-3 font-semibold text-white">{atual.titulo}</p>}
      </div>
      {videos.length > 0 && (
        <ul className="space-y-2">
          {videos.map((v, i) => (
            <li key={v.id}>
              <button
                type="button"
                aria-pressed={i === indice}
                onClick={() => setIndice(i)}
                className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition ${
                  i === indice ? 'border-ember-500/50 bg-ember-500/10' : 'border-white/[0.07] hover:bg-white/[0.04]'
                }`}
              >
                <span className="relative aspect-video w-24 flex-none overflow-hidden rounded-lg bg-court-700">
                  {v.thumb && <img src={v.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />}
                  {v.duracao ? <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 text-[0.6rem] text-white">{dur(v.duracao)}</span> : null}
                </span>
                <span className="line-clamp-2 text-sm text-slate-200">{v.titulo}</span>
              </button>
            </li>
          ))}
          <li>
            <a href={busca} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs text-slate-500 underline-offset-4 hover:text-ember-400 hover:underline">
              Procurar o jogo completo no YouTube
            </a>
          </li>
        </ul>
      )}
    </div>
  )
}
