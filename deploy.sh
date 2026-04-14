#!/bin/bash
set -e

echo "🚀 Deploying Hospital SaaS..."

# Pull latest changes
git pull origin main

# Pull Docker images
docker-compose pull

# Run migrations
docker-compose exec backend python manage.py migrate

# Collect static files
docker-compose exec backend python manage.py collectstatic --noinput

# Restart services
docker-compose up -d

# Show status
docker-compose ps

echo "✅ Deployment complete!"