#!/usr/bin/env tsx
/**
 * Journal Management CLI Tool
 *
 * Usage:
 *   npm run cli:journal -- entries list --member=member-123
 *   npm run cli:journal -- entries create --type=GRATITUDE
 *   npm run cli:journal -- insights generate --member=member-123
 *   npm run cli:journal -- goals list --member=member-123
 */

import { PrismaClient } from '@prisma/client'
import { templateService } from '../domain/template.service'
import { goalService } from '../domain/goal.service'
import { streakService } from '../domain/streak.service'
import { insightService } from '../domain/insight.service'

const prisma = new PrismaClient()

const DEMO_MEMBER_ID = 'member-demo-001'
const DEMO_COMMUNITY_ID = 'community-demo-001'

async function listEntries(options: any) {
  const memberId = options.member || DEMO_MEMBER_ID
  const limit = options.limit ? parseInt(options.limit) : 10

  const entries = await prisma.journalEntry.findMany({
    where: { memberId },
    take: limit,
    orderBy: { date: 'desc' },
    include: {
      reflectionSummary: true,
    },
  })

  console.log(`\n📝 Journal Entries for ${memberId} (${entries.length} found)\n`)
  entries.forEach((entry) => {
    console.log(`[${entry.date.toISOString().split('T')[0]}] ${entry.entryType}`)
    console.log(`  ${entry.contentMarkdown.substring(0, 80)}...`)
    if (entry.reflectionSummary) {
      console.log(`  ✨ Has AI summary`)
    }
    console.log('')
  })
}

async function createEntry(options: any) {
  const memberId = options.member || DEMO_MEMBER_ID
  const communityId = options.community || DEMO_COMMUNITY_ID
  const entryType = options.type || 'GRATITUDE'
  const content = options.content || 'Test entry from CLI'

  const entry = await prisma.journalEntry.create({
    data: {
      memberId,
      communityId,
      entryType,
      contentMarkdown: content,
      date: new Date(),
    },
  })

  // Update streak
  await streakService.updateStreakForEntry(memberId, communityId, entry.date)

  console.log(`\n✅ Entry created: ${entry.id}`)
  console.log(`   Type: ${entry.entryType}`)
  console.log(`   Date: ${entry.date.toISOString()}`)
}

async function listGoals(options: any) {
  const memberId = options.member || DEMO_MEMBER_ID

  const goals = await goalService.listGoals({ memberId })

  console.log(`\n🎯 Goals for ${memberId} (${goals.length} found)\n`)
  goals.forEach((goal) => {
    const progress = ((goal.currentProgress / goal.targetValue) * 100).toFixed(1)
    console.log(`[${goal.status}] ${goal.title}`)
    console.log(`  Progress: ${goal.currentProgress}/${goal.targetValue} (${progress}%)`)
    console.log(`  Type: ${goal.targetType}`)
    console.log('')
  })
}

async function showStreak(options: any) {
  const memberId = options.member || DEMO_MEMBER_ID
  const communityId = options.community || DEMO_COMMUNITY_ID

  const streak = await streakService.getStreakStats(memberId, communityId)

  console.log(`\n🔥 Streak Stats for ${memberId}\n`)
  console.log(`Current Streak: ${streak.currentStreak} days`)
  console.log(`Longest Streak: ${streak.longestStreak} days`)
  console.log(`Total Entries: ${streak.totalEntries}`)
  console.log(`Last Entry: ${streak.lastEntryDate?.toISOString().split('T')[0] || 'Never'}`)
  console.log(`At Risk: ${streak.atRisk ? 'Yes ⚠️' : 'No ✅'}`)
}

async function generateInsights(options: any) {
  const memberId = options.member || DEMO_MEMBER_ID
  const communityId = options.community || DEMO_COMMUNITY_ID

  console.log(`\n🔍 Generating insights for ${memberId}...`)

  const insights = await insightService.generateInsights(memberId, communityId)

  console.log(`\n✨ Generated ${insights.length} insights:\n`)
  insights.forEach((insight, idx) => {
    console.log(`${idx + 1}. [${insight.type}] ${insight.title}`)
    console.log(`   ${insight.description}`)
    console.log(`   Importance: ${'⭐'.repeat(Math.min(insight.importance, 10))}`)
    console.log('')
  })
}

