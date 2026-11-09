/** "há 3 horas", "ontem"... em português. */
export function tempoRelativo(iso: string): string {
  const t = new Date(iso).getTime()
  if (!t) return ''
  const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
  const min = Math.round((t - Date.now()) / 60_000)
  if (Math.abs(min) < 60) return rtf.format(min, 'minute')
  const h = Math.round(min / 60)
  if (Math.abs(h) < 24) return rtf.format(h, 'hour')
  const d = Math.round(h / 24)
  if (Math.abs(d) < 30) return rtf.format(d, 'day')
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}
