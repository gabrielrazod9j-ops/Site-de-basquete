import type { ReactNode, SVGProps } from 'react'

/**
 * Conjunto de ícones próprio do NBARazo.
 * Grade 24x24, traço de 1.75px, pontas arredondadas: todos seguem o mesmo
 * peso visual, herdam `currentColor` e escalam via `size`.
 */
export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  size?: number | string
}

function Base({ size = 20, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

/** Bola de basquete (contorno). */
export const IconBall = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9.25" />
    <path d="M12 2.75v18.5" />
    <path d="M2.75 12h18.5" />
    <path d="M5.2 5.2c2.6 2 3.9 4.2 3.9 6.8s-1.300 4.800-3.900 6.800" />
    <path d="M18.800 5.200c-2.600 2-3.900 4.200-3.900 6.800s1.300 4.800 3.900 6.800" />
  </Base>
)

/** Bola de basquete preenchida com gradiente — usada no logo e no hero. */
export function BallMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ball-g" cx="35%" cy="28%" r="85%">
          <stop offset="0" stopColor="#ffb066" />
          <stop offset="0.55" stopColor="#ff7a1a" />
          <stop offset="1" stopColor="#b8420b" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="url(#ball-g)" />
      <g stroke="#1a0b02" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.92">
        <path d="M32 3v58" />
        <path d="M3 32h58" />
        <path d="M10.500 10.500C18.500 17.500 22 24.500 22 32s-3.500 14.500-11.500 21.500" />
        <path d="M53.500 10.500C45.500 17.500 42 24.500 42 32s3.500 14.500 11.500 21.500" />
      </g>
      <circle cx="32" cy="32" r="29" fill="none" stroke="#1a0b02" strokeWidth="2.4" />
      <ellipse cx="24" cy="17" rx="9" ry="5" fill="#fff" opacity="0.14" transform="rotate(-28 24 17)" />
    </svg>
  )
}

export const IconHome = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.500 10.800 12 3.500l8.500 7.300" />
    <path d="M5.500 9.500V20a.5.5 0 0 0 .5.5h3.500v-5.500h5v5.500H18a.5.5 0 0 0 .5-.5V9.500" />
  </Base>
)

/** Placar / jogos ao vivo. */
export const IconLive = (p: IconProps) => (
  <Base {...p}>
    <rect x="2.750" y="5" width="18.500" height="12.500" rx="2.500" />
    <path d="M8 21h8" />
    <path d="M12 17.500V21" />
    <path d="M7.500 11.250h2.500M14 11.250h2.500" />
    <path d="M12 9v4.500" />
  </Base>
)

/** Tabela de classificação. */
export const IconTable = (p: IconProps) => (
  <Base {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2.500" />
    <path d="M3 9.500h18" />
    <path d="M3 14.750h18" />
    <path d="M9 9.500V20" />
  </Base>
)

/** Escudo — times. */
export const IconShield = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3 4.500 5.800v5.700c0 4.600 3 8 7.500 9.500 4.500-1.500 7.500-4.900 7.500-9.500V5.800L12 3Z" />
    <path d="m9 11.800 2.200 2.200L15.500 9.700" />
  </Base>
)

export const IconUsers = (p: IconProps) => (
  <Base {...p}>
    <circle cx="9" cy="8" r="3.500" />
    <path d="M2.500 20c.4-3.400 3.100-5.500 6.500-5.500s6.100 2.100 6.500 5.500" />
    <path d="M16 4.700a3.500 3.500 0 0 1 0 6.600" />
    <path d="M18 14.800c1.900.7 3.200 2.400 3.500 5.200" />
  </Base>
)

export const IconTrophy = (p: IconProps) => (
  <Base {...p}>
    <path d="M7.500 3.500h9v6.200a4.500 4.500 0 0 1-9 0V3.500Z" />
    <path d="M7.500 5.500H4.500v1.200c0 2 1.300 3.400 3.300 3.600" />
    <path d="M16.500 5.500h3v1.200c0 2-1.300 3.400-3.300 3.600" />
    <path d="M12 14.200v3.300" />
    <path d="M8.500 20.500h7" />
    <path d="M9.500 17.500h5l.6 3h-6.200l.6-3Z" />
  </Base>
)

export const IconMedal = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="15" r="5.500" />
    <path d="m8.700 10.500-2.700-7h4.400l1.600 4" />
    <path d="m15.300 10.500 2.700-7h-4.400L12 7.500" />
    <path d="m12 12.600.8 1.600 1.800.3-1.300 1.200.3 1.800-1.600-.9-1.600.9.3-1.800-1.300-1.200 1.800-.3.8-1.600Z" />
  </Base>
)

