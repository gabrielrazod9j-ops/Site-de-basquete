import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export interface TimeFavorito {
  id: string
  abbr: string
  name: string
  logo: string
  color: string
}

interface Ctx {
  favorito: TimeFavorito | null
  definir: (t: TimeFavorito) => void
  limpar: () => void
  /** true se o time (por sigla ou id) é o favorito */
  ehFavorito: (t: { abbr?: string; id?: string }) => boolean
}

const CHAVE = 'nbarazo:time-favorito'
const FavoritoContext = createContext<Ctx | null>(null)

function ler(): TimeFavorito | null {
  try {
    const bruto = localStorage.getItem(CHAVE)
    return bruto ? (JSON.parse(bruto) as TimeFavorito) : null
  } catch {
    return null // modo privado ou armazenamento bloqueado: o site funciona sem salvar
  }
}

/** Guarda o "time do coração" no navegador (localStorage): sem login e sem banco de dados. */
export function FavoritoProvider({ children }: { children: ReactNode }) {
  const [favorito, setFavorito] = useState<TimeFavorito | null>(ler)

  const salvar = useCallback((t: TimeFavorito | null) => {
    setFavorito(t)
    try {
      if (t) localStorage.setItem(CHAVE, JSON.stringify(t))
      else localStorage.removeItem(CHAVE)
    } catch {
      /* ignora */
    }
  }, [])

  const valor = useMemo<Ctx>(
    () => ({
      favorito,
      definir: (t) => salvar(t),
      limpar: () => salvar(null),
      ehFavorito: (t) =>
        !!favorito &&
        ((!!t.abbr && t.abbr.toUpperCase() === favorito.abbr.toUpperCase()) || (!!t.id && t.id === favorito.id)),
    }),
    [favorito, salvar],
  )

  return <FavoritoContext.Provider value={valor}>{children}</FavoritoContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorito(): Ctx {
  const ctx = useContext(FavoritoContext)
  if (!ctx) throw new Error('useFavorito precisa estar dentro de <FavoritoProvider>')
  return ctx
}
