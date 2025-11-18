# Architecture Documentation

## Overview

The Gratitude & Reflection Journal Platform is built as a modern full-stack TypeScript application using Next.js 14's App Router, with a clean separation between presentation, domain logic, and data layers.

## Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│  Next.js Pages, React Components, UI State Management   │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│                      API Layer (Routes)                  │
│     Request Validation, Error Handling, HTTP Responses   │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│                     Domain Services                      │
│     Business Logic, Domain Events, Service Orchestration │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│                    Data Access Layer                     │
│       Prisma Client, Database Queries, Transactions      │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│                  PostgreSQL Database                     │
│          Data Persistence, Relational Integrity          │
└─────────────────────────────────────────────────────────┘
```

## Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/                # API route handlers
│   │   ├── entries/        # Journal entry endpoints
│   │   ├── templates/      # Template management endpoints
│   │   ├── goals/          # Goal tracking endpoints
│   │   ├── streaks/        # Streak tracking endpoints
│   │   ├── insights/       # Insights endpoints
│   │   ├── analytics/      # Analytics endpoints
│   │   ├── prompts/        # Prompt endpoints
│   │   └── summaries/      # AI summary endpoints
│   ├── calendar/           # Calendar view page
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
│
├── components/             # React components
│   ├── CalendarView.tsx    # Interactive calendar
│   ├── EntryCard.tsx       # Entry display component
│   └── EntryForm.tsx       # Entry creation form
│
├── domain/                 # Domain services (business logic)
│   ├── template.service.ts # Template management
│   ├── goal.service.ts     # Goal tracking
│   ├── streak.service.ts   # Streak calculation
│   └── insight.service.ts  # Analytics & insights
│
├── lib/                    # Shared utilities & infrastructure
│   ├── adapters/           # Pluggable adapters
│   │   ├── llm.adapter.ts  # LLM provider abstraction
│   │   └── notification.adapter.ts # Notification providers
│   ├── prisma.ts           # Prisma client instance
│   ├── validations.ts      # Zod validation schemas
│   ├── errors.ts           # Error classes & handling
│   ├── logger.ts           # Structured logging
│   ├── metrics.ts          # Metrics collection
│   ├── llm.ts              # LLM integration
│   └── events.ts           # Domain events system
│
└── cli/                    # CLI tools
    └── journal.ts          # Journal management CLI

prisma/
├── schema.prisma           # Database schema
├── seed.ts                 # Basic seed data
└── seed-rich.ts            # Rich demo scenarios

tests/
├── api/                    # API integration tests
├── domain/                 # Domain service tests
└── lib/                    # Utility tests
```

## Core Concepts

### Domain Services

Domain services encapsulate business logic and orchestrate operations across multiple entities:

- **TemplateService**: Manages journal templates, usage tracking, and sharing
- **GoalService**: Handles goal creation, progress tracking, and completion detection
- **StreakService**: Calculates consecutive day streaks, milestones, and risk detection
- **InsightService**: Generates analytics summaries and personalized insights

**Key Principle**: Services are stateless and depend only on Prisma client for data access.

### Adapter Pattern

The platform uses adapters to enable pluggable integrations:

```typescript
// Example: LLM Adapter
interface ILLMAdapter {
  generateCompletion(messages, options): Promise<Result>
  isAvailable(): Promise<boolean>
}

// Implementations: OpenAIAdapter, MockLLMAdapter
// Can add: AnthropicAdapter, LocalLLMAdapter, etc.
```

**Benefits**:
- Easy to swap providers
- Testable with mock adapters
- Supports multiple providers simultaneously

### Domain Events

Typed event system for cross-cutting concerns:

```typescript
eventBus.on<GoalCompletedEvent>('goal.completed', async (event) => {
  // Trigger notifications, insights, achievements, etc.
})
```

**Event Types**:
- `entry.*`: Entry lifecycle events
- `goal.*`: Goal progress events
- `streak.*`: Streak milestones and breaks
- `insight.*`: Insight generation events

### Error Handling Strategy

**Centralized Error Classes**:
- `ValidationError`: 400 - Invalid input
- `UnauthorizedError`: 401 - Authentication required
- `ForbiddenError`: 403 - Insufficient permissions
- `NotFoundError`: 404 - Resource not found
- `ConflictError`: 409 - Resource conflict
- `AppError`: Base class for custom errors

**Flow**:
1. Request → Zod validation → Domain service
2. Service throws domain errors
3. API route catches and formats via `handleApiError`
4. Consistent JSON response to client

### Logging & Metrics

**Structured Logging**:
```typescript
logger.info('Goal completed', { goalId, memberId })
logger.error('Failed to generate summary', error, { entryId })
```

