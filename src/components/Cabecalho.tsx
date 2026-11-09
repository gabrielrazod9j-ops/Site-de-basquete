import { useEffect, useState } from 'react'
import { NavLink } from 'react-router'
import Logo from './Logo'
import {
  IconClose,
  IconHome,
  IconLive,
  IconMenu,
  IconNews,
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
]

export default function Cabecalho() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 12)

  // Header ganha fundo/blur após rolar a página
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? 'border-b border-white/[0.07] bg-court-950/80 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="container-page flex h-[72px] items-center justify-between">
        <Logo onClick={() => setOpen(false)} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative rounded-lg px-3.5 py-2 text-[0.82rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {label}
                  <span
                    className={`absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left rounded-full bg-gradient-to-r from-ember-400 to-ember-600 transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <NavLink to="/jogos" className="btn-primary hidden !px-4 !py-2.5 text-xs uppercase sm:inline-flex lg:!inline-flex">
            <span className="h-2 w-2 animate-pulse-live rounded-full bg-court-950" />
            Ao vivo
          </NavLink>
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

      {/* Menu mobile (fora do header: backdrop-filter criaria um novo containing block) */}
      <div
        id="menu-mobile"
        className={`fixed inset-x-0 top-[72px] z-40 bottom-0 overflow-y-auto bg-court-950/95 backdrop-blur-xl transition-all duration-300 lg:hidden ${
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
