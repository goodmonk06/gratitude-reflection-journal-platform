# Integration Guide

How to integrate the Gratitude & Reflection Journal Platform with other systems in your ecosystem.

## Table of Contents

1. [Authentication Integration](#authentication-integration)
2. [Notification Integration](#notification-integration)
3. [LLM Provider Integration](#llm-provider-integration)
4. [Event-Driven Integration](#event-driven-integration)
5. [Analytics Export](#analytics-export)
6. [Common Integration Patterns](#common-integration-patterns)

---

## Authentication Integration

### With NextAuth.js

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { prisma } from '@/lib/prisma'

export const authOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    // Your auth providers
  ],
  callbacks: {
    async session({ session, user }) {
      // Attach memberId to session
      session.user.memberId = user.id
      session.user.communityId = user.communityId || 'default'
      return session
    },
  },
}
```

### Protecting API Routes

```typescript
// lib/auth.ts
import { getServerSession } from 'next-auth'
import { UnauthorizedError } from './errors'

export async function requireAuth() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    throw new UnauthorizedError()
  }
  return {
    memberId: session.user.memberId,
    communityId: session.user.communityId,
  }
}

// In API route
export async function POST(request: NextRequest) {
  const { memberId, communityId } = await requireAuth()
  // Use memberId and communityId
}
```

---

## Notification Integration

### Email Notifications (SendGrid)

```typescript
// lib/adapters/notification.adapter.ts
import sgMail from '@sendgrid/mail'

export class SendGridNotificationAdapter implements INotificationAdapter {
  name = 'SendGrid'

  constructor() {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY!)
  }

  async send(payload: NotificationPayload): Promise<NotificationResult> {
    try {
      await sgMail.send({
        to: payload.recipientId, // Assumes recipientId is email
        from: 'noreply@yourapp.com',
        subject: payload.title,
        text: payload.body,
        html: `<p>${payload.body}</p>`,
      })

      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!process.env.SENDGRID_API_KEY
  }
}

// Register
notificationAdapters.register('sendgrid', new SendGridNotificationAdapter())
notificationAdapters.setDefault('sendgrid')
```

### Slack Notifications

```typescript
export class SlackNotificationAdapter implements INotificationAdapter {
  name = 'Slack'
  private webhookUrl: string

  constructor(webhookUrl: string) {
    this.webhookUrl = webhookUrl
  }

  async send(payload: NotificationPayload): Promise<NotificationResult> {
    const response = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `*${payload.title}*\n${payload.body}`,
      }),
    })

    return {
      success: response.ok,
      error: response.ok ? undefined : await response.text(),
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.webhookUrl
  }
}
```

### Triggering Notifications from Events

```typescript
// Example: Send notification on goal completion
eventBus.on<GoalCompletedEvent>('goal.completed', async (event) => {
  await notificationAdapters.get().send({
    recipientId: event.memberId,
    title: 'Goal Completed! 🎉',
    body: `Congratulations! You've completed "${event.title}"`,
    priority: 'high',
  })
})
```

---

## LLM Provider Integration

### Adding Anthropic Claude

```typescript
// lib/adapters/llm.adapter.ts
import Anthropic from '@anthropic-ai/sdk'

export class AnthropicAdapter implements ILLMAdapter {
  name = 'Anthropic'
  private client: Anthropic

  constructor(apiKey?: string) {
    this.client = new Anthropic({
      apiKey: apiKey || process.env.ANTHROPIC_API_KEY,
    })
  }

  async generateCompletion(
    messages: LLMMessage[],
    options?: LLMCompletionOptions
  ): Promise<LLMCompletionResult> {
    const response = await this.client.messages.create({
      model: options?.model || 'claude-3-haiku-20240307',
      max_tokens: options?.maxTokens || 1024,
      messages: messages.map((m) => ({
        role: m.role === 'system' ? 'user' : m.role,
        content: m.content,
      })),
    })

    return {
      content: response.content[0].type === 'text' ? response.content[0].text : '',
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      },
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!process.env.ANTHROPIC_API_KEY
  }
}

// Register
llmAdapters.register('anthropic', new AnthropicAdapter())
```

### Using Local LLM (Ollama)

```typescript
export class OllamaAdapter implements ILLMAdapter {
  name = 'Ollama'
  private baseUrl: string

  constructor(baseUrl: string = 'http://localhost:11434') {
    this.baseUrl = baseUrl
  }

