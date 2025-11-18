import { NextRequest, NextResponse } from 'next/server'
import { templateService } from '@/domain/template.service'
import { handleApiError } from '@/lib/errors'
import { z } from 'zod'
import { EntryType } from '@prisma/client'

const CreateTemplateSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  communityId: z.string(),
  creatorId: z.string(),
  entryType: z.nativeEnum(EntryType),
  structure: z.object({
    sections: z.array(
      z.object({
        title: z.string(),
        prompts: z.array(z.string()),
        required: z.boolean().optional(),
      })
    ),
    format: z.enum(['markdown', 'structured']).optional(),
    defaultContent: z.string().optional(),
  }),
  isPublic: z.boolean().optional(),
  tags: z.string().optional(),
})

// GET /api/templates - List templates
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const templates = await templateService.listTemplates({
      communityId: searchParams.get('communityId') || undefined,
      creatorId: searchParams.get('creatorId') || undefined,
      entryType: searchParams.get('entryType') as EntryType | undefined,
      isPublic: searchParams.get('isPublic') === 'true' ? true : undefined,
      search: searchParams.get('search') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
    })

    return NextResponse.json({ templates })
  } catch (error) {
    return handleApiError(error)
  }
}

// POST /api/templates - Create template
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = CreateTemplateSchema.parse(body)

    const template = await templateService.createTemplate(validated)

    return NextResponse.json({ template }, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
