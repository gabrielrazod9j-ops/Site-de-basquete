/** Meia quadra da NBA desenhada só com linhas (garrafão, lance livre, arco de 3 pontos...). */
export default function QuadraLinhas({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="-10 -10 520 490"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {/* limites da quadra */}
      <rect x="0" y="0" width="500" height="470" />
      {/* garrafão e linha do lance livre */}
      <rect x="170" y="0" width="160" height="190" />
      <rect x="190" y="0" width="120" height="190" opacity="0.5" />
      <path d="M190 190a60 60 0 0 0 120 0" />
      <path d="M190 190a60 60 0 0 1 120 0" strokeDasharray="7 9" />
      {/* tabela, aro e área restrita */}
      <path d="M220 40h60" strokeWidth="3.4" />
      <circle cx="250" cy="52" r="7.5" />
      <path d="M210 52a40 40 0 0 0 80 0" />
      <path d="M210 40v12M290 40v12" />
      {/* linha de 3 pontos */}
      <path d="M30 0v141a237.5 237.5 0 0 0 440 0V0" />
      {/* círculo do meio da quadra */}
      <path d="M190 470a60 60 0 0 1 120 0" />
      <path d="M220 470a30 30 0 0 1 60 0" opacity="0.6" />
    </svg>
  )
}
