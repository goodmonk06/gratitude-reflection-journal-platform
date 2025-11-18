/**
 * Insights & Analytics Domain Service
 */

import { prisma } from '@/lib/prisma'
import { InsightType } from '@prisma/client'
import { logger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns'

export interface AnalyticsSummary {
  totalEntries: number
  entriesByType: Record<string, number>
  currentStreak: number
  longestStreak: number
  avgEntriesPerWeek: number
  mostProductiveDay: string
  moodTrend?: {
    average: number
    trend: 'improving' | 'declining' | 'stable'
  }
  topThemes: Array<{ theme: string; count: number }>
}

export class InsightService {
  /**
   * Generate analytics summary for a member
   */
  async generateAnalyticsSummary(
    memberId: string,
    communityId: string,
    monthsBack: number = 3
  ): Promise<AnalyticsSummary> {
    const startDate = startOfMonth(subMonths(new Date(), monthsBack))
    const endDate = endOfMonth(new Date())

    // Get all entries in period
    const entries = await prisma.journalEntry.findMany({
      where: {
        memberId,
        communityId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        reflectionSummary: true,
      },
    })

    // Calculate entries by type
    const entriesByType = entries.reduce((acc, entry) => {
      acc[entry.entryType] = (acc[entry.entryType] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Get streak info
    const streak = await prisma.journalStreak.findUnique({
      where: { memberId_communityId: { memberId, communityId } },
    })

    // Calculate avg entries per week
    const weeksSince Start = Math.ceil((endDate.getTime() - startDate.getTime()) / (7 * 24 * 60 * 60 * 1000))
    const avgEntriesPerWeek = entries.length / weeksSince Start

    // Find most productive day of week
    const dayFrequency = entries.reduce((acc, entry) => {
      const day = format(new Date(entry.date), 'EEEE')
      acc[day] = (acc[day] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const mostProductiveDay = Object.entries(dayFrequency).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'

    // Extract top themes from summaries
    const allThemes: string[] = []
    entries.forEach((entry) => {
      if (entry.reflectionSummary?.themesJson) {
        try {
          const themes = JSON.parse(entry.reflectionSummary.themesJson)
          allThemes.push(...themes)
        } catch (e) {
          // Ignore parse errors
        }
      }
    })

    const themeFrequency = allThemes.reduce((acc, theme) => {
      acc[theme] = (acc[theme] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const topThemes = Object.entries(themeFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([theme, count]) => ({ theme, count }))

    // Calculate mood trend if mood scores exist
    const moodScores = entries.filter((e) => e.moodScore !== null).map((e) => e.moodScore!)
    let moodTrend
    if (moodScores.length > 3) {
      const avgMood = moodScores.reduce((sum, score) => sum + score, 0) / moodScores.length
      const recentMood =
        moodScores.slice(-10).reduce((sum, score) => sum + score, 0) /
        Math.min(moodScores.length, 10)
      const trend =
        recentMood > avgMood + 0.5
          ? 'improving'
          : recentMood < avgMood - 0.5
          ? 'declining'
          : 'stable'
      moodTrend = { average: avgMood, trend }
    }

    return {
      totalEntries: entries.length,
      entriesByType,
      currentStreak: streak?.currentStreak || 0,
      longestStreak: streak?.longestStreak || 0,
      avgEntriesPerWeek,
      mostProductiveDay,
      moodTrend,
      topThemes,
    }
  }

  /**
   * Generate personalized insights
   */
  async generateInsights(memberId: string, communityId: string) {
    logger.info('Generating insights for member', { memberId })

    const analytics = await this.generateAnalyticsSummary(memberId, communityId)
    const insights: Array<{
      type: InsightType
      title: string
      description: string
      importance: number
    }> = []

    // Streak milestone insight
    if (analytics.currentStreak > 0 && analytics.currentStreak % 7 === 0) {
      insights.push({
        type: 'STREAK_MILESTONE',
        title: `${analytics.currentStreak}-Day Streak! 🔥`,
        description: `Congratulations! You've maintained a ${analytics.currentStreak}-day journaling streak. Keep up the amazing work!`,
        importance: 9,
      })
    }

    // Mood pattern insight
    if (analytics.moodTrend) {
      if (analytics.moodTrend.trend === 'improving') {
        insights.push({
          type: 'MOOD_PATTERN',
          title: 'Positive Mood Trend 📈',
          description: `Your recent mood scores show an upward trend. Your journaling practice may be contributing to improved wellbeing.`,
          importance: 8,
        })
      } else if (analytics.moodTrend.trend === 'declining') {
        insights.push({
          type: 'MOOD_PATTERN',
          title: 'Mood Check-In',
          description: `We've noticed a slight decline in your recent mood scores. Consider reaching out for support if needed.`,
          importance: 7,
        })
      }
    }

    // Theme trend insight
    if (analytics.topThemes.length > 0) {
      const topTheme = analytics.topThemes[0]
      insights.push({
        type: 'THEME_TREND',
        title: `Recurring Theme: ${topTheme.theme}`,
        description: `"${topTheme.theme}" has appeared in ${topTheme.count} of your recent entries. This seems to be an important focus area for you.`,
        importance: 6,
      })
    }

    // Writing frequency insight
    if (analytics.avgEntriesPerWeek < 2) {
      insights.push({
        type: 'WRITING_FREQUENCY',
        title: 'Increase Your Practice',
        description: `You're averaging ${analytics.avgEntriesPerWeek.toFixed(1)} entries per week. Try setting a goal to journal more regularly for greater benefits.`,
        importance: 5,
      })
    } else if (analytics.avgEntriesPerWeek > 5) {
      insights.push({
        type: 'WRITING_FREQUENCY',
        title: 'Dedicated Journaler! 📝',
        description: `You're averaging ${analytics.avgEntriesPerWeek.toFixed(1)} entries per week. Your commitment to reflection is inspiring!`,
        importance: 7,
      })
    }

    // Personalized tip
    if (analytics.mostProductiveDay !== 'N/A') {
      insights.push({
        type: 'PERSONALIZED_TIP',
        title: `${analytics.mostProductiveDay} is Your Day`,
        description: `You tend to journal most on ${analytics.mostProductiveDay}s. Consider making this a dedicated reflection time.`,
        importance: 4,
      })
    }

    // Save insights to database
    for (const insight of insights) {
      await prisma.journalInsight.create({
        data: {
          memberId,
          communityId,
          insightType: insight.type,
          title: insight.title,
          description: insight.description,
          importance: insight.importance,
        },
      })
    }

    metrics.incrementCounter('insights_generated', { count: insights.length.toString() })
    logger.info('Insights generated', { memberId, count: insights.length })

    return insights
  }

  /**
   * Get unread insights for member
   */
  async getUnreadInsights(memberId: string, limit: number = 10) {
    const insights = await prisma.journalInsight.findMany({
      where: {
        memberId,
        isRead: false,
      },
      orderBy: [{ importance: 'desc' }, { createdAt: 'desc' }],
      take: limit,
    })

    return insights
  }

  /**
   * Mark insight as read
   */
  async markInsightAsRead(insightId: string, memberId: string) {
    await prisma.journalInsight.updateMany({
      where: {
        id: insightId,
        memberId, // Ensure ownership
      },
      data: {
        isRead: true,
      },
    })
  }

  /**
   * Get mood analytics over time
   */
  async getMoodAnalytics(memberId: string, communityId: string, days: number = 30) {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const entries = await prisma.journalEntry.findMany({
      where: {
        memberId,
        communityId,
        date: { gte: startDate },
        moodScore: { not: null },
      },
      orderBy: { date: 'asc' },
      select: {
        date: true,
        moodScore: true,
      },
    })

    return entries.map((e) => ({
      date: format(new Date(e.date), 'yyyy-MM-dd'),
      score: e.moodScore,
    }))
  }
}

export const insightService = new InsightService()
