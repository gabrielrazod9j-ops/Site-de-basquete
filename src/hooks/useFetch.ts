import { useCallback, useEffect, useRef, useState } from 'react'

export interface FetchState<T> {
  data: T | null
  loading: boolean
  error: string | null
  /** Momento da última resposta bem-sucedida. */
  updatedAt: Date | null
  refetch: () => void
}

interface Options {
  /** Refaz a requisição a cada N ms (0 = desligado). */
  refreshMs?: number
}

/**
 * Hook de dados genérico: carrega, cancela requisições antigas (AbortController),
 * expõe loading/erro e permite atualização automática.
 */
export function useFetch<T>(
  loader: (signal: AbortSignal) => Promise<T>,
  deps: ReadonlyArray<unknown>,
  { refreshMs = 0 }: Options = {},
): FetchState<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const [tick, setTick] = useState(0)

  const loaderRef = useRef(loader)
  useEffect(() => {
    loaderRef.current = loader
  })

  useEffect(() => {
    const controller = new AbortController()
    // Só mostra o "carregando" na primeira carga ou quando as deps mudam.
    setLoading(true)
    setError(null)

    loaderRef
      .current(controller.signal)
      .then((result) => {
        setData(result)
        setUpdatedAt(new Date())
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Erro desconhecido')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  useEffect(() => {
    if (!refreshMs) return
    const id = window.setInterval(() => {
      // atualização silenciosa em segundo plano
      loaderRef
        .current(new AbortController().signal)
        .then((result) => {
          setData(result)
          setUpdatedAt(new Date())
          setError(null)
        })
        .catch(() => undefined)
    }, refreshMs)
    return () => window.clearInterval(id)
  }, [refreshMs])

  const refetch = useCallback(() => setTick((t) => t + 1), [])

  return { data, loading, error, updatedAt, refetch }
}
