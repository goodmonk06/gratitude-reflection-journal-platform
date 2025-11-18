import { describe, it, expect, beforeEach } from 'vitest'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

describe('Journal Entries API Integration', () => {
  const testMemberId = 'test-member-integration'
  const testCommunityId = 'test-community-integration'

  beforeEach(async () => {
    // Clean up test data
    await prisma.reflectionSummary.deleteMany({
      where: {
        entry: {
          memberId: testMemberId,
        },
      },
    })
    await prisma.journalEntry.deleteMany({
      where: {
        memberId: testMemberId,
      },
    })
  })

  describe('Entry Creation', () => {
    it('should create a journal entry with valid data', async () => {
      const entry = await prisma.journalEntry.create({
        data: {
          memberId: testMemberId,
          communityId: testCommunityId,
          entryType: 'GRATITUDE',
          contentMarkdown: '# Test Entry\n\nThis is a test entry.',
          date: new Date('2025-11-18'),
        },
      })

      expect(entry.id).toBeDefined()
      expect(entry.memberId).toBe(testMemberId)
      expect(entry.entryType).toBe('GRATITUDE')
      expect(entry.contentMarkdown).toContain('Test Entry')
    })

    it('should create entries with different types', async () => {
      const types = ['GRATITUDE', 'REFLECTION', 'OTHER'] as const

      for (const type of types) {
        const entry = await prisma.journalEntry.create({
          data: {
            memberId: testMemberId,
            communityId: testCommunityId,
            entryType: type,
            contentMarkdown: `Test ${type} entry`,
            date: new Date(),
          },
        })

        expect(entry.entryType).toBe(type)
      }
    })
  })

  describe('Entry Retrieval', () => {
    it('should retrieve entries by memberId', async () => {
      // Create test entries
      await prisma.journalEntry.createMany({
        data: [
          {
            memberId: testMemberId,
            communityId: testCommunityId,
            entryType: 'GRATITUDE',
            contentMarkdown: 'Entry 1',
            date: new Date('2025-11-18'),
          },
          {
            memberId: testMemberId,
            communityId: testCommunityId,
            entryType: 'REFLECTION',
            contentMarkdown: 'Entry 2',
            date: new Date('2025-11-17'),
          },
        ],
      })

      const entries = await prisma.journalEntry.findMany({
        where: { memberId: testMemberId },
        orderBy: { date: 'desc' },
      })

      expect(entries).toHaveLength(2)
      expect(entries[0].date.toISOString()).toContain('2025-11-18')
      expect(entries[1].date.toISOString()).toContain('2025-11-17')
    })

    it('should filter entries by type', async () => {
      await prisma.journalEntry.createMany({
        data: [
          {
            memberId: testMemberId,
            communityId: testCommunityId,
            entryType: 'GRATITUDE',
            contentMarkdown: 'Gratitude entry',
            date: new Date(),
          },
          {
            memberId: testMemberId,
            communityId: testCommunityId,
            entryType: 'REFLECTION',
            contentMarkdown: 'Reflection entry',
            date: new Date(),
          },
        ],
      })

      const gratitudeEntries = await prisma.journalEntry.findMany({
        where: {
          memberId: testMemberId,
          entryType: 'GRATITUDE',
        },
      })

      expect(gratitudeEntries).toHaveLength(1)
      expect(gratitudeEntries[0].entryType).toBe('GRATITUDE')
    })
  })

  describe('Entry Update', () => {
    it('should update entry content', async () => {
      const entry = await prisma.journalEntry.create({
        data: {
          memberId: testMemberId,
          communityId: testCommunityId,
          entryType: 'GRATITUDE',
          contentMarkdown: 'Original content',
          date: new Date(),
        },
      })

      const updated = await prisma.journalEntry.update({
        where: { id: entry.id },
        data: { contentMarkdown: 'Updated content' },
      })

      expect(updated.contentMarkdown).toBe('Updated content')
      expect(updated.updatedAt.getTime()).toBeGreaterThan(entry.createdAt.getTime())
    })
  })

  describe('Entry Deletion', () => {
    it('should delete entry and cascade to summaries', async () => {
      const entry = await prisma.journalEntry.create({
        data: {
          memberId: testMemberId,
          communityId: testCommunityId,
          entryType: 'GRATITUDE',
          contentMarkdown: 'Test entry',
          date: new Date(),
        },
      })

      await prisma.reflectionSummary.create({
        data: {
          entryId: entry.id,
          aiSummaryMarkdown: 'Test summary',
          themesJson: JSON.stringify(['test']),
        },
      })

      await prisma.journalEntry.delete({
        where: { id: entry.id },
      })

      const deletedEntry = await prisma.journalEntry.findUnique({
        where: { id: entry.id },
      })

      const deletedSummary = await prisma.reflectionSummary.findUnique({
        where: { entryId: entry.id },
      })

      expect(deletedEntry).toBeNull()
      expect(deletedSummary).toBeNull()
    })
  })
})
