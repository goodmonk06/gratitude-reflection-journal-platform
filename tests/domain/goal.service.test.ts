import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { PrismaClient, GoalTargetType } from '@prisma/client'
import { goalService } from '@/domain/goal.service'

const prisma = new PrismaClient()

const TEST_MEMBER = 'test-goal-member'
const TEST_COMMUNITY = 'test-goal-community'

describe('Goal Service', () => {
  beforeEach(async () => {
    await prisma.journalGoal.deleteMany({
      where: { memberId: TEST_MEMBER },
    })
  })

  afterEach(async () => {
    await prisma.journalGoal.deleteMany({
      where: { memberId: TEST_MEMBER },
    })
  })

  describe('createGoal', () => {
    it('should create a goal with valid data', async () => {
      const goal = await goalService.createGoal({
        memberId: TEST_MEMBER,
        communityId: TEST_COMMUNITY,
        title: '30-Day Challenge',
        targetType: GoalTargetType.CONSECUTIVE_DAYS,
        targetValue: 30,
      })

      expect(goal.id).toBeDefined()
      expect(goal.title).toBe('30-Day Challenge')
      expect(goal.status).toBe('ACTIVE')
      expect(goal.currentProgress).toBe(0)
    })
  })

  describe('updateProgress', () => {
    it('should update progress and complete goal when target reached', async () => {
      const goal = await goalService.createGoal({
        memberId: TEST_MEMBER,
        communityId: TEST_COMMUNITY,
        title: 'Test Goal',
        targetType: GoalTargetType.TOTAL_ENTRIES,
        targetValue: 10,
      })

      const updated = await goalService.updateProgress(goal.id, 10, TEST_MEMBER)

      expect(updated.currentProgress).toBe(10)
      expect(updated.status).toBe('COMPLETED')
    })

    it('should keep goal active when target not reached', async () => {
      const goal = await goalService.createGoal({
        memberId: TEST_MEMBER,
        communityId: TEST_COMMUNITY,
        title: 'Test Goal',
        targetType: GoalTargetType.TOTAL_ENTRIES,
        targetValue: 10,
      })

      const updated = await goalService.updateProgress(goal.id, 5, TEST_MEMBER)

      expect(updated.currentProgress).toBe(5)
      expect(updated.status).toBe('ACTIVE')
    })
  })

  describe('getGoalsSummary', () => {
    it('should return accurate summary statistics', async () => {
      // Create active and completed goals
      await goalService.createGoal({
        memberId: TEST_MEMBER,
        communityId: TEST_COMMUNITY,
        title: 'Active Goal',
        targetType: GoalTargetType.TOTAL_ENTRIES,
        targetValue: 10,
      })

      const completedGoal = await goalService.createGoal({
        memberId: TEST_MEMBER,
        communityId: TEST_COMMUNITY,
        title: 'Completed Goal',
        targetType: GoalTargetType.TOTAL_ENTRIES,
        targetValue: 5,
      })

      await goalService.updateProgress(completedGoal.id, 5, TEST_MEMBER)

      const summary = await goalService.getGoalsSummary(TEST_MEMBER)

      expect(summary.activeGoals).toBe(1)
      expect(summary.completedGoals).toBe(1)
      expect(summary.totalGoals).toBe(2)
    })
  })
})
