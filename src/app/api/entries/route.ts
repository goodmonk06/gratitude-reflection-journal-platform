import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CreateJournalEntrySchema } from '@/lib/validations'

// GET /api/entries - List entries with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')
    const communityId = searchParams.get('communityId')
    const entryType = searchParams.get('entryType')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const limit = parseInt(searchParams.get('limit') || '50')

    const where: any = {}
    if (memberId) where.memberId = memberId
    if (communityId) where.communityId = communityId
    if (entryType) where.entryType = entryType
    if (startDate || endDate) {
      where.date = {}
      if (startDate) where.date.gte = new Date(startDate)
      if (endDate) where.date.lte = new Date(endDate)
    }

    const entries = await prisma.journalEntry.findMany({
      where,
      include: {
        reflectionSummary: true,
      },
      orderBy: {
        date: 'desc',
      },
      take: limit,
    })

    return NextResponse.json({ entries })
  } catch (error) {
    console.error('Error fetching entries:', error)
    return NextResponse.json(
      { error: 'Failed to fetch entries' },
      { status: 500 }
    )
  }
}

// POST /api/entries - Create a new entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = CreateJournalEntrySchema.parse(body)

    const entry = await prisma.journalEntry.create({
      data: {
        memberId: validated.memberId,
        communityId: validated.communityId,
        entryType: validated.entryType,
        contentMarkdown: validated.contentMarkdown,
        date: validated.date ? new Date(validated.date) : new Date(),
      },
      include: {
        reflectionSummary: true,
      },
    })

    return NextResponse.json({ entry }, { status: 201 })
  } catch (error) {
    console.error('Error creating entry:', error)
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create entry' },
      { status: 500 }
    )
  }
}
