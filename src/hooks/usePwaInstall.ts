import { useCallback, useEffect, useState } from 'react'

// Evento do Chrome/Edge/Android que permite mostrar nosso próprio botão "Instalar"
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** Controla a instalação do PWA. `podeInstalar` fica true quando o navegador oferece instalar. */
export function usePwaInstall() {
  const [evento, setEvento] = useState<BeforeInstallPromptEvent | null>(null)
  const [instalado, setInstalado] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches,
  )

  useEffect(() => {
    const aoOferecer = (e: Event) => {
      e.preventDefault() // impede a mini-barra automática; mostramos o nosso botão
      setEvento(e as BeforeInstallPromptEvent)
    }
    const aoInstalar = () => {
      setInstalado(true)
      setEvento(null)
    }
    window.addEventListener('beforeinstallprompt', aoOferecer)
    window.addEventListener('appinstalled', aoInstalar)
    return () => {
      window.removeEventListener('beforeinstallprompt', aoOferecer)
      window.removeEventListener('appinstalled', aoInstalar)
    }
  }, [])

  const instalar = useCallback(async () => {
    if (!evento) return
    await evento.prompt()
    const { outcome } = await evento.userChoice
    if (outcome === 'accepted') setInstalado(true)
    setEvento(null)
  }, [evento])

  // iPhone/iPad (Safari) não tem o evento: a instalação é manual pelo menu "Compartilhar"
  const ehIos = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)

  return { podeInstalar: !!evento && !instalado, instalar, instalado, mostrarDicaIos: ehIos && !instalado }
}