export const IconSearch = (p: IconProps) => (
  <Base {...p}>
    <circle cx="11" cy="11" r="6.500" />
    <path d="m20 20-4.200-4.200" />
  </Base>
)

export const IconMenu = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Base>
)

export const IconClose = (p: IconProps) => (
  <Base {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Base>
)

export const IconArrowRight = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.500 12h15" />
    <path d="m13.500 6 6 6-6 6" />
  </Base>
)

export const IconChevronLeft = (p: IconProps) => (
  <Base {...p}>
    <path d="m14.500 5.500-6.500 6.500 6.500 6.500" />
  </Base>
)

export const IconChevronRight = (p: IconProps) => (
  <Base {...p}>
    <path d="m9.500 5.500 6.500 6.500-6.500 6.500" />
  </Base>
)

export const IconChevronDown = (p: IconProps) => (
  <Base {...p}>
    <path d="m5.500 9.500 6.500 6.500 6.500-6.500" />
  </Base>
)

export const IconRefresh = (p: IconProps) => (
  <Base {...p}>
    <path d="M20 11.500A8 8 0 0 0 5.800 6.800L4 8.700" />
    <path d="M4 4v4.700h4.700" />
    <path d="M4 12.500a8 8 0 0 0 14.200 4.700L20 15.300" />
    <path d="M20 20v-4.700h-4.700" />
  </Base>
)

export const IconFlame = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 21c3.900 0 6.500-2.600 6.500-6.200 0-2.800-1.600-4.600-3-6.200-.8-.9-1.300-2-1.300-3.600-2.700 1.400-4.200 3.600-4.600 5.700-.9-.6-1.400-1.600-1.500-2.700C6.800 9.600 5.500 12 5.500 14.800 5.500 18.400 8.100 21 12 21Z" />
    <path d="M12 21c-1.700 0-2.800-1.100-2.800-2.700 0-1.300.8-2.200 1.600-3 .4-.4.800-.9 1-1.600 1.400.9 3 2.200 3 4.400 0 1.800-1.100 2.900-2.800 2.900Z" />
  </Base>
)

export const IconTarget = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.500" />
    <circle cx="12" cy="12" r="4.500" />
    <circle cx="12" cy="12" r=".9" fill="currentColor" />
  </Base>
)

export const IconStar = (p: IconProps) => (
  <Base {...p}>
    <path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.800-5.200-2.800-5.200 2.800 1-5.800L3.500 9.700l5.900-.8L12 3.500Z" />
  </Base>
)

export const IconPin = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 21s6.500-5.700 6.500-11a6.500 6.500 0 0 0-13 0c0 5.300 6.500 11 6.500 11Z" />
    <circle cx="12" cy="10" r="2.300" />
  </Base>
)

export const IconTv = (p: IconProps) => (
  <Base {...p}>
    <rect x="3" y="6.500" width="18" height="12" rx="2.500" />
    <path d="m8.500 3 3.500 3.500L15.500 3" />
  </Base>
)

export const IconCalendar = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.500" y="5" width="17" height="15.500" rx="2.500" />
    <path d="M3.500 10h17M8 3v4M16 3v4" />
  </Base>
)

export const IconAlert = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.800 2.800 19.500a1 1 0 0 0 .9 1.500h16.600a1 1 0 0 0 .9-1.500L12 3.800Z" />
    <path d="M12 10v4.200" />
    <circle cx="12" cy="17.300" r=".6" fill="currentColor" />
  </Base>
)

export const IconWifiOff = (p: IconProps) => (
  <Base {...p}>
    <path d="m3 3 18 18" />
    <path d="M8.500 16.200a5 5 0 0 1 7 0" />
    <path d="M5 12.700a10 10 0 0 1 3-2" />
    <path d="M15 10.800a10 10 0 0 1 4 1.900" />
    <circle cx="12" cy="19.500" r=".7" fill="currentColor" />
  </Base>
)

export const IconBolt = (p: IconProps) => (
  <Base {...p}>
    <path d="M13 2.800 4.800 13.200a.6.6 0 0 0 .5 1H11l-1 7 8.200-10.400a.6.6 0 0 0-.5-1H12l1-7Z" />
  </Base>
)

