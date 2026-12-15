import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router'
import BuscaRapida from './BuscaRapida'
import Logo from './Logo'
import {
  IconClose,
  IconHome,
  IconHoop,
  IconLive,
  IconMenu,
  IconNews,
  IconSearch,
  IconShield,
  IconTable,
  IconTrophy,
  IconUsers,
  type IconProps,
} from './Icons'

interface NavItem {
  to: string
  label: string
  icon: (p: IconProps) => React.ReactElement
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: IconHome },
  { to: '/noticias', label: 'Notícias', icon: IconNews },
  { to: '/jogos', label: 'Jogos', icon: IconLive },
  { to: '/classificacao', label: 'Classificação', icon: IconTable },
  { to: '/times', label: 'Times', icon: IconShield },
  { to: '/jogadores', label: 'Lendas', icon: IconUsers },
  { to: '/titulos', label: 'Títulos', icon: IconTrophy },
  { to: '/arremesso', label: 'Desafio 3D', icon: IconHoop },
]

export default function Cabecalho() {
  const [open, setOpen] = useState(false)
  const [busca, setBusca] = useState(false)

  // Atalho Ctrl+K (ou Cmd+K no Mac) abre a busca rápida
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setBusca((v) => !v)
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [])
  const [topoMenu, setTopoMenu] = useState(72)
  const headerRef = useRef<HTMLElement>(null)
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 12)

  // Header ganha fundo/blur após rolar a página
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // O menu mobile começa logo abaixo do cabeçalho (que pode estar abaixo da faixa de placares)
  useEffect(() => {
    if (open && headerRef.current) setTopoMenu(Math.round(headerRef.current.getBoundingClientRect().bottom))
  }, [open])

  // Trava o scroll do body com o menu aberto
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? 'border-b border-white/[0.07] bg-court-950/80 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="container-page flex h-[72px] items-center justify-between">
        <Logo onClick={() => setOpen(false)} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {NAV_ITEMS.filter((i) => i.to !== '/').map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative rounded-lg px-3 py-2 text-[0.9rem] font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {label}
                  <span
                    className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-ember-500 transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setBusca(true)}
            aria-label="Buscar times e lendas (Ctrl+K)"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-slate-300 transition hover:border-white/25 hover:text-white"
          >
            <IconSearch size={18} />
            <kbd className="hidden rounded border border-white/10 px-1.5 py-0.5 text-[0.65rem] font-semibold text-slate-400 xl:inline">Ctrl K</kbd>
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white transition hover:bg-white/[0.09] lg:hidden"
          >
            {open ? <IconClose size={22} /> : <IconMenu size={22} />}
          </button>
        </div>
      </div>
    </header>

      <BuscaRapida aberta={busca} onClose={() => setBusca(false)} />

      {/* Menu mobile (fora do header: backdrop-filter criaria um novo containing block) */}
      <div
        id="menu-mobile"
        style={{ top: topoMenu }}
        className={`fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-court-950/95 backdrop-blur-xl transition-all duration-300 lg:hidden ${
          open ? 'visible opacity-100' : 'invisible -translate-y-2 opacity-0'
        }`}
      >
        <nav className="container-page flex flex-col gap-2 py-6" aria-label="Menu mobile">
          {NAV_ITEMS.map(({ to, label, icon: Icon }, i) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${i * 40}ms` : '0ms' }}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-2xl border px-5 py-4 font-display text-xl font-bold uppercase tracking-wide transition-all duration-300 ${
                  open ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
                } ${
                  isActive
                    ? 'border-ember-500/40 bg-ember-500/10 text-white'
                    : 'border-white/[0.07] bg-white/[0.02] text-slate-300'
                }`
              }
            >
              <Icon size={24} className="text-ember-400" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  )
}
