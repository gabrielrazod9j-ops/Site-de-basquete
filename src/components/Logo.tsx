import { Link } from 'react-router'
import { BallMark } from './Icons'

export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} className="group flex items-center gap-2.5" aria-label="NBARazo — página inicial">
      <BallMark size={34} className="transition-transform duration-500 group-hover:rotate-[200deg]" />
      <span className="font-display text-[1.45rem] font-extrabold uppercase leading-none tracking-wide text-white">
        NBA<span className="text-gradient-ember">Razo</span>
      </span>
    </Link>
  )
}