export const IconGithub = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 19c-4.300 1.400-4.300-2.500-6-3m12 5v-3.500c0-1 .1-1.400-.5-2 2.800-.3 5.500-1.400 5.500-6a4.600 4.600 0 0 0-1.300-3.200 4.200 4.200 0 0 0-.1-3.200s-1.100-.3-3.500 1.300a12.300 12.300 0 0 0-6.200 0C6.500 2.800 5.400 3.100 5.400 3.100a4.200 4.200 0 0 0-.1 3.200A4.600 4.600 0 0 0 4 9.500c0 4.600 2.700 5.700 5.500 6-.6.600-.6 1.200-.5 2V21" />
  </Base>
)

export const IconPlay = (p: IconProps) => (
  <Base {...p}>
    <path d="M7.500 4.800v14.400a.8.8 0 0 0 1.200.7l11.400-7.200a.8.8 0 0 0 0-1.400L8.700 4.100a.8.8 0 0 0-1.200.7Z" />
  </Base>
)

export const IconVideo = (p: IconProps) => (
  <Base {...p}>
    <rect x="2.500" y="5.500" width="14" height="13" rx="2.500" />
    <path d="m16.500 10.200 5-3v9.600l-5-3" />
  </Base>
)

export const IconNews = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 4.500h11.500a1.500 1.500 0 0 1 1.500 1.500v14H6.500A2.500 2.500 0 0 1 4 17.500V5.500a1 1 0 0 1 1-1Z" />
    <path d="M18 9h1.500a1 1 0 0 1 1 1v7.500a2.500 2.500 0 0 1-2.500 2.500" />
    <path d="M7.500 8h6M7.500 11.500h6M7.500 15h3.500" />
  </Base>
)

export const IconExternal = (p: IconProps) => (
  <Base {...p}>
    <path d="M14 4.500h5.500V10" />
    <path d="m19.500 4.500-8 8" />
    <path d="M17.500 14v4a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 18V8A1.500 1.500 0 0 1 6 6.500h4" />
  </Base>
)

export const IconDownload = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.500v11" />
    <path d="m7.500 10.500 4.500 4.500 4.500-4.500" />
    <path d="M4.500 17.500v1.200a1.800 1.800 0 0 0 1.800 1.800h11.400a1.800 1.800 0 0 0 1.800-1.800v-1.200" />
  </Base>
)

export const IconVolume = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 9.500v5h3.500l4.500 3.800V5.700L7.500 9.500H4Z" />
    <path d="M15.500 9a4 4 0 0 1 0 6" />
    <path d="M18 6.500a7.500 7.500 0 0 1 0 11" />
  </Base>
)

export const IconVolumeOff = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 9.500v5h3.500l4.500 3.800V5.700L7.500 9.500H4Z" />
    <path d="m16 9.500 5 5M21 9.500l-5 5" />
  </Base>
)

export const IconHeart = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 20.500s-8-4.700-8-10.800A4.700 4.700 0 0 1 12 6.800a4.700 4.700 0 0 1 8 2.900c0 6.100-8 10.800-8 10.800Z" />
  </Base>
)

export const IconClock = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M12 7.500V12l3 2" />
  </Base>
)

export const IconCornerDownLeft = (p: IconProps) => (
  <Base {...p}>
    <path d="M19.500 5v6.500a2 2 0 0 1-2 2H5" />
    <path d="m9 9.500-4.500 4 4.500 4" />
  </Base>
)

/* ---------- ícones adicionados na v2 ---------- */
export const IconChart = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 20.5h17" />
    <path d="M4 16l4.5-5 3.5 3 7-8" />
    <path d="M15 6h4v4" />
  </Base>
)
export const IconList = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <circle cx="4.5" cy="6" r="1" />
    <circle cx="4.5" cy="12" r="1" />
    <circle cx="4.5" cy="18" r="1" />
  </Base>
)
export const IconGrid = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
  </Base>
)
export const IconBookmark = (p: IconProps) => (
  <Base {...p}>
    <path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" />
  </Base>
)
export const IconShare = (p: IconProps) => (
  <Base {...p}>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4" />
  </Base>
)
export const IconCourt = (p: IconProps) => (
  <Base {...p}>
    <rect x="3" y="3.5" width="18" height="17" rx="1.5" />
    <path d="M9 3.5v6h6v-6" />
    <path d="M5.5 3.5v5a6.5 6.5 0 0 0 13 0v-5" />
  </Base>
)
export const IconHoop = (p: IconProps) => (
  <Base {...p}>
    <rect x="5" y="3" width="14" height="9" rx="1.2" />
    <path d="M9.5 9h5" />
    <path d="M8 12l1.5 8M16 12l-1.5 8M10.5 12l.5 8M13.5 12l-.5 8" />
  </Base>
)
export const IconCheck = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Base>
)
