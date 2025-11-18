import { NextRequest, NextResponse } from 'next/server'
import { streakService } from '@/domain/streak.service'
import { handleApiError } from '@/lib/errors'

// GET /api/streaks - Get streak stats
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')
    const communityId = searchParams.get('communityId')

    if (!memberId || !communityId) {
      return NextResponse.json(
        { error: 'memberId and communityId are required' },
        { status: 400 }
      )
    }

    const stats = await streakService.getStreakStats(memberId, communityId)

    return NextResponse.json({ streak: stats })
  } catch (error) {
    return handleApiError(error)
  }
}
