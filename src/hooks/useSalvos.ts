import { useCallback, useEffect, useState } from 'react'
import type { Noticia } from '../lib/espn'
import { textoPuro, urlSegura } from '../lib/seguranca'

const CHAVE_SALVOS = 'nbarazo:noticias-salvas'
const CHAVE_LIDAS = 'nbarazo:noticias-lidas'
const MAX_SALVOS = 60
const MAX_LIDAS = 300

function ler<T>(chave: string, fallback: T): T {
  try {
    const bruto = localStorage.getItem(chave)
    return bruto ? (JSON.parse(bruto) as T) : fallback
  } catch {
    return fallback
  }
}
function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* armazenamento cheio ou bloqueado */
  }
}

/** Revalida o que veio do localStorage (pode ter sido editado à mão). */
function sanear(lista: unknown): Noticia[] {
  if (!Array.isArray(lista)) return []
  return lista
    .map((o: Record<string, unknown>): Noticia | null => {
      const link = urlSegura(o?.link)
      if (!link) return null
      return {
        id: String(o.id ?? link).slice(0, 64),
        titulo: textoPuro(o.titulo, 220),
        resumo: textoPuro(o.resumo, 320),
        link,
        imagem: urlSegura(o.imagem),
        data: typeof o.data === 'string' ? o.data : '',
        fonte: textoPuro(o.fonte, 60),
        idioma: o.idioma === 'pt' ? 'pt' : 'en',
      }
    })
    .filter((n): n is Noticia => n !== null)
    .slice(0, MAX_SALVOS)
}

/** Notícias salvas para ler depois e marcação de lidas (tudo neste navegador). */
export function useSalvos() {
  const [salvos, setSalvos] = useState<Noticia[]>(() => sanear(ler(CHAVE_SALVOS, [])))
  const [lidas, setLidas] = useState<Set<string>>(() => new Set(ler<string[]>(CHAVE_LIDAS, []).filter((x) => typeof x === 'string')))

  // sincroniza entre abas
  useEffect(() => {
    const aoMudar = (e: StorageEvent) => {
      if (e.key === CHAVE_SALVOS) setSalvos(sanear(ler(CHAVE_SALVOS, [])))
    }
    window.addEventListener('storage', aoMudar)
    return () => window.removeEventListener('storage', aoMudar)
  }, [])

  const alternar = useCallback((n: Noticia) => {
    setSalvos((atual) => {
      const novo = atual.some((x) => x.link === n.link) ? atual.filter((x) => x.link !== n.link) : [n, ...atual].slice(0, MAX_SALVOS)
      gravar(CHAVE_SALVOS, novo)
      return novo
    })
  }, [])

  const marcarLida = useCallback((link: string) => {
    setLidas((atual) => {
      if (atual.has(link)) return atual
      const novo = new Set([link, ...atual])
      gravar(CHAVE_LIDAS, [...novo].slice(0, MAX_LIDAS))
      return novo
    })
  }, [])

  const estaSalva = useCallback((link: string) => salvos.some((x) => x.link === link), [salvos])

  return { salvos, alternar, estaSalva, lidas, marcarLida }
}
