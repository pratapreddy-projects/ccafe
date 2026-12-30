import { env } from '@/config/env'
import { AppError } from '@/utils/errors'

const GIS_SRC = 'https://accounts.google.com/gsi/client'

let scriptPromise: Promise<void> | null = null

export const loadScript = (src: string): Promise<void> =>
  new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new AppError('Failed to load a required script. Check your connection.'))
    document.head.appendChild(script)
  })

export const isGoogleSignInConfigured = (): boolean => env.googleClientId.length > 0

/**
 * Obtains a Google ID token via Google Identity Services.
 * The token must be verified by the backend (`POST /auth/google`).
 */
export const requestGoogleCredential = async (): Promise<string> => {
  if (!isGoogleSignInConfigured()) {
    if (env.isMockApi) return 'demo:google.guest@gmail.com'
    throw new AppError('Google Sign-In is not configured.')
  }
  scriptPromise ??= loadScript(GIS_SRC)
  await scriptPromise
  const googleId = window.google?.accounts.id
  if (!googleId) throw new AppError('Google Sign-In is unavailable right now.')

  return new Promise((resolve, reject) => {
    googleId.initialize({
      client_id: env.googleClientId,
      callback: (response) => resolve(response.credential),
    })
    googleId.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        reject(new AppError('Google Sign-In was dismissed.'))
      }
    })
  })
}
