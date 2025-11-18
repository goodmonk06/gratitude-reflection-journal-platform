# API Documentation

Complete reference for all API endpoints in the Gratitude & Reflection Journal Platform.

## Base URL

Development: `http://localhost:3000/api`
Production: `https://yourdomain.com/api`

## Authentication

> **Note**: Current implementation uses demo member/community IDs. Production should implement proper authentication (JWT, session tokens, etc.).

Include in requests:
- Query parameter: `?memberId=your-member-id`
- Request body: `{ "memberId": "your-member-id" }`

---

## Journal Entries

### List Entries

```http
GET /api/entries
```

**Query Parameters**:
- `memberId` (required): Member identifier
- `communityId` (optional): Filter by community
- `entryType` (optional): Filter by type (GRATITUDE, REFLECTION, etc.)
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string
- `limit` (optional): Max results (default: 50)

**Response**:
```json
{
  "entries": [
    {
      "id": "entry-123",
      "memberId": "member-001",
      "communityId": "community-001",
      "date": "2025-11-18T00:00:00.000Z",
      "entryType": "GRATITUDE",
      "contentMarkdown": "# Today's Gratitude...",
      "templateId": null,
      "moodScore": 8,
      "isPrivate": true,
      "createdAt": "2025-11-18T10:30:00.000Z",
      "updatedAt": "2025-11-18T10:30:00.000Z",
      "reflectionSummary": {
        "aiSummaryMarkdown": "...",
        "themesJson": "[\"gratitude\",\"wellness\"]"
      }
    }
  ]
}
```

### Create Entry

```http
POST /api/entries
```

**Request Body**:
```json
{
  "memberId": "member-001",
  "communityId": "community-001",
  "entryType": "GRATITUDE",
  "contentMarkdown": "# My Entry\n\nContent here...",
  "date": "2025-11-18T00:00:00.000Z" // optional
}
```

**Response**: `201 Created`
```json
{
  "entry": { /* entry object */ }
}
```

### Get Entry

```http
GET /api/entries/:id
```

**Response**:
```json
{
  "entry": { /* entry object with relations */ }
}
```

### Update Entry

```http
PATCH /api/entries/:id
```

**Request Body**:
```json
{
  "entryType": "REFLECTION",
  "contentMarkdown": "Updated content...",
  "date": "2025-11-18T00:00:00.000Z"
}
```

### Delete Entry

```http
DELETE /api/entries/:id?memberId=member-001
```

**Response**: `200 OK`

---

## Templates

### List Templates

```http
GET /api/templates
```

**Query Parameters**:
- `communityId` (optional)
- `creatorId` (optional)
- `entryType` (optional)
- `isPublic` (optional): true/false
- `search` (optional): Search in name/description/tags
- `limit` (optional)

**Response**:
```json
{
  "templates": [
    {
      "id": "template-123",
      "name": "Daily Gratitude",
      "description": "...",
      "structure": {
        "sections": [...],
        "format": "structured"
      },
      "isPublic": true,
      "usageCount": 42
    }
  ]
}
```

### Create Template

```http
POST /api/templates
```

**Request Body**:
```json
{
  "name": "My Template",
  "description": "Template description",
  "communityId": "community-001",
  "creatorId": "member-001",
  "entryType": "GRATITUDE",
  "structure": {
    "sections": [
      {
        "title": "Morning Gratitude",
        "prompts": ["What are you grateful for?"],
        "required": true
      }
    ],
    "format": "structured"
  },
  "isPublic": false,
  "tags": "gratitude,morning"
}
```

### Update Template

```http
PATCH /api/templates/:id
```

### Delete Template

```http
DELETE /api/templates/:id?memberId=member-001
```

### Record Template Usage

```http
POST /api/templates/:id/use
```

---

## Goals

### List Goals

```http
GET /api/goals?memberId=member-001
```

**Query Parameters**:
- `memberId` (required)
- `status` (optional): ACTIVE, COMPLETED, etc.
- `limit` (optional)

**Response**:
```json
{
  "goals": [
    {
      "id": "goal-123",
      "title": "30-Day Challenge",
      "targetType": "CONSECUTIVE_DAYS",
      "targetValue": 30,
      "currentProgress": 15,
      "status": "ACTIVE"
    }
  ]
}
```

