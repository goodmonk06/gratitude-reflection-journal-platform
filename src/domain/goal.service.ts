/**
 * Goal Tracking Domain Service
 */

import { prisma } from '@/lib/prisma'
import { GoalTargetType, GoalStatus } from '@prisma/client'
import { NotFoundError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

export interface CreateGoalInput {
  memberId: string
  communityId: string
  title: string
  description?: string
  targetType: GoalTargetType
  targetValue: number
  endDate?: Date
}

export interface UpdateGoalInput {
  title?: string
  description?: string
  targetValue?: number
  endDate?: Date
  status?: GoalStatus
}

export class GoalService {
  /**
   * Create a new goal
   */
  async createGoal(input: CreateGoalInput) {
    logger.info('Creating journal goal', { title: input.title, memberId: input.memberId })

    const goal = await prisma.journalGoal.create({
      data: {
        memberId: input.memberId,
        communityId: input.communityId,
        title: input.title,
        description: input.description,
        targetType: input.targetType,
        targetValue: input.targetValue,
        endDate: input.endDate,
        status: 'ACTIVE',
      },
    })

    metrics.incrementCounter('goals_created', { targetType: input.targetType })
    logger.info('Goal created successfully', { goalId: goal.id })

    return goal
  }

  /**
   * Get goal by ID
   */
  async getGoal(id: string, memberId?: string) {
    const goal = await prisma.journalGoal.findUnique({
      where: { id },
    })

    if (!goal) {
      throw new NotFoundError('Goal', id)
    }

    // Verify ownership
    if (memberId && goal.memberId !== memberId) {
      throw new NotFoundError('Goal', id)
    }

    return goal
  }

  /**
   * List goals for a member
   */
  async listGoals(params: {
    memberId: string
    status?: GoalStatus
    limit?: number
  }) {
    const where: any = { memberId: params.memberId }
    if (params.status) where.status = params.status

    const goals = await prisma.journalGoal.findMany({
      where,
      take: params.limit || 50,
      orderBy: { createdAt: 'desc' },
    })

    return goals
  }

  /**
   * Update goal
   */
  async updateGoal(id: string, input: UpdateGoalInput, memberId: string) {
    const existing = await this.getGoal(id, memberId)

    const updateData: any = {}
    if (input.title) updateData.title = input.title
    if (input.description !== undefined) updateData.description = input.description
    if (input.targetValue) updateData.targetValue = input.targetValue
    if (input.endDate !== undefined) updateData.endDate = input.endDate
    if (input.status) updateData.status = input.status

    const updated = await prisma.journalGoal.update({
      where: { id },
      data: updateData,
    })

    logger.info('Goal updated', { goalId: id })

    return updated
  }

  /**
   * Update goal progress
   */
  async updateProgress(id: string, progress: number, memberId: string) {
    const goal = await this.getGoal(id, memberId)

    const updated = await prisma.journalGoal.update({
      where: { id },
      data: {
        currentProgress: progress,
        status:
          progress >= goal.targetValue
            ? 'COMPLETED'
            : goal.status === 'COMPLETED'
            ? 'ACTIVE'
            : goal.status,
      },
    })

    if (updated.status === 'COMPLETED' && goal.status !== 'COMPLETED') {
      logger.info('Goal completed!', { goalId: id, title: goal.title })
      metrics.incrementCounter('goals_completed', { targetType: goal.targetType })
    }

    return updated
  }

  /**
   * Delete goal
   */
  async deleteGoal(id: string, memberId: string) {
    await this.getGoal(id, memberId) // Verify ownership

    await prisma.journalGoal.delete({ where: { id } })

    logger.info('Goal deleted', { goalId: id })
    metrics.incrementCounter('goals_deleted')
  }

  /**
   * Get active goals summary for member
   */
  async getGoalsSummary(memberId: string) {
    const [activeGoals, completedGoals, totalGoals] = await Promise.all([
      prisma.journalGoal.count({
        where: { memberId, status: 'ACTIVE' },
      }),
      prisma.journalGoal.count({
        where: { memberId, status: 'COMPLETED' },
      }),
      prisma.journalGoal.count({
        where: { memberId },
      }),
    ])

    const goals = await prisma.journalGoal.findMany({
      where: { memberId, status: 'ACTIVE' },
      orderBy: { createdAt: 'desc' },
    })

    const progressPercentage =
      goals.length > 0
        ? goals.reduce((sum, g) => sum + (g.currentProgress / g.targetValue) * 100, 0) /
          goals.length
        : 0

    return {
      activeGoals,
      completedGoals,
      totalGoals,
      avgProgress: Math.round(progressPercentage),
      recentGoals: goals.slice(0, 5),
    }
  }
}

export const goalService = new GoalService()