async function showAnalytics(options: any) {
  const memberId = options.member || DEMO_MEMBER_ID
  const communityId = options.community || DEMO_COMMUNITY_ID

  const summary = await insightService.generateAnalyticsSummary(memberId, communityId)

  console.log(`\n📊 Analytics Summary for ${memberId}\n`)
  console.log(`Total Entries: ${summary.totalEntries}`)
  console.log(`Current Streak: ${summary.currentStreak} days`)
  console.log(`Longest Streak: ${summary.longestStreak} days`)
  console.log(`Avg Entries/Week: ${summary.avgEntriesPerWeek.toFixed(1)}`)
  console.log(`Most Productive Day: ${summary.mostProductiveDay}`)

  if (summary.moodTrend) {
    console.log(`\nMood Trend: ${summary.moodTrend.trend} (avg: ${summary.moodTrend.average.toFixed(1)})`)
  }

  if (summary.topThemes.length > 0) {
    console.log(`\nTop Themes:`)
    summary.topThemes.slice(0, 5).forEach((theme, idx) => {
      console.log(`  ${idx + 1}. ${theme.theme} (${theme.count}x)`)
    })
  }

  console.log(`\nEntries by Type:`)
  Object.entries(summary.entriesByType).forEach(([type, count]) => {
    console.log(`  ${type}: ${count}`)
  })
}

// Main CLI router
async function main() {
  const args = process.argv.slice(2)
  const command = args[0]
  const subCommand = args[1]

  // Parse options
  const options: any = {}
  args.slice(2).forEach((arg) => {
    if (arg.startsWith('--')) {
      const [key, value] = arg.substring(2).split('=')
      options[key] = value || true
    }
  })

  try {
    switch (command) {
      case 'entries':
        if (subCommand === 'list') await listEntries(options)
        else if (subCommand === 'create') await createEntry(options)
        else console.log('Unknown entries subcommand. Try: list, create')
        break

      case 'goals':
        if (subCommand === 'list') await listGoals(options)
        else console.log('Unknown goals subcommand. Try: list')
        break

      case 'streak':
        if (subCommand === 'show') await showStreak(options)
        else console.log('Unknown streak subcommand. Try: show')
        break

      case 'insights':
        if (subCommand === 'generate') await generateInsights(options)
        else console.log('Unknown insights subcommand. Try: generate')
        break

      case 'analytics':
        if (subCommand === 'show') await showAnalytics(options)
        else console.log('Unknown analytics subcommand. Try: show')
        break

      default:
        console.log(`
📝 Journal Management CLI

Usage:
  npm run cli:journal -- <command> <subcommand> [options]

Commands:
  entries list      List journal entries
    --member=ID       Member ID (default: demo)
    --limit=N         Limit results (default: 10)

  entries create    Create a new entry
    --type=TYPE       Entry type (GRATITUDE, REFLECTION, OTHER)
    --content=TEXT    Entry content

  goals list        List goals
    --member=ID       Member ID

  streak show       Show streak stats
    --member=ID       Member ID
    --community=ID    Community ID

  insights generate Generate insights
    --member=ID       Member ID
    --community=ID    Community ID

  analytics show    Show analytics summary
    --member=ID       Member ID
    --community=ID    Community ID

Examples:
  npm run cli:journal -- entries list --member=member-demo-001
  npm run cli:journal -- entries create --type=GRATITUDE --content="Grateful for today"
  npm run cli:journal -- streak show
  npm run cli:journal -- insights generate
  npm run cli:journal -- analytics show
        `)
    }
  } catch (error) {
    console.error('\n❌ Error:', error instanceof Error ? error.message : error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

main()
