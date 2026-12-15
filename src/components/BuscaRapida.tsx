import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { listaJogadores } from '../lib/dados'
import { timesReserva } from '../lib/times'
import { IconCornerDownLeft, IconSearch, IconShield, IconUsers } from './Icons'
import { TeamLogo } from './ui'

interface Resultado {
  chave: string
  titulo: string
  detalhe: string
  tipo: 'Time' | 'Lenda' | 'Página'
  destino: string
  logo?: string
  fallback?: string
}

const paginas: Resultado[] = [
  ['Home', '/'],
  ['Notícias', '/noticias'],
  ['Jogos', '/jogos'],
  ['Classificação', '/classificacao'],
  ['Times', '/times'],
  ['Lendas', '/jogadores'],
  ['Títulos', '/titulos'],
  ['Desafio de arremessos 3D', '/arremesso'],
].map(([t, d]) => ({ chave: `p-${d}`, titulo: t, detalhe: 'Ir para a página', tipo: 'Página' as const, destino: d }))

const times: Resultado[] = timesReserva.map((t) => ({
  chave: `t-${t.abbr}`,
  titulo: `${t.city} ${t.nickname}`.replace('LA Clippers', 'LA Clippers'),
  detalhe: `${t.abbr} · elenco e jogos`,
  tipo: 'Time',
  destino: `/times?abrir=${t.abbr}`,
  logo: t.logo,
  fallback: t.abbr,
}))

const lendas: Resultado[] = listaJogadores.map((j) => ({
  chave: `l-${j.id}`,
  titulo: j.nome,
  detalhe: `${j.apelido} · vídeos e estatísticas`,
  tipo: 'Lenda',
  destino: `/jogadores?abrir=${j.id}`,
  logo: j.imagem,
  fallback: j.nome.slice(0, 2),
}))

/** tira acentos e deixa minúsculo, para "pivo" achar "Pivô" */
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Caixa de busca estilo Ctrl+K: acha times, lendas e páginas e abre direto. */
export default function BuscaRapida({ aberta, onClose }: { aberta: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [ativo, setAtivo] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const resultados = useMemo(() => {
    const termo = norm(q.trim())
    if (!termo) return [...lendas, ...times.slice(0, 5), ...paginas.slice(0, 4)].slice(0, 9)
    const todos = [...lendas, ...times, ...paginas]
    return todos
      .filter((r) => norm(`${r.titulo} ${r.detalhe} ${r.chave}`).includes(termo))
      .sort((a, b) => Number(norm(b.titulo).startsWith(termo)) - Number(norm(a.titulo).startsWith(termo)))
      .slice(0, 9)
  }, [q])

  useEffect(() => {
    if (!aberta) return
    inputRef.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [aberta])

  if (!aberta) return null

  function ir(r: Resultado) {
    onClose()
    setQ('')
    setAtivo(0)
    navigate(r.destino)
  }

  function aoTeclar(e: React.KeyboardEvent) {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowDown') (e.preventDefault(), setAtivo((a) => Math.min(a + 1, resultados.length - 1)))
    else if (e.key === 'ArrowUp') (e.preventDefault(), setAtivo((a) => Math.max(a - 1, 0)))
    else if (e.key === 'Enter' && resultados[ativo]) ir(resultados[ativo])
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-court-950/80 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-court-850 shadow-[0_40px_80px_-20px_rgb(0_0_0/0.9)]">
        <div className="relative border-b border-white/[0.07]">
          <IconSearch size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-ember-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => (setQ(e.target.value), setAtivo(0))}
            onKeyDown={aoTeclar}
            placeholder="Busque um time ou lenda: Curry, Lakers, Jordan…"
            aria-label="Buscar"
            className="w-full bg-transparent py-4 pl-12 pr-16 text-base text-white placeholder-slate-500 focus:outline-none"
          />
          <kbd className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md border border-white/10 px-1.5 py-0.5 text-[0.65rem] font-semibold text-slate-400">Esc</kbd>
        </div>

        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
          {resultados.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">Nada encontrado para “{q}”.</li>}
          {resultados.map((r, i) => (
            <li key={r.chave} role="option" aria-selected={i === ativo}>
              <button
                type="button"
                onClick={() => ir(r)}
                onMouseEnter={() => setAtivo(i)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${i === ativo ? 'bg-ember-500/15' : ''}`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.05]">
                  {r.tipo === 'Time' ? (
                    <TeamLogo src={r.logo ?? ''} alt="" size={28} fallback={r.fallback ?? ''} />
                  ) : r.tipo === 'Lenda' ? (
                    <img src={r.logo} alt="" className="h-full w-full object-cover object-top" />
                  ) : (
                    <IconShield size={18} className="text-slate-400" />
                  )}
                </span>
                <span className="min-w-0 flex-grow">
                  <span className="block truncate text-sm font-semibold text-white">{r.titulo}</span>
                  <span className="block truncate text-xs text-slate-500">{r.detalhe}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[0.6rem] font-bold uppercase tracking-widest text-slate-500">
                  {r.tipo === 'Lenda' && <IconUsers size={11} />}
                  {r.tipo}
                </span>
                {i === ativo && <IconCornerDownLeft size={14} className="text-ember-400" />}
              </button>
            </li>
          ))}
        </ul>
        <p className="border-t border-white/[0.07] px-4 py-2 text-[0.65rem] text-slate-500">↑ ↓ para navegar · Enter para abrir · Esc para fechar</p>
      </div>
    </div>
  )
}
