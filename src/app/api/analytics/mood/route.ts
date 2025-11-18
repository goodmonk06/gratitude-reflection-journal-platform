import { NextRequest, NextResponse } from 'next/server'
import { insightService } from '@/domain/insight.service'
import { handleApiError } from '@/lib/errors'

// GET /api/analytics/mood - Get mood analytics
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')
    const communityId = searchParams.get('communityId')
    const days = searchParams.get('days') ? parseInt(searchParams.get('days')!) : 30

    if (!memberId || !communityId) {
      return NextResponse.json(
        { error: 'memberId and communityId are required' },
        { status: 400 }
      )
    }

    const moodData = await insightService.getMoodAnalytics(memberId, communityId, days)

    return NextResponse.json({ moodData })
  } catch (error) {
    return handleApiError(error)
  }
}
