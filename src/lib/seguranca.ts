/**
 * Pequenas defesas para dados que vêm de APIs de terceiros.
 * O React já escapa textos, mas links e endereços de mídia precisam de validação:
 * um `href="javascript:..."` vindo de uma API seria executado ao clicar.
 */

/** Só aceita URLs http(s) absolutas. Converte http em https. Qualquer outra coisa vira `undefined`. */
export function urlSegura(bruta: unknown): string | undefined {
  if (typeof bruta !== 'string' || bruta.length > 2048) return undefined
  try {
    const u = new URL(bruta.trim())
    if (u.protocol === 'http:') u.protocol = 'https:'
    if (u.protocol !== 'https:') return undefined
    if (u.username || u.password) return undefined
    return u.toString()
  } catch {
    return undefined
  }
}

/** IDs de eventos/times da ESPN são numéricos. Evita montar URLs com texto arbitrário. */
export const idValido = (id: unknown): id is string => typeof id === 'string' && /^\d{1,14}$/.test(id)

/** Sigla de time (ex.: "lal", "gs", "utah"). */
export const siglaValida = (s: unknown): s is string => typeof s === 'string' && /^[a-z]{2,5}$/i.test(s)

/** Remove tags e entidades HTML simples de um texto (para resumos de RSS). */
export function textoPuro(html: unknown, max = 400): string {
  if (typeof html !== 'string') return ''
  const t = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}
