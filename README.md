# Gratitude & Reflection Journal Platform

A full-stack TypeScript platform for daily gratitude and reflection journaling, enhanced with AI-powered insights and summaries.

**メンバーが日々の感謝や学びを記録し、AIが振り返りをサポートするジャーナルプラットフォーム。**

## Features

- **Journal Entries**: Create daily gratitude, reflection, or general journal entries with markdown support
- **AI-Powered Insights**: Generate AI summaries and extract themes from your entries using OpenAI
- **Smart Prompts**: Get contextual writing prompts based on entry type to inspire reflection
- **Calendar View**: Visualize your journaling journey in an interactive calendar
- **Entry Management**: Full CRUD operations for managing your journal entries
- **Privacy-Focused**: Data stored locally with optional AI processing

## Tech Stack

- **Framework**: Next.js 14 with TypeScript
- **Database**: PostgreSQL 16
- **ORM**: Prisma
- **UI**: Tailwind CSS, React Markdown, React Calendar
- **AI**: OpenAI GPT-4o-mini
- **Testing**: Vitest
- **Containerization**: Docker Compose

## Architecture

### Domain Models

#### JournalEntry
Core model for journal entries:
- `id`: Unique identifier
- `memberId`: User/member identifier
- `communityId`: Community/organization identifier
- `date`: Entry date
- `entryType`: GRATITUDE | REFLECTION | OTHER
- `contentMarkdown`: Entry content in markdown format
- `createdAt`, `updatedAt`: Timestamps

#### JournalPromptConfig
AI prompt configurations per community:
- `id`: Unique identifier
- `communityId`: Community identifier
- `entryType`: Entry type for prompts
- `promptsJson`: JSON array of writing prompts
- `createdAt`, `updatedAt`: Timestamps

#### ReflectionSummary
AI-generated summaries:
- `id`: Unique identifier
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
