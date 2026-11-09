import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import Cabecalho from './components/Cabecalho'
import Rodape from './components/Rodape'

export default function App() {
  const { pathname } = useLocation()

  // Título da aba acompanha a página
  useEffect(() => {
    const nomes: Record<string, string> = {
      '/': 'O portal do basquete',
      '/noticias': 'Notícias',
      '/jogos': 'Jogos',
      '/classificacao': 'Classificação',
      '/times': 'Times',
      '/jogadores': 'Lendas',
      '/titulos': 'Títulos',
    }
    document.title = `NBARazo · ${nomes[pathname] ?? 'Página não encontrada'}`
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-court-900 font-sans text-slate-100">
      <Cabecalho />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Rodape />
      <ScrollRestoration />
    </div>
  )
}