**Metrics Collection**:
```typescript
metrics.incrementCounter('goals_created', { targetType })
metrics.recordTiming('api_request_duration', durationMs)
```

## Database Schema Design

### Entity Relationships

```
JournalEntry (1) ←→ (0..1) ReflectionSummary
JournalEntry (N) ←→ (1) JournalTemplate
JournalEntry (N) ←→ (M) Tag (via EntryTag)
JournalEntry (1) ←→ (N) EntryAttachment
JournalEntry (1) ←→ (N) MoodEntry

JournalGoal (N) → (1) Member
JournalStreak (1) ← (1) Member+Community
JournalInsight (N) → (1) Member
```

### Indexing Strategy

**Primary Indexes**:
- `memberId` - Fast member-specific queries
- `communityId` - Community-scoped data
- `date` - Time-based queries
- Composite: `[memberId, date]` - Streak calculations

**Rationale**: Optimized for common access patterns (user timeline, community data, date ranges).

## API Design Principles

### RESTful Conventions

```
GET    /api/entries        - List entries
POST   /api/entries        - Create entry
GET    /api/entries/:id    - Get entry
PATCH  /api/entries/:id    - Update entry
DELETE /api/entries/:id    - Delete entry
```

### Request/Response Format

**Request**:
```json
{
  "memberId": "string",
  "entryType": "GRATITUDE",
  "contentMarkdown": "string"
}
```

**Success Response**:
```json
{
  "entry": { /* entry object */ }
}
```

**Error Response**:
```json
{
  "error": {
    "message": "Validation error",
    "code": "VALIDATION_ERROR",
    "statusCode": 400,
    "details": { /* validation errors */ }
  }
}
```

## Extension Points

### Adding a New Domain Service

1. Create service in `src/domain/`
2. Define domain types and interfaces
3. Implement business logic methods
4. Emit domain events for side effects
5. Create API routes in `src/app/api/`
6. Add validation schemas
7. Write tests in `tests/domain/`

### Adding a New Adapter

1. Define interface in `src/lib/adapters/`
2. Implement concrete adapter class
3. Register in adapter registry
4. Add configuration to environment
5. Create tests with mock implementation

### Adding New Event Handlers

```typescript
eventBus.on<EntryCreatedEvent>('entry.created', async (event) => {
  // Your custom logic
  await notificationAdapters.get().send({
    recipientId: event.memberId,
    title: 'New entry created!',
    body: 'Great work on your journaling practice.',
  })
})
```

## Performance Considerations

### Database Query Optimization

- Use `include` sparingly; select only needed relations
- Implement pagination for large result sets
- Use composite indexes for common query patterns
- Leverage Prisma's query optimization

### Caching Strategy (Future)

- Template cache (low change frequency)
- Prompt config cache
- Analytics summary cache (with TTL)

### Async Processing (Future)

- AI summary generation → background job
- Insight generation → scheduled task
- Notification delivery → queue system

## Security Considerations

### Authentication (To Implement)

Currently uses demo `memberId`/`communityId`. Production should:
- Integrate NextAuth.js or similar
- Validate JWT tokens in API routes
- Extract user context from session
- Enforce row-level security

### Data Privacy

- Entries default to private (`isPrivate: true`)
- Templates can be community-scoped or public
- AI processing is opt-in (user triggers summary)
- Audit logging for sensitive operations

### Input Validation

- All API inputs validated with Zod schemas
- Markdown content sanitized (if rendered as HTML)
- File uploads (future) scanned and validated

## Testing Strategy

### Unit Tests
- Domain service logic
- Utility functions
- Validation schemas

### Integration Tests
- API endpoint flows
- Database operations
- Service interactions

### E2E Tests (Future)
- Complete user workflows
- Multi-step processes
- UI interactions

## Deployment Architecture

### Development
```
Developer → localhost:3000 (Next.js Dev Server)
                ↓
         PostgreSQL (Docker)
```

### Production (Recommended)
```
Users → CDN/Edge → Next.js App (Vercel/Railway)
                        ↓
                 PostgreSQL (Managed)
                        ↓
                  OpenAI API
```

## Monitoring & Observability

### Current Implementation
- Structured logging to console
- In-memory metrics collection
- Error tracking via logger

### Production Recommendations
- Integrate DataDog, Sentry, or similar
- Export metrics to Prometheus
- Set up alerts for error rates
- Track API latency and throughput

## Scaling Considerations

### Horizontal Scaling
- Next.js app is stateless, can scale horizontally
- Use connection pooling for database
- Implement caching layer (Redis) for hot data

### Vertical Scaling
- Database: use read replicas for analytics
- Separate heavy operations (AI) to worker services
- Implement CDN for static assets

---

**Last Updated**: 2025-11-18
**Version**: 2.0 (Phase 3)
