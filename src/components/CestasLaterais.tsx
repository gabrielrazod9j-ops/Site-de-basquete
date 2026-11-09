/**
 * Cestas decorativas nas laterais (fixas na tela, só enfeite).
 * Tabela de vidro, aro metálico com brilho laranja, rede de losangos e uma bola que
 * cai na cesta de tempos em tempos (a rede balança quando a bola passa).
 * Em telas médias elas ficam coladas na borda; em telas largas aparecem maiores.
 */

// rede: losangos desenhados com linhas que se cruzam, afinando para baixo
const TOPO_Y = 90
const BASE_Y = 150
const larguraTopo = 54
const larguraBase = 28
function linhasRede() {
  const n = 6
  const d: string[] = []
  const x = (i: number, t: number) => {
    const w = larguraTopo + (larguraBase - larguraTopo) * t
    return 60 - w / 2 + (w * i) / n
  }
  for (let i = 0; i <= n; i++) {
    // diagonais nos dois sentidos
    d.push(`M${x(i, 0)} ${TOPO_Y}L${x(Math.min(n, i + 1) - (i === n ? 1 : 0), 1)} ${BASE_Y}`)
    d.push(`M${x(i, 0)} ${TOPO_Y}L${x(Math.max(0, i - 1) + (i === 0 ? 1 : 0), 1)} ${BASE_Y}`)
  }
  for (const t of [0.28, 0.52, 0.76]) {
    const y = TOPO_Y + (BASE_Y - TOPO_Y) * t
    d.push(`M${x(0, t)} ${y}L${x(n, t)} ${y}`)
  }
  return d.join('')
}
const REDE = linhasRede()

function Cesta({ lado, atraso }: { lado: 'esq' | 'dir'; atraso: string }) {
  const id = `cesta-${lado}`
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 z-0 hidden w-[72px] min-[1100px]:block min-[1560px]:w-[112px] ${
        lado === 'esq' ? 'left-0 min-[1560px]:left-4' : 'right-0 min-[1560px]:right-4'
      }`}
      style={{ ...(lado === 'dir' ? { transform: 'scaleX(-1)' } : {}), ['--atraso' as string]: atraso }}
    >
      {/* cabos que seguram a tabela, vindo do teto */}
      <div className="relative mx-auto h-[22vh] w-[84%]">
        <span className="absolute left-[8%] top-0 h-full w-px bg-gradient-to-b from-transparent to-white/30" />
        <span className="absolute right-[8%] top-0 h-full w-px bg-gradient-to-b from-transparent to-white/30" />
      </div>

      <svg viewBox="0 0 120 190" className="block w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={`${id}-vidro`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#cfe0ff" stopOpacity="0.28" />
            <stop offset="0.5" stopColor="#8aa4d6" stopOpacity="0.08" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id={`${id}-aro`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffc08a" />
            <stop offset="0.5" stopColor="#ff7a1a" />
            <stop offset="1" stopColor="#c24a05" />
          </linearGradient>
          <radialGradient id={`${id}-bola`} cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#ffa24a" />
            <stop offset="0.6" stopColor="#f26a1b" />
            <stop offset="1" stopColor="#b8420b" />
          </radialGradient>
          <filter id={`${id}-brilho`} x="-60%" y="-200%" width="220%" height="500%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {/* brilho laranja do aro */}
        <ellipse cx="60" cy={TOPO_Y} rx="32" ry="8" fill="#ff7a1a" opacity="0.5" filter={`url(#${id}-brilho)`} />

        {/* tabela de vidro com moldura */}
        <rect x="6" y="6" width="108" height="72" rx="6" fill={`url(#${id}-vidro)`} stroke="#fff" strokeOpacity="0.45" strokeWidth="2" />
        <rect x="10" y="10" width="100" height="64" rx="4" stroke="#fff" strokeOpacity="0.12" />
        {/* reflexo diagonal no vidro */}
        <path d="M14 70 54 12M30 70 70 12" stroke="#fff" strokeOpacity="0.1" strokeWidth="5" strokeLinecap="round" />
        {/* quadrado laranja atrás do aro */}
        <rect x="40" y="36" width="40" height="32" rx="2" stroke="#ff7a1a" strokeWidth="2.4" />
        {/* parafusos nos cantos */}
        {[
          [11, 11],
          [109, 11],
          [11, 73],
          [109, 73],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" fill="#fff" fillOpacity="0.5" />
        ))}
        {/* suporte do aro */}
        <path d="M60 78v8" stroke="#ff9a4d" strokeWidth="4" strokeLinecap="round" />

        {/* rede (balança sempre; estica quando a bola passa) */}
        <g className="rede-balanco">
          <g className="rede-esticar" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.1" strokeLinecap="round">
            <path d={REDE} />
          </g>
        </g>

        {/* bola caindo na cesta: aparece de cima, atravessa o aro e some na rede */}
        <g className="bola-na-cesta">
          <circle cx="60" cy="0" r="12" fill={`url(#${id}-bola)`} />
          <g stroke="#1a0b02" strokeWidth="1.3" strokeLinecap="round">
            <path d="M60 -12v24M48 0h24" />
            <path d="M52 -9c3 3 4.500 6 4.500 9S55 6 52 9M68 -9c-3 3-4.500 6-4.500 9S65 6 68 9" />
          </g>
        </g>

        {/* aro: frente por cima da bola e da rede */}
        <ellipse cx="60" cy={TOPO_Y} rx="29" ry="7.500" stroke={`url(#${id}-aro)`} strokeWidth="5.500" />
        <path d={`M33 ${TOPO_Y - 1.500}a29 7.500 0 0 1 54 0`} stroke="#fff" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
    </div>
  )
}

export default function CestasLaterais() {
  return (
    <>
      <Cesta lado="esq" atraso="0s" />
      <Cesta lado="dir" atraso="-5s" />
    </>
  )
}
