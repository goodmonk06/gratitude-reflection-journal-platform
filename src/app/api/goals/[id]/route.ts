import { NextRequest, NextResponse } from 'next/server'
import { goalService } from '@/domain/goal.service'
import { handleApiError } from '@/lib/errors'
import { z } from 'zod'
import { GoalStatus } from '@prisma/client'

const UpdateGoalSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  targetValue: z.number().int().positive().optional(),
  endDate: z.string().datetime().optional().nullable(),
  status: z.nativeEnum(GoalStatus).optional(),
})

// GET /api/goals/:id
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId') || undefined

    const goal = await goalService.getGoal(params.id, memberId)

    return NextResponse.json({ goal })
  } catch (error) {
    return handleApiError(error)
  }
}

// PATCH /api/goals/:id
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validated = UpdateGoalSchema.parse(body)
    const memberId = body.memberId || 'member-demo-001'

    const goal = await goalService.updateGoal(
      params.id,
      {
        ...validated,
        endDate: validated.endDate ? new Date(validated.endDate) : undefined,
      },
      memberId
    )

    return NextResponse.json({ goal })
  } catch (error) {
    return handleApiError(error)
  }
}

// DELETE /api/goals/:id
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId') || 'member-demo-001'

    await goalService.deleteGoal(params.id, memberId)

    return NextResponse.json({ message: 'Goal deleted successfully' })
  } catch (error) {
    return handleApiError(error)
  }
}
