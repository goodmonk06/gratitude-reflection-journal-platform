import { NextRequest, NextResponse } from 'next/server'
import { insightService } from '@/domain/insight.service'
import { handleApiError } from '@/lib/errors'

// GET /api/insights - Get unread insights
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 10

    if (!memberId) {
      return NextResponse.json({ error: 'memberId is required' }, { status: 400 })
    }

    const insights = await insightService.getUnreadInsights(memberId, limit)

    return NextResponse.json({ insights })
  } catch (error) {
    return handleApiError(error)
  }
}

// POST /api/insights - Generate new insights
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { memberId, communityId } = body

    if (!memberId || !communityId) {
      return NextResponse.json(
        { error: 'memberId and communityId are required' },
        { status: 400 }
      )
    }

    const insights = await insightService.generateInsights(memberId, communityId)

    return NextResponse.json({ insights }, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
