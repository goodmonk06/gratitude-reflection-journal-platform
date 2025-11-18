/**
 * Domain Events System
 * Typed events for cross-service communication and extension points
 */

import { logger } from './logger'
import { metrics } from './metrics'

export type EventHandler<T = any> = (event: T) => void | Promise<void>

/**
 * Base event interface
 */
export interface DomainEvent {
  type: string
  timestamp: Date
  metadata?: Record<string, any>
}

/**
 * Entry-related events
 */
export interface EntryCreatedEvent extends DomainEvent {
  type: 'entry.created'
  entryId: string
  memberId: string
  communityId: string
  entryType: string
}

export interface EntryUpdatedEvent extends DomainEvent {
  type: 'entry.updated'
  entryId: string
  memberId: string
}

export interface EntryDeletedEvent extends DomainEvent {
  type: 'entry.deleted'
  entryId: string
  memberId: string
}

/**
 * Goal-related events
 */
export interface GoalCreatedEvent extends DomainEvent {
  type: 'goal.created'
  goalId: string
  memberId: string
  title: string
}

export interface GoalCompletedEvent extends DomainEvent {
  type: 'goal.completed'
  goalId: string
  memberId: string
  title: string
}

/**
 * Streak-related events
 */
export interface StreakMilestoneEvent extends DomainEvent {
  type: 'streak.milestone'
  memberId: string
  currentStreak: number
  milestone: number
}

export interface StreakBrokenEvent extends DomainEvent {
  type: 'streak.broken'
  memberId: string
  previousStreak: number
}

/**
 * Insight-related events
 */
export interface InsightGeneratedEvent extends DomainEvent {
  type: 'insight.generated'
  insightId: string
  memberId: string
  insightType: string
}

/**
 * Event bus for managing event handlers
 */
class EventBus {
  private handlers: Map<string, Set<EventHandler>> = new Map()

  /**
   * Subscribe to an event type
   */
  on<T extends DomainEvent>(eventType: string, handler: EventHandler<T>): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set())
    }
    this.handlers.get(eventType)!.add(handler as EventHandler)

    logger.debug('Event handler registered', { eventType })
  }

  /**
   * Unsubscribe from an event type
   */
  off<T extends DomainEvent>(eventType: string, handler: EventHandler<T>): void {
    const handlers = this.handlers.get(eventType)
    if (handlers) {
      handlers.delete(handler as EventHandler)
    }
  }

  /**
   * Emit an event
   */
  async emit<T extends DomainEvent>(event: T): Promise<void> {
    const handlers = this.handlers.get(event.type)

    if (!handlers || handlers.size === 0) {
      logger.debug('No handlers for event', { eventType: event.type })
      return
    }

    logger.info('Event emitted', { eventType: event.type })
    metrics.incrementCounter('domain_events_emitted', { type: event.type })

    const promises = Array.from(handlers).map(async (handler) => {
      try {
        await handler(event)
      } catch (error) {
        logger.error('Event handler failed', error, {
          eventType: event.type,
          handler: handler.name,
        })
      }
    })

    await Promise.allSettled(promises)
  }

  /**
   * Emit an event without waiting (fire and forget)
   */
  emitAsync<T extends DomainEvent>(event: T): void {
    this.emit(event).catch((error) => {
      logger.error('Async event emission failed', error, { eventType: event.type })
    })
  }

  /**
   * Get all registered event types
   */
  getRegisteredEvents(): string[] {
    return Array.from(this.handlers.keys())
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clear(): void {
    this.handlers.clear()
  }
}

// Global event bus instance
export const eventBus = new EventBus()

// Example: Register default handlers
eventBus.on<GoalCompletedEvent>('goal.completed', async (event) => {
  logger.info('Goal completed!', {
    goalId: event.goalId,
    memberId: event.memberId,
    title: event.title,
  })
  // Could trigger notifications, badges, etc.
})

eventBus.on<StreakMilestoneEvent>('streak.milestone', async (event) => {
  logger.info('Streak milestone reached!', {
    memberId: event.memberId,
    streak: event.currentStreak,
  })
  // Could create insights, send notifications, etc.
})
