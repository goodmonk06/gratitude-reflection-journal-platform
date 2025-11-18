import { z } from 'zod'

export const EntryTypeSchema = z.enum(['GRATITUDE', 'REFLECTION', 'OTHER'])

export const CreateJournalEntrySchema = z.object({
  memberId: z.string().min(1),
  communityId: z.string().min(1),
  entryType: EntryTypeSchema,
  contentMarkdown: z.string().min(1),
  date: z.string().datetime().optional(),
})

export const UpdateJournalEntrySchema = z.object({
  entryType: EntryTypeSchema.optional(),
  contentMarkdown: z.string().min(1).optional(),
  date: z.string().datetime().optional(),
})

export const GenerateSummarySchema = z.object({
  entryId: z.string().min(1),
})

export type CreateJournalEntryInput = z.infer<typeof CreateJournalEntrySchema>
export type UpdateJournalEntryInput = z.infer<typeof UpdateJournalEntrySchema>
export type GenerateSummaryInput = z.infer<typeof GenerateSummarySchema>
