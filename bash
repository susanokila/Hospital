# 1. Clone and setup
cp .env.example .env
# Edit .env with your values

# 2. Start the system
docker-compose up --build

# 3. Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# Django Admin: http://localhost:8000/admin/

# 4. Create superuser (in running container)
docker-compose exec backend python manage.py createsuperuser