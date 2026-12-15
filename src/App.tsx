import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import Cabecalho from './components/Cabecalho'
import ProgressoRolagem from './components/ProgressoRolagem'
import Rodape from './components/Rodape'
import ScoreTicker from './components/ScoreTicker'
import VoltarAoTopo from './components/VoltarAoTopo'
import { FavoritoProvider } from './hooks/useFavorito'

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
      '/arremesso': 'Desafio de arremessos',
    }
    if (pathname.startsWith('/jogo/')) return // a página do jogo define o próprio título
    document.title = `NBARazo · ${nomes[pathname] ?? 'Página não encontrada'}`
  }, [pathname])

  return (
    <FavoritoProvider>
      <div className="flex min-h-screen flex-col font-sans text-slate-100">
        <ProgressoRolagem />
        <ScoreTicker />
        <Cabecalho />
        <main className="flex-grow">
          <Outlet />
        </main>
        <Rodape />
        <VoltarAoTopo />
        <ScrollRestoration />
      </div>
    </FavoritoProvider>
  )
}