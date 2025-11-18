# Gratitude & Reflection Journal Platform

> **A comprehensive, AI-enhanced journaling system for personal growth, team retrospectives, and mindful reflection.**

メンバーが日々の感謝や学びを記録し、AIが振り返りをサポートするジャーナルプラットフォーム。

[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.14-2D3748)](https://www.prisma.io/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## ✨ Features

### Core Journaling
- **Multi-Type Entries**: Gratitude, reflection, daily logs, goal tracking, and creative entries
- **Rich Markdown Editor**: Full markdown support for expressive writing
- **Template System**: Create, share, and reuse structured journal templates
- **Calendar View**: Visual timeline of your journaling practice
- **Tag Organization**: Flexible tagging system for easy categorization

### AI-Powered Intelligence
- **Automatic Summaries**: AI-generated insights from your entries
- **Theme Extraction**: Identify recurring patterns and themes
- **Sentiment Analysis**: Track emotional trends over time
- **Smart Prompts**: Contextual writing prompts tailored to entry type
- **Personalized Insights**: Data-driven recommendations for growth

### Goal & Habit Tracking
- **Flexible Goals**: Consecutive days, total entries, frequency, or deadline-based
- **Streak Tracking**: Monitor consecutive journaling days with milestone celebrations
- **Progress Visualization**: Track progress toward multiple goals simultaneously
- **Achievement System**: Celebrate milestones and completed challenges

### Analytics & Insights
- **Mood Trends**: Visualize emotional patterns over time
- **Writing Analytics**: Track frequency, productivity, and engagement
- **Theme Analysis**: Identify what matters most to you
- **Personalized Recommendations**: AI-generated tips based on your data

### Developer Experience
- **Full REST API**: Complete programmatic access to all features
- **CLI Tools**: Command-line interface for journal management
- **Extensible Architecture**: Plugin system for custom integrations
- **Event System**: React to domain events with custom handlers
- **Adapter Pattern**: Swap LLM providers, notifications, and storage

## 🏗️ Tech Stack

- **Framework**: Next.js 14 with App Router & TypeScript
- **Database**: PostgreSQL 16 with full ACID compliance
- **ORM**: Prisma for type-safe database access
- **UI**: Tailwind CSS, React Markdown, React Calendar
- **AI**: OpenAI GPT-4o-mini (swappable via adapters)
- **Testing**: Vitest with integration and unit tests
- **Containerization**: Docker Compose for local development
- **Validation**: Zod schemas for runtime type safety
- **Logging**: Structured logging with contextual metadata
- **Metrics**: Built-in metric collection and tracking

## 📊 Domain Model

The platform is built around a rich domain model with 12+ entities:

### Core Entities
- **JournalEntry**: Main content entity with markdown, mood, privacy settings
- **JournalTemplate**: Reusable entry structures with prompts and sections
- **ReflectionSummary**: AI-generated insights with themes and sentiment

### Goal & Tracking
- **JournalGoal**: Personal objectives with progress tracking
- **JournalStreak**: Consecutive day tracking with milestones
- **MoodEntry**: Detailed emotion tracking linked to entries

### Organization & Discovery
- **Tag**: Flexible categorization system
- **EntryTag**: Many-to-many tagging relationships
- **EntryAttachment**: Media support (images, audio, links)

### Intelligence
- **JournalInsight**: System-generated personalized insights
- **JournalPromptConfig**: Community-specific writing prompts

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed architecture documentation.
- `entryId`: Associated journal entry
- `aiSummaryMarkdown`: AI-generated summary
- `themesJson`: Extracted themes as JSON array
- `createdAt`, `updatedAt`: Timestamps

### API Endpoints

- `GET /api/entries` - List entries with filters (memberId, communityId, entryType, date range)
- `POST /api/entries` - Create new entry
- `GET /api/entries/:id` - Get single entry
- `PATCH /api/entries/:id` - Update entry
- `DELETE /api/entries/:id` - Delete entry
- `POST /api/summaries/generate` - Generate AI summary for entry
- `GET /api/prompts` - Get writing prompts

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- OpenAI API key (for AI features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/gratitude-reflection-journal-platform.git
   cd gratitude-reflection-journal-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=sk-your-key-here
   ```

4. **Start the database**
   ```bash
   npm run docker:up
   ```

5. **Initialize the database**
   ```bash
   npm run db:push
   npm run db:seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Database Management

```bash
# Generate Prisma client
npm run db:generate

# Push schema changes to database
npm run db:push

# Create and run migrations
npm run db:migrate

# Seed the database with sample data
npm run db:seed

# Open Prisma Studio (database GUI)
npm run db:studio
```

### Docker Commands

```bash
# Start PostgreSQL container
npm run docker:up

# Stop PostgreSQL container
npm run docker:down
```

### Testing

```bash
# Run tests
npm test

# Run tests with UI
npm test:ui
```

## Privacy & Security Considerations

### Data Ownership
- All journal entries are stored in your controlled PostgreSQL database
- You have complete ownership and control over your data
- No third-party storage of journal content (except optional AI processing)

### AI Processing
- AI summaries are generated using OpenAI's API
- Journal content is sent to OpenAI only when you explicitly request AI insights
- OpenAI's data usage policies apply to AI-processed content
- You can disable AI features and use the platform entirely offline

### Local-First Option
- The platform can run entirely locally with Docker
- Database is containerized and runs on your infrastructure
- AI features are optional and can be disabled

### Authentication & Multi-tenancy
- Current implementation uses demo `memberId` and `communityId`
- For production, integrate proper authentication (NextAuth.js, Clerk, Auth0, etc.)
- Implement row-level security and proper authorization checks
- Add encryption for sensitive data at rest

### Recommendations for Production

1. **Enable HTTPS**: Use SSL/TLS certificates
2. **Add Authentication**: Implement proper user authentication and session management
3. **Secure API Keys**: Use environment variables and secrets management
4. **Database Encryption**: Enable encryption at rest for PostgreSQL
5. **Rate Limiting**: Implement API rate limiting to prevent abuse
6. **Input Sanitization**: Already using Zod validation, ensure all inputs are sanitized
7. **Audit Logging**: Log all data access and modifications
8. **Backup Strategy**: Implement regular database backups
9. **GDPR Compliance**: Add data export and deletion capabilities

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── entries/      # Entry CRUD endpoints
│   │   │   ├── prompts/      # Prompt endpoints
│   │   │   └── summaries/    # AI summary endpoints
│   │   ├── calendar/         # Calendar view page
│   │   ├── globals.css       # Global styles
│   │   ├── layout.tsx        # Root layout
│   │   └── page.tsx          # Home page
│   ├── components/           # React components
│   │   ├── CalendarView.tsx  # Calendar component
│   │   ├── EntryCard.tsx     # Entry display card
│   │   └── EntryForm.tsx     # Entry creation form
│   └── lib/
│       ├── llm.ts            # OpenAI integration
│       ├── prisma.ts         # Prisma client
│       └── validations.ts    # Zod schemas
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Seed data script
├── tests/                    # Test files
├── docker-compose.yml        # Docker configuration
└── package.json              # Dependencies and scripts
```

## Development Workflow

1. **Feature Development**
   - Create feature branch from main
   - Make changes and test locally
   - Run tests: `npm test`
   - Lint code: `npm run lint`

2. **Database Changes**
   - Update `prisma/schema.prisma`
   - Run `npm run db:push` for development
   - Create migration: `npm run db:migrate` for production

3. **Testing AI Features**
   - Ensure `OPENAI_API_KEY` is set in `.env`
   - Create a journal entry
   - Click "Generate AI Insights" button

## Deployment

### Environment Variables for Production

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
OPENAI_API_KEY=sk-your-production-key
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

### Deployment Options

- **Vercel**: Easiest for Next.js apps, requires external PostgreSQL
- **Railway**: Supports PostgreSQL and Next.js together
- **Self-hosted**: Use Docker Compose with production configurations
- **AWS/GCP/Azure**: Deploy containers with managed PostgreSQL

## Roadmap

- [ ] User authentication and authorization
- [ ] Multi-user support with proper isolation
- [ ] Export entries to PDF/Markdown
- [ ] Advanced analytics and insights dashboard
- [ ] Mobile-responsive improvements
- [ ] Offline-first PWA support
- [ ] End-to-end encryption option
- [ ] Community sharing features (opt-in)
- [ ] Integration with meditation/wellness apps

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or contributions, please open an issue on GitHub.

---

Built with care for mindful reflection and personal growth.
