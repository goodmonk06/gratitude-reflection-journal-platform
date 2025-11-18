import { describe, it, expect } from 'vitest'
import {
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  formatErrorResponse,
} from '@/lib/errors'

describe('Error Classes', () => {
  it('should create AppError with correct properties', () => {
    const error = new AppError('Test error', 500, 'TEST_CODE', { detail: 'test' })

    expect(error.message).toBe('Test error')
    expect(error.statusCode).toBe(500)
    expect(error.code).toBe('TEST_CODE')
    expect(error.details).toEqual({ detail: 'test' })
    expect(error.name).toBe('AppError')
  })

  it('should create ValidationError with 400 status', () => {
    const error = new ValidationError('Invalid input', { field: 'email' })

    expect(error.statusCode).toBe(400)
    expect(error.code).toBe('VALIDATION_ERROR')
    expect(error.details).toEqual({ field: 'email' })
  })

  it('should create NotFoundError with resource name', () => {
    const error = new NotFoundError('Entry', 'entry-123')

    expect(error.message).toBe('Entry with id entry-123 not found')
    expect(error.statusCode).toBe(404)
    expect(error.code).toBe('NOT_FOUND')
  })

  it('should create UnauthorizedError', () => {
    const error = new UnauthorizedError()

    expect(error.statusCode).toBe(401)
    expect(error.code).toBe('UNAUTHORIZED')
  })

  it('should create ForbiddenError', () => {
    const error = new ForbiddenError()

    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('FORBIDDEN')
  })

  it('should create ConflictError', () => {
    const error = new ConflictError('Resource already exists')

    expect(error.statusCode).toBe(409)
    expect(error.code).toBe('CONFLICT')
  })
})

describe('Error Formatting', () => {
  it('should format AppError correctly', () => {
    const error = new ValidationError('Invalid data', { field: 'name' })
    const response = formatErrorResponse(error)

    expect(response.error.message).toBe('Invalid data')
    expect(response.error.statusCode).toBe(400)
    expect(response.error.code).toBe('VALIDATION_ERROR')
    expect(response.error.details).toEqual({ field: 'name' })
  })

  it('should format generic Error in development', () => {
    const originalEnv = process.env.NODE_ENV
    process.env.NODE_ENV = 'development'

    const error = new Error('Generic error')
    const response = formatErrorResponse(error)

    expect(response.error.message).toBe('Generic error')
    expect(response.error.statusCode).toBe(500)
    expect(response.error.code).toBe('INTERNAL_ERROR')

    process.env.NODE_ENV = originalEnv
  })

  it('should hide error details in production', () => {
    const originalEnv = process.env.NODE_ENV
    process.env.NODE_ENV = 'production'

    const error = new Error('Sensitive error')
    const response = formatErrorResponse(error)

    expect(response.error.message).toBe('An unexpected error occurred')
    expect(response.error.statusCode).toBe(500)

    process.env.NODE_ENV = originalEnv
  })

  it('should handle unknown error types', () => {
    const error = { weird: 'object' }
    const response = formatErrorResponse(error)

    expect(response.error.message).toBe('An unexpected error occurred')
    expect(response.error.code).toBe('UNKNOWN_ERROR')
    expect(response.error.statusCode).toBe(500)
  })
})
