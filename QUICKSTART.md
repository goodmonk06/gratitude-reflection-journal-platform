# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Docker installed and running

## Setup

### Option 1: Automated Setup (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/gratitude-reflection-journal-platform.git
cd gratitude-reflection-journal-platform

# Run the setup script
chmod +x scripts/setup.sh
./scripts/setup.sh

# Add your OpenAI API key to .env
# Then start the dev server
npm run dev
```

### Option 2: Manual Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env

# 3. Edit .env and add your OpenAI API key
# OPENAI_API_KEY=sk-your-key-here

# 4. Start PostgreSQL
npm run docker:up

# 5. Initialize database
npm run db:push
npm run db:seed

# 6. Start development server
npm run dev
```

## First Steps

1. Open http://localhost:3000
2. You'll see sample journal entries
3. Create a new entry using the form
4. Click "Generate AI Insights" on any entry
5. Check out the calendar view at http://localhost:3000/calendar

## Explore the Features

### Create an Entry
- Choose entry type (Gratitude, Reflection, or Other)
- Get AI-suggested writing prompts
- Write in markdown format
- Save your entry

### View AI Insights
- Click "Generate AI Insights" button
- AI will analyze your entry
- See extracted themes and summary

### Calendar View
- Navigate to /calendar
- See all entries on a calendar
- Click dates to view entries

## Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:push          # Push schema changes
npm run db:seed          # Seed sample data
npm run db:studio        # Open Prisma Studio GUI

# Docker
npm run docker:up        # Start PostgreSQL
npm run docker:down      # Stop PostgreSQL

# Testing
npm test                 # Run tests
npm run lint             # Lint code
```

## Troubleshooting

### Database connection error
```bash
# Ensure Docker is running
docker ps

# Restart PostgreSQL
npm run docker:down
npm run docker:up
```

### Port 3000 already in use
```bash
# Use a different port
PORT=3001 npm run dev
```

### AI features not working
- Check that OPENAI_API_KEY is set in .env
- Verify your API key is valid
- Check OpenAI API usage limits

## Next Steps

- Read the full README.md for detailed documentation
- Check out CONTRIBUTING.md to contribute
- Customize the prompts in the database
- Add your own journal entries!

## Getting Help

- Check existing issues on GitHub
- Read the documentation in README.md
- Open a new issue for bugs or questions

Happy journaling! 📝✨
