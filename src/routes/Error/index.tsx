import { Link, isRouteErrorResponse, useRouteError } from 'react-router'
import { BallMark, IconArrowRight } from '../../components/Icons'
import Logo from '../../components/Logo'

export default function Error() {
  const err = useRouteError()
  const is404 = !err || (isRouteErrorResponse(err) && err.status === 404)

  return (
    <div className="court-bg relative flex min-h-screen flex-col overflow-hidden bg-court-900 text-slate-100">
      <div className="container-page flex h-[72px] items-center">
        <Logo />
      </div>
      <div className="container-page flex flex-grow flex-col items-center justify-center pb-24 text-center">
        <div className="relative flex items-center justify-center gap-2 sm:gap-4">
          <span className="font-display-tight text-[7rem] font-extrabold text-white sm:text-[10rem]">{is404 ? '4' : '5'}</span>
          <BallMark size={150} className="-mt-2 animate-float sm:h-[220px] sm:w-[220px]" />
          <span className="font-display-tight text-[7rem] font-extrabold text-white sm:text-[10rem]">{is404 ? '4' : '0'}</span>
        </div>
        <h1 className="font-display mt-2 text-3xl font-bold uppercase tracking-wide text-white">
          {is404 ? 'Bola fora da quadra' : 'Falta técnica'}
        </h1>
        <p className="mt-3 max-w-md text-slate-400">
          {is404
            ? 'A página que você está procurando não existe ou foi movida.'
            : 'Algo deu errado ao carregar esta página. Tente novamente em instantes.'}
        </p>
        <Link to="/" className="btn-primary mt-9">
          Voltar para a Home <IconArrowRight size={18} />
        </Link>
      </div>
    </div>
  )
}
