import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error', error, info.componentStack)
  }

  override render() {
    if (!this.state.hasError) return this.props.children
    return (
      <main className="grid min-h-screen place-items-center bg-espresso-950 px-6 text-center text-cream-100">
        <div className="max-w-md">
          <p className="eyebrow mb-4">Spilled the beans</p>
          <h1 className="text-4xl font-semibold">Something went wrong</h1>
          <p className="mt-4 text-cream-200/70">An unexpected error occurred. Please refresh the page to continue.</p>
          <button
            type="button"
            onClick={() => window.location.assign('/')}
            className="mt-8 rounded-full bg-gold-400 px-6 py-3 font-semibold text-espresso-950"
          >
            Back to home
          </button>
        </div>
      </main>
    )
  }
}
