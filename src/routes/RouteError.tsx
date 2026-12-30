import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { buttonClasses } from '@/utils/styles'

export function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} — ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Something unexpected happened.'
  return (
    <main className="grid min-h-screen place-items-center bg-espresso-950 px-6 text-center text-cream-100">
      <div className="max-w-md">
        <p className="eyebrow mb-4">Spilled the beans</p>
        <h1 className="text-4xl font-semibold">We hit a snag</h1>
        <p className="mt-4 text-cream-200/70">{message}</p>
        <Link to="/" className={buttonClasses('primary', 'lg', 'mt-8')}>
          Back to home
        </Link>
      </div>
    </main>
  )
}
