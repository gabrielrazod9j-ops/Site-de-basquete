import { StrictMode, lazy, Suspense, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import './index.css'

import App from './App.tsx'
import Home from './routes/Home/index.tsx'
import Error from './routes/Error/index.tsx'

// As demais páginas são baixadas só quando abertas: a Home carrega mais rápido.
const Noticias = lazy(() => import('./routes/Noticias/index.tsx'))
const Jogos = lazy(() => import('./routes/Jogos/index.tsx'))
const Jogo = lazy(() => import('./routes/Jogo/index.tsx'))
const Classificacao = lazy(() => import('./routes/Classificacao/index.tsx'))
const Times = lazy(() => import('./routes/Times/index.tsx'))
const Jogadores = lazy(() => import('./routes/Jogadores/index.tsx'))
const Titulos = lazy(() => import('./routes/Titulos/index.tsx'))
const Arremesso = lazy(() => import('./routes/Arremesso/index.tsx'))

const pagina = (el: ReactNode) => (
  <Suspense
    fallback={
      <div className="container-page space-y-4 py-16" aria-busy="true">
        <div className="skeleton h-12 w-2/3 max-w-md" />
        <div className="skeleton h-64" />
      </div>
    }
  >
    {el}
  </Suspense>
)

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <Error />,
    children: [
      { index: true, element: <Home /> },
      { path: 'noticias', element: pagina(<Noticias />) },
      { path: 'jogos', element: pagina(<Jogos />) },
      { path: 'jogo/:id', element: pagina(<Jogo />) },
      { path: 'classificacao', element: pagina(<Classificacao />) },
      { path: 'times', element: pagina(<Times />) },
      { path: 'jogadores', element: pagina(<Jogadores />) },
      { path: 'titulos', element: pagina(<Titulos />) },
      { path: 'arremesso', element: pagina(<Arremesso />) },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
