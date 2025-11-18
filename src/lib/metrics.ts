/**
 * Simple metrics collection abstraction
 * In production, this could be wired to Prometheus, DataDog, etc.
 */

import { logger } from './logger'

export interface MetricLabels {
  [key: string]: string | number
}

class MetricsCollector {
  private counters: Map<string, number> = new Map()
  private gauges: Map<string, number> = new Map()

  /**
   * Increment a counter metric
   */
  incrementCounter(name: string, labels?: MetricLabels, value: number = 1): void {
    const key = this.getKey(name, labels)
    const current = this.counters.get(key) || 0
    this.counters.set(key, current + value)

    logger.debug('Counter incremented', { metric: name, labels, value, total: current + value })
  }

  /**
   * Set a gauge metric
   */
  setGauge(name: string, value: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels)
    this.gauges.set(key, value)

    logger.debug('Gauge set', { metric: name, labels, value })
  }

  /**
   * Record a timing/duration metric (in milliseconds)
   */
  recordTiming(name: string, durationMs: number, labels?: MetricLabels): void {
    logger.debug('Timing recorded', { metric: name, labels, durationMs })
    // In production, this would push to a histogram/summary metric
  }

  /**
   * Time a function execution
   */
  async timeAsync<T>(name: string, fn: () => Promise<T>, labels?: MetricLabels): Promise<T> {
    const start = Date.now()
    try {
      const result = await fn()
      const duration = Date.now() - start
      this.recordTiming(name, duration, labels)
      return result
    } catch (error) {
      const duration = Date.now() - start
      this.recordTiming(name, duration, { ...labels, error: 'true' })
      throw error
    }
  }

  /**
   * Get all current metrics (for debugging/testing)
   */
  getMetrics(): { counters: Record<string, number>; gauges: Record<string, number> } {
    return {
      counters: Object.fromEntries(this.counters),
      gauges: Object.fromEntries(this.gauges),
    }
  }

  /**
   * Reset all metrics (useful for testing)
   */
  reset(): void {
    this.counters.clear()
    this.gauges.clear()
  }

  private getKey(name: string, labels?: MetricLabels): string {
    if (!labels) return name
    const labelStr = Object.entries(labels)
      .map(([k, v]) => `${k}=${v}`)
      .sort()
      .join(',')
    return `${name}{${labelStr}}`
  }
}

export const metrics = new MetricsCollector()

/**
 * Helper to track API request metrics
 */
export function trackApiRequest(method: string, path: string, statusCode: number, durationMs: number): void {
  metrics.incrementCounter('api_requests_total', { method, path, status: statusCode })
  metrics.recordTiming('api_request_duration_ms', durationMs, { method, path })
}