  async generateCompletion(
    messages: LLMMessage[],
    options?: LLMCompletionOptions
  ): Promise<LLMCompletionResult> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: options?.model || 'llama2',
        messages,
        stream: false,
      }),
    })

    const data = await response.json()

    return {
      content: data.message.content,
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`)
      return response.ok
    } catch {
      return false
    }
  }
}
```

### Switching LLM Provider

```typescript
// Update lib/llm.ts to use adapter
import { llmAdapters } from './adapters/llm.adapter'

export async function generateReflectionSummary(
  contentMarkdown: string,
  entryType: string
): Promise<SummaryResult> {
  const adapter = llmAdapters.get() // Uses default

  const result = await adapter.generateCompletion(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    { jsonMode: true }
  )

  const parsed = JSON.parse(result.content)
  return {
    summaryMarkdown: parsed.summary,
    themes: parsed.themes,
  }
}
```

---

## Event-Driven Integration

### Publishing to External Message Queue

```typescript
// Example: Publish events to RabbitMQ/Redis
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })

eventBus.on<EntryCreatedEvent>('entry.created', async (event) => {
  await redis.publish('journal:events', JSON.stringify({
    type: event.type,
    payload: event,
    timestamp: event.timestamp,
  }))
})
```

### Consuming Events from Other Services

```typescript
// Example: Listen for user profile updates
interface UserProfileUpdatedEvent {
  userId: string
  name: string
  email: string
}

// Subscribe to external events
externalEventBus.on('user.profile.updated', async (event: UserProfileUpdatedEvent) => {
  // Update local member record if needed
  logger.info('User profile updated', { userId: event.userId })
})
```

---

## Analytics Export

### Exporting to Data Warehouse

```typescript
// services/analytics-export.service.ts
export class AnalyticsExportService {
  async exportToWarehouse(memberId: string, startDate: Date, endDate: Date) {
    const entries = await prisma.journalEntry.findMany({
      where: {
        memberId,
        date: { gte: startDate, lte: endDate },
      },
      include: {
        reflectionSummary: true,
        moodEntries: true,
      },
    })

    // Transform to analytics schema
    const analyticsRecords = entries.map((entry) => ({
      member_id: entry.memberId,
      entry_date: entry.date,
      entry_type: entry.entryType,
      mood_score: entry.moodScore,
      has_ai_summary: !!entry.reflectionSummary,
      themes: entry.reflectionSummary
        ? JSON.parse(entry.reflectionSummary.themesJson)
        : [],
    }))

    // Send to warehouse (BigQuery, Snowflake, etc.)
    await bigquery.dataset('journal').table('entries').insert(analyticsRecords)
  }
}
```

### Metrics to Prometheus

```typescript
// lib/metrics.ts - Enhanced for Prometheus
import promClient from 'prom-client'

const register = new promClient.Registry()

export const entriesCreatedCounter = new promClient.Counter({
  name: 'journal_entries_created_total',
  help: 'Total number of journal entries created',
  labelNames: ['entry_type', 'community_id'],
  registers: [register],
})

// Expose metrics endpoint
// app/api/metrics/route.ts
export async function GET() {
  const metrics = await register.metrics()
  return new Response(metrics, {
    headers: { 'Content-Type': register.contentType },
  })
}
```

---

## Common Integration Patterns

### Pattern 1: Multi-Tenant Setup

```typescript
// Middleware to extract tenant context
export async function getTenantContext(request: Request) {
  const subdomain = request.headers.get('host')?.split('.')[0]

  const tenant = await prisma.tenant.findUnique({
    where: { subdomain },
  })

  if (!tenant) throw new NotFoundError('Tenant')

  return {
    tenantId: tenant.id,
    communityId: tenant.communityId,
  }
}

// Use in API routes
export async function GET(request: NextRequest) {
  const { communityId } = await getTenantContext(request)
  // All queries scoped to this community
}
```

### Pattern 2: Webhook Delivery

```typescript
// services/webhook.service.ts
export class WebhookService {
  async deliverWebhook(event: DomainEvent, webhookUrl: string) {
    const payload = {
      event: event.type,
      data: event,
      timestamp: event.timestamp.toISOString(),
    }

    const signature = this.signPayload(payload)

    await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature,
      },
      body: JSON.stringify(payload),
    })
  }

  private signPayload(payload: any): string {
    const secret = process.env.WEBHOOK_SECRET!
    const hmac = crypto.createHmac('sha256', secret)
    return hmac.update(JSON.stringify(payload)).digest('hex')
  }
}
```

### Pattern 3: Data Sync with CRM

```typescript
// Example: Sync goal completions to HubSpot
eventBus.on<GoalCompletedEvent>('goal.completed', async (event) => {
  const hubspotClient = new hubspot.Client({ apiKey: process.env.HUBSPOT_API_KEY })

  await hubspotClient.crm.contacts.basicApi.update(event.memberId, {
    properties: {
      last_goal_completed: event.goalId,
      last_goal_completed_date: new Date().toISOString(),
      total_goals_completed: { increment: 1 },
    },
  })
})
```

---

## Best Practices

1. **Use Adapters**: Always use adapter pattern for external integrations
2. **Handle Failures Gracefully**: External services can fail; implement retry logic
3. **Async Processing**: Use queues for non-critical integrations
4. **Version APIs**: Version your integration endpoints for backwards compatibility
5. **Monitor Integrations**: Track success/failure rates of external calls
6. **Security**: Validate webhook signatures, use API keys securely
7. **Rate Limiting**: Respect rate limits of external services
8. **Timeouts**: Set reasonable timeouts for external HTTP calls

---

**Last Updated**: 2025-11-18
