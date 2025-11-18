/**
 * Notification Adapter Interface
 * Allows plugging in different notification systems (email, SMS, push, webhooks, etc.)
 */

import { logger } from '../logger'

export interface NotificationPayload {
  recipientId: string
  title: string
  body: string
  data?: Record<string, any>
  priority?: 'low' | 'normal' | 'high'
}

export interface NotificationResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Base interface for notification providers
 */
export interface INotificationAdapter {
  name: string
  send(payload: NotificationPayload): Promise<NotificationResult>
  isAvailable(): Promise<boolean>
}

/**
 * Console Logger Adapter (for development)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  name = 'Console'

  async send(payload: NotificationPayload): Promise<NotificationResult> {
    logger.info('Notification sent (console)', {
      recipient: payload.recipientId,
      title: payload.title,
    })

    console.log('\n📬 NOTIFICATION')
    console.log(`To: ${payload.recipientId}`)
    console.log(`Title: ${payload.title}`)
    console.log(`Body: ${payload.body}`)
    if (payload.data) {
      console.log(`Data: ${JSON.stringify(payload.data)}`)
    }
    console.log('─'.repeat(50) + '\n')

    return { success: true, messageId: `console-${Date.now()}` }
  }

  async isAvailable(): Promise<boolean> {
    return true
  }
}

/**
 * Email Adapter (stub - implement with SendGrid, AWS SES, etc.)
 */
export class EmailNotificationAdapter implements INotificationAdapter {
  name = 'Email'
  private apiKey?: string

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.EMAIL_API_KEY
  }

  async send(payload: NotificationPayload): Promise<NotificationResult> {
    // TODO: Implement actual email sending
    logger.info('Email notification (stub)', { recipient: payload.recipientId })

    return {
      success: true,
      messageId: `email-stub-${Date.now()}`,
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.apiKey
  }
}

/**
 * Webhook Adapter
 */
export class WebhookNotificationAdapter implements INotificationAdapter {
  name = 'Webhook'
  private webhookUrl: string

  constructor(webhookUrl: string) {
    this.webhookUrl = webhookUrl
  }

  async send(payload: NotificationPayload): Promise<NotificationResult> {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        return {
          success: false,
          error: `Webhook returned ${response.status}`,
        }
      }

      return { success: true, messageId: `webhook-${Date.now()}` }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.webhookUrl
  }
}

/**
 * Notification Adapter Registry
 */
class NotificationAdapterRegistry {
  private adapters: Map<string, INotificationAdapter> = new Map()
  private defaultAdapter: string = 'console'

  register(key: string, adapter: INotificationAdapter): void {
    this.adapters.set(key, adapter)
  }

  get(key?: string): INotificationAdapter {
    const adapterKey = key || this.defaultAdapter
    const adapter = this.adapters.get(adapterKey)

    if (!adapter) {
      throw new Error(`Notification adapter '${adapterKey}' not found`)
    }

    return adapter
  }

  setDefault(key: string): void {
    if (!this.adapters.has(key)) {
      throw new Error(`Cannot set default to non-existent adapter '${key}'`)
    }
    this.defaultAdapter = key
  }

  list(): string[] {
    return Array.from(this.adapters.keys())
  }

  /**
   * Broadcast to multiple adapters
   */
  async broadcast(
    payload: NotificationPayload,
    adapters?: string[]
  ): Promise<Record<string, NotificationResult>> {
    const targetAdapters = adapters || this.list()
    const results: Record<string, NotificationResult> = {}

    await Promise.all(
      targetAdapters.map(async (key) => {
        try {
          const adapter = this.get(key)
          results[key] = await adapter.send(payload)
        } catch (error) {
          results[key] = {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
          }
        }
      })
    )

    return results
  }
}

// Global registry instance
export const notificationAdapters = new NotificationAdapterRegistry()

// Register default adapters
notificationAdapters.register('console', new ConsoleNotificationAdapter())
notificationAdapters.register('email', new EmailNotificationAdapter())
