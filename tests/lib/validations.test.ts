import { describe, it, expect } from 'vitest'
import { CreateJournalEntrySchema, UpdateJournalEntrySchema } from '@/lib/validations'

describe('Validations', () => {
  describe('CreateJournalEntrySchema', () => {
    it('should validate a valid journal entry', () => {
      const validEntry = {
        memberId: 'member-123',
        communityId: 'community-123',
        entryType: 'GRATITUDE' as const,
        contentMarkdown: 'I am grateful for...',
      }

      const result = CreateJournalEntrySchema.safeParse(validEntry)
      expect(result.success).toBe(true)
    })

    it('should reject invalid entry type', () => {
      const invalidEntry = {
        memberId: 'member-123',
        communityId: 'community-123',
        entryType: 'INVALID',
        contentMarkdown: 'Content',
      }

      const result = CreateJournalEntrySchema.safeParse(invalidEntry)
      expect(result.success).toBe(false)
    })

    it('should reject empty content', () => {
      const invalidEntry = {
        memberId: 'member-123',
        communityId: 'community-123',
        entryType: 'GRATITUDE',
        contentMarkdown: '',
      }

      const result = CreateJournalEntrySchema.safeParse(invalidEntry)
      expect(result.success).toBe(false)
    })
  })

  describe('UpdateJournalEntrySchema', () => {
    it('should allow partial updates', () => {
      const partialUpdate = {
        contentMarkdown: 'Updated content',
      }

      const result = UpdateJournalEntrySchema.safeParse(partialUpdate)
      expect(result.success).toBe(true)
    })
  })
})
