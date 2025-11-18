import { PrismaClient, EntryType } from '@prisma/client'

const prisma = new PrismaClient()

const DEMO_MEMBER_ID = 'member-demo-001'
const DEMO_COMMUNITY_ID = 'community-demo-001'

async function main() {
  console.log('🌱 Starting seed...')

  // Clear existing data (for development)
  await prisma.reflectionSummary.deleteMany()
  await prisma.journalEntry.deleteMany()
  await prisma.journalPromptConfig.deleteMany()

  console.log('✅ Cleared existing data')

  // Seed prompt configurations
  await prisma.journalPromptConfig.createMany({
    data: [
      {
        communityId: DEMO_COMMUNITY_ID,
        entryType: EntryType.GRATITUDE,
        promptsJson: JSON.stringify([
          'What are three things you are grateful for today?',
          'Who made a positive impact on your day?',
          'What small moment brought you joy today?',
          'What opportunity are you thankful for?',
          'What aspect of your health are you grateful for?',
        ]),
      },
      {
        communityId: DEMO_COMMUNITY_ID,
        entryType: EntryType.REFLECTION,
        promptsJson: JSON.stringify([
          'What did you learn today?',
          'What challenge did you overcome?',
          'How did you grow as a person today?',
          'What would you do differently tomorrow?',
          'What was your biggest win today?',
        ]),
      },
      {
        communityId: DEMO_COMMUNITY_ID,
        entryType: EntryType.OTHER,
        promptsJson: JSON.stringify([
          'What's on your mind?',
          'Describe your day in one paragraph.',
          'What emotions are you experiencing?',
        ]),
      },
    ],
  })

  console.log('✅ Created prompt configurations')

  // Seed sample journal entries
  const entries = await Promise.all([
    prisma.journalEntry.create({
      data: {
        memberId: DEMO_MEMBER_ID,
        communityId: DEMO_COMMUNITY_ID,
        entryType: EntryType.GRATITUDE,
        date: new Date('2025-11-15'),
        contentMarkdown: `# Gratitude Entry - November 15

Today I'm grateful for:

1. **Morning coffee with a friend** - Had an unexpected catch-up that really brightened my day
2. **Solving that tricky bug** - After hours of debugging, finally figured out the issue
3. **Supportive team** - My colleagues were incredibly helpful during the sprint planning

The weather was beautiful, and I took a walk during lunch. These small moments of peace are so important.`,
      },
    }),
    prisma.journalEntry.create({
      data: {
        memberId: DEMO_MEMBER_ID,
        communityId: DEMO_COMMUNITY_ID,
        entryType: EntryType.REFLECTION,
        date: new Date('2025-11-16'),
        contentMarkdown: `# Reflection - November 16

## What I Learned
Today I learned the importance of breaking down complex problems into smaller, manageable pieces. When I approached the refactoring task incrementally, it became much less overwhelming.

## Challenge Overcome
Struggled with test coverage initially, but after pairing with a senior developer, I understood the patterns much better.

## Tomorrow's Goal
Focus on writing clearer documentation for the new feature.`,
      },
    }),
    prisma.journalEntry.create({
      data: {
        memberId: DEMO_MEMBER_ID,
        communityId: DEMO_COMMUNITY_ID,
        entryType: EntryType.GRATITUDE,
        date: new Date('2025-11-17'),
        contentMarkdown: `# Gratitude - November 17

Grateful for:
- The opportunity to mentor a junior developer today
- My family's health and wellbeing
- Having a job that challenges and fulfills me
- The beautiful sunset I witnessed on my evening walk

Sometimes we forget to appreciate what we have. Today reminded me to pause and be thankful.`,
      },
    }),
    prisma.journalEntry.create({
      data: {
        memberId: DEMO_MEMBER_ID,
        communityId: DEMO_COMMUNITY_ID,
        entryType: EntryType.REFLECTION,
        date: new Date('2025-11-18'),
        contentMarkdown: `# Today's Reflection

## Key Insights
- Communication is everything. Today's miscommunication taught me to always confirm understanding.
- Taking breaks actually improves productivity
- Asking for help is a sign of strength, not weakness

## Growth Moment
Instead of getting frustrated, I stepped back and approached the problem with fresh eyes. This patience paid off.`,
      },
    }),
  ])

  console.log(`✅ Created ${entries.length} journal entries`)

  // Seed AI summaries for some entries
  await prisma.reflectionSummary.create({
    data: {
      entryId: entries[0].id,
      aiSummaryMarkdown: `**Theme: Gratitude & Connection**

This entry highlights the importance of human connection and professional achievement. The writer values both social interactions and problem-solving accomplishments, showing a balanced perspective on life.

**Key Themes:**
- Social connection
- Professional growth
- Mindfulness`,
      themesJson: JSON.stringify(['connection', 'gratitude', 'problem-solving', 'mindfulness']),
    },
  })

  await prisma.reflectionSummary.create({
    data: {
      entryId: entries[1].id,
      aiSummaryMarkdown: `**Theme: Learning & Growth**

A reflection focused on continuous improvement and the value of collaboration. The writer demonstrates self-awareness and commitment to better practices.

**Key Themes:**
- Problem-solving strategies
- Collaborative learning
- Documentation`,
      themesJson: JSON.stringify(['learning', 'growth', 'collaboration', 'documentation']),
    },
  })

  console.log('✅ Created AI reflection summaries')

  console.log('🎉 Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
