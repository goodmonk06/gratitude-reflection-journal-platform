import { NextRequest, NextResponse } from 'next/server'
import { goalService } from '@/domain/goal.service'
import { handleApiError } from '@/lib/errors'
import { z } from 'zod'
import { GoalTargetType, GoalStatus } from '@prisma/client'

const CreateGoalSchema = z.object({
  memberId: z.string(),
  communityId: z.string(),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  targetType: z.nativeEnum(GoalTargetType),
  targetValue: z.number().int().positive(),
  endDate: z.string().datetime().optional(),
})

// GET /api/goals - List goals
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')

    if (!memberId) {
      return NextResponse.json({ error: 'memberId is required' }, { status: 400 })
    }

    const goals = await goalService.listGoals({
      memberId,
      status: searchParams.get('status') as GoalStatus | undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
    })

    return NextResponse.json({ goals })
  } catch (error) {
    return handleApiError(error)
  }
}

// POST /api/goals - Create goal
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = CreateGoalSchema.parse(body)

    const goal = await goalService.createGoal({
      ...validated,
      endDate: validated.endDate ? new Date(validated.endDate) : undefined,
    })

    return NextResponse.json({ goal }, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
