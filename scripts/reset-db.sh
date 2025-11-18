#!/bin/bash

# Reset database script

set -e

echo "⚠️  WARNING: This will delete all data in the database!"
read -p "Are you sure you want to continue? (y/N) " -n 1 -r
echo

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Cancelled."
    exit 0
fi

echo "🔄 Resetting database..."

# Stop containers
echo "Stopping containers..."
npm run docker:down

# Remove volumes
echo "Removing volumes..."
docker volume rm gratitude-reflection-journal-platform_postgres_data || true

# Start containers
echo "Starting containers..."
npm run docker:up

# Wait for database
echo "Waiting for database..."
sleep 5

# Push schema
echo "Pushing schema..."
npm run db:push

# Seed database
echo "Seeding database..."
npm run db:seed

echo "✅ Database reset complete!"
