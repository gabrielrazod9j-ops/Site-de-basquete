import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import './index.css'

import App from './App.tsx'
import Home from './routes/Home/index.tsx'
import Noticias from './routes/Noticias/index.tsx'
import Jogos from './routes/Jogos/index.tsx'
import Classificacao from './routes/Classificacao/index.tsx'
import Times from './routes/Times/index.tsx'
import Jogadores from './routes/Jogadores/index.tsx'
import Titulos from './routes/Titulos/index.tsx'
import Error from './routes/Error/index.tsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <Error />,
    children: [
      { index: true, element: <Home /> },
      { path: 'noticias', element: <Noticias /> },
      { path: 'jogos', element: <Jogos /> },
      { path: 'classificacao', element: <Classificacao /> },
      { path: 'times', element: <Times /> },
      { path: 'jogadores', element: <Jogadores /> },
      { path: 'titulos', element: <Titulos /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