### Create Goal

```http
POST /api/goals
```

**Request Body**:
```json
{
  "memberId": "member-001",
  "communityId": "community-001",
  "title": "100 Entries",
  "description": "Write 100 journal entries",
  "targetType": "TOTAL_ENTRIES",
  "targetValue": 100,
  "endDate": "2026-01-01T00:00:00.000Z" // optional
}
```

### Update Goal Progress

```http
POST /api/goals/:id/progress
```

**Request Body**:
```json
{
  "progress": 25,
  "memberId": "member-001"
}
```

**Response**: Goal automatically marked as COMPLETED when progress >= targetValue

---

## Streaks

### Get Streak Stats

```http
GET /api/streaks?memberId=member-001&communityId=community-001
```

**Response**:
```json
{
  "streak": {
    "currentStreak": 7,
    "longestStreak": 14,
    "lastEntryDate": "2025-11-18T00:00:00.000Z",
    "totalEntries": 42,
    "atRisk": false,
    "streakActive": true
  }
}
```

### Get Streak Leaderboard

```http
GET /api/streaks/leaderboard?communityId=community-001&limit=10
```

---

## Insights & Analytics

### Generate Insights

```http
POST /api/insights
```

**Request Body**:
```json
{
  "memberId": "member-001",
  "communityId": "community-001"
}
```

**Response**:
```json
{
  "insights": [
    {
      "type": "STREAK_MILESTONE",
      "title": "7-Day Streak!",
      "description": "...",
      "importance": 9
    }
  ]
}
```

### Get Unread Insights

```http
GET /api/insights?memberId=member-001&limit=10
```

### Get Analytics Summary

```http
GET /api/analytics/summary?memberId=member-001&communityId=community-001&monthsBack=3
```

**Response**:
```json
{
  "summary": {
    "totalEntries": 42,
    "entriesByType": {
      "GRATITUDE": 25,
      "REFLECTION": 17
    },
    "currentStreak": 7,
    "longestStreak": 14,
    "avgEntriesPerWeek": 3.5,
    "mostProductiveDay": "Monday",
    "moodTrend": {
      "average": 7.5,
      "trend": "improving"
    },
    "topThemes": [
      { "theme": "gratitude", "count": 15 },
      { "theme": "growth", "count": 10 }
    ]
  }
}
```

### Get Mood Analytics

```http
GET /api/analytics/mood?memberId=member-001&communityId=community-001&days=30
```

**Response**:
```json
{
  "moodData": [
    { "date": "2025-11-01", "score": 7 },
    { "date": "2025-11-02", "score": 8 }
  ]
}
```

---

## AI Summaries

### Generate Summary

```http
POST /api/summaries/generate
```

**Request Body**:
```json
{
  "entryId": "entry-123"
}
```

**Response**:
```json
{
  "summary": {
    "id": "summary-123",
    "entryId": "entry-123",
    "aiSummaryMarkdown": "This entry reflects...",
    "themesJson": "[\"gratitude\",\"wellness\"]",
    "sentimentScore": 0.85
  }
}
```

---

## Prompts

### Get Random Prompt

```http
GET /api/prompts?communityId=community-001&entryType=GRATITUDE
```

**Response**:
```json
{
  "prompt": "What three things are you grateful for today?",
  "allPrompts": ["...", "..."]
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "error": {
    "message": "Human-readable error message",
    "code": "ERROR_CODE",
    "statusCode": 400,
    "details": { /* optional additional details */ }
  }
}
```

**Common Error Codes**:
- `VALIDATION_ERROR` (400): Invalid input
- `UNAUTHORIZED` (401): Authentication required
- `FORBIDDEN` (403): Insufficient permissions
- `NOT_FOUND` (404): Resource not found
- `CONFLICT` (409): Resource conflict
- `INTERNAL_ERROR` (500): Server error

---

## Rate Limiting

> **To Implement**: Production should include rate limiting

Recommended limits:
- 100 requests/minute per IP
- 1000 requests/hour per authenticated user
- AI operations: 10/minute per user

---

## Webhooks (Future)

Planned webhook events:
- `entry.created`
- `goal.completed`
- `streak.milestone`
- `insight.generated`

---

**Last Updated**: 2025-11-18
**API Version**: 2.0
