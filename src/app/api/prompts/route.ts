import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/prompts - Get prompts for a community and entry type
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const communityId = searchParams.get('communityId')
    const entryType = searchParams.get('entryType')

    if (!communityId || !entryType) {
      return NextResponse.json(
        { error: 'communityId and entryType are required' },
        { status: 400 }
      )
    }

    const config = await prisma.journalPromptConfig.findUnique({
      where: {
        communityId_entryType: {
          communityId,
          entryType: entryType as any,
        },
      },
    })

    if (!config) {
      return NextResponse.json(
        { error: 'No prompts configured for this community and entry type' },
        { status: 404 }
      )
    }

    const prompts = JSON.parse(config.promptsJson)

    // Return a random prompt
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)]

    return NextResponse.json({
      prompt: randomPrompt,
      allPrompts: prompts
    })
  } catch (error) {
    console.error('Error fetching prompts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch prompts' },
      { status: 500 }
    )
  }
}
