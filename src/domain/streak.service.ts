/**
 * Streak Tracking Domain Service
 */

import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'
import { differenceInDays, startOfDay } from 'date-fns'

export class StreakService {
  /**
   * Get or create streak record for member
   */
  async getStreak(memberId: string, communityId: string) {
    let streak = await prisma.journalStreak.findUnique({
      where: {
        memberId_communityId: { memberId, communityId },
      },
    })

    if (!streak) {
      streak = await prisma.journalStreak.create({
        data: {
          memberId,
          communityId,
          currentStreak: 0,
          longestStreak: 0,
          totalEntries: 0,
        },
      })
    }

    return streak
  }

  /**
   * Update streak after new entry
   */
  async updateStreakForEntry(memberId: string, communityId: string, entryDate: Date) {
    const streak = await this.getStreak(memberId, communityId)
    const today = startOfDay(new Date())
    const entryDay = startOfDay(entryDate)
    const lastEntryDay = streak.lastEntryDate ? startOfDay(streak.lastEntryDate) : null

    let newCurrentStreak = streak.currentStreak
    let newStreakStartDate = streak.streakStartDate

    // If this is the first entry ever
    if (!lastEntryDay) {
      newCurrentStreak = 1
      newStreakStartDate = entryDay
    }
    // If entry is on the same day as last entry, no change to streak
    else if (lastEntryDay.getTime() === entryDay.getTime()) {
      // No streak change, just increment total entries
    }
    // If entry is the next consecutive day
    else if (differenceInDays(entryDay, lastEntryDay) === 1) {
      newCurrentStreak = streak.currentStreak + 1
      if (!newStreakStartDate) {
        newStreakStartDate = lastEntryDay
      }
    }
    // If entry breaks the streak (gap > 1 day)
    else if (differenceInDays(entryDay, lastEntryDay) > 1) {
      newCurrentStreak = 1
      newStreakStartDate = entryDay
    }

    const newLongestStreak = Math.max(streak.longestStreak, newCurrentStreak)

    const updated = await prisma.journalStreak.update({
      where: {
        memberId_communityId: { memberId, communityId },
      },
      data: {
        currentStreak: newCurrentStreak,
        longestStreak: newLongestStreak,
        lastEntryDate: entryDay,
        streakStartDate: newStreakStartDate,
        totalEntries: { increment: 1 },
      },
    })

    // Log milestone achievements
    if (newCurrentStreak > streak.currentStreak && newCurrentStreak % 7 === 0) {
      logger.info('Streak milestone reached!', {
        memberId,
        streak: newCurrentStreak,
        milestone: `${newCurrentStreak} days`,
      })
      metrics.incrementCounter('streak_milestones', { days: newCurrentStreak.toString() })
    }

    // Track longest streak record
    if (newLongestStreak > streak.longestStreak) {
      logger.info('New longest streak record!', {
        memberId,
        previousLongest: streak.longestStreak,
        newLongest: newLongestStreak,
      })
      metrics.incrementCounter('longest_streak_records')
    }

    return updated
  }

  /**
   * Check if streak is at risk (no entry today)
   */
  async checkStreakRisk(memberId: string, communityId: string): Promise<boolean> {
    const streak = await this.getStreak(memberId, communityId)

    if (!streak.lastEntryDate || streak.currentStreak === 0) {
      return false
    }

    const today = startOfDay(new Date())
    const lastEntry = startOfDay(streak.lastEntryDate)
    const daysSinceLastEntry = differenceInDays(today, lastEntry)

    // Streak is at risk if last entry was yesterday and no entry today yet
    return daysSinceLastEntry === 1
  }

  /**
   * Get streak statistics for a member
   */
  async getStreakStats(memberId: string, communityId: string) {
    const streak = await this.getStreak(memberId, communityId)
    const atRisk = await this.checkStreakRisk(memberId, communityId)

    return {
      ...streak,
      atRisk,
      streakActive: streak.currentStreak > 0,
    }
  }

  /**
   * Get leaderboard for community
   */
  async getStreakLeaderboard(communityId: string, limit: number = 10) {
    const streaks = await prisma.journalStreak.findMany({
      where: { communityId },
      orderBy: { currentStreak: 'desc' },
      take: limit,
    })

    return streaks
  }
}

export const streakService = new StreakService()
