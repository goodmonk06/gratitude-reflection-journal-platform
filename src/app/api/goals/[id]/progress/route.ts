import { NextRequest, NextResponse } from 'next/server'
import { goalService } from '@/domain/goal.service'
import { handleApiError } from '@/lib/errors'
import { z } from 'zod'

const UpdateProgressSchema = z.object({
  progress: z.number().int().min(0),
  memberId: z.string(),
})

// POST /api/goals/:id/progress - Update goal progress
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validated = UpdateProgressSchema.parse(body)

    const goal = await goalService.updateProgress(
      params.id,
      validated.progress,
      validated.memberId
    )

    return NextResponse.json({ goal })
  } catch (error) {
    return handleApiError(error)
  }
}
