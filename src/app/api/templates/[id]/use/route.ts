import { NextRequest, NextResponse } from 'next/server'
import { templateService } from '@/domain/template.service'
import { handleApiError } from '@/lib/errors'

// POST /api/templates/:id/use - Record template usage
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await templateService.recordTemplateUsage(params.id)

    return NextResponse.json({ message: 'Template usage recorded' })
  } catch (error) {
    return handleApiError(error)
  }
}
