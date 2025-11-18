import { PrismaClient, EntryType, GoalTargetType, MoodType } from '@prisma/client'
import { subDays, format } from 'date-fns'

const prisma = new PrismaClient()

// Demo personas
const PERSONAS = {
  sarah: {
    memberId: 'member-sarah-001',
    communityId: 'community-wellness-001',
    name: 'Sarah (Wellness Enthusiast)',
  },
  alex: {
    memberId: 'member-alex-002',
    communityId: 'community-startup-001',
    name: 'Alex (Startup Founder)',
  },
  maria: {
    memberId: 'member-maria-003',
    communityId: 'community-education-001',
    name: 'Maria (Teacher)',
  },
}

async function main() {
  console.log('🌱 Starting rich seed...')

  // Clear existing data
  console.log('🧹 Clearing existing data...')
  await prisma.journalInsight.deleteMany()
  await prisma.moodEntry.deleteMany()
  await prisma.entryTag.deleteMany()
  await prisma.tag.deleteMany()
  await prisma.entryAttachment.deleteMany()
  await prisma.reflectionSummary.deleteMany()
  await prisma.journalEntry.deleteMany()
  await prisma.journalTemplate.deleteMany()
  await prisma.journalGoal.deleteMany()
  await prisma.journalStreak.deleteMany()
  await prisma.journalPromptConfig.deleteMany()

  console.log('✅ Cleared existing data')

  // ═══════════════════════════════════════════════════════════════
  // Create Prompt Configurations
  // ═══════════════════════════════════════════════════════════════

  await prisma.journalPromptConfig.createMany({
    data: [
      {
        communityId: 'community-wellness-001',
        entryType: EntryType.GRATITUDE,
        promptsJson: JSON.stringify([
          'What three things brought you joy today?',
          'Who made a positive impact on your day?',
          'What small moment are you grateful for?',
          'What aspect of your health are you thankful for today?',
          'What opportunity came your way today?',
        ]),
      },
      {
        communityId: 'community-startup-001',
        entryType: EntryType.REFLECTION,
        promptsJson: JSON.stringify([
          'What did you learn from today\'s challenges?',
          'What decision would you make differently?',
          'What was your biggest win today?',
          'How did you grow as a leader today?',
          'What feedback did you receive and how will you apply it?',
        ]),
      },
      {
        communityId: 'community-education-001',
        entryType: EntryType.DAILY_LOG,
        promptsJson: JSON.stringify([
          'What was the most engaging moment in class today?',
          'Which student made notable progress?',
          'What teaching strategy worked well?',
          'What would you adjust for tomorrow\'s lesson?',
        ]),
      },
    ],
  })

  console.log('✅ Created prompt configurations')

  // ═══════════════════════════════════════════════════════════════
  // Create Templates
  // ═══════════════════════════════════════════════════════════════

  const templates = await Promise.all([
    prisma.journalTemplate.create({
      data: {
        name: 'Daily Gratitude Practice',
        description: 'Simple structure for daily gratitude',
        communityId: 'community-wellness-001',
        creatorId: PERSONAS.sarah.memberId,
        entryType: EntryType.GRATITUDE,
        structure: JSON.stringify({
          sections: [
            { title: 'Three Good Things', prompts: ['List three things that went well today'], required: true },
            { title: 'Why They Matter', prompts: ['Why did these things matter to you?'], required: false },
          ],
          format: 'structured',
        }),
        isPublic: true,
        usageCount: 15,
        tags: 'gratitude,daily,simple',
      },
    }),
    prisma.journalTemplate.create({
      data: {
        name: 'Startup Weekly Reflection',
        description: 'Comprehensive weekly review for entrepreneurs',
        communityId: 'community-startup-001',
        creatorId: PERSONAS.alex.memberId,
        entryType: EntryType.REFLECTION,
        structure: JSON.stringify({
          sections: [
            { title: 'Wins & Achievements', prompts: ['What did we accomplish this week?'], required: true },
            { title: 'Challenges & Lessons', prompts: ['What obstacles did we face? What did we learn?'], required: true },
            { title: 'Metrics & Progress', prompts: ['Key metrics and their trends'], required: false },
            { title: 'Next Week Priorities', prompts: ['Top 3 priorities for next week'], required: true },
          ],
          format: 'structured',
        }),
        isPublic: true,
        usageCount: 8,
        tags: 'startup,weekly,business',
      },
    }),
  ])

  console.log(`✅ Created ${templates.length} templates`)

  // ═══════════════════════════════════════════════════════════════
  // Create Tags
  // ═══════════════════════════════════════════════════════════════

  const tags = await Promise.all([
    prisma.tag.create({ data: { name: 'Family', slug: 'family', communityId: 'community-wellness-001', color: '#10b981' } }),
    prisma.tag.create({ data: { name: 'Work', slug: 'work', communityId: 'community-wellness-001', color: '#3b82f6' } }),
    prisma.tag.create({ data: { name: 'Health', slug: 'health', communityId: 'community-wellness-001', color: '#ef4444' } }),
    prisma.tag.create({ data: { name: 'Growth', slug: 'growth', communityId: 'community-startup-001', color: '#8b5cf6' } }),
    prisma.tag.create({ data: { name: 'Team', slug: 'team', communityId: 'community-startup-001', color: '#f59e0b' } }),
  ])

  console.log(`✅ Created ${tags.length} tags`)

  // ═══════════════════════════════════════════════════════════════
  // Sarah's Journal Entries (Wellness Enthusiast) - 30 days
  // ═══════════════════════════════════════════════════════════════

  console.log('📝 Creating Sarah\'s journal entries...')

  const sarahEntries = []
  for (let i = 29; i >= 0; i--) {
    const date = subDays(new Date(), i)
    const isWeekend = date.getDay() === 0 || date.getDay() === 6

    // Skip some days to create realistic patterns
    if (i % 4 === 0 && i > 0) continue

    const moodScore = 6 + Math.floor(Math.random() * 4) // 6-9

    const entry = await prisma.journalEntry.create({
      data: {
        memberId: PERSONAS.sarah.memberId,
        communityId: PERSONAS.sarah.communityId,
        date,
        entryType: isWeekend ? EntryType.REFLECTION : EntryType.GRATITUDE,
        moodScore,
        contentMarkdown: isWeekend
          ? `# Weekend Reflection\n\nThis weekend I focused on rest and family time. Spent quality time with loved ones and recharged for the week ahead.\n\n## Key Insights\n- Balance is essential\n- Family time energizes me\n- Need to protect weekends more`
          : `# Gratitude - ${format(date, 'MMMM dd, yyyy')}\n\nToday I'm grateful for:\n\n1. Morning yoga session - felt centered and energized\n2. Healthy lunch with a friend\n3. Beautiful sunset during evening walk\n\nThese moments of peace and connection remind me of what truly matters.`,
        templateId: templates[0].id,
      },
    })

    sarahEntries.push(entry)

    // Add mood entry
    await prisma.moodEntry.create({
      data: {
        entryId: entry.id,
        memberId: PERSONAS.sarah.memberId,
        moodType: moodScore >= 8 ? MoodType.VERY_POSITIVE : MoodType.POSITIVE,
        intensity: moodScore,
        emotionsJson: JSON.stringify(['grateful', 'peaceful', 'content']),
      },
    })

    // Add reflection summary for some entries
    if (i % 3 === 0) {
      await prisma.reflectionSummary.create({
        data: {
          entryId: entry.id,
          aiSummaryMarkdown: 'Focus on wellness, gratitude, and balance. Strong appreciation for simple moments and relationships.',
          themesJson: JSON.stringify(['wellness', 'gratitude', 'balance', 'family']),
          sentimentScore: 0.85,
        },
      })
    }

    // Tag some entries
    if (entry.contentMarkdown.includes('family')) {
      await prisma.entryTag.create({
        data: { entryId: entry.id, tagId: tags[0].id },
      })
    }
  }

  console.log(`✅ Created ${sarahEntries.length} entries for Sarah`)

  // Update Sarah's streak
  await prisma.journalStreak.create({
    data: {
      memberId: PERSONAS.sarah.memberId,
      communityId: PERSONAS.sarah.communityId,
      currentStreak: 7,
      longestStreak: 14,
      lastEntryDate: new Date(),
      streakStartDate: subDays(new Date(), 7),
      totalEntries: sarahEntries.length,
    },
  })

  // ═══════════════════════════════════════════════════════════════
  // Alex's Journal Entries (Startup Founder) - Focus on business
  // ═══════════════════════════════════════════════════════════════

  console.log('📝 Creating Alex\'s journal entries...')

  const alexEntries = []
  for (let i = 20; i >= 0; i--) {
    const date = subDays(new Date(), i)

    // Alex journals 3-4 times per week
    if (i % 2 === 0) continue

    const entry = await prisma.journalEntry.create({
      data: {
        memberId: PERSONAS.alex.memberId,
        communityId: PERSONAS.alex.communityId,
        date,
        entryType: EntryType.REFLECTION,
        moodScore: 5 + Math.floor(Math.random() * 3), // 5-7 (more stressed)
        contentMarkdown: `# Startup Journal - ${format(date, 'MMM dd')}\n\n## Today's Progress\n- Closed 2 new customer deals\n- Product demo went well\n- Team alignment meeting\n\n## Challenges\n- Cash runway concerns\n- Hiring taking longer than expected\n- Need to improve customer onboarding\n\n## Tomorrow's Focus\n- Investor meeting prep\n- Review engineering roadmap\n- 1:1s with key team members`,
        templateId: i % 7 === 0 ? templates[1].id : null,
      },
    })

    alexEntries.push(entry)

    await prisma.moodEntry.create({
      data: {
        entryId: entry.id,
        memberId: PERSONAS.alex.memberId,
        moodType: MoodType.NEUTRAL,
        intensity: 6,
        emotionsJson: JSON.stringify(['determined', 'focused', 'stressed']),
        triggersJson: JSON.stringify(['funding', 'growth', 'hiring']),
      },
    })

    if (i % 4 === 0) {
      await prisma.reflectionSummary.create({
        data: {
          entryId: entry.id,
          aiSummaryMarkdown: 'Entrepreneurial journey with focus on growth and team building. Managing stress while pursuing ambitious goals.',
          themesJson: JSON.stringify(['startup', 'growth', 'leadership', 'challenges']),
          sentimentScore: 0.45,
        },
      })
    }
  }

  console.log(`✅ Created ${alexEntries.length} entries for Alex`)

  await prisma.journalStreak.create({
    data: {
      memberId: PERSONAS.alex.memberId,
      communityId: PERSONAS.alex.communityId,
      currentStreak: 3,
      longestStreak: 8,
      lastEntryDate: new Date(),
      streakStartDate: subDays(new Date(), 3),
      totalEntries: alexEntries.length,
    },
  })

  // ═══════════════════════════════════════════════════════════════
  // Maria's Journal Entries (Teacher) - Daily logs
  // ═══════════════════════════════════════════════════════════════

  console.log('📝 Creating Maria\'s journal entries...')

  const mariaEntries = []
  for (let i = 15; i >= 0; i--) {
    const date = subDays(new Date(), i)
    const isWeekend = date.getDay() === 0 || date.getDay() === 6

    // Maria only journals on weekdays (school days)
    if (isWeekend) continue

    const entry = await prisma.journalEntry.create({
      data: {
        memberId: PERSONAS.maria.memberId,
        communityId: PERSONAS.maria.communityId,
        date,
        entryType: EntryType.DAILY_LOG,
        moodScore: 7 + Math.floor(Math.random() * 2), // 7-8
        contentMarkdown: `# Teaching Log - ${format(date, 'EEEE, MMMM dd')}\n\n## Class Highlights\n- Math lesson on fractions went really well\n- Students engaged with the hands-on activity\n- Emma showed great progress in reading\n\n## Challenges\n- Managing classroom energy after lunch\n- Need to differentiate more for advanced learners\n\n## Tomorrow's Plan\n- Continue fractions unit\n- Small group reading sessions\n- Parent-teacher conference prep`,
      },
    })

    mariaEntries.push(entry)

    await prisma.moodEntry.create({
      data: {
        entryId: entry.id,
        memberId: PERSONAS.maria.memberId,
        moodType: MoodType.POSITIVE,
        intensity: 7,
        emotionsJson: JSON.stringify(['fulfilled', 'energized', 'proud']),
      },
    })
  }

  console.log(`✅ Created ${mariaEntries.length} entries for Maria`)

  await prisma.journalStreak.create({
    data: {
      memberId: PERSONAS.maria.memberId,
      communityId: PERSONAS.maria.communityId,
      currentStreak: 5,
      longestStreak: 10,
      lastEntryDate: new Date(),
      streakStartDate: subDays(new Date(), 5),
      totalEntries: mariaEntries.length,
    },
  })

  // ═══════════════════════════════════════════════════════════════
  // Create Goals
  // ═══════════════════════════════════════════════════════════════

  const goals = await Promise.all([
    // Sarah's goals
    prisma.journalGoal.create({
      data: {
        memberId: PERSONAS.sarah.memberId,
        communityId: PERSONAS.sarah.communityId,
        title: '30-Day Gratitude Challenge',
        description: 'Journal every day for 30 days focusing on gratitude',
        targetType: GoalTargetType.CONSECUTIVE_DAYS,
        targetValue: 30,
        currentProgress: 7,
        status: 'ACTIVE',
      },
    }),
    prisma.journalGoal.create({
      data: {
        memberId: PERSONAS.sarah.memberId,
        communityId: PERSONAS.sarah.communityId,
        title: '100 Journal Entries',
        description: 'Reach 100 total journal entries',
        targetType: GoalTargetType.TOTAL_ENTRIES,
        targetValue: 100,
        currentProgress: 25,
        status: 'ACTIVE',
      },
    }),
    // Alex's goals
    prisma.journalGoal.create({
      data: {
        memberId: PERSONAS.alex.memberId,
        communityId: PERSONAS.alex.communityId,
        title: 'Weekly Reflection Habit',
        description: 'Reflect on business progress weekly',
        targetType: GoalTargetType.ENTRIES_PER_WEEK,
        targetValue: 3,
        currentProgress: 2,
        status: 'ACTIVE',
      },
    }),
    // Maria's completed goal
    prisma.journalGoal.create({
      data: {
        memberId: PERSONAS.maria.memberId,
        communityId: PERSONAS.maria.communityId,
        title: 'Daily Teaching Logs',
        description: 'Log every school day for a month',
        targetType: GoalTargetType.CONSECUTIVE_DAYS,
        targetValue: 20,
        currentProgress: 20,
        status: 'COMPLETED',
      },
    }),
  ])

  console.log(`✅ Created ${goals.length} goals`)

  // ═══════════════════════════════════════════════════════════════
  // Create Insights
  // ═══════════════════════════════════════════════════════════════

  const insights = await Promise.all([
    prisma.journalInsight.create({
      data: {
        memberId: PERSONAS.sarah.memberId,
        communityId: PERSONAS.sarah.communityId,
        insightType: 'STREAK_MILESTONE',
        title: '7-Day Streak! 🔥',
        description: 'You\'ve maintained a 7-day journaling streak. Keep up the great work!',
        importance: 9,
        isRead: false,
      },
    }),
    prisma.journalInsight.create({
      data: {
        memberId: PERSONAS.sarah.memberId,
        communityId: PERSONAS.sarah.communityId,
        insightType: 'MOOD_PATTERN',
        title: 'Positive Mood Trend',
        description: 'Your mood scores have been consistently positive. Your gratitude practice seems to be working!',
        importance: 8,
        isRead: false,
      },
    }),
    prisma.journalInsight.create({
      data: {
        memberId: PERSONAS.alex.memberId,
        communityId: PERSONAS.alex.communityId,
        insightType: 'THEME_TREND',
        title: 'Recurring Theme: Growth',
        description: '"Growth" has appeared in many of your recent entries. This is clearly a key focus area.',
        importance: 7,
        isRead: true,
      },
    }),
  ])

  console.log(`✅ Created ${insights.length} insights`)

  console.log('\n🎉 Rich seed completed successfully!')
  console.log('\nDemo Personas:')
  console.log('─'.repeat(50))
  console.log(`1. Sarah (Wellness Enthusiast)`)
  console.log(`   Member ID: ${PERSONAS.sarah.memberId}`)
  console.log(`   Entries: ${sarahEntries.length}`)
  console.log(`   Current Streak: 7 days`)
  console.log(`   Focus: Daily gratitude and wellness`)
  console.log('')
  console.log(`2. Alex (Startup Founder)`)
  console.log(`   Member ID: ${PERSONAS.alex.memberId}`)
  console.log(`   Entries: ${alexEntries.length}`)
  console.log(`   Current Streak: 3 days`)
  console.log(`   Focus: Business reflection and growth`)
  console.log('')
  console.log(`3. Maria (Teacher)`)
  console.log(`   Member ID: ${PERSONAS.maria.memberId}`)
  console.log(`   Entries: ${mariaEntries.length}`)
  console.log(`   Current Streak: 5 days`)
  console.log(`   Focus: Daily teaching logs`)
  console.log('─'.repeat(50))
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
