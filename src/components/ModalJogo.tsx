import { useState } from 'react'
import { useFetch } from '../hooks/useFetch'
import { fetchGameVideos, type Game } from '../lib/espn'
import Modal from './Modal'
import { IconPlay, IconRefresh, IconVideo } from './Icons'
import { TeamLogo } from './ui'

function dur(s?: number) {
  if (!s) return ''
  return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
}

export default function ModalJogo({ game, onClose }: { game: Game; onClose: () => void }) {
  const { data: videos, loading, error, refetch } = useFetch((s) => fetchGameVideos(game.id, s), [game.id])
  const [indice, setIndice] = useState(0)
  const atual = videos?.[indice]

  // busca alternativa no YouTube caso a ESPN não tenha vídeo desse jogo
  const data = new Date(game.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const busca = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${game.away.name} vs ${game.home.name} full game highlights ${data}`,
  )}`

  return (
    <Modal label={`Melhores momentos: ${game.away.name} contra ${game.home.name}`} onClose={onClose}>
      <header className="flex flex-none items-center justify-center gap-6 border-b border-white/[0.07] px-6 py-5 pr-16">
        {[game.away, game.home].map((t, i) => (
          <div key={t.id} className={`flex items-center gap-3 ${i === 1 ? 'flex-row-reverse' : ''}`}>
            <TeamLogo src={t.logo} alt={t.name} size={44} fallback={t.abbr} />
            <div className={i === 1 ? 'text-right' : ''}>
              <p className="font-display text-lg font-bold uppercase leading-none text-white">{t.abbr}</p>
              <p className={`font-display text-3xl font-extrabold leading-none tabular-nums ${t.winner === false ? 'text-slate-600' : 'text-white'}`}>
                {t.score}
              </p>
            </div>
            {i === 0 && <span className="px-2 font-display text-xs font-bold uppercase tracking-widest text-slate-600">final</span>}
          </div>
        ))}
      </header>

      <div className="overflow-y-auto p-4 sm:p-5">
        <div className="aspect-video w-full overflow-hidden rounded-xl border border-white/[0.08] bg-court-950">
          {loading ? (
            <div className="skeleton h-full w-full !rounded-none" />
          ) : atual ? (
            <video key={atual.src} src={atual.src} poster={atual.thumb} controls autoPlay playsInline className="h-full w-full bg-black" />
          ) : (
            <div className="court-bg flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full border border-ember-500/30 bg-ember-500/10 text-ember-400">
                <IconVideo size={26} />
              </span>
              <p className="font-display text-xl font-bold uppercase tracking-wide text-white">
                {error ? 'Não foi possível carregar os vídeos' : 'Sem vídeo disponível para este jogo'}
              </p>
              <p className="max-w-sm text-sm text-slate-400">
                {error ? 'Verifique sua conexão e tente novamente.' : 'A ESPN ainda não publicou os melhores momentos desta partida.'}
              </p>
              <div className="mt-1 flex flex-wrap justify-center gap-3">
                {error && (
                  <button type="button" onClick={refetch} className="btn-ghost !px-4 !py-2.5">
                    <IconRefresh size={14} /> Tentar de novo
                  </button>
                )}
                <a href={busca} target="_blank" rel="noopener noreferrer" className="btn-primary !px-4 !py-2.5">
                  <IconPlay size={14} /> Buscar no YouTube
                </a>
              </div>
            </div>
          )}
        </div>

        {atual && <p className="mt-3 text-sm font-semibold text-white">{atual.titulo}</p>}

        {videos && videos.length > 1 && (
          <div className="mt-4">
            <p className="mb-2 flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-slate-500">
              <IconVideo size={14} /> {videos.length} vídeos
            </p>
            <div className="flex flex-wrap gap-2">
              {videos.map((v, i) => (
                <button key={v.id} type="button" className="chip" aria-pressed={i === indice} onClick={() => setIndice(i)}>
                  <IconPlay size={12} /> {v.titulo.length > 36 ? v.titulo.slice(0, 36) + '…' : v.titulo}
                  {v.duracao ? <span className="text-slate-500">{dur(v.duracao)}</span> : null}
                </button>
              ))}
            </div>
          </div>
        )}

        <a href={busca} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-xs font-semibold text-slate-500 underline-offset-4 transition hover:text-ember-400 hover:underline">
          Quer mais? Buscar o jogo completo no YouTube
        </a>
      </div>
    </Modal>
  )
}
