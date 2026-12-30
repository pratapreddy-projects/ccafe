import { env } from '@/config/env'
import { AppError } from '@/utils/errors'
import { api } from './api'
import { mockDelay, writeDb } from './mock/mockDb'

export const newsletterService = {
  async subscribe(email: string): Promise<void> {
    const normalised = email.trim().toLowerCase()
    if (env.isMockApi) {
      await mockDelay(500)
      writeDb((db) => {
        if (db.newsletter.includes(normalised)) throw new AppError('You are already subscribed — thank you!', 409)
        db.newsletter.push(normalised)
      })
      return
    }
    await api.post('/newsletter/subscribe', { email: normalised })
  },
}
