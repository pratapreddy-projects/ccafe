import { useSyncExternalStore, type ReactNode } from 'react'
import type { Persistor } from 'redux-persist'

interface PersistGateProps {
  persistor: Persistor
  loading: ReactNode
  children: ReactNode
}

/** Minimal typed PersistGate: renders children once persisted state is rehydrated. */
export function PersistGate({ persistor, loading, children }: PersistGateProps) {
  const bootstrapped = useSyncExternalStore(
    (onChange) => persistor.subscribe(onChange),
    () => persistor.getState().bootstrapped,
  )
  return <>{bootstrapped ? children : loading}</>
}
