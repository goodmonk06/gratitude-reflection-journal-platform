import { NextRequest, NextResponse } from 'next/server'
import { insightService } from '@/domain/insight.service'
import { handleApiError } from '@/lib/errors'

// GET /api/analytics/summary - Get analytics summary
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')
    const communityId = searchParams.get('communityId')
    const monthsBack = searchParams.get('monthsBack')
      ? parseInt(searchParams.get('monthsBack')!)
      : 3

    if (!memberId || !communityId) {
      return NextResponse.json(
        { error: 'memberId and communityId are required' },
        { status: 400 }
      )
    }

    const summary = await insightService.generateAnalyticsSummary(
      memberId,
      communityId,
      monthsBack
    )

    return NextResponse.json({ summary })
  } catch (error) {
    return handleApiError(error)
  }
}
