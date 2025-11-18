/**
 * Template Management Domain Service
 */

import { prisma } from '@/lib/prisma'
import { EntryType } from '@prisma/client'
import { NotFoundError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

export interface TemplateStructure {
  sections: Array<{
    title: string
    prompts: string[]
    required?: boolean
  }>
  format?: 'markdown' | 'structured'
  defaultContent?: string
}

export interface CreateTemplateInput {
  name: string
  description?: string
  communityId: string
  creatorId: string
  entryType: EntryType
  structure: TemplateStructure
  isPublic?: boolean
  tags?: string
}

export interface UpdateTemplateInput {
  name?: string
  description?: string
  structure?: TemplateStructure
  isPublic?: boolean
  tags?: string
}

export class TemplateService {
  /**
   * Create a new journal template
   */
  async createTemplate(input: CreateTemplateInput) {
    logger.info('Creating journal template', { name: input.name, creatorId: input.creatorId })

    const template = await prisma.journalTemplate.create({
      data: {
        name: input.name,
        description: input.description,
        communityId: input.communityId,
        creatorId: input.creatorId,
        entryType: input.entryType,
        structure: JSON.stringify(input.structure),
        isPublic: input.isPublic || false,
        tags: input.tags,
      },
    })

    metrics.incrementCounter('templates_created', { entryType: input.entryType })
    logger.info('Template created successfully', { templateId: template.id })

    return template
  }

  /**
   * Get template by ID
   */
  async getTemplate(id: string, memberId?: string) {
    const template = await prisma.journalTemplate.findUnique({
      where: { id },
      include: {
        _count: {
          select: { entries: true },
        },
      },
    })

    if (!template) {
      throw new NotFoundError('Template', id)
    }

    // Check if user has access (must be public or created by user)
    if (!template.isPublic && memberId && template.creatorId !== memberId) {
      throw new NotFoundError('Template', id)
    }

    return {
      ...template,
      structure: JSON.parse(template.structure) as TemplateStructure,
    }
  }

  /**
   * List templates with filters
   */
  async listTemplates(params: {
    communityId?: string
    creatorId?: string
    entryType?: EntryType
    isPublic?: boolean
    search?: string
    limit?: number
  }) {
    const where: any = {}

    if (params.communityId) where.communityId = params.communityId
    if (params.creatorId) where.creatorId = params.creatorId
    if (params.entryType) where.entryType = params.entryType
    if (params.isPublic !== undefined) where.isPublic = params.isPublic
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
        { tags: { contains: params.search, mode: 'insensitive' } },
      ]
    }

    const templates = await prisma.journalTemplate.findMany({
      where,
      take: params.limit || 50,
      orderBy: [{ usageCount: 'desc' }, { createdAt: 'desc' }],
      include: {
        _count: {
          select: { entries: true },
        },
      },
    })

    return templates.map((t) => ({
      ...t,
      structure: JSON.parse(t.structure) as TemplateStructure,
    }))
  }

  /**
   * Update a template
   */
  async updateTemplate(id: string, input: UpdateTemplateInput, memberId: string) {
    const existing = await this.getTemplate(id, memberId)

    if (existing.creatorId !== memberId) {
      throw new ValidationError('Only the creator can update this template')
    }

    const updateData: any = {}
    if (input.name) updateData.name = input.name
    if (input.description !== undefined) updateData.description = input.description
    if (input.structure) updateData.structure = JSON.stringify(input.structure)
    if (input.isPublic !== undefined) updateData.isPublic = input.isPublic
    if (input.tags !== undefined) updateData.tags = input.tags

    const updated = await prisma.journalTemplate.update({
      where: { id },
      data: updateData,
    })

    logger.info('Template updated', { templateId: id })

    return {
      ...updated,
      structure: JSON.parse(updated.structure) as TemplateStructure,
    }
  }

  /**
   * Delete a template
   */
  async deleteTemplate(id: string, memberId: string) {
    const existing = await this.getTemplate(id, memberId)

    if (existing.creatorId !== memberId) {
      throw new ValidationError('Only the creator can delete this template')
    }

    await prisma.journalTemplate.delete({ where: { id } })

    logger.info('Template deleted', { templateId: id })
    metrics.incrementCounter('templates_deleted')
  }

  /**
   * Increment usage count when template is used
   */
  async recordTemplateUsage(id: string) {
    await prisma.journalTemplate.update({
      where: { id },
      data: {
        usageCount: { increment: 1 },
      },
    })

    metrics.incrementCounter('template_usages', { templateId: id })
  }

  /**
   * Get popular templates in a community
   */
  async getPopularTemplates(communityId: string, limit: number = 10) {
    const templates = await prisma.journalTemplate.findMany({
      where: {
        communityId,
        isPublic: true,
      },
      take: limit,
      orderBy: { usageCount: 'desc' },
    })

    return templates.map((t) => ({
      ...t,
      structure: JSON.parse(t.structure) as TemplateStructure,
    }))
  }
}

export const templateService = new TemplateService()
