import { NextRequest, NextResponse } from 'next/server'
import { templateService } from '@/domain/template.service'
import { handleApiError } from '@/lib/errors'
import { z } from 'zod'

const UpdateTemplateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  structure: z
    .object({
      sections: z.array(
        z.object({
          title: z.string(),
          prompts: z.array(z.string()),
          required: z.boolean().optional(),
        })
      ),
      format: z.enum(['markdown', 'structured']).optional(),
      defaultContent: z.string().optional(),
    })
    .optional(),
  isPublic: z.boolean().optional(),
  tags: z.string().optional(),
})

// GET /api/templates/:id
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId') || undefined

    const template = await templateService.getTemplate(params.id, memberId)

    return NextResponse.json({ template })
  } catch (error) {
    return handleApiError(error)
  }
}

// PATCH /api/templates/:id
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validated = UpdateTemplateSchema.parse(body)
    const memberId = body.memberId || 'member-demo-001' // TODO: Get from auth

    const template = await templateService.updateTemplate(params.id, validated, memberId)

    return NextResponse.json({ template })
  } catch (error) {
    return handleApiError(error)
  }
}

// DELETE /api/templates/:id
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId') || 'member-demo-001' // TODO: Get from auth

    await templateService.deleteTemplate(params.id, memberId)

    return NextResponse.json({ message: 'Template deleted successfully' })
  } catch (error) {
    return handleApiError(error)
  }
}
