import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateReflectionSummary } from '@/lib/llm'
import { GenerateSummarySchema } from '@/lib/validations'

// POST /api/summaries/generate - Generate AI summary for an entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = GenerateSummarySchema.parse(body)

    // Fetch the entry
    const entry = await prisma.journalEntry.findUnique({
      where: { id: validated.entryId },
    })

    if (!entry) {
      return NextResponse.json(
        { error: 'Entry not found' },
        { status: 404 }
      )
    }

    // Check if summary already exists
    const existingSummary = await prisma.reflectionSummary.findUnique({
      where: { entryId: validated.entryId },
    })

    if (existingSummary) {
      return NextResponse.json(
        { error: 'Summary already exists for this entry' },
        { status: 409 }
      )
    }

    // Generate AI summary
    const { summaryMarkdown, themes } = await generateReflectionSummary(
      entry.contentMarkdown,
      entry.entryType
    )

    // Save summary
    const summary = await prisma.reflectionSummary.create({
      data: {
        entryId: validated.entryId,
        aiSummaryMarkdown: summaryMarkdown,
        themesJson: JSON.stringify(themes),
      },
    })

    return NextResponse.json({ summary }, { status: 201 })
  } catch (error) {
    console.error('Error generating summary:', error)
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to generate summary' },
      { status: 500 }
    )
  }
}
