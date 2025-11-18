# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2025-11-18

### Phase 3: Deep Expansion & Utility Maximization

#### Added
- **Template Management**: Complete CRUD system for reusable journal templates
  - Create custom templates with structured sections and prompts
  - Share templates publicly or keep private
  - Track template usage analytics
- **Goal Tracking System**: Comprehensive goal management
  - Multiple goal types: consecutive days, total entries, frequency, deadline-based
  - Automatic progress tracking and completion detection
  - Goal summaries and statistics
- **Streak Tracking**: Advanced consecutive day tracking
  - Automatic streak calculation on entry creation
  - Milestone detection (7, 14, 30, 100 days, etc.)
  - Longest streak history
  - At-risk detection for active streaks
  - Community leaderboards
- **Analytics & Insights Engine**: Data-driven personalization
  - Generate comprehensive analytics summaries
  - Mood trend analysis over time
  - Theme and pattern detection
  - Writing frequency insights
  - Personalized tips and recommendations
- **Domain Model Expansion**: 8 new entity types
  - JournalTemplate, JournalGoal, JournalStreak
  - MoodEntry, Tag, EntryTag, EntryAttachment
  - JournalInsight
- **Adapter System**: Pluggable integration architecture
  - LLM adapter interface (OpenAI, Mock, extensible to Anthropic, local models)
  - Notification adapter (Console, Email, Webhook)
  - Clean abstraction for swapping providers
- **Domain Events System**: Typed event bus for cross-cutting concerns
  - Entry lifecycle events
  - Goal completion events
  - Streak milestone events
  - Insight generation events
- **CLI Tools**: Command-line interface for journal management
  - List and create entries
  - View goals and streaks
  - Generate insights
  - Show analytics
- **Rich Seed Data**: Multiple persona scenarios
  - Sarah (Wellness Enthusiast) - 30 days of gratitude entries
  - Alex (Startup Founder) - Business reflections
  - Maria (Teacher) - Daily teaching logs
  - Realistic usage patterns and data
- **Comprehensive Testing**: Expanded test coverage
  - Domain service tests (template, goal, streak)
  - Integration tests for API endpoints
  - Error handling tests
- **Production Infrastructure**:
  - Centralized error handling with typed error classes
  - Structured logging with context
  - Metrics collection system
  - Docker support (Dockerfile + docker-compose for app + DB)
- **Documentation Suite**:
  - Architecture guide (`docs/ARCHITECTURE.md`)
  - API reference (`docs/API.md`)
  - Integration guide (`docs/INTEGRATION.md`)
  - Phase 3 overview (`docs/PHASE3_OVERVIEW.md`)

#### Enhanced
- **Database Schema**: Enriched existing models
  - Added `moodScore`, `isPrivate`, `metadata` to JournalEntry
  - Added `sentimentScore`, `keywordsJson` to ReflectionSummary
  - Added `isActive` to JournalPromptConfig
  - New entry types: DAILY_LOG, GOAL_TRACKING, CREATIVE
- **API Endpoints**: 15+ new endpoints
  - `/api/templates/*` - Template management
  - `/api/goals/*` - Goal CRUD and progress
  - `/api/streaks/*` - Streak stats and leaderboard
  - `/api/insights/*` - Insight generation and retrieval
  - `/api/analytics/*` - Summary and mood analytics
- **Developer Experience**:
  - Added `typecheck`, `format`, `cli:journal` scripts
  - Enhanced docker-compose with app service
  - Production docker-compose configuration
  - Setup and database reset scripts

#### Changed
- **Breaking**: Prisma schema now includes many new entities
  - Migration required: `npm run db:push`
- Entry types enum expanded (DAILY_LOG, GOAL_TRACKING, CREATIVE)
- Enhanced error responses with consistent format
- Improved logging throughout application

### Phase 2: Foundation & Consistency

#### Added
- Dockerfile for production builds
- Dockerfile.dev for development
- docker-compose.yml with app service
- Centralized error handling (`src/lib/errors.ts`)
- Structured logging system (`src/lib/logger.ts`)
- Metrics collection (`src/lib/metrics.ts`)
- Integration tests for API endpoints
- Tests for error handling

#### Enhanced
- next.config.js: Added `output: 'standalone'` for Docker builds
- Package.json: Added typecheck, format, and additional scripts
- Docker setup: Complete containerization for development and production

## [1.0.0] - 2025-11-18 (Initial Release)

### Added
- Basic journal entry CRUD
- AI-powered reflection summaries using OpenAI
- Smart writing prompts by entry type
- Calendar view for entries
- Markdown support for entries
- PostgreSQL database with Prisma ORM
- Next.js 14 full-stack application
- Tailwind CSS styling
- Basic seed data
- Testing infrastructure with Vitest
- Docker Compose for PostgreSQL

---

## Upgrade Guide

### From 1.0 to 2.0

1. **Update Database Schema**:
   ```bash
   npm run db:push
   ```

2. **Run Rich Seed** (optional):
   ```bash
   npm run db:seed:rich
   ```

3. **Update Environment Variables**:
   No new required variables, but optionally add:
   ```
   LOG_LEVEL=info
   ```

4. **Breaking Changes**:
   - API responses now use centralized error format
   - EntryType enum has new values (backward compatible)
   - If using Prisma client directly, regenerate: `npm run db:generate`

5. **New Features to Explore**:
   - Create templates: `POST /api/templates`
   - Set goals: `POST /api/goals`
   - View analytics: `GET /api/analytics/summary`
   - Try CLI: `npm run cli:journal -- analytics show`
