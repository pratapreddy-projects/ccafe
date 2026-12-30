export {}

declare global {
  interface RazorpaySuccessResponse {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
  }

  interface RazorpayFailureResponse {
    error: { code: string; description: string; reason?: string }
  }

  interface RazorpayOptions {
    key: string
    amount: number
    currency: string
    name: string
    description?: string
    image?: string
    order_id: string
    prefill?: { name?: string; email?: string; contact?: string; method?: string }
    notes?: Record<string, string>
    theme?: { color?: string }
    handler: (response: RazorpaySuccessResponse) => void
    modal?: { ondismiss?: () => void; escape?: boolean }
  }

  interface RazorpayInstance {
    open: () => void
    on: (event: 'payment.failed', callback: (response: RazorpayFailureResponse) => void) => void
  }

  interface GoogleCredentialResponse {
    credential: string
  }

  interface GoogleAccountsId {
    initialize: (config: { client_id: string; callback: (response: GoogleCredentialResponse) => void }) => void
    prompt: (listener?: (notification: { isNotDisplayed: () => boolean; isSkippedMoment: () => boolean }) => void) => void
  }

  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance
    google?: { accounts: { id: GoogleAccountsId } }
  }
}
