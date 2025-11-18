import { NextRequest, NextResponse } from 'next/server'
import { streakService } from '@/domain/streak.service'
import { handleApiError } from '@/lib/errors'

// GET /api/streaks/leaderboard - Get streak leaderboard
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const communityId = searchParams.get('communityId')
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 10

    if (!communityId) {
      return NextResponse.json({ error: 'communityId is required' }, { status: 400 })
    }

    const leaderboard = await streakService.getStreakLeaderboard(communityId, limit)

    return NextResponse.json({ leaderboard })
  } catch (error) {
    return handleApiError(error)
  }
}
