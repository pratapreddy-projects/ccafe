/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_USE_MOCK_API?: string
  readonly VITE_PAYMENT_MODE?: string
  readonly VITE_RAZORPAY_KEY_ID?: string
  readonly VITE_GOOGLE_CLIENT_ID?: string
  readonly VITE_API_TIMEOUT_MS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
