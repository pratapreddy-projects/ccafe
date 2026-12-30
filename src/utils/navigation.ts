/** Reads a safe in-app redirect target from router state (set by ProtectedRoute). */
export const getRedirectPath = (state: unknown, fallback = '/'): string => {
  if (typeof state === 'object' && state !== null && 'from' in state && typeof state.from === 'string') {
    const target = state.from
    if (target.startsWith('/') && !target.startsWith('//') && target !== '/login' && target !== '/register') return target
  }
  return fallback
}
