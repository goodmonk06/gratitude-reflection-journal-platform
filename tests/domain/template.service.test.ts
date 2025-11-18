import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { PrismaClient, EntryType } from '@prisma/client'
import { templateService, TemplateStructure } from '@/domain/template.service'

const prisma = new PrismaClient()

const TEST_MEMBER = 'test-template-member'
const TEST_COMMUNITY = 'test-template-community'

describe('Template Service', () => {
  beforeEach(async () => {
    // Clean up test data
    await prisma.journalTemplate.deleteMany({
      where: { communityId: TEST_COMMUNITY },
    })
  })

  afterEach(async () => {
    await prisma.journalTemplate.deleteMany({
      where: { communityId: TEST_COMMUNITY },
    })
  })

  describe('createTemplate', () => {
    it('should create a template with valid data', async () => {
      const structure: TemplateStructure = {
        sections: [
          {
            title: 'Morning Gratitude',
            prompts: ['What are you grateful for today?'],
            required: true,
          },
        ],
        format: 'structured',
      }

      const template = await templateService.createTemplate({
        name: 'Test Template',
        communityId: TEST_COMMUNITY,
        creatorId: TEST_MEMBER,
        entryType: EntryType.GRATITUDE,
        structure,
      })

      expect(template.id).toBeDefined()
      expect(template.name).toBe('Test Template')
      expect(template.isPublic).toBe(false)
    })
  })

  describe('listTemplates', () => {
    it('should filter templates by community', async () => {
      await templateService.createTemplate({
        name: 'Community Template',
        communityId: TEST_COMMUNITY,
        creatorId: TEST_MEMBER,
        entryType: EntryType.GRATITUDE,
        structure: { sections: [] },
      })

      const templates = await templateService.listTemplates({
        communityId: TEST_COMMUNITY,
      })

      expect(templates.length).toBeGreaterThan(0)
      expect(templates[0].communityId).toBe(TEST_COMMUNITY)
    })

    it('should search templates by name', async () => {
      await templateService.createTemplate({
        name: 'Searchable Template',
        communityId: TEST_COMMUNITY,
        creatorId: TEST_MEMBER,
        entryType: EntryType.GRATITUDE,
        structure: { sections: [] },
      })

      const templates = await templateService.listTemplates({
        communityId: TEST_COMMUNITY,
        search: 'Searchable',
      })

      expect(templates.length).toBe(1)
      expect(templates[0].name).toContain('Searchable')
    })
  })

  describe('recordTemplateUsage', () => {
    it('should increment usage count', async () => {
      const template = await templateService.createTemplate({
        name: 'Usage Template',
        communityId: TEST_COMMUNITY,
        creatorId: TEST_MEMBER,
        entryType: EntryType.GRATITUDE,
        structure: { sections: [] },
      })

      const initialCount = template.usageCount

      await templateService.recordTemplateUsage(template.id)

      const updated = await prisma.journalTemplate.findUnique({
        where: { id: template.id },
      })

      expect(updated?.usageCount).toBe(initialCount + 1)
    })
  })
})
