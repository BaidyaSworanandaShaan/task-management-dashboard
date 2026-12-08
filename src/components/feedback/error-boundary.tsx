import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  /** Rendered instead of `children` after a render error. */
  fallback: (props: { error: Error; reset: () => void }) => ReactNode
  /** Called when the boundary resets (e.g. to clear a query error). */
  onReset?: () => void
}

interface ErrorBoundaryState {
  error: Error | null
}

/** Catches render errors below it. Has to be a class component. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In production this is where an error-reporting service would be called.
    console.error('Uncaught render error', error, info.componentStack)
  }

  reset = () => {
    this.props.onReset?.()
    this.setState({ error: null })
  }

  render() {
    if (this.state.error) return this.props.fallback({ error: this.state.error, reset: this.reset })
    return this.props.children
  }
}
