import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { streakService } from '@/domain/streak.service'
import { subDays } from 'date-fns'

const prisma = new PrismaClient()

const TEST_MEMBER = 'test-streak-member'
const TEST_COMMUNITY = 'test-streak-community'

describe('Streak Service', () => {
  beforeEach(async () => {
    await prisma.journalStreak.deleteMany({
      where: { memberId: TEST_MEMBER },
    })
  })

  afterEach(async () => {
    await prisma.journalStreak.deleteMany({
      where: { memberId: TEST_MEMBER },
    })
  })

  describe('getStreak', () => {
    it('should create streak record if not exists', async () => {
      const streak = await streakService.getStreak(TEST_MEMBER, TEST_COMMUNITY)

      expect(streak).toBeDefined()
      expect(streak.currentStreak).toBe(0)
      expect(streak.longestStreak).toBe(0)
    })
  })

  describe('updateStreakForEntry', () => {
    it('should start streak on first entry', async () => {
      const today = new Date()
      const streak = await streakService.updateStreakForEntry(
        TEST_MEMBER,
        TEST_COMMUNITY,
        today
      )

      expect(streak.currentStreak).toBe(1)
      expect(streak.longestStreak).toBe(1)
      expect(streak.totalEntries).toBe(1)
    })

    it('should increment streak for consecutive days', async () => {
      const today = new Date()
      const yesterday = subDays(today, 1)

      await streakService.updateStreakForEntry(TEST_MEMBER, TEST_COMMUNITY, yesterday)
      const streak = await streakService.updateStreakForEntry(
        TEST_MEMBER,
        TEST_COMMUNITY,
        today
      )

      expect(streak.currentStreak).toBe(2)
      expect(streak.longestStreak).toBe(2)
    })

    it('should reset streak if gap > 1 day', async () => {
      const today = new Date()
      const threeDaysAgo = subDays(today, 3)

      await streakService.updateStreakForEntry(
        TEST_MEMBER,
        TEST_COMMUNITY,
        threeDaysAgo
      )
      const streak = await streakService.updateStreakForEntry(
        TEST_MEMBER,
        TEST_COMMUNITY,
        today
      )

      expect(streak.currentStreak).toBe(1)
      expect(streak.longestStreak).toBe(1)
    })

    it('should not change streak for same day entry', async () => {
      const today = new Date()

      await streakService.updateStreakForEntry(TEST_MEMBER, TEST_COMMUNITY, today)
      const streak = await streakService.updateStreakForEntry(
        TEST_MEMBER,
        TEST_COMMUNITY,
        today
      )

      expect(streak.currentStreak).toBe(1)
      expect(streak.totalEntries).toBe(2) // Both entries counted
    })

    it('should track longest streak correctly', async () => {
      const today = new Date()

      // Build a 3-day streak
      await streakService.updateStreakForEntry(
        TEST_MEMBER,
        TEST_COMMUNITY,
        subDays(today, 4)
      )
      await streakService.updateStreakForEntry(
        TEST_MEMBER,
        TEST_COMMUNITY,
        subDays(today, 3)
      )
      await streakService.updateStreakForEntry(
        TEST_MEMBER,
        TEST_COMMUNITY,
        subDays(today, 2)
      )

      // Break it and start new streak
      const streak = await streakService.updateStreakForEntry(
        TEST_MEMBER,
        TEST_COMMUNITY,
        today
      )

      expect(streak.currentStreak).toBe(1)
      expect(streak.longestStreak).toBe(3) // Remembers the longest
    })
  })

  describe('checkStreakRisk', () => {
    it('should return false for no streak', async () => {
      const atRisk = await streakService.checkStreakRisk(TEST_MEMBER, TEST_COMMUNITY)
      expect(atRisk).toBe(false)
    })

    it('should return true when last entry was yesterday', async () => {
      const yesterday = subDays(new Date(), 1)

      await streakService.updateStreakForEntry(TEST_MEMBER, TEST_COMMUNITY, yesterday)

      const atRisk = await streakService.checkStreakRisk(TEST_MEMBER, TEST_COMMUNITY)
      expect(atRisk).toBe(true)
    })
  })
})
