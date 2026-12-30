import { CircleAlert, RotateCcw } from 'lucide-react'
import { Button } from './Button'

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card-luxe flex flex-col items-center gap-4 px-6 py-12 text-center">
      <CircleAlert className="h-10 w-10 text-red-600" aria-hidden="true" />
      <p className="max-w-md text-espresso-700">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} leftIcon={<RotateCcw className="h-4 w-4" />}>
          Try again
        </Button>
      )}
    </div>
  )
}
