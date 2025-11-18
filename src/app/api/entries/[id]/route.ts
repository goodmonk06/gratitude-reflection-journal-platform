import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { UpdateJournalEntrySchema } from '@/lib/validations'

// GET /api/entries/:id - Get a single entry
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const entry = await prisma.journalEntry.findUnique({
      where: { id: params.id },
      include: {
        reflectionSummary: true,
      },
    })

    if (!entry) {
      return NextResponse.json(
        { error: 'Entry not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ entry })
  } catch (error) {
    console.error('Error fetching entry:', error)
    return NextResponse.json(
      { error: 'Failed to fetch entry' },
      { status: 500 }
    )
  }
}

// PATCH /api/entries/:id - Update an entry
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validated = UpdateJournalEntrySchema.parse(body)

    const updateData: any = {}
    if (validated.entryType) updateData.entryType = validated.entryType
    if (validated.contentMarkdown) updateData.contentMarkdown = validated.contentMarkdown
    if (validated.date) updateData.date = new Date(validated.date)

    const entry = await prisma.journalEntry.update({
      where: { id: params.id },
      data: updateData,
      include: {
        reflectionSummary: true,
      },
    })

    return NextResponse.json({ entry })
  } catch (error) {
    console.error('Error updating entry:', error)
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to update entry' },
      { status: 500 }
    )
  }
}

// DELETE /api/entries/:id - Delete an entry
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.journalEntry.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Entry deleted successfully' })
  } catch (error) {
    console.error('Error deleting entry:', error)
    return NextResponse.json(
      { error: 'Failed to delete entry' },
      { status: 500 }
    )
  }
}
