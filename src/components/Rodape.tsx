import { Link } from 'react-router'
import Logo from './Logo'
import { usePwaInstall } from '../hooks/usePwaInstall'
import { IconBall, IconDownload } from './Icons'

const colunas = [
  {
    titulo: 'Explorar',
    links: [
      { to: '/noticias', label: 'Notícias' },
      { to: '/jogos', label: 'Jogos ao vivo' },
      { to: '/classificacao', label: 'Classificação' },
      { to: '/times', label: 'Times' },
    ],
  },
  {
    titulo: 'História',
    links: [
      { to: '/jogadores', label: 'Lendas do jogo' },
      { to: '/titulos', label: 'Maiores campeões' },
      { to: '/arremesso', label: 'Desafio de arremessos' },
    ],
  },
]

export default function Rodape() {
  const { podeInstalar, instalar, mostrarDicaIos } = usePwaInstall()
  return (
    <footer className="relative mt-24 border-t border-white/[0.07] bg-court-950">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ember-500/60 to-transparent" />
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-5 text-sm leading-relaxed text-slate-400">
            O portal do fã de basquete: resultados, tabela, times e a história das maiores lendas da NBA — tudo em um só
            lugar.
          </p>
          {podeInstalar && (
            <button type="button" onClick={instalar} className="btn-primary mt-6 !px-5 !py-3">
              <IconDownload size={18} /> Instalar aplicativo
            </button>
          )}
          {mostrarDicaIos && (
            <p className="mt-5 max-w-xs rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs leading-relaxed text-slate-400">
              Para instalar no iPhone: toque em <strong className="text-slate-200">Compartilhar</strong> e depois em{' '}
              <strong className="text-slate-200">Adicionar à Tela de Início</strong>.
            </p>
          )}
        </div>

        {colunas.map((col) => (
          <div key={col.titulo}>
            <h4 className="font-display text-lg font-bold uppercase tracking-[0.18em] text-white">{col.titulo}</h4>
            <ul className="mt-4 space-y-3">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-slate-400 transition hover:text-ember-400">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; 2026 NBARazo. Todos os direitos reservados.</p>
          <p className="flex items-center gap-2">
            <IconBall size={14} className="text-ember-500" />
            Dados ao vivo via API pública da ESPN. Projeto de fãs, sem vínculo com a NBA.
          </p>
        </div>
      </div>
    </footer>
  )
}
